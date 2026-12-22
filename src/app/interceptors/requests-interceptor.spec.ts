import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { PROVIDER_COUNTRY_LIST_URL } from '../models/search-organizations-filters.model';
import { LocalStorageService } from '../services/local-storage.service';
import { RequestInterceptor } from './requests-interceptor';
import { nowEpochSeconds } from 'src/app/shared/date-utils';
import { Component, OnInit, inject } from '@angular/core';
import { Router, provideRouter } from '@angular/router';

@Component({ template: '' })
class LoadsOnInit implements OnInit {
    private http = inject(HttpClient);
    ngOnInit(): void {
        this.http.get(`${environment.BASE_URL}/config/search`).subscribe();
    }
}

describe('RequestInterceptor', () => {
    let http: HttpClient;
    let httpMock: HttpTestingController;

    const loginInfo = {
        id: 'user-1',
        user: 'User One',
        email: 'user@example.org',
        token: 'token-123',
        expire: nowEpochSeconds() + 3600,
        partyId: 'party-1',
        username: 'user-one',
        roles: [] as { name: string }[],
        organizations: [{ id: 'org-1', partyId: 'party-org-1' }],
        logged_as: 'org-1',
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                {
                    provide: LocalStorageService,
                    useValue: {
                        getValidLoginInfo: () => loginInfo,
                        removeLoginInfo: () => { },
                    },
                },
                {
                    provide: HTTP_INTERCEPTORS,
                    useClass: RequestInterceptor,
                    multi: true,
                },
                provideHttpClient(withInterceptorsFromDi()),
                provideHttpClientTesting(),
                provideRouter(['admin-panel/search', 'blog-entry', 'news', 'my-offerings'].map(path => ({ path, component: LoadsOnInit }))),
            ]
        });

        http = TestBed.inject(HttpClient);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('does not attach BAE auth headers to the external provider country list', () => {
        http.get(PROVIDER_COUNTRY_LIST_URL).subscribe();

        const req = httpMock.expectOne(PROVIDER_COUNTRY_LIST_URL);

        expect(req.request.headers.has('Authorization')).toBe(false);
        expect(req.request.headers.has('X-Organization')).toBe(false);

        req.flush({});
    });

    it('keeps attaching BAE auth headers to internal API requests', () => {
        const url = `${environment.BASE_URL}/party/organization`;

        http.get(url).subscribe();

        const req = httpMock.expectOne(url);

        expect(req.request.headers.get('Authorization')).toBe('Bearer token-123');
        expect(req.request.headers.get('X-Organization')).toBe('org-1');

        req.flush([]);
    });

    describe('administration requests from an organization session', () => {
        const organizationOf = async (method: string, path: string, route: string) => {
            await TestBed.inject(Router).navigateByUrl(route);
            const url = `${environment.BASE_URL}${path}`;
            http.request(method, url).subscribe();
            const req = httpMock.expectOne(url);
            req.flush({});
            return req.request.headers.get('X-Organization');
        };

        afterEach(() => { loginInfo.roles = []; });

        it('go as the person when the person is an administrator', async () => {
            loginInfo.roles = [{ name: environment.ADMIN_ROLE }];

            expect(await organizationOf('PATCH', '/config/features', '/admin-panel/search')).toBeNull();
            expect(await organizationOf('GET', '/catalog/catalog?limit=10', '/admin-panel/search')).toBeNull();
            expect(await organizationOf('POST', '/charging/api/assetManagement/assets/uploadJob', '/blog-entry')).toBeNull();
            expect(await organizationOf('DELETE', '/domeblog/1', '/news')).toBeNull();
        });

        it('leave the rest of the requests to the organization', async () => {
            loginInfo.roles = [{ name: environment.ADMIN_ROLE }];

            expect(await organizationOf('GET', '/shoppingCart/item/', '/admin-panel/search')).toBe('org-1');
            expect(await organizationOf('GET', '/configuration', '/admin-panel/search')).toBe('org-1');
            expect(await organizationOf('GET', '/catalog/category', '/my-offerings')).toBe('org-1');
            expect(await organizationOf('GET', '/domeblog', '/news')).toBe('org-1');
        });

        it('stay with the organization when the person is not an administrator', async () => {
            expect(await organizationOf('PATCH', '/config/features', '/admin-panel/search')).toBe('org-1');
        });

        it('go as the person already when a page loads its data as it opens', async () => {
            loginInfo.roles = [{ name: environment.ADMIN_ROLE }];
            const router = TestBed.inject(Router);
            await router.navigateByUrl('/my-offerings');
            const { RouterTestingHarness } = await import('@angular/router/testing');
            const harness = await RouterTestingHarness.create();
            httpMock.match(() => true).forEach(r => r.flush({}));

            await harness.navigateByUrl('/admin-panel/search');

            const req = httpMock.expectOne(`${environment.BASE_URL}/config/search`);
            expect(req.request.headers.has('X-Organization')).toBe(false);
            req.flush({});
        });
    });
});
