# React CMS modules

The theme's custom React modules are under
[`components/modules/`](../../base-theme/src/theme/base-theme/components/modules/).
The Card module is a working example:

- [`Card/index.tsx`](../../base-theme/src/theme/base-theme/components/modules/Card/index.tsx)
  defines its fields, React output, and module metadata.
- [`Card/styles.module.css`](../../base-theme/src/theme/base-theme/components/modules/Card/styles.module.css)
  contains its scoped styles.

## Module structure

A React CMS module exports:

1. `Component`: renders the module using `fieldValues`.
2. `fields`: describes the fields editors see in HubSpot.
3. `meta`: gives the module its editor label.

Fields are built with components from
`@hubspot/cms-components/fields`, such as `ModuleFields`, `TextField`,
`ImageField`, `LinkField`, and `ChoiceField`. CSS Modules keep module styles
scoped and are imported from the module's stylesheet.

To add a module:

1. Create a folder under `components/modules/`.
2. Add an `index.tsx` exporting `Component`, `fields`, and `meta`.
3. Add a `styles.module.css` for the module's presentation.
4. Add the module to a DnD template with its module path, or select it in the
   HubSpot page editor after uploading the theme.

For richer field definitions, see
[HubSpot's React CMS modules guide](https://developers.hubspot.com/docs/cms/start-building/introduction/react-plus-hubl/modules).

## Card content and font choices

The Card module has editable image, title, subtitle, description, action labels,
and action links. The title, subtitle, and description each have a separate
font dropdown. The curated options are Arial, Georgia, Times New Roman, Verdana,
and Courier New.

Each dropdown stores a stable value such as `georgia`. The component maps that
value to an allowlisted CSS font stack before rendering it. The default is
Times New Roman, and the component falls back to it if an older saved module
instance does not yet contain a font selection.

When adding another font-controlled text item:

1. Add a `ChoiceField` next to the corresponding text field.
2. Add its optional value to the `fieldValues` TypeScript type.
3. Apply the mapped font family to that rendered element.
4. Keep a fallback so existing saved module instances still render.

For broader typography controls, HubSpot's `FontField` is an alternative to a
fixed `ChoiceField` list. See the official
[module and theme fields reference](https://developers.hubspot.com/docs/cms/reference/fields/module-theme-fields).

## Getting Started module and rich text

[`GettingStarted/index.tsx`](../../base-theme/src/theme/base-theme/components/modules/GettingStarted/index.tsx)
shows an image field, a text field, and a rich-text field. The `RichText`
component renders the rich-text value using its `fieldPath`. This is a useful
pattern when editors need formatted content rather than a plain string.

## Keep link behavior intentional

The Card module's `LinkField`s support a limited set of HubSpot link types. The
rendered anchors set `target="_blank"` only when requested and build `rel`
tokens from the editor's no-follow, sponsored, user-generated, and new-tab
options.
