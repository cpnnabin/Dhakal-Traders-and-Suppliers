/**
 * Route constants for the standalone Dhakal Traders Admin app (`admin/`).
 * Public website links automatically open the frontend app on port 5173
 * (or `VITE_PUBLIC_SITE_URL` in production).
 */
const IS_LOCAL_HOST =
  typeof window !== 'undefined' &&
  /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

export const PUBLIC_SITE_URL = (
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_PUBLIC_SITE_URL) ||
  (IS_LOCAL_HOST
    ? 'http://localhost:5173'
    : 'https://dhakaltradersandsuppliers.com.np')
).replace(/\/+$/, '');

class AppRoutes {
  constructor() {
    if (new.target === AppRoutes) {
      throw new Error('AppRoutes is a static class and cannot be instantiated.');
    }
  }

  static dhakal = `${PUBLIC_SITE_URL}/`;
  static home = '/';
  static shop = `${PUBLIC_SITE_URL}/shop`;
  static blog = `${PUBLIC_SITE_URL}/blog`;
  static login = '/login';
  static cpanel = '/';
  static superadmin = '/';
  static splash = '/';

  static productDetail(id) {
    return `${PUBLIC_SITE_URL}/product/${id}`;
  }
}

export default AppRoutes;
