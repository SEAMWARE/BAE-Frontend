# BaeFrontend

This project develops the frontend for the BAE Marketplace.

# Application Theming System

## Overview

This section outlines the architecture and usage of the application's dynamic theming system. The system is designed to allow for extensive white-labeling, enabling changes to the application's appearance, branding, and navigation based on a selected theme.

Each theme can configure:
- **Visual Styles**: Colors, fonts, and other CSS properties.
- **Assets**: Logos, background images, and other graphics.
- **Navigation**: Dynamic links in the header and footer.
- **Component Behavior**: Toggling features or sections, like parts of the dashboard.
- **Text and Labels**: Leverages the internationalization (i18n) system for customizable text.

## How It Works

A theme is a folder with data and CSS, never code. The portal reads the name of the theme from `GET /config` before it starts:

- `bae`, or no name: the built-in theme ([bae.theme.json](src/app/themes/bae.theme.json)). Nothing is requested.
- Any other name: `themes/<name>/theme.json` is read. If it is missing or not valid, a warning is logged and `bae` is used.

`ThemeService` sets the class `theme-<id>` on `<body>`, turns the `tokens` of the theme into CSS variables, loads its `stylesheet` and exposes
the configuration as `themeService.currentTheme$`. `dome` is shipped as such a folder, in [src/themes/dome](src/themes/dome).

---

## Using theme colors in templates

Colors in templates must follow the active theme, in light and dark mode. To achieve this:

- Do not use fixed Tailwind colors (`text-gray-900`, `bg-red-50`) or hex values (`text-[#0B1528]`).
- Do not reference CSS variables from templates (`text-[var(--x)]`).
- Use a **role class** that expresses the meaning of the color. It already covers dark mode, so no `dark:` variant is needed.

```html
<h2 class="text-content">Title</h2>
<p class="text-content-muted">Hint</p>
<div class="bg-surface border border-line">…</div>
<span class="text-danger">Error message</span>
```

| Need | Classes |
|---|---|
| Text | `text-content`, `text-content-secondary`, `text-content-muted`, `text-on-primary`, `text-link` |
| Backgrounds | `bg-page`, `bg-surface`, `bg-surface-input`, `bg-surface-muted`, `bg-skeleton`, `bg-overlay` |
| Borders and focus | `border-line`, `border-line-input`, `ring-focus` |
| Status | `text-danger` / `bg-danger-soft` / `border-danger-border`, and the same for `success`, `warning`, `info` |

Token values live in `src/styles.css` (light under `body`, dark under `.dark body`) and are exposed to Tailwind in `src/tailwind.css` (`@theme inline`; there is no `tailwind.config.js` in Tailwind 4). A theme can override any of them in its own block. Colors specific to one component are defined as a class in that component's stylesheet.

Prefer the shared components in `src/app/shared` (`app-button`, `app-card`, `app-item-card`, `app-dropdown-panel`, `app-side-nav`, `app-tabs`, `app-empty-state`, `app-search-input`, `app-view-toggle`, `app-table-input`) over hand-written markup: they already apply these roles and each has its own README.

The complete role list, selection rules and the procedure to add a new role are in [`docs/theme-tokens.md`](docs/theme-tokens.md).

## Creating a New Theme

No build is needed. Copy [docs/themes/example](docs/themes/example), rename the folder and set the same name as `id` and in the
`body.theme-<id>` selectors of its CSS.

```
themes/<id>/
  theme.json     required
  theme.css      optional, named by "stylesheet"
  i18n/en.json   optional, listed in "i18n"
  assets/        logo, favicon, backgrounds, fonts
```

The fields of `theme.json` are described by [theme.schema.json](docs/themes/theme.schema.json). Relative paths in `assets`, `stylesheet`,
`footer.logoUrl` and `catalogs.cards.fallbackLogoUrl` are relative to the folder of the theme. Link URLs are used as they are.

### What a theme inherits

Every theme extends `bae`: objects are merged key by key and lists (`headerLinks`, `footerLinks`, `metaTags`) are replaced. The name, the
browser title, the social links and the texts of `bae` are not inherited. A theme folder called `bae` is ignored.

### Colors

`tokens.light` holds the colors and `tokens.dark` only what differs in dark mode. Each key is a CSS variable without its `--theme-` prefix
(`primary-50` is `--theme-primary-50`); the accepted ones are listed in the schema. Unknown keys are ignored with a warning.

The tokens and the stylesheet are applied before the styles of the application, which therefore win at the same specificity: this is how the
application keeps its dark values.

### Layouts

`landing.variant`, `footer.variant` and `catalogs.header` pick a layout built into the portal (`default` or `dome`). A new layout needs code.

## Using Theme Data in Components
To use theme data (like the logo URL) in a component, inject the and subscribe to the observable. The best practice is to use
the `async` pipe in your template. `ThemeService currentTheme$`

**Example:** `header.component.ts`

``` typescript
import { Component } from '@angular/core';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-header',
  template: `
    @if (themeService.currentTheme$ | async; as theme) {
      <img [src]="theme.assets.logoUrl" alt="Logo">
      <!-- Access other theme properties here -->
    }
  `
})
export class HeaderComponent {
  constructor(public themeService: ThemeService) {}
}
```

## TMForum types

The types of the TMForum APIs are generated from their OpenAPI specs and the app imports them by name from
`src/app/models/tmf/`. See [docs/tmforum-types.md](docs/tmforum-types.md) for how to use them, add one, correct
one and regenerate the files.

## Translations (i18n)

Link labels of a theme are translation keys, such as `HEADER._home`. A theme can add keys or change texts with a file per language under its
`i18n/` folder, holding only what differs from `src/assets/i18n/<lang>.json`, and must list those languages in `"i18n"`.
The texts of `bae` are in `src/assets/i18n/themes/`.

## Deploying a theme

Put the folder of the theme in a directory of the [Business Ecosystem Logic Proxy](https://github.com/SEAMWARE/business-ecosystem-logic-proxy),
name that directory in `BAE_WEB__THEMES_DIR` and the theme in `BAE_LP_THEME`. The proxy serves it under `/themes`, over the themes shipped with
the portal. Everything in it is public.

```yaml
proxy:
  image: <registry>/biz-ecosystem-logic-proxy:<tag>
  volumes:
    - ./themes:/opt/themes   # holds themes/example/theme.json
  environment:
    - BAE_WEB__THEMES_DIR=/opt/themes
    - BAE_LP_THEME=example
```

With `npm start` there is no proxy directory: copy the folder to `src/themes/` while you work on it.
