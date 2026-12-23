# Variables for theme.css

The [colors](README.md#colors) of `theme.json` cover the brand. When one part of the portal needs a color of its own, set its variable in
the `theme.css` of the theme. Most variables follow a color of `theme.json`, so set only what you want to differ.

```css
body.theme-acme {
  --table-header-bg: #5a1f0b;
}

.dark body.theme-acme {
  --table-header-bg: #2b1309;
}
```

The column "Dark" marks the variables with a dark value in the portal. For those, a rule on `body.theme-<id>` alone does not reach dark mode:
add the `.dark` rule too. The others keep your value in both modes, unless the value they follow changes.

These names belong to the current version of the portal and can change between versions. The default values are in
[styles.css](../../src/styles.css).

- [General colors](#general-colors)
- [Status colors](#status-colors)
- [Buttons](#buttons)
- [Cards](#cards)
- [Offering cards](#offering-cards)
- [Offering page](#offering-page)
- [Tables](#tables)
- [Status badges](#status-badges)
- [Alerts](#alerts)
- [Tabs](#tabs)
- [Menus, tooltips and detail panel](#menus-tooltips-and-detail-panel)
- [Text editor and rendered Markdown](#text-editor-and-rendered-markdown)
- [Other](#other)
- [Policy editor](#policy-editor)
- [Scrollbars](#scrollbars)

## General colors

Used all over the portal. Developers reach them through the classes in [theme-tokens.md](../theme-tokens.md).

| Variable | What it colors | Dark |
|---|---|---|
| `--theme-page-bg` | Background of every page | yes |
| `--theme-input-bg` | Background of inputs | yes |
| `--theme-input-border` | Border of inputs | yes |
| `--theme-text-muted` | Muted text. Follows `form-hint-text` | yes |
| `--theme-accent` | Accent color. Follows `primary-100` | yes |
| `--theme-heading` | Headings. Follows `secondary-100` | yes |
| `--theme-skeleton` | Placeholders shown while content loads | yes |
| `--theme-overlay` | Veil behind modals and drawers | yes |
| `--theme-focus-ring` | Ring around the focused element | yes |
| `--theme-primary-hover` | Hovered brand surfaces |  |
| `--theme-primary-active` | Pressed brand surfaces |  |
| `--theme-hero-deep` | Darkest tone of hero gradients |  |
| `--theme-hero-mid` | Middle tone of hero gradients |  |
| `--theme-header-v2-dropdown-text` | Text of the dropdown menus of the header |  |

## Status colors

Errors, confirmations, warnings and notes.

| Variable | What it colors | Dark |
|---|---|---|
| `--theme-danger-text` | Text of errors | yes |
| `--theme-danger-bg` | Background of errors | yes |
| `--theme-danger-border` | Border of errors | yes |
| `--theme-success-text` | Text of confirmations | yes |
| `--theme-success-bg` | Background of confirmations | yes |
| `--theme-success-border` | Border of confirmations | yes |
| `--theme-warning-text` | Text of warnings | yes |
| `--theme-warning-bg` | Background of warnings | yes |
| `--theme-warning-border` | Border of warnings | yes |
| `--theme-info-text` | Text of notes | yes |
| `--theme-info-bg` | Background of notes | yes |
| `--theme-info-border` | Border of notes | yes |
| `--theme-danger-solid` | Solid background of delete buttons |  |
| `--theme-danger-solid-hover` | Hovered background of delete buttons |  |
| `--theme-danger-solid-ring` | Focus ring of delete buttons |  |
| `--theme-success-solid` | Solid background of confirm buttons |  |
| `--theme-success-solid-hover` | Hovered background of confirm buttons |  |
| `--theme-success-solid-ring` | Focus ring of confirm buttons |  |

## Buttons

[app-button](../../src/app/shared/button/README.md).

| Variable | What it colors | Dark |
|---|---|---|
| `--button-primary-bg` | Primary button: background |  |
| `--button-primary-bg-hover` | Primary button: hovered background |  |
| `--button-primary-text` | Primary button: text |  |
| `--button-primary-ring` | Primary button: focus ring |  |
| `--button-secondary-bg` | Secondary button: background | yes |
| `--button-secondary-bg-hover` | Secondary button: hovered background | yes |
| `--button-secondary-text` | Secondary button: text | yes |
| `--button-secondary-border` | Secondary button: border | yes |
| `--button-secondary-ring` | Secondary button: focus ring | yes |
| `--button-danger-bg` | Delete button: background |  |
| `--button-danger-bg-hover` | Delete button: hovered background |  |
| `--button-danger-text` | Delete button: text |  |
| `--button-danger-ring` | Delete button: focus ring |  |
| `--button-link-text` | Button that looks like a link: text | yes |
| `--button-link-text-hover` | Button that looks like a link: hovered text | yes |
| `--button-ghost-text` | Button without background: text |  |
| `--button-ghost-text-hover` | Button without background: hovered text | yes |
| `--button-ghost-bg-hover` | Button without background: hovered background | yes |
| `--button-ghost-ring` | Button without background: focus ring | yes |
| `--button-neutral-text` | Neutral button: text | yes |
| `--button-neutral-border` | Neutral button: border | yes |
| `--button-neutral-bg-hover` | Neutral button: hovered background | yes |
| `--button-neutral-ring` | Neutral button: focus ring | yes |
| `--code-editor-format-text` | "Format" button of the code editor |  |

## Cards

[app-card](../../src/app/shared/card) and [app-item-card](../../src/app/shared/item-card/README.md).

| Variable | What it colors | Dark |
|---|---|---|
| `--card-bg` | Background of cards and floating panels | yes |
| `--card-border` | Border of cards | yes |
| `--card-inset-bg` | Card inside a card | yes |
| `--card-selected-bg` | Selected card: background | yes |
| `--card-selected-border` | Selected card: border | yes |
| `--card-hover-border` | Hovered card: border | yes |

## Offering cards

Cards of offerings in the marketplace, in grid and list.

| Variable | What it colors | Dark |
|---|---|---|
| `--offer-card-border` | Border | yes |
| `--offer-card-image-bg` | Background behind the image | yes |
| `--offer-card-heading-text` | Name of the offering | yes |
| `--offer-card-body-text` | Description | yes |
| `--offer-card-muted-text` | Secondary text | yes |
| `--offer-card-label-text` | Labels | yes |
| `--offer-card-chip-bg` | Background of the chips | yes |
| `--offer-card-free-text` | "Free" price |  |

## Offering page

Page of one offering.

| Variable | What it colors | Dark |
|---|---|---|
| `--product-details-body-text` | Text | yes |
| `--product-details-muted-text` | Secondary text | yes |
| `--product-details-strong-text` | Highlighted text | yes |
| `--product-details-chip-bg` | Chips | yes |
| `--product-details-chip-hover-bg` | Hovered chips | yes |
| `--product-details-placeholder-bg` | Image placeholder | yes |
| `--product-details-border` | Borders | yes |

## Tables

[app-table-input](../../src/app/shared/forms/table-input/README.md).

| Variable | What it colors | Dark |
|---|---|---|
| `--table-bg` | Background | yes |
| `--table-text` | Text | yes |
| `--table-border-color` | Outer border | yes |
| `--table-header-bg` | Header: background | yes |
| `--table-header-text` | Header: text |  |
| `--table-header-hover-bg` | Header: hovered column | yes |
| `--table-row-border-color` | Line between rows | yes |
| `--table-row-hover-bg` | Hovered row | yes |
| `--table-row-selected-bg` | Selected row | yes |
| `--table-cell-button-hover-bg` | Menu button of a row, hovered | yes |
| `--table-empty-text` | Text of an empty table | yes |
| `--table-action-bg` | Action buttons: background |  |
| `--table-action-hover-bg` | Action buttons: hovered background | yes |
| `--table-action-text` | Action buttons: text | yes |
| `--table-action-text-hover` | Action buttons: hovered text | yes |
| `--table-action-focus-ring` | Action buttons: focus ring |  |
| `--table-icon-color` | Icon columns | yes |
| `--table-link-color` | Link columns | yes |
| `--table-selection-accent` | Checkbox or radio of a row |  |
| `--table-selection-bg` | Selection control: background |  |
| `--table-selection-border` | Selection control: border |  |
| `--table-selection-ring` | Selection control: focus ring |  |

## Status badges

Pills with the state of an item. Each state has a dot color, a background and a border.

| Variable | What it colors | Dark |
|---|---|---|
| `--status-badge-solid-base` | Color under a badge that sits on an image |  |
| `--status-badge-success` | Success: dot and text |  |
| `--status-badge-success-bg` | Success: background | yes |
| `--status-badge-success-border` | Success: border | yes |
| `--status-badge-info` | Information: dot and text |  |
| `--status-badge-info-bg` | Information: background | yes |
| `--status-badge-info-border` | Information: border | yes |
| `--status-badge-warning` | Warning: dot and text |  |
| `--status-badge-warning-bg` | Warning: background | yes |
| `--status-badge-warning-border` | Warning: border | yes |
| `--status-badge-danger` | Danger: dot and text |  |
| `--status-badge-danger-bg` | Danger: background | yes |
| `--status-badge-danger-border` | Danger: border | yes |
| `--status-badge-neutral` | Neutral: dot and text |  |
| `--status-badge-neutral-bg` | Neutral: background | yes |
| `--status-badge-neutral-border` | Neutral: border | yes |
| `--badge-plain-bg` | Type and version tags: bg | yes |
| `--badge-plain-border` | Type and version tags: border | yes |
| `--badge-plain-text` | Type and version tags: text | yes |

## Alerts

Inline notices.

| Variable | What it colors | Dark |
|---|---|---|
| `--alert-info-bg` | Info notice: background |  |
| `--alert-info-border` | Info notice: border |  |
| `--alert-info-text` | Info notice: text |  |
| `--alert-danger-bg` | Danger notice: background |  |
| `--alert-danger-border` | Danger notice: border |  |
| `--alert-danger-text` | Danger notice: text |  |
| `--alert-warning-bg` | Warning notice: background |  |
| `--alert-warning-border` | Warning notice: border |  |
| `--alert-warning-text` | Warning notice: text |  |
| `--alert-success-bg` | Success notice: background |  |
| `--alert-success-border` | Success notice: border |  |
| `--alert-success-text` | Success notice: text |  |

## Tabs

[app-tabs](../../src/app/shared/tabs/README.md).

| Variable | What it colors | Dark |
|---|---|---|
| `--tabs-track-bg` | Bar behind the tabs | yes |
| `--tabs-active-bg` | Active tab | yes |
| `--tabs-active-shadow` | Shadow of the active tab | yes |

## Menus, tooltips and detail panel

[app-dropdown-panel](../../src/app/shared/dropdown-panel/README.md) takes its surface from `--card-bg` and `--card-border`.

| Variable | What it colors | Dark |
|---|---|---|
| `--dropdown-item-hover-bg` | Hovered item of a menu | yes |
| `--tooltip-bg` | Tooltip: background | yes |
| `--tooltip-text` | Tooltip: text | yes |
| `--tooltip-shadow` | Tooltip: shadow | yes |
| `--tooltip-card-bg` | Tooltip with a heading: background |  |
| `--tooltip-card-border` | Tooltip with a heading: border |  |
| `--tooltip-card-text` | Tooltip with a heading: text |  |
| `--tooltip-card-heading` | Tooltip with a heading: heading |  |
| `--tooltip-card-heading-bg` | Tooltip with a heading: heading background |  |
| `--dock-bg` | Bottom detail panel: background |  |
| `--dock-border` | Bottom detail panel: border |  |
| `--dock-shadow` | Bottom detail panel: shadow | yes |
| `--dock-handle` | Bottom detail panel: resize handle |  |
| `--dock-handle-active` | Bottom detail panel: resize handle in use |  |

## Text editor and rendered Markdown

| Variable | What it colors | Dark |
|---|---|---|
| `--md-body-bg` | Editor: writing area | yes |
| `--md-toolbar-bg` | Editor: toolbar | yes |
| `--md-toolbar-border` | Editor: borders | yes |
| `--md-toolbar-icon` | Editor: toolbar icons | yes |
| `--md-toolbar-icon-hover-bg` | Editor: hovered icon background | yes |
| `--md-toolbar-icon-hover` | Editor: hovered icon | yes |
| `--markdown-border` | Markdown: borders |  |
| `--markdown-code-bg` | Markdown: background of code |  |
| `--markdown-code-text` | Markdown: text of code |  |
| `--markdown-link` | Markdown: links |  |
| `--markdown-link-hover` | Markdown: hovered links |  |

## Other

| Variable | What it colors | Dark |
|---|---|---|
| `--app-icon-size` | Size of the icons |  |
| `--attachment-drop-border` | Border of the area to drop files |  |
| `--attachment-drop-border-active` | The same while a file is over it |  |

## Policy editor

The editor of policies has its own variables, which already follow those of the portal. Set them on the editor:

```css
body.theme-acme odrl-policy-editor {
  --odrl-font-family: "Acme Sans", sans-serif;
}
```

| Variable | What it sets |
|---|---|
| `--odrl-primary-color` | Main color |
| `--odrl-primary-text-color` | Text on the main color |
| `--odrl-secondary-color` | Second color |
| `--odrl-bg-color` | Background |
| `--odrl-text-color` | Text |
| `--odrl-text-muted` | Muted text |
| `--odrl-card-bg` | Cards |
| `--odrl-input-bg` | Inputs |
| `--odrl-border-color` | Borders |
| `--odrl-section-header-bg` | Section headers |
| `--odrl-success-color` | Success |
| `--odrl-danger-color` | Errors |
| `--odrl-info-color` | Notes |
| `--odrl-font-family` | Font |
| `--odrl-border-radius` | Corner radius |
| `--odrl-card-radius` | Corner radius of cards |

## Scrollbars

These are set on the root of the page, not on `body`. Only one theme is loaded at a time, so no theme class is needed.

```css
:root { --scrollbar-thumb: rgb(90 31 11 / 40%); }
.dark { --scrollbar-thumb: rgb(255 232 217 / 30%); }
```

| Variable | What it colors |
|---|---|
| `--scrollbar-thumb` | The bar you drag |
| `--scrollbar-track` | The channel behind it |
