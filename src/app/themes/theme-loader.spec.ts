import { BAE_THEME, THEME_TOKENS, ThemeConfig } from '.';
import { inheritTheme, parseTheme, resolveThemePaths, themeTokensCss } from './theme-loader';
import domeTheme from '../../themes/dome/theme.json';
import exampleTheme from '../../../docs/themes/example/theme.json';
import schema from '../../../docs/themes/theme.schema.json';

const themeFile = (own: Record<string, unknown> = {}) => ({ schemaVersion: 1, id: 'acme', assets: {}, ...own });

describe('theme loader', () => {
  describe('parseTheme', () => {
    it('should accept the themes of the portal', () => {
      expect(parseTheme(domeTheme, 'dome').id).toBe('dome');
      expect(parseTheme(BAE_THEME, 'bae').tokens).toEqual(BAE_THEME.tokens);
    });

    it('should accept the example theme', () => {
      expect(parseTheme(exampleTheme, 'example').id).toBe('example');
    });

    it('should publish in the schema the tokens it accepts', () => {
      expect(Object.keys(schema.$defs.tokens.properties)).toEqual([...THEME_TOKENS]);
    });

    it('should reject what cannot be used', () => {
      expect(() => parseTheme('<!doctype html>', 'acme')).toThrow();
      expect(() => parseTheme(themeFile({ schemaVersion: 2 }), 'acme')).toThrow(/schemaVersion/);
      expect(() => parseTheme(themeFile({ id: 'other' }), 'acme')).toThrow(/id/);
      expect(() => parseTheme(themeFile({ links: { headerLinks: 'none' } }), 'acme')).toThrow(/headerLinks/);
    });

    it('should leave out unknown tokens and values that would break the CSS', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const theme = parseTheme(themeFile({ tokens: { light: { 'primary-50': 'red', 'primry-100': 'blue', 'primary-100': 'red; } body {' } } }), 'acme');

      expect(theme.tokens?.light).toEqual({ 'primary-50': 'red' });
      expect(warn).toHaveBeenCalledTimes(2);
      warn.mockRestore();
    });
  });

  it('should resolve the relative paths against the folder of the theme', () => {
    const theme = resolveThemePaths({
      id: 'acme',
      assets: { logoUrl: 'assets/logo.svg', faviconUrl: '/favicon.ico', jumboBgUrl: 'https://cdn.example/bg.png' },
      stylesheet: 'theme.css'
    });

    expect(theme.assets).toEqual({ logoUrl: 'themes/acme/assets/logo.svg', faviconUrl: '/favicon.ico', jumboBgUrl: 'https://cdn.example/bg.png' });
    expect(theme.stylesheet).toBe('themes/acme/theme.css');
  });

  describe('inheritTheme', () => {
    const base: ThemeConfig = {
      id: 'base',
      displayName: 'Base',
      assets: { logoUrl: 'base.svg', jumboBgUrl: 'base.png' },
      links: { headerLinks: [{ label: 'a' }, { label: 'b' }], marketplaceHomeUrl: '/search', linkedin: 'https://base' },
      tokens: { light: { 'primary-50': 'green', 'header-v2-top-bg': 'darkgreen' }, dark: { 'header-v2-top-bg': 'darkgreen', 'header-v2-text': 'white' } }
    };

    it('should merge objects key by key and replace lists', () => {
      const theme = inheritTheme(base, { id: 'acme', assets: { logoUrl: 'acme.svg' }, links: { headerLinks: [{ label: 'c' }] } });

      expect(theme.assets).toEqual({ logoUrl: 'acme.svg', jumboBgUrl: 'base.png' });
      expect(theme.links?.headerLinks).toEqual([{ label: 'c' }]);
      expect(theme.links?.marketplaceHomeUrl).toBe('/search');
    });

    it('should not take the name nor the social links of the base theme', () => {
      const theme = inheritTheme(base, { id: 'acme', assets: { logoUrl: 'acme.svg' } });

      expect(theme.displayName).toBe('acme');
      expect(theme.links?.linkedin).toBeUndefined();
    });

    it('should let what the theme sets in light win over the dark values of the base, without repeating it as dark', () => {
      const theme = inheritTheme(base, { id: 'acme', assets: { logoUrl: '' }, tokens: { light: { 'header-v2-top-bg': 'orange' } } });

      expect(theme.tokens?.light).toEqual({ 'primary-50': 'green', 'header-v2-top-bg': 'orange' });
      expect(theme.tokens?.dark).toEqual({ 'header-v2-text': 'white' });
    });
  });

  it('should scope the tokens to the class of the theme', () => {
    const css = themeTokensCss({ id: 'acme', assets: { logoUrl: '' }, tokens: { light: { 'primary-50': 'red' }, dark: { 'primary-50': 'blue' } } });

    expect(css).toBe('body.theme-acme {\n  --theme-primary-50: red;\n}\n.dark body.theme-acme {\n  --theme-primary-50: blue;\n}\n');
  });
});
