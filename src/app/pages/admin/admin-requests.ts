import { environment } from 'src/environments/environment';
import { AdminPaths } from './admin.paths';

/**
 * The administration is the person's, not their organization's: its requests go without `X-Organization`, or the
 * proxy would check them against the roles of the organization. Only these: the rest of what is sent while an
 * administration page is open (the cart, for one) stays with the session that is active.
 */
const PAGES: readonly { route: string; requests: readonly string[] }[] = [
  {
    route: AdminPaths.root(),
    requests: [
      '/config',
      '/catalog/category',
      '/catalog/catalog',
      '/admin/catalog',
      '/admin/uploadcertificate',
      '/charging/api/orderManagement/notify',
      '/charging/api/assetManagement/assetTypes',
      '/credentialConfigs',
      '/policyTemplates',
    ],
  },
  // The blog editor, which also uploads the images of an entry
  { route: '/blog-entry', requests: ['/domeblog', '/charging/api/assetManagement/assets/uploadJob'] },
];

/** True when `path` is `base` or is under it. */
const isUnder = (path: string, base: string): boolean => path === base || path.startsWith(`${base}/`);

const pathOf = (url: string): string => url.split(/[?#;]/)[0];

export function isAdministrationRequest(method: string, url: string, route: string): boolean {
  const path = pathOf(url.startsWith(environment.BASE_URL) ? url.slice(environment.BASE_URL.length) : url);

  // Only an administrator writes the blog, and entries are also deleted from the public pages
  if (method !== 'GET' && isUnder(path, '/domeblog')) return true;

  return PAGES.some(page => isUnder(pathOf(route), page.route) && page.requests.some(base => isUnder(path, base)));
}
