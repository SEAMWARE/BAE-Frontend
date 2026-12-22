import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthGuard } from 'src/app/guard/auth.guard';
import { LocalStorageService } from 'src/app/services/local-storage.service';
import { environment } from 'src/environments/environment';
import { canManageCategories, canOpenAdminSection } from './admin.access';

describe('admin access from an organization session', () => {
  const auth = (personRoles: string[], orgRoles: string[] = []) => {
    const login = {
      id: 'user-1',
      logged_as: 'org-1',
      roles: personRoles.map(name => ({ name })),
      organizations: [{ id: 'org-1', roles: orgRoles.map(name => ({ name })) }],
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LocalStorageService, useValue: { getValidLoginInfo: () => login } }],
    });
    return TestBed.inject(AuthGuard);
  };

  it('opens every section and manages categories for an administrator', () => {
    const guard = auth([environment.ADMIN_ROLE]);

    expect(canOpenAdminSection(guard, 'email')).toBe(true);
    expect(canOpenAdminSection(guard, 'plugins')).toBe(true);
    expect(canManageCategories(guard)).toBe(true);
  });

  it('keeps the personal-only sections closed to an organization that has the role when the person does not', () => {
    const guard = auth([], [environment.ADMIN_ROLE]);

    expect(canOpenAdminSection(guard, 'features')).toBe(true);
    expect(canOpenAdminSection(guard, 'email')).toBe(false);
    expect(canManageCategories(guard)).toBe(false);
  });
});
