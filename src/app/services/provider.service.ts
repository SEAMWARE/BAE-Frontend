import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { EMPTY, Observable, catchError, expand, lastValueFrom, map, of, reduce } from 'rxjs';
import { environment } from '../../environments/environment';
import { PageResult } from '../models/pagination.model';
import {
  PROVIDER_COUNTRY_LIST_URL,
  ProviderCountryListResponse,
  ProviderCountryOption,
  SearchOrganizationsFilters,
  parseProviderCountryList,
} from '../models/search-organizations-filters.model';

export interface Provider {
  id?: string;
  href?: string;
  tradingName?: string;
  partyCharacteristic?: {
    name?: string;
    value?: string;
  }[];
  externalReference?: {
    externalReferenceType?: string;
    name?: string;
  }[];
}

/** What the CORS proxy answers when the party API is called through it: the real answer as text. */
interface CorsProxyResponse {
  contents: string;
}

/** A list that the search backend sends as is, or wrapped in `data`. */
type ListOrWrapped<T> = T[] | { data?: T[] };

@Injectable({
  providedIn: 'root'
})
export class ProviderService {
  private http = inject(HttpClient);
  private readonly endpoint = `${environment.BASE_URL}/party/organization`;

  /** Organizations with launched offerings, for the providers directory. `keyword` needs the
   * proxy's search engine (the party API has no name regex to fall back on). */
  async getProviderDirectoryPage(params: { offset: number; limit: number; keyword?: string; sort?: string }): Promise<PageResult<Provider>> {
    let httpParams = new HttpParams()
      .set('offset', params.offset.toString())
      .set('limit', params.limit.toString())
      .set('lifecycleStatus', 'Launched');
    if (params.keyword) {
      httpParams = httpParams.set('keyword', params.keyword);
    }
    if (params.sort) {
      httpParams = httpParams.set('sort', params.sort);
    }
    const response = await lastValueFrom(this.http.get<Provider[]>(this.endpoint, { params: httpParams, observe: 'response' }));
    const items = Array.isArray(response.body) ? response.body : [];
    return { items, total: Number(response.headers.get('X-Total-Count') ?? items.length) };
  }

  getProvidersForTender(): Observable<Provider[]> {
    const targetUrl = this.endpoint;

    // Use CORS proxy if calling external DOME API directly
    const isExternalUrl = targetUrl.startsWith('https://');
    const url = isExternalUrl ? `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}` : targetUrl;

    return this.http.get<Provider[] | CorsProxyResponse>(url).pipe(
      map(response => {
        // Parse CORS proxy response if used
        const data = isExternalUrl ? JSON.parse((response as CorsProxyResponse).contents) : response;
        return Array.isArray(data) ? data : [];
      }),
      catchError((error) => {
        console.warn('Providers for tender API failed:', error);
        return of([]);
      })
    );
  }


  getProvidersForTenderNew(filters: SearchOrganizationsFilters): Observable<Provider[]> {
    // search-bck is a Spring Data (Pageable) backend: it paginates with `page` (a
    // 0-indexed page number) + `size`. It IGNORES `offset`/`from` — verified against
    // DEV — which is why the previous offset-based loop re-fetched page 0 forever.
    const PAGE_SIZE = 100;
    // Hard safety cap so a backend regression (e.g. paging silently breaking again)
    // can never storm the cluster. 100 pages * 100 = 10k providers, far beyond any real list.
    const MAX_PAGES = 100;
    // Strip any ?size=N the endpoint URL may already have (e.g. the ?size=1000 k8s workaround)
    const baseUrl = this.buildBackendUrl(environment.searchOrganizationsEndpoint).split('?')[0];

    const fetchPage = (page: number): Observable<{ items: Provider[]; page: number }> =>
      this.http.post<ListOrWrapped<Provider>>(`${baseUrl}?page=${page}&size=${PAGE_SIZE}`, filters).pipe(
        map(response => {
          const items: Provider[] = Array.isArray(response) ? response :
            (response?.data && Array.isArray(response.data) ? response.data : []);
          return { items, page };
        })
      );

    // Walk pages until one comes back shorter than a full page (the last page), or the
    // safety cap is reached, then flatten everything into a single Provider[].
    return fetchPage(0).pipe(
      expand(({ items, page }) =>
        items.length < PAGE_SIZE || page + 1 >= MAX_PAGES ? EMPTY : fetchPage(page + 1)
      ),
      reduce((acc: Provider[], { items }) => acc.concat(items), [])
    );
    // No catchError here — callers must handle HTTP errors themselves so they can
    // distinguish a genuine empty search result from a failed request.
  }

  getProviderCountryOptions(locale = 'en'): Observable<ProviderCountryOption[]> {
    const url = environment.providerCountriesUrl || PROVIDER_COUNTRY_LIST_URL;

    return this.http.get<ProviderCountryListResponse>(url).pipe(
      map(response => parseProviderCountryList(response, locale)),
      catchError(err => {
        console.warn('Provider country list failed:', err);
        return of<ProviderCountryOption[]>([]);
      })
    );
  }

  private buildBackendUrl(endpoint: string): string {
    if (/^https?:\/\//i.test(endpoint)) {
      return endpoint;
    }

    const baseUrl = environment.BASE_URL.replace(/\/+$/, '');
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${baseUrl}${path}`;
  }

}

