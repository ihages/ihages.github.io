# Portfolio/Testing Environment

## For developers:

This project runs on next.js with page routing.

To run locally, run `npm run dev` on root folder.

Husky has pre-commit rules set up with next lint and prettier to pre-check commits.

Main branch has github-pages workflow automation. Please ensure pages are properly linted and routing works. To test routing, run `npx --no-install next build`.

Branch naming convention: `P#/branch-name`

Feel free to add to the issues list with recommendations and/or bugs.

## For non-developers:

You're probably looking for this: https://ihages.github.io/

## HubSpot CMS

See the [HubSpot CMS developer guide](./docs/hubspot/README.md) for the theme,
HubL templates, React modules, CMS API integration, and iframe rendering flow.
