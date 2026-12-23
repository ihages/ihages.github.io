# HubSpot CMS developer guide

This guide covers how this repository builds HubSpot pages, custom React
modules, theme styles, and the Next.js iframe used to display published CMS
pages.

## Start here

- [HubL templates, drag-and-drop layout, and theme styles](./hubl-and-theme.md)
- [Building React CMS modules](./react-modules.md)
- [CMS API, page routes, and iframe rendering](./cms-api-and-iframe.md)

## Quick start

Run the Next.js site from the repository root:

```sh
npm run dev
```

The blog route needs a HubSpot private app token in the server environment as
`HUBSPOT_ACCESS_KEY`. Keep the token out of source control and browser code.
See [CMS API, page routes, and iframe rendering](./cms-api-and-iframe.md) for
the request flow and configuration details.

Run the HubSpot theme development server from `base-theme/`:

```sh
npm run start
```

Upload the theme project from `base-theme/` with:

```sh
npm run deploy
```

HubSpot CLI authentication and project targeting must be configured first.
Uploading theme files does not publish an edited CMS page; publish the page in
HubSpot after making page-content changes.

## Code map

| Area                                     | Source                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------- |
| HubSpot theme project                    | [`base-theme/`](../../base-theme/)                                                          |
| Page template and DnD area               | [`page.hubl.html`](../../base-theme/src/theme/base-theme/templates/page.hubl.html)          |
| Shared HubL layout and standard includes | [`base.hubl.html`](../../base-theme/src/theme/base-theme/templates/layouts/base.hubl.html)  |
| Theme palette and DnD grid styles        | [`theme.css`](../../base-theme/src/theme/base-theme/styles/theme.css)                       |
| Theme editor fields                      | [`fields.json`](../../base-theme/src/theme/base-theme/fields.json)                          |
| Example custom React module              | [`Card/index.tsx`](../../base-theme/src/theme/base-theme/components/modules/Card/index.tsx) |
| CMS API client                           | [`hubspot-cms.ts`](../../src/lib/hubspot-cms.ts)                                            |
| CMS page list                            | [`blog/page.tsx`](<../../src/app/(pages)/blog/page.tsx>)                                    |
| CMS page metadata and iframe             | [`blog/[pageId]/page.tsx`](<../../src/app/(pages)/blog/[pageId]/page.tsx>)                  |
| Same-origin HTML response for the iframe | [`source/route.ts`](../../src/app/api/cms/pages/[pageId]/source/route.ts)                   |
| Iframe sizing and full-width layout      | [`cms-frame.tsx`](../../src/components/cms-frame.tsx)                                       |

## Important distinction

The Next.js site and the HubSpot theme are separate documents with separate
stylesheets. The Next.js shell uses
[`src/app/globals.css`](../../src/app/globals.css); the page inside the iframe
uses the HubSpot theme's `styles/theme.css`. When debugging backgrounds or
color-scheme behavior, inspect the iframe document as well as the outer page.
