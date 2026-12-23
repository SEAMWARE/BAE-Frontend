import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideTranslateService } from '@ngx-translate/core';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { FooterComponent } from './footer.component';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
    schemas: [NO_ERRORS_SCHEMA],
    imports: [FooterComponent],
    providers: [provideTranslateService(), provideRouter([]), provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()]
});
    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should swap the logo in dark mode in the dome layout', () => {
    component.variant = 'dome';
    component.logoUrl = 'light.svg';
    component.logoDarkUrl = 'dark.svg';
    (component as unknown as { cdr: { markForCheck(): void } }).cdr.markForCheck();
    fixture.detectChanges();

    const [light, dark] = fixture.nativeElement.querySelectorAll('img[alt="FOOTER._logo_alt"]');
    expect(light.classList).toContain('dark:hidden');
    expect(dark.getAttribute('src')).toBe('dark.svg');
    expect(dark.classList).toContain('dark:block');
  });
});
