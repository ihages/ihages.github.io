# CMS API and iframe rendering

The Next.js app lists HubSpot site pages and displays a published page inside
an iframe. The API supplies page metadata and the published URL; the server
then fetches the published HTML and serves it from a same-origin route so the
iframe can be resized safely.

## Request flow

```text
/blog
  -> list pages with the HubSpot CMS API
  -> link to /blog/[slug]

/blog/[slug]
  -> resolve the page slug and title
  -> render CmsFrame with /blog/[slug]/rendered as its source

/blog/[slug]/rendered
  -> resolve the HubSpot page ID
  -> fetch its published URL over HTTPS
  -> return the HTML from the local origin

CmsFrame
  -> loads the local rendered route
  -> measures the iframe document and updates its height
```

Relevant code:

- [`hubspot-cms.ts`](../../src/lib/hubspot-cms.ts): authenticated API calls,
  route cache, slug generation, and fetch of published HTML.
- [`hubspot-pages.ts`](../../src/schemas/hubspot-pages.ts): Zod schemas for
  HubSpot page responses.
- [`blog/page.tsx`](<../../src/app/(pages)/blog/page.tsx>): page listing.
- [`blog/[pageId]/page.tsx`](<../../src/app/(pages)/blog/[pageId]/page.tsx>):
  page metadata and iframe.
- [`rendered/route.ts`](<../../src/app/(pages)/blog/[pageId]/rendered/route.ts>):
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

The in-memory route list is cached for five minutes. Slugs are generated from
page names; if names collide, the page ID is appended to make the route unique.
The cache is process-local, so each server instance maintains its own cache.

## How published HTML reaches the iframe

`getRenderedCmsPage()` first fetches page metadata, checks that the published
URL uses HTTPS, and then requests that public URL as HTML. It does not put the
private app token in the iframe request.

The `/rendered` route:

- Inserts a `<base>` element pointing to the published HubSpot URL so relative
  images, stylesheets, scripts, and links keep resolving correctly.
- Removes the HubSpot theme header and breadcrumbs because the Next.js layout
  already renders its own versions.
- Returns the HTML as `text/html` with `Cache-Control: no-store` and
  `X-Content-Type-Options: nosniff`.

The iframe uses the local `/rendered` route rather than embedding HubSpot's
cross-origin URL directly. This makes `contentDocument` available to
`CmsFrame`, which measures body/document height and observes DOM, resize, load,
and font changes. The iframe has no deprecated `scrolling` attribute; the
component disables internal overflow and adjusts the iframe height instead.

Its `w-screen` and centered positioning let it extend beyond the shared
`.page-body` side padding while leaving that padding unchanged for other pages.

## Troubleshooting

### The iframe stays short or has its own scrollbar

The iframe needs to load the same-origin `/rendered` route for its document to
be measurable. Check the `src` in `CmsFrame` and make sure the route responds
with HTML, not a redirect to the HubSpot domain.

### Relative images or styles are missing

Check that the `<base href>` is set from the final HTTPS HubSpot page URL in
`rendered/route.ts`.

### A page is missing from `/blog`

Check `HUBSPOT_ACCESS_KEY`, its CMS page-read permission, and the server logs.
New pages may take up to five minutes to appear because of the route cache.

### Editor layout looks different from the iframe

The HubSpot theme and the outer Next.js site use separate documents and CSS.
Check the iframe's own response and stylesheet, including its
`prefers-color-scheme` value and HubSpot-generated DnD styles. See
[HubL templates and theme styling](./hubl-and-theme.md#responsive-grid-and-column-styles).

For more API details, see HubSpot's
[CMS pages API reference](https://developers.hubspot.com/docs/api-reference/legacy/cms/pages/website-pages/get-website-pages).
