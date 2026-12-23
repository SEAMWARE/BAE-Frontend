import { ThemeConfig } from './theme.interfaces';
import { THEME_TOKENS, ThemeToken, ThemeTokenValues, ThemeTokens } from './theme-tokens';

export const THEME_SCHEMA_VERSION = 1;

/** An id is the name of a folder under `themes/`, so it can never lead out of it. */
export const THEME_ID = /^[a-z0-9-]+$/;

// What belongs to the brand of the base theme: another theme does not take it
const OWN_FIELDS = ['displayName', 'browserTitle'] as const;
const OWN_LINKS = ['linkedin', 'youtube', 'twitter'] as const;

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json => value !== null && typeof value === 'object' && !Array.isArray(value);

const check = (condition: boolean, message: string): void => {
  if (!condition) throw new Error(message);
};

const checkOptionalObject = (value: unknown, name: string): void =>
  check(value === undefined || isObject(value), `"${name}" must be an object`);

const checkLinks = (value: unknown, name: string): void =>
  check(value === undefined || (Array.isArray(value) && value.every(isObject)), `"${name}" must be a list of links`);

const readTokens = (value: unknown, mode: string): ThemeTokenValues => {
  checkOptionalObject(value, `tokens.${mode}`);
  const tokens: ThemeTokenValues = {};
  for (const [name, color] of Object.entries((value ?? {}) as Json)) {
    if (!(THEME_TOKENS as readonly string[]).includes(name)) {
      console.warn(`Theme: unknown token "${name}" in tokens.${mode}, ignored`);
    } else if (typeof color !== 'string' || /[;{}<]/.test(color)) {
      console.warn(`Theme: invalid value of the token "${name}" in tokens.${mode}, ignored`);
    } else {
      tokens[name as ThemeToken] = color;
    }
  }
  return tokens;
};

/** Checks what was read from the `theme.json` of the theme `id`; throws when it cannot be used. */
export function parseTheme(data: unknown, id: string): ThemeConfig {
  check(isObject(data), 'theme.json must be an object');
  const theme = data as Json;
  check(theme['schemaVersion'] === THEME_SCHEMA_VERSION, `"schemaVersion" must be ${THEME_SCHEMA_VERSION}`);
  check(theme['id'] === id, `"id" must be "${id}", the name of its folder`);
  for (const name of ['assets', 'links', 'tokens', 'catalogs', 'footer']) checkOptionalObject(theme[name], name);
  const links = (theme['links'] ?? {}) as Json;
  checkLinks(links['headerLinks'], 'links.headerLinks');
  checkLinks(links['footerLinks'], 'links.footerLinks');
  checkLinks(theme['metaTags'], 'metaTags');
  check(theme['stylesheet'] === undefined || typeof theme['stylesheet'] === 'string', '"stylesheet" must be a path');
  check(theme['i18n'] === undefined || Array.isArray(theme['i18n']), '"i18n" must be a list of languages');

  const tokens = (theme['tokens'] ?? {}) as Json;
  return {
    ...theme,
    tokens: { light: readTokens(tokens['light'], 'light'), dark: readTokens(tokens['dark'], 'dark') }
  } as unknown as ThemeConfig;
}

const isRelative = (path: string): boolean => !/^([a-z][a-z0-9+.-]*:|\/)/i.test(path);

/** The relative paths of a theme are relative to its folder. */
export function resolveThemePaths(theme: ThemeConfig): ThemeConfig {
  const resolve = (path: string | undefined): string | undefined =>
    typeof path === 'string' && isRelative(path) ? `themes/${theme.id}/${path}` : path;
  const resolved: ThemeConfig = { ...theme };
  if (theme.assets) {
    resolved.assets = Object.fromEntries(
      Object.entries(theme.assets).map(([name, path]) => [name, resolve(path as string)])
    ) as unknown as ThemeConfig['assets'];
  }
  if (theme.stylesheet) resolved.stylesheet = resolve(theme.stylesheet);
  if (theme.footer?.logoUrl) resolved.footer = { ...theme.footer, logoUrl: resolve(theme.footer.logoUrl) };
  const cards = theme.catalogs?.cards;
  if (cards?.fallbackLogoUrl) {
    resolved.catalogs = { ...theme.catalogs, cards: { ...cards, fallbackLogoUrl: resolve(cards.fallbackLogoUrl) } };
  }
  return resolved;
}

// Objects are merged key by key; anything else, lists included, is replaced
const merge = (base: Json, own: Json): Json => {
  const merged: Json = { ...base };
  for (const [key, value] of Object.entries(own)) {
    const inherited = merged[key];
    merged[key] = isObject(value) && isObject(inherited) ? merge(inherited, value) : value;
  }
  return merged;
};

// The dark values of the base theme give way to anything the theme sets, in light or in dark. The light values of a theme are not
// repeated as dark ones: the application has dark values of its own for some tokens, and they must keep winning
const mergeTokens = (base: ThemeTokens = {}, own: ThemeTokens = {}): ThemeTokens => {
  const inheritedDark = Object.entries(base.dark ?? {}).filter(([name]) => !(name in (own.light ?? {})));
  return {
    light: { ...base.light, ...own.light },
    dark: { ...Object.fromEntries(inheritedDark), ...own.dark }
  };
};

/** What a theme does not declare comes from the base one. */
export function inheritTheme(base: ThemeConfig, theme: ThemeConfig): ThemeConfig {
  const inherited: Json = { ...base };
  for (const field of OWN_FIELDS) delete inherited[field];
  delete inherited['stylesheet'];
  delete inherited['i18n'];
  const links: Json = { ...base.links };
  for (const link of OWN_LINKS) delete links[link];
  inherited['links'] = links;

  const merged = merge(inherited, theme as unknown as Json) as unknown as ThemeConfig;
  return { ...merged, displayName: merged.displayName ?? theme.id, tokens: mergeTokens(base.tokens, theme.tokens) };
}

/** The CSS of the tokens of a theme, scoped to the class the body has while the theme is applied. */
export function themeTokensCss(theme: ThemeConfig): string {
  const rule = (selector: string, tokens: ThemeTokenValues = {}): string => {
    const declarations = Object.entries(tokens).map(([name, value]) => `  --theme-${name}: ${value};`);
    return declarations.length ? `${selector} {\n${declarations.join('\n')}\n}\n` : '';
  };
  const body = `body.theme-${theme.id}`;
  return rule(body, theme.tokens?.light) + rule(`.dark ${body}`, theme.tokens?.dark);
}
