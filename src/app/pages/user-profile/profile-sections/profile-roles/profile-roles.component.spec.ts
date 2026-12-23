import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { EventMessageService } from 'src/app/services/event-message.service';
import { LocalStorageService } from 'src/app/services/local-storage.service';
import { ProfileRolesComponent } from './profile-roles.component';

describe('ProfileRolesComponent', () => {
  const messages$ = new Subject<{ type: string }>();
  const login = {
    id: 'user',
    logged_as: 'org',
    roles: [{ name: environment.ADMIN_ROLE }, { name: 'OPERATOR' }],
    organizations: [{ id: 'org', name: 'Acme', partyId: 'p', roles: [{ name: environment.BUYER_ROLE }, { name: environment.SELLER_ROLE }] }],
  };
  const role = (key: string) => [`PROFILE._role_${key}`, `PROFILE._role_${key}_description`];
  const [ADMIN, SELLER, BUYER] = ['admin', 'seller', 'buyer'].map(role);
  let fixture: ComponentFixture<ProfileRolesComponent>;

  /** The texts of each group: its title, the mark of the current session and, for each role, its name and what it allows. */
  const groups = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('[data-cy="roleGroup"]'))
    .map(group => {
      const walker = document.createTreeWalker(group, NodeFilter.SHOW_TEXT);
      const texts: string[] = [];
      while (walker.nextNode()) texts.push(walker.currentNode.textContent!.trim());
      return texts.filter(Boolean);
    });

  beforeEach(() => {
    login.logged_as = 'org';
    TestBed.configureTestingModule({
      imports: [ProfileRolesComponent],
      providers: [
        provideTranslateService(),
        { provide: LocalStorageService, useValue: { getValidLoginInfo: () => login } },
        { provide: EventMessageService, useValue: { messages$ } },
      ],
    });
    fixture = TestBed.createComponent(ProfileRolesComponent);
    fixture.detectChanges();
  });

  it('lists the roles that matter here of the user and of each organization, marking the current one', () => {
    expect(groups()).toEqual([['PROFILE._roles_user', ...ADMIN], ['PROFILE._roles_organization', 'PROFILE._roles_current', ...SELLER, ...BUYER]]);
  });

  it('moves the mark when the session changes', () => {
    login.logged_as = 'user';
    messages$.next({ type: 'ChangedSession' });
    fixture.detectChanges();

    expect(groups()).toEqual([['PROFILE._roles_user', 'PROFILE._roles_current', ...ADMIN], ['PROFILE._roles_organization', ...SELLER, ...BUYER]]);
  });
});
