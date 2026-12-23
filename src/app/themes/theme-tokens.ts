/** The color tokens a theme can set. Each one is the CSS variable `--theme-<name>`. They are a contract with the operators: do not rename or remove. */
export const THEME_TOKENS = [
  'primary-50', 'primary-100', 'primary-text',
  'secondary-50', 'secondary-100', 'secondary-200', 'secondary-300', 'secondary-400', 'secondary-500',
  'tertiary-50', 'tertiary-100',
  'default-text', 'text-secondary', 'form-hint-text', 'surface-muted',
  'header-v2-top-bg', 'header-v2-glass-bg', 'header-v2-text'
] as const;

export type ThemeToken = (typeof THEME_TOKENS)[number];
export type ThemeTokenValues = Partial<Record<ThemeToken, string>>;

export interface ThemeTokens {
  light?: ThemeTokenValues;
  /** Only what differs in dark mode. */
  dark?: ThemeTokenValues;
}
