# CMS API and iframe rendering

The Next.js app lists HubSpot site pages and displays a published page inside
an iframe. The API supplies page metadata and the published URL; the server
then fetches the published HTML and serves it from a same-origin route so the
iframe can be resized safely.

## Request flow

```text
/blog
  -> list pages with the HubSpot CMS API
  -> browser refreshes the list through /api/cms/pages
  -> link to /blog/[slug]

/blog/[slug]
  -> resolve the page slug and title
  -> render CmsFrame with /api/cms/pages/[slug]/source as its source

/api/cms/pages/[slug]/source
  -> resolve the HubSpot page ID
  -> fetch its published URL over HTTPS
  -> return the HTML from the local origin

CmsFrame
  -> loads the local rendered route
  -> measures the iframe document and updates its height
```

Relevant code:

- [`hubspot-cms.ts`](../../src/lib/hubspot-cms.ts): authenticated API calls,
  slug generation, and fetch of published HTML.
- [`api/cms/pages/route.ts`](../../src/app/api/cms/pages/route.ts): same-origin
  JSON endpoint and conditional ETag responses for the browser.
- [`cms-page-list.tsx`](../../src/components/cms-page-list.tsx): browser-side
  refresh of the CMS page list.
- [`hubspot-pages.ts`](../../src/schemas/hubspot-pages.ts): Zod schemas for
  HubSpot page responses.
- [`blog/page.tsx`](<../../src/app/(pages)/blog/page.tsx>): page listing.
- [`blog/[pageId]/page.tsx`](<../../src/app/(pages)/blog/[pageId]/page.tsx>):
  page metadata and iframe.
- [`source/route.ts`](../../src/app/api/cms/pages/[pageId]/source/route.ts):
  same-origin HTML response.
- [`cms-frame.tsx`](../../src/components/cms-frame.tsx): viewport-width iframe
  and height management.

## Configure the API token

Set `HUBSPOT_ACCESS_KEY` in the server environment used by Next.js. For local
development, use an ignored local environment file or your environment
manager, for example:

```dotenv
HUBSPOT_ACCESS_KEY=your-private-app-token
```

Use a private app token with permission to read the account's CMS pages. Never
commit the token, expose it in a `NEXT_PUBLIC_*` variable, or send it to the
browser. The API client is marked `server-only`.

The client sends a bearer token to HubSpot's CMS API:

- `GET /cms/v3/pages/site-pages?limit=100` lists site pages.
- `GET /cms/v3/pages/site-pages/{id}` retrieves one page.

Responses are parsed with the Zod schemas. Missing configuration and failed
HTTP responses throw explicit errors rather than returning an empty page list.
The current list request asks for up to 100 pages; pagination would be needed
if the account grows beyond that limit.

Pages marked archived (`archivedInDashboard: true`) or with a non-epoch
`archivedAt` are omitted from the route list. Route data and rendered HTML are
always fetched from HubSpot without a server-side cache. Slugs are generated
from page names; if names collide, the page ID is appended to make the route
unique.

## Browser network panel and HTTP caching

The blog listing is server-rendered, then the browser refreshes it with
`GET /api/cms/pages`. This same-origin endpoint returns only the page IDs,
slugs, and titles needed by the UI; the HubSpot API token and credentialed
HubSpot request stay on the server. You can inspect the browser-facing request
and JSON response in DevTools' Network panel.

The endpoint hashes the JSON into an `ETag`. Client code stores the payload and
ETag in `localStorage`, then explicitly sends `If-None-Match`. An unchanged
response has status `304 Not Modified`; client code then reads the stored
payload. Changed JSON returns `200`, replaces the stored payload, and saves the
new ETag. This avoids browser and development-mode HTTP-cache heuristics.

Rendered page requests use the same client-cache policy. Each iframe navigation
appears as `GET /api/cms/pages/[slug]/source` in the browser Network panel. The server
checks HubSpot on every request, then returns `304 Not Modified` only when the
current HTML still matches the browser's ETag. Updated HTML produces a new ETag
and response body, invalidating the browser's cached copy.

## How published HTML reaches the iframe

`getRenderedCmsPage()` first fetches page metadata, checks that the published
URL uses HTTPS, and then requests that public URL as HTML. It does not put the
private app token in the iframe request.

The `/api/cms/pages/[slug]/source` route:

- Inserts a `<base>` element pointing to the published HubSpot URL so relative
  images, stylesheets, scripts, and links keep resolving correctly.
- Removes the HubSpot theme header and breadcrumbs because the Next.js layout
  already renders its own versions.
- Returns the HTML as `text/html` with `Cache-Control: no-store` and
  `X-Content-Type-Options: nosniff`.

The iframe uses the local `/api/cms/pages/[slug]/source` route rather than embedding HubSpot's
cross-origin URL directly. This makes `contentDocument` available to
`CmsFrame`, which measures body/document height and observes DOM, resize, load,
and font changes. The iframe has no deprecated `scrolling` attribute; the
component disables internal overflow and adjusts the iframe height instead.

Its `w-screen` and centered positioning let it extend beyond the shared
`.page-body` side padding while leaving that padding unchanged for other pages.

## Troubleshooting

### The iframe stays short or has its own scrollbar

The iframe needs to load the same-origin source API route for its document to
be measurable. Check the `src` in `CmsFrame` and make sure the route responds
with HTML, not a redirect to the HubSpot domain.

### Relative images or styles are missing

Check that the `<base href>` is set from the final HTTPS HubSpot page URL in
`source/route.ts`.

### A page is missing from `/blog`

Check `HUBSPOT_ACCESS_KEY`, its CMS page-read permission, and the server logs.
Reload `/blog`; route data is fetched from HubSpot without a server cache.

### Editor layout looks different from the iframe

The HubSpot theme and the outer Next.js site use separate documents and CSS.
Check the iframe's own response and stylesheet, including its
`prefers-color-scheme` value and HubSpot-generated DnD styles. See
[HubL templates and theme styling](./hubl-and-theme.md#responsive-grid-and-column-styles).

For more API details, see HubSpot's
[CMS pages API reference](https://developers.hubspot.com/docs/api-reference/legacy/cms/pages/website-pages/get-website-pages).
