import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import { NotificationService } from 'src/app/services/notification.service';
import { environment } from 'src/environments/environment';
import { FeaturesConfigComponent } from './features-config.component';

describe('FeaturesConfigComponent', () => {
    beforeEach(() => {
        vi.useFakeTimers({ advanceTimeDelta: 1, shouldAdvanceTime: true });
    });
    afterEach(() => {
        vi.useRealTimers();
    });
    let fixture: ComponentFixture<FeaturesConfigComponent>;
    let component: FeaturesConfigComponent;
    let http: HttpTestingController;
    let originalQuotes: boolean;

    beforeEach(async () => {
        originalQuotes = environment.QUOTES_ENABLED;

        await TestBed.configureTestingModule({
            imports: [FeaturesConfigComponent],
            providers: [provideTranslateService(),
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: NotificationService, useValue: {
                        showSuccess: vi.fn().mockName("NotificationService.showSuccess"),
                        showError: vi.fn().mockName("NotificationService.showError")
                    } },
            ],
            schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();

        fixture = TestBed.createComponent(FeaturesConfigComponent);
        component = fixture.componentInstance;
        http = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        environment.QUOTES_ENABLED = originalQuotes;
        http.verify();
    });

    const patchUrl = `${environment.BASE_URL}/config/features`;
    const load = async (config: Record<string, boolean>) => {
        fixture.detectChanges();
        http.expectOne(`${environment.BASE_URL}/config`).flush(config);
        await vi.advanceTimersByTimeAsync(0);
        fixture.detectChanges();
    };
    const row = (key: string) => fixture.nativeElement.querySelector(`[data-cy="adminFeatureFlag-${key}"]`);
    const toggle = (key: string) => row(key).querySelector('input') as HTMLInputElement;

    it('saves only the switched feature and applies the flags the proxy answers with', async () => {
        await load({ quotesEnabled: false });

        toggle('quotesEnabled').click();
        const req = http.expectOne(r => r.method === 'PATCH' && r.url === patchUrl);
        expect(req.request.body).toEqual({ quotesEnabled: true });
        req.flush({ quotesEnabled: true, purchaseEnabled: true });
        await vi.advanceTimersByTimeAsync(0);

        expect(environment.QUOTES_ENABLED).toBe(true);
        expect(toggle('purchaseEnabled').checked).toBe(true);
    });

    it('marks the row and ignores the other switches until the proxy answers', async () => {
        await load({});

        toggle('quotesEnabled').click();
        fixture.detectChanges();
        expect(row('quotesEnabled').getAttribute('aria-busy')).toBe('true');
        toggle('purchaseEnabled').click();
        expect(toggle('purchaseEnabled').checked).toBe(false);

        http.expectOne(patchUrl).flush({ quotesEnabled: true });
        await vi.advanceTimersByTimeAsync(0);
        fixture.detectChanges();
        expect(row('quotesEnabled').getAttribute('aria-busy')).toBe('false');
    });

    it('puts the switch back when the change cannot be saved', async () => {
        await load({ quotesEnabled: false });

        toggle('quotesEnabled').click();
        http.expectOne(patchUrl).flush({ error: 'no database' }, { status: 500, statusText: 'Server Error' });
        await vi.advanceTimersByTimeAsync(0);

        expect(toggle('quotesEnabled').checked).toBe(false);
        expect(TestBed.inject(NotificationService).showError).toHaveBeenCalled();
    });

    describe('searching the features', () => {
        const shown = () => Array.from(fixture.nativeElement.querySelectorAll('[data-cy^="adminFeatureFlag-"]'))
            .map((el: any) => el.getAttribute('data-cy').replace('adminFeatureFlag-', ''));
        const type = (text: string | null) => {
            component.searchField.setValue(text);
            fixture.detectChanges();
        };

        beforeEach(async () => {
            const translate = TestBed.inject(TranslateService);
            translate.setTranslation('en', {
                ADMIN: { FEATURES: {
                        _quotes_label: 'Presupuestos', _quotes_description: 'Activa los flujos de solicitud de presupuesto.',
                        _purchases_label: 'Compras', _purchases_description: 'Activa el carrito de la compra.',
                    } },
            });
            translate.use('en');
            fixture.detectChanges();
            http.expectOne(`${environment.BASE_URL}/config`).flush({});
            await vi.advanceTimersByTimeAsync(0);
            fixture.detectChanges();
            await vi.runOnlyPendingTimersAsync();
        });

        it('shows every feature until something is typed', () => {
            expect(shown().length).toBe(component.definitions.length);
        });

        it('finds a feature by its name, ignoring case and accents', () => {
            type('PRESUPUESTO');
            expect(shown()).toEqual(['quotesEnabled']);
        });

        it('finds a feature by its description and by its key', () => {
            type('carrito');
            expect(shown()).toEqual(['purchaseEnabled']);
            type('purchaseEnabled');
            expect(shown()).toEqual(['purchaseEnabled']);
        });

        it('needs every word typed to be in the feature', () => {
            type('compras carrito');
            expect(shown()).toEqual(['purchaseEnabled']);
            type('compras presupuesto');
            expect(shown()).toEqual([]);
        });

        it('says so when nothing matches, and shows everything again when cleared', () => {
            type('zzz');
            expect(fixture.nativeElement.querySelector('[data-cy="adminFeaturesNoResults"]')).not.toBeNull();
            type(null);
            expect(fixture.nativeElement.querySelector('[data-cy="adminFeaturesNoResults"]')).toBeNull();
            expect(shown().length).toBe(component.definitions.length);
        });
    });
});
