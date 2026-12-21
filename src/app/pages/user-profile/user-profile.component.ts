import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EventMessageService } from 'src/app/services/event-message.service';
import { LocalStorageService } from 'src/app/services/local-storage.service';
import { lastValueFrom } from 'rxjs';
import { SideNavSection } from 'src/app/shared/side-nav/side-nav.model';
import { environment } from 'src/environments/environment';
import { UserProfilePaths } from './user-profile.paths';
import { SideNavComponent } from '../../shared/side-nav/side-nav.component';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-user-profile',
    templateUrl: './user-profile.component.html',
    styleUrl: './user-profile.component.css',
    imports: [SideNavComponent, RouterOutlet]
})
export class UserProfileComponent {
  private http = inject(HttpClient);
  private localStorage = inject(LocalStorageService);
  private eventMessage = inject(EventMessageService);

  readonly paths = UserProfilePaths;

  /** The sovereignty assessment is of an organization, and its feature has to be on. */
  private get showSovereignty(): boolean {
    const login = this.localStorage.getValidLoginInfo();
    return environment.SOVEREIGNTY_ASSESSMENT_ENABLED === true && !!login && login.logged_as != login.id;
  }

  sections: SideNavSection[] = this.buildSections();

  private buildSections(): SideNavSection[] {
    return [
      {
        items: [
          { label: 'PROFILE._general', routerLink: this.paths.general(), dataCy: 'generalSection' },
          { label: 'PROFILE._bill', routerLink: this.paths.billing(), dataCy: 'billingSection' },
          { label: 'PROFILE._revenue', routerLink: this.paths.revenue(), dataCy: 'revenueSection' },
          ...(this.showSovereignty ? [{ label: 'PROFILE._sovereignty_assessment', routerLink: this.paths.sovereignty(), dataCy: 'sovereigntySection' }] : []),
          { label: 'PROFILE._payment_dashboard', onClick: () => this.getPayment(), dataCy: 'paymentDashboard' },
          { label: 'PROFILE._lear_link', onClick: () => this.getLear(), dataCy: 'learLink' },
        ],
      },
    ];
  }

  constructor() {
    // The role the user acts with decides whether the section is offered
    this.eventMessage.messages$.pipe(takeUntilDestroyed()).subscribe(ev => {
      if (ev.type === 'ChangedSession') this.sections = this.buildSections();
    });
  }

  getPayment() {
    const paymentInfoUrl = `${environment.BASE_URL}/paymentInfo`;

    lastValueFrom(this.http.get<{ providerUrl?: string }>(paymentInfoUrl)).then(data => {
      window.open(data.providerUrl, '_blank');
    }).catch(() => {
    });
  }

  getLear() {
    const url = `${environment.LEAR_URL}`;
    window.open(url, '_blank');
  }
}
