import { HttpClient } from '@angular/common/http';
import { TranslateLoader, TranslationObject } from '@ngx-translate/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, filter, map, shareReplay, switchMap, take } from 'rxjs/operators';
import { ThemeService } from './theme.service';
import { BAE_THEME, ThemeConfig } from '../themes';

export class ThemeAwareTranslateLoader implements TranslateLoader {

  private cache = new Map<string, Observable<TranslationObject>>();

  constructor(
    private http: HttpClient,
    private themeService: ThemeService
  ) {}

  public getTranslation(lang: string): Observable<TranslationObject> {
    return this.themeService.currentTheme$.pipe(
      filter(theme => theme !== null),
      take(1),
      switchMap(theme => {
        const themeUrl = this.themeTranslationsUrl(theme!, lang);
        const cacheKey = `${lang}-${theme!.id}`;

        if (this.cache.has(cacheKey)) {
          return this.cache.get(cacheKey)!;
        }

        const common$ = this.http.get<TranslationObject>(`assets/i18n/${lang}.json`);
        const translation$ = themeUrl
          ? forkJoin([
              common$,
              this.http.get<TranslationObject>(themeUrl).pipe(catchError(() => of({} as TranslationObject)))
            ]).pipe(map(([common, own]) => this.deepMerge(common, own)))
          : common$;

        const cached$ = translation$.pipe(shareReplay(1));
        this.cache.set(cacheKey, cached$);
        return cached$;
      })
    );
  }

  // Those of the built-in theme are with the ones of the portal; another theme has them in its folder, when it says so
  private themeTranslationsUrl(theme: ThemeConfig, lang: string): string | null {
    if (theme.id === BAE_THEME.id) return `assets/i18n/themes/${lang}-${theme.id}.json`;
    return theme.i18n?.includes(lang) ? `themes/${theme.id}/i18n/${lang}.json` : null;
  }

  private deepMerge(target: TranslationObject, source: TranslationObject): TranslationObject {
    const output: TranslationObject = { ...target };
    for (const key of Object.keys(source)) {
      const sourceValue = source[key];
      const targetValue = target?.[key];
      output[key] = this.isObject(sourceValue) && this.isObject(targetValue)
        ? this.deepMerge(targetValue, sourceValue)
        : sourceValue;
    }
    return output;
  }

  private isObject(value: unknown): value is TranslationObject {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }
}
