import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ThemeService } from './theme.service';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import domeTheme from '../../themes/dome/theme.json';

describe('ThemeService', () => {
  let service: ThemeService;
  let http: HttpTestingController;

  const getMetaContent = (property: string) => {
    return document
      .querySelector(`meta[property="${property}"]`)
      ?.getAttribute('content');
  };
  const faviconHref = () => document.querySelector("link[rel*='icon']")?.getAttribute('href');
  const tokensCss = () => document.head.querySelector('style[data-theme-style="tokens"]')?.textContent;

  const applyDome = async () => {
    const applied = service.initializeProviderTheme('DOME');
    http.expectOne('themes/dome/theme.json').flush(domeTheme);
    await applied;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [], providers: [provideTranslateService(), provideRouter([]), provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()] });
    service = TestBed.inject(ThemeService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should apply the built-in theme without asking for it', async () => {
    for (const name of [undefined, '', 'default', 'BAE']) {
      await service.initializeProviderTheme(name);
    }

    expect(service.currentTheme?.id).toBe('bae');
    expect(document.title).toBe('BAE Marketplace');
    expect(faviconHref()).toContain('/assets/themes/bae/bae-logo.svg');
    expect(tokensCss()).toContain('body.theme-bae {');
  });

  it('should read any other theme from its folder', async () => {
    await applyDome();

    expect(service.currentTheme?.id).toBe('dome');
    expect(document.body.classList).toContain('theme-dome');
    expect(document.title).toBe('DOME Marketplace');
    expect(faviconHref()).toBe('/themes/dome/assets/dome_logo.PNG');
    expect(getMetaContent('og:title')).toBe('DOME Marketplace - Dashboard');
    expect(tokensCss()).toContain('body.theme-dome {');
  });

  it('should replace the meta tags and the tokens when the theme changes', async () => {
    await applyDome();
    await service.initializeProviderTheme('bae');

    expect(getMetaContent('og:title')).toBeUndefined();
    expect(document.head.querySelectorAll('[data-theme-style]').length).toBe(1);
  });

  it('should load the stylesheet of a theme', async () => {
    const applied = service.initializeProviderTheme('acme');
    http.expectOne('themes/acme/theme.json').flush({ schemaVersion: 1, id: 'acme', stylesheet: 'theme.css' });
    await new Promise(resolve => setTimeout(resolve));
    const link = document.head.querySelector<HTMLLinkElement>('link[data-theme-style="stylesheet"]')!;
    link.onload!(new Event('load'));
    await applied;

    expect(link.getAttribute('href')).toBe('themes/acme/theme.css');
  });

  it('should keep the built-in theme when a theme cannot be used', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const applied = service.initializeProviderTheme('acme');
    http.expectOne('themes/acme/theme.json').flush('Not found', { status: 404, statusText: 'Not Found' });
    await applied;
    await service.initializeProviderTheme('../secrets');

    expect(service.currentTheme?.id).toBe('bae');
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });
});
