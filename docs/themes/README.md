# Themes

A theme changes the name, logos, links, colors and texts of the portal, and picks some of its layouts. It is a folder of JSON, CSS and
images that the portal reads when it starts. You do not build the portal to add one, and a theme cannot run code.

- [Create a theme](#create-a-theme)
- [Files of a theme](#files-of-a-theme)
- [How the portal loads it](#how-the-portal-loads-it)
- [Keys of theme.json](#keys-of-themejson)
- [Colors](#colors)
- [Texts and translations](#texts-and-translations)
- [When something does not show](#when-something-does-not-show)

## Create a theme

1. Copy [example](example) and give the folder the name of your theme, in lowercase letters, digits and hyphens. This guide uses `acme`.
2. In `theme.json`, set `"id": "acme"`. Delete the `$schema` line, or point it to [theme.schema.json](theme.schema.json) so your editor
   checks the file.
3. In `theme.css`, replace `body.theme-example` with `body.theme-acme`.
4. Change the logo, the colors and the texts.
5. Put the folder where the [proxy](https://github.com/SEAMWARE/business-ecosystem-logic-proxy) can serve it and name it in its
   configuration:

   ```
   BAE_WEB__THEMES_DIR=/opt/themes     # holds /opt/themes/acme/theme.json
   BAE_LP_THEME=acme
   ```

   The [proxy guide](https://github.com/SEAMWARE/business-ecosystem-logic-proxy/blob/master/docs/how-to/themes.md) has the details.

While you work on a theme with `npm start`, copy the folder to `src/themes/acme/` and set the theme in the proxy the portal talks to.
Restart `npm start` if it does not find the new files.

## Files of a theme

```
acme/
  theme.json       required
  theme.css        optional
  i18n/
    en.json        optional
    es.json        optional
  assets/          optional
    logo.svg
    hero.png
```

| File | Required | Read when | Holds |
|---|---|---|---|
| `theme.json` | yes | always | The configuration and the colors. |
| `theme.css` | no | `"stylesheet": "theme.css"` is in `theme.json` | CSS that the colors cannot express, such as fonts. |
| `i18n/<lang>.json` | no | `<lang>` is in the `"i18n"` list of `theme.json` | Texts that differ from those of the portal. |
| `assets/` | no | a path in `theme.json` or `theme.css` points to it | Logos, favicon, backgrounds, fonts. |

A file that is in the folder but not named in `theme.json` is ignored. Only the names `theme.json` and `i18n/<lang>.json` are fixed. The
stylesheet and the assets can have any name.

## How the portal loads it

The proxy sends the name of the theme in `GET /config`, from `BAE_LP_THEME`, `BAE_PORTAL__THEME` or `portal.theme`.

| Name | What happens |
|---|---|
| Empty, `default` or `bae` | The portal uses the theme built into it. It requests no files. |
| Any other | The portal reads `themes/<name>/theme.json`, then the stylesheet and translations that file names. |

The name is lowercased before it is used.

The proxy serves `/themes` from `BAE_WEB__THEMES_DIR` first and then from the themes that ship with the portal (`dome`). A folder of yours
called `dome` replaces the shipped one. A folder called `bae` is ignored, because `bae` is compiled into the portal.

If `theme.json` does not arrive within 5 seconds or is not valid, the portal writes a warning in the browser console and uses `bae`.

Everything under `/themes` is public. Do not put secrets in a theme.

### What a theme inherits

Every theme starts from [bae.theme.json](../../src/app/themes/bae.theme.json) and only needs to declare what differs.

- Objects are merged key by key. A theme that sets `assets.logoUrl` keeps the other assets of `bae`.
- Lists are replaced whole: `headerLinks`, `footerLinks` and `metaTags`.
- These are not inherited: `displayName` (defaults to the `id`), `browserTitle`, `links.linkedin`, `links.youtube`, `links.twitter`,
  `stylesheet`, `i18n` and the texts of `bae`.

So a theme with no `headerLinks` shows the menu of `bae`, and one with `"headerLinks": []` shows none.

### Paths

A relative path is relative to the folder of the theme in `assets.*`, `stylesheet`, `footer.logoUrl` and
`catalogs.cards.fallbackLogoUrl`. A path that starts with `/` or with a scheme such as `https:` is used as it is. Link URLs are never
changed. Inside `theme.css`, `url()` is relative to the CSS file.

## Keys of theme.json

The smallest valid theme is:

```json
{ "schemaVersion": 1, "id": "acme" }
```

### Identity

| Key | What it changes |
|---|---|
| `schemaVersion` | Required. Must be `1`. |
| `id` | Required. Must equal the name of the folder. The portal adds the class `theme-<id>` to `<body>`. |
| `displayName` | Name of the theme. Used as the title of the browser tab when there is no `browserTitle`. |
| `browserTitle` | Title of the browser tab. |
| `stylesheet` | Path of the CSS file of the theme. |
| `i18n` | Languages with a file under `i18n/`, for example `["en", "es"]`. |
| `metaTags` | Tags added to `<head>`. Each needs `content` and either `name` or `property`. |

### assets

| Key | Where it shows | Default (`bae`) |
|---|---|---|
| `logoUrl` | Header, and footer of the `dome` layout when there is no `footer.logoUrl`. | BAE logo |
| `logoDarkUrl` | Replaces `logoUrl` in dark mode, in the same two places. | none, `logoUrl` is used |
| `faviconUrl` | Icon of the browser tab. | BAE logo |
| `jumboBgUrl` | Background of the hero of the `default` landing page. | BAE image |
| `cardDefaultBgUrl` | Background of the featured offerings cards in the `default` landing page. | BAE image |
| `defaultLogoUrl` | Logo of a catalog or organization that has none. | BAE logo |

### links

| Key | What it changes |
|---|---|
| `headerLinks` | Menu of the header. A list of [links](#link). |
| `footerLinks` | Links of the footer: a list of groups, each with a `label` and its `navLinks`. |
| `marketplaceHomeUrl` | Route of the "Marketplace" breadcrumb in the search and catalog pages. Default `/search`. |
| `contactUs` | Route of a "Contact us" button in the header, shown to visitors who are not logged in. No value, no button. |
| `tailoredOfferingGuide` | URL of the help icon in the quote and tender lists. No value, no icon. |
| `linkedin`, `youtube`, `twitter` | URLs of the social icons of the footer. No value, no icon. |

The two footer layouts read `footerLinks` differently:

- `default` shows all the links in one row and ignores the group labels. It adds its own feedback button for users who are logged in.
- `dome` shows one column per group, headed by its `label`. A link whose `label` is exactly `Feedback` opens the feedback form.

#### Link

| Key | What it changes |
|---|---|
| `label` | Required. A translation key such as `HEADER._home`, or plain text. Each label in a list must be different. |
| `url` | Route of the portal, or external URL. |
| `isRouterLink` | `true` for a route of the portal. Without it, the link opens `url` in a new tab. |
| `children` | Header only. Turns the link into a dropdown menu with these links. On small screens they show without the parent. |
| `id` | Id of a dropdown menu. Give one to every link that has `children`. |
| `requiresLogin` | Hides a top-level header link until the user logs in. It has no effect on `children` or in the footer. |
| `environmentName` | Header only. Replaces `url` with the value of this setting of the portal, such as `KNOWLEDGE_BASE_URL`. |

### Layouts and features

| Key | Values | Default | What it changes |
|---|---|---|---|
| `landing.variant` | `default`, `dome` | `default` | Home page. `dome` has its own sections and texts and does not use `jumboBgUrl`. |
| `footer.variant` | `default`, `dome` | `default` | Footer. See [links](#links). |
| `footer.logoUrl` | path | `assets.logoUrl` | Logo of the `dome` footer. The `default` footer has no logo. |
| `catalogs.header` | `default`, `dome` | `default` | Header of the catalogs page. |
| `catalogs.cards.fallbackLogoUrl` | path | `assets.defaultLogoUrl` | Logo of the cards of catalogs that have none. |
| `chatbot.enabled` | boolean | `false` | Shows the chat assistant. |
| `productDetails.showLoginBanner` | boolean | `false` | Invites visitors to join, on the page of an offering. |

A layout that is not in this table needs code in the portal.

### Organization profile

These make the organization form stricter. All are `false` by default.

| Key | When `true` |
|---|---|
| `profile.organization.lockNameAndCountryOnceSet` | The name and the country cannot be changed once saved. |
| `profile.organization.requireWebsite` | The website is required. |
| `profile.organization.inlineAddress` | The postal address is part of the general form, not one of the contact mediums. |
| `profile.organization.requireEmailContact` | The profile asks for an email among the contact mediums. |

### Dashboard help box

`workspace.sellerOfferingsHelp` adds a help box to the side menu of the dashboard. It has `title`, `description` and `actionLabel`, each a
translation key or plain text. No value, no box.

### Accepted but without effect

The schema accepts these keys, and no screen reads them yet: `links.privacyPolicy`, `links.termsOfService`,
`links.footerLinksColsNumber`, `authUrls`, `dashboard.showFeaturedOfferings` and `workspace.offerForm`.

## Colors

`tokens.light` holds the colors of the theme. `tokens.dark` holds only what differs in dark mode. A key is a CSS variable without its
`--theme-` prefix: `primary-100` sets `--theme-primary-100`. Any CSS color works.

```json
"tokens": {
  "light": { "primary-100": "#a8340a", "header-v2-top-bg": "#5a1f0b" },
  "dark":  { "header-v2-top-bg": "#2b1309" }
}
```

| Token | What it colors | Dark value of the portal |
|---|---|---|
| `primary-100` | The main brand color: primary buttons, links, selected items, focus rings, borders. | |
| `primary-50` | The lighter brand color: hover and focus states. | |
| `primary-text` | Text on the brand color. | |
| `secondary-50` | Background of hovered and selected rows and cards. | |
| `secondary-100` | Headings and the dark gradients of hero sections. | |
| `secondary-200` | Borders of cards, neutral buttons and table headers. In dark mode, some backgrounds. | |
| `secondary-300` | In dark mode, inputs and panels. Some buttons and chips. | yes |
| `secondary-400` | Background of table headers. | |
| `secondary-500` | A few texts and dark backgrounds. | |
| `tertiary-50`, `tertiary-100` | Backgrounds and hover states in dark mode. | |
| `default-text` | Main text. | yes |
| `text-secondary` | Secondary text. | yes |
| `form-hint-text` | Hints, placeholders and muted text. | yes |
| `surface-muted` | Muted backgrounds, such as tab bars. | yes |
| `header-v2-top-bg` | Header when the page is at the top. | yes |
| `header-v2-glass-bg` | Header when the page is scrolled. Use a color with transparency. | yes |
| `header-v2-text` | Text of the header. | yes |

For the tokens marked "yes", a value in `tokens.light` does not reach dark mode: the portal keeps its own dark color. Set the token in
`tokens.dark` too if you want yours.

A token the portal does not know, or a value with `;`, `{`, `}` or `<`, is ignored with a warning in the console.

### theme.css

Use it for what tokens cannot say, such as a font or the color of one component. Scope every rule to `body.theme-<id>`:

```css
body.theme-acme {
  --button-primary-bg-hover: #f76707;
}

.dark body.theme-acme {
  --button-primary-bg-hover: #d9480f;
}
```

The stylesheet of the theme loads before the styles of the portal, so a rule needs at least the specificity of `body.theme-<id>` to win.
The component variables, such as `--button-*` or `--table-*`, are listed in [styles.css](../../src/styles.css) and in the README of each
[shared component](../../src/app/shared). They can change between versions of the portal. The tokens of the table above do not change
without a new `schemaVersion`.

## Texts and translations

Labels are translation keys. To change a text or add a key, write a file per language with only what differs from
[src/assets/i18n](../../src/assets/i18n), and list the language in `"i18n"`:

```json
{
  "DASHBOARD": {
    "_header": "Acme Marketplace",
    "_subheader": "Data services for the Acme data space."
  }
}
```

The portal has English (`en`) and Spanish (`es`). A theme cannot add a language.

## When something does not show

| What you see | Look at |
|---|---|
| The whole theme is missing | The proxy log at start-up says if `theme.json` is not where it looks. The browser console says why the file was rejected. |
| The colors apply and `theme.css` does not | `"stylesheet"` in `theme.json`, and the `body.theme-<id>` selectors. |
| A color is right in light mode and not in dark | Set the token in `tokens.dark`. |
| A key shows instead of a text | The language must be in `"i18n"`, and the file must be `i18n/<lang>.json`. |
| An image is broken | The path is relative to the folder of the theme, and file names are case-sensitive on Linux. |
