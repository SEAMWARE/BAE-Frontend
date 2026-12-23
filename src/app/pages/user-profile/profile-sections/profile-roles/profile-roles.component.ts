import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { environment } from 'src/environments/environment';
import { EventMessageService } from 'src/app/services/event-message.service';
import { LocalStorageService } from 'src/app/services/local-storage.service';
import { BadgeComponent } from 'src/app/shared/badge/badge.component';
import { ContentCardComponent } from 'src/app/shared/content-card/content-card.component';
import { IconComponent } from 'src/app/shared/icon/icon.component';
import type { AppIconName } from 'src/app/shared/icon/icons';

interface Role {
  icon: AppIconName;
  /** Translation keys of its name and of what it lets the person do. */
  label: string;
  description: string;
}

interface RoleGroup {
  /** The name of the organization, or nothing for the roles of the user. */
  organization?: string;
  roles: Role[];
  /** Whether the session is acting as this one. */
  current: boolean;
}

/**
 * The roles of the login: those of the user and those in each of their organizations. Only the ones
 * that change what the portal lets them do are listed: a login can carry others that mean nothing here.
 */
@Component({
  selector: 'app-profile-roles',
  templateUrl: './profile-roles.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BadgeComponent, ContentCardComponent, IconComponent, TranslatePipe]
})
export class ProfileRolesComponent {
  private localStorage = inject(LocalStorageService);

  readonly groups = signal<RoleGroup[]>([]);

  constructor() {
    inject(EventMessageService).messages$
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(ev => {
        if (ev.type === 'ChangedSession') this.load();
      });
    this.load();
  }

  private load(): void {
    const login = this.localStorage.getValidLoginInfo();
    if (!login) return;
    // Read on each load: the names of the roles come from the configuration of the proxy.
    const relevant: [string, string, AppIconName][] = [
      [environment.SELLER_ROLE, 'seller', 'tag'],
      [environment.BUYER_ROLE, 'buyer', 'shopping-cart'],
      [environment.ORG_ADMIN_ROLE, 'org_admin', 'building'],
      [environment.ADMIN_ROLE, 'admin', 'shield-check'],
      [environment.CERTIFIER_ROLE, 'certifier', 'certificate'],
    ];
    const known = (roles?: { name: string }[]): Role[] => relevant
      .filter(([name]) => roles?.some(role => role.name === name))
      .map(([, key, icon]) => ({ icon, label: `PROFILE._role_${key}`, description: `PROFILE._role_${key}_description` }));
    this.groups.set([
      { roles: known(login.roles), current: login.logged_as === login.id },
      ...(login.organizations ?? []).map(organization => ({
        organization: organization.name,
        roles: known(organization.roles),
        current: login.logged_as === organization.id,
      })),
    ]);
  }
}
