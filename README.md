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

## Themes for operators

[docs/themes](docs/themes/README.md) explains how to write a theme without building the portal: the files it needs, every key of
`theme.json`, the colors, the translations and how to deploy it.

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
