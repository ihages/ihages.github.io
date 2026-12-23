# HubL templates and theme styling

The HubSpot theme lives in
[`base-theme/src/theme/base-theme/`](../../base-theme/src/theme/base-theme/).
Its templates are HubL, its global theme stylesheet is
[`styles/theme.css`](../../base-theme/src/theme/base-theme/styles/theme.css),
and theme-editor controls are defined in
[`fields.json`](../../base-theme/src/theme/base-theme/fields.json).

## HubL syntax at a glance

- `{{ expression }}` prints a value, for example
  `{{ get_asset_url('../../styles/theme.css') }}`.
- `{% ... %}` runs a HubL tag or control structure, such as `extends`, `block`,
  `dnd_area`, or `dnd_module`.
- `{# ... #}` adds a template comment that is not rendered into the page.

The shared layout in
[`templates/layouts/base.hubl.html`](../../base-theme/src/theme/base-theme/templates/layouts/base.hubl.html)
loads the theme stylesheet, renders the site header and breadcrumbs, and
includes HubSpot's standard header and footer assets. Keep
`standard_header_includes` and `standard_footer_includes`: HubSpot uses these
to provide page functionality and generated styles for editor-configured DnD
settings.

The page template in
[`templates/page.hubl.html`](../../base-theme/src/theme/base-theme/templates/page.hubl.html)
starts with a drag-and-drop area and a default Card module:

```html+hubspot
{% extends "./layouts/base.hubl.html" %}

{% block body %}
  {% dnd_area "main_content", label="Main content" %}
    {% dnd_section %}
      {% dnd_module
        path="../components/modules/Card",
        width=12
      %}
      {% end_dnd_module %}
    {% end_dnd_section %}
  {% end_dnd_area %}
{% endblock body %}
```

This is the default content and structure. Editors can change the page's
sections, columns, and modules in HubSpot.

## DnD sections, columns, and modules

The main HubL building blocks are:

- `dnd_area`: editable area on a page.
- `dnd_section`: a top-level row within an area.
- `dnd_column`: a vertical region inside a section or row.
- `dnd_row`: a nested row inside a column.
- `dnd_module`: a module placed in a section or row.

HubSpot's grid is 12 columns wide. For example, a two-thirds/one-third split is
an 8-column region next to a 4-column region. A coded default with column
padding and vertical alignment can be expressed like this:

```html+hubspot
{% dnd_section %}
  {% dnd_column
    offset=0,
    width=8,
    padding={
      "top": "16px",
      "right": "16px",
      "bottom": "16px",
      "left": "16px"
    },
    vertical_alignment="MIDDLE"
  %}
    {% dnd_row %}
      {% dnd_module path="../components/modules/Card", width=12 %}
      {% end_dnd_module %}
    {% end_dnd_row %}
  {% end_dnd_column %}

  {% dnd_column offset=8, width=4 %}
    {% dnd_row %}
      {% dnd_module path="@hubspot/rich_text", width=12 %}
      {% end_dnd_module %}
    {% end_dnd_row %}
  {% end_dnd_column %}
{% end_dnd_section %}
```

Padding, background color, and vertical alignment can be set as defaults in
HubL and edited in the page editor. HubSpot emits generated classes and CSS for
the saved values on the affected DnD element. Avoid assigning a global
background or padding to every `.dnd-column`; that would override or obscure
editor-specific values.

See the official
[HubL drag-and-drop tags reference](https://developers.hubspot.com/docs/cms/reference/hubl/tags/dnd-areas)
for supported parameters and output markup.

## Responsive grid and column styles

The theme stylesheet targets HubSpot's `.row-fluid` and `.spanN` classes:

- Below `768px`, columns wrap and each span is full width.
- At `768px` and above, the 12-column spans render side by side with a
  responsive gap.
- `.dnd-column` is a flex column so HubSpot's vertical alignment choices can
  take effect.
- Grid spans use `box-sizing: border-box`, keeping editor-set padding inside
  each span's assigned width.

HubSpot applies editor-configured padding and backgrounds through its generated
classes. The shared layout includes `standard_footer_includes`, where HubSpot
places the generated style rules. If a column's padding or color is not visible,
check that the page uses this layout and inspect the generated class and style
block before adding more CSS overrides.

## Theme colors and light/dark preference

The HubSpot theme defines a light palette as its base and switches palette
variables under `@media (prefers-color-scheme: dark)`:

- Light page background: `#ffefef`
- Dark page background: `#12151c`

The selected background on a DnD column is separate from the page background:
HubSpot applies it to that column only. Columns without a selected background
remain transparent and show the theme's current page background.

The Next.js shell has its own palette in
[`src/app/globals.css`](../../src/app/globals.css). Changing that file does not
change the HubSpot iframe's theme, and vice versa.

## Theme editor fields

Theme controls are declared in `fields.json`. The current theme defines a
primary-color field named `brand_color`. Its CSS palette is currently defined
with literal values, so changing that editor field alone does not change the
page colors. To connect it, reference its value from the HubL-enabled theme
stylesheet, for example `{{ theme.brand_color.color }}`. See
[HubSpot theme fields](https://developers.hubspot.com/docs/cms/reference/fields/module-theme-fields)
for field types and value shapes.

The Card module's per-text font pickers are module fields, not theme fields;
they are documented in [React CMS modules](./react-modules.md).

## Test and upload theme changes

From `base-theme/`:

```sh
npm run start
npm run prettier
npm run deploy
```

The dev server previews theme changes locally. `npm run deploy` uploads the
theme project through the HubSpot CLI. Publish the CMS page separately to
confirm that editor-saved content and DnD styles appear in the live page.
