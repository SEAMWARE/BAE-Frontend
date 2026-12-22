import { ThemeConfig } from './theme.interfaces';
import baeTheme from './bae.theme.json';

export * from './theme.interfaces';
export * from './theme-tokens';

/** The only theme built into the portal: the others extend it, and it is used when one cannot be loaded. */
export const BAE_THEME: ThemeConfig = baeTheme as ThemeConfig;
