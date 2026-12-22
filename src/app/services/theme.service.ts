import { isPlatformBrowser } from '@angular/common';
import { Injectable, Injector, PLATFORM_ID, Renderer2, RendererFactory2, DOCUMENT, inject } from '@angular/core';
import { TranslateService } from "@ngx-translate/core";
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
import { BAE_THEME, ThemeConfig } from '../themes';
import { THEME_ID, inheritTheme, parseTheme, resolveThemePaths, themeTokensCss } from '../themes/theme-loader';
import { LocalStorageService } from './local-storage.service';

/** Color scheme the user picked - independent from the branding `ThemeConfig` above. */
export enum ThemeMode {
  Light = 'light',
  Dark = 'dark',
  System = 'system',
}

// A theme that does not answer must not keep the portal from starting
const THEME_TIMEOUT_MS = 5000;

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private rendererFactory = inject(RendererFactory2);
  private document = inject<Document>(DOCUMENT);
  private platformId = inject<object>(PLATFORM_ID);
  private injector = inject(Injector);
  private localStorage = inject(LocalStorageService);
  private http = inject(HttpClient);

  private readonly themeStyleAttribute = 'data-theme-style';

  private readonly themeManagedMetaAttribute = 'data-theme-managed-meta';

  private readonly themeModeStorageKey = 'color-theme';
  private renderer: Renderer2;

  private currentThemeSubject: BehaviorSubject<ThemeConfig | null>; // Puede ser null inicialmente
  public currentTheme$: Observable<ThemeConfig | null>;

  private darkMediaQuery?: MediaQueryList;
  private themeModeSubject: BehaviorSubject<ThemeMode>;
  public themeMode$: Observable<ThemeMode>;

  private readonly onSystemColorSchemeChange = (): void => {
    if (this.themeModeSubject.value === ThemeMode.System) {
      this.applyColorScheme(ThemeMode.System);
    }
  };

  constructor() {
    this.renderer = this.rendererFactory.createRenderer(null, null);
    this.currentThemeSubject = new BehaviorSubject<ThemeConfig | null>(null);
    this.currentTheme$ = this.currentThemeSubject.asObservable();

    if (isPlatformBrowser(this.platformId)) {
      this.darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      this.darkMediaQuery.addEventListener('change', this.onSystemColorSchemeChange);
    }

    const initialMode = this.resolveInitialThemeMode();
    this.themeModeSubject = new BehaviorSubject<ThemeMode>(initialMode);
    this.themeMode$ = this.themeModeSubject.asObservable();
    this.applyColorScheme(initialMode);
  }

  private resolveInitialThemeMode(): ThemeMode {
    const stored = this.localStorage.getItem(this.themeModeStorageKey);
    return stored === ThemeMode.Light || stored === ThemeMode.Dark ? stored : ThemeMode.System;
  }

  /** The theme in use right now (null until it is applied). */
  get currentTheme(): ThemeConfig | null {
    return this.currentThemeSubject.value;
  }

  get currentThemeMode(): ThemeMode {
    return this.themeModeSubject.value;
  }

  /**
   * Selects the color scheme (dark, light, or follow the OS setting) and updates the `<html>`
   * element's `dark` class accordingly. Persisted so it survives a reload.
   */
  setThemeMode(mode: ThemeMode): void {
    this.themeModeSubject.next(mode);
    if (mode === ThemeMode.System) {
      this.localStorage.removeItem(this.themeModeStorageKey);
    } else {
      this.localStorage.setItem(this.themeModeStorageKey, mode);
    }
    this.applyColorScheme(mode);
  }

  private prefersDarkColorScheme(): boolean {
    return this.darkMediaQuery?.matches ?? false;
  }

  private applyColorScheme(mode: ThemeMode): void {
    if (!isPlatformBrowser(this.platformId) || !this.document?.documentElement) {
      return;
    }
    const isDark = mode === ThemeMode.Dark || (mode === ThemeMode.System && this.prefersDarkColorScheme());
    const html = this.document.documentElement;
    if (isDark) {
      this.renderer.addClass(html, 'dark');
    } else {
      this.renderer.removeClass(html, 'dark');
    }
  }

  private applyThemeClassToBody(themeName: string, oldThemeName?: string): void {
    if (isPlatformBrowser(this.platformId) && this.document?.body) {
      const body = this.document.body;
      if (oldThemeName && oldThemeName !== themeName) { // Solo remover si es diferente
        this.renderer.removeClass(body, `theme-${oldThemeName.toLowerCase()}`);
      }
      this.renderer.addClass(body, `theme-${themeName.toLowerCase()}`);
    }
  }

  private applyThemeBrowserMetadata(theme: ThemeConfig): void {
    if (!isPlatformBrowser(this.platformId) || !this.document) {
      return;
    }

    const browserTitle = theme.browserTitle || theme.displayName;
    if (browserTitle) {
      this.document.title = browserTitle;
    }

    this.applyThemeMetaTags(theme);

    const faviconUrl = theme.assets?.faviconUrl;
    if (!faviconUrl) {
      return;
    }

    const normalizedFaviconUrl = /^([a-z][a-z0-9+.-]*:|\/)/i.test(faviconUrl) ? faviconUrl : `/${faviconUrl}`;
    let favicon = this.document.querySelector("link[rel*='icon']") as HTMLLinkElement | null;

    if (!favicon && this.document.head) {
      favicon = this.renderer.createElement('link');
      this.renderer.setAttribute(favicon, 'rel', 'icon');
      this.renderer.appendChild(this.document.head, favicon);
    }

    if (favicon) {
      this.renderer.setAttribute(favicon, 'href', normalizedFaviconUrl);
    }
  }

  private applyThemeMetaTags(theme: ThemeConfig): void {
    const head = this.document.head;
    if (!head) {
      return;
    }

    head
      .querySelectorAll(`meta[${this.themeManagedMetaAttribute}="true"]`)
      .forEach((tag) => this.renderer.removeChild(head, tag));

    if (!theme.metaTags?.length) {
      return;
    }

    theme.metaTags.forEach((tagConfig) => {
      if (!tagConfig.content || (!tagConfig.name && !tagConfig.property)) {
        return;
      }

      const metaTag = this.renderer.createElement('meta');
      this.renderer.setAttribute(metaTag, this.themeManagedMetaAttribute, 'true');
      this.renderer.setAttribute(metaTag, 'content', tagConfig.content);

      if (tagConfig.name) {
        this.renderer.setAttribute(metaTag, 'name', tagConfig.name);
      }

      if (tagConfig.property) {
        this.renderer.setAttribute(metaTag, 'property', tagConfig.property);
      }

      this.renderer.appendChild(head, metaTag);
    });
  }

  /**
   * Applies the theme the deployment names, before the application starts. `bae` is built in; any other is read from `themes/<id>/`,
   * and when it cannot be used the portal keeps `bae`.
   */
  async initializeProviderTheme(providerThemeName?: string): Promise<void> {
    const theme = await this.loadTheme((providerThemeName ?? '').trim().toLowerCase());
    const stylesheetLoaded = this.applyThemeStyles(theme);
    this.applyTheme(theme);
    await stylesheetLoaded;
  }

  private async loadTheme(id: string): Promise<ThemeConfig> {
    if (!id || id === 'default' || id === BAE_THEME.id) {
      return BAE_THEME;
    }
    try {
      if (!THEME_ID.test(id)) {
        throw new Error('A theme id has only lowercase letters, digits and hyphens');
      }
      const data = await firstValueFrom(this.http.get<unknown>(`themes/${id}/theme.json`).pipe(timeout(THEME_TIMEOUT_MS)));
      return inheritTheme(BAE_THEME, resolveThemePaths(parseTheme(data, id)));
    } catch (error) {
      console.warn(`ThemeService: the theme "${id}" cannot be used, "${BAE_THEME.id}" is used instead`, error);
      return BAE_THEME;
    }
  }

  // The tokens and the stylesheet go before the styles of the application, which win over them at the same specificity: its
  // dark values rely on it
  private applyThemeStyles(theme: ThemeConfig): Promise<void> {
    const head = this.document.head;
    if (!isPlatformBrowser(this.platformId) || !head) {
      return Promise.resolve();
    }
    head.querySelectorAll(`[${this.themeStyleAttribute}]`).forEach((element) => this.renderer.removeChild(head, element));
    const before = head.querySelector('style, link[rel="stylesheet"]');

    const style = this.renderer.createElement('style') as HTMLStyleElement;
    this.renderer.setAttribute(style, this.themeStyleAttribute, 'tokens');
    style.textContent = themeTokensCss(theme);
    head.insertBefore(style, before);

    if (!theme.stylesheet) {
      return Promise.resolve();
    }
    const link = this.renderer.createElement('link') as HTMLLinkElement;
    this.renderer.setAttribute(link, this.themeStyleAttribute, 'stylesheet');
    this.renderer.setAttribute(link, 'rel', 'stylesheet');
    const loaded = new Promise<void>((done) => {
      const timer = setTimeout(done, THEME_TIMEOUT_MS);
      link.onload = link.onerror = () => {
        clearTimeout(timer);
        done();
      };
    });
    this.renderer.setAttribute(link, 'href', theme.stylesheet);
    head.insertBefore(link, before);
    return loaded;
  }

  private applyTheme(theme: ThemeConfig): void {
    const oldTheme = this.currentThemeSubject.value;
    this.applyThemeClassToBody(theme.id, oldTheme?.id);
    this.applyThemeBrowserMetadata(theme);
    this.currentThemeSubject.next(theme);

    try {
      const translateService = this.injector.get(TranslateService);
      const currentLang = translateService.getCurrentLang();
      if (currentLang) {
        translateService.reloadLang(currentLang);
      }
    } catch (e) {
      console.error('ThemeService: TranslateService is not available', e);
    }
  }

  /**
   * Obtiene la configuración completa del tema actualmente activo.
   * @returns La configuración del tema actual, o null si no se ha inicializado.
   */
  getCurrentThemeConfig(): ThemeConfig | null {
    return this.currentThemeSubject.value;
  }
}
