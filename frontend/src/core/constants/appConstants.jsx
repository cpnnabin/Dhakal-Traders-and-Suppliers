/**
 * Central location for all application-wide constants.
 *
 * Holds the backend base URL, API endpoint paths, and local storage keys.
 * Update [baseUrl] to point to your running Node.js Express server.
 */
class AppConstants {
  // Prevent direct instantiation; constants are accessed statically.
  constructor() {
    if (new.target === AppConstants) {
      throw new Error('AppConstants is a static class and cannot be instantiated.');
    }
  }

  /**
   * Base URL of the Node.js Express backend.
   *
   * Empty string means requests are relative to the current origin.
   * In development, Vite proxies `/api` → `http://localhost:5002`.
   * In production, the Express server can serve the built frontend directly.
   */
  static isLocalHost =
    typeof window !== 'undefined' &&
    /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

  static adminUrl = (
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_URL) ||
    (AppConstants.isLocalHost
      ? 'http://localhost:5174'
      : 'https://admin.dhakaltradersandsuppliers.com.np')
  ).replace(/\/+$/, '');

  static baseUrl = (
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
    ''
  ).replace(/\/+$/, '');

  /**
   * POST endpoint for user registration.
   */
  static registerEndpoint = '/api/auth/register';

  /**
   * POST endpoint for user login.
   */
  static loginEndpoint = '/api/auth/login';

  /**
   * GET endpoint for the current user's profile.
   */
  static meEndpoint = '/api/auth/me';

  /**
   * Base endpoint for task CRUD operations.
   */
  static tasksEndpoint = '/api/tasks';

  /**
   * GET endpoint for the Dhakal Traders public website payload.
   */
  static websiteEndpoint = '/api/website';

  /**
   * GET endpoint for public website products.
   */
  static websiteProductsEndpoint = '/api/website/products';

  /**
   * GET endpoint for public website services.
   */
  static websiteServicesEndpoint = '/api/website/services';

  /**
   * GET endpoint for public website gallery items.
   */
  static websiteGalleryEndpoint = '/api/website/gallery';

  /**
   * POST/GET endpoint for website contact messages.
   */
  static websiteContactsEndpoint = '/api/website/contacts';

  /**
   * POST/GET endpoint for website product order/quote inquiries.
   */
  static websiteInquiriesEndpoint = '/api/website/inquiries';

  /**
   * GET/PATCH endpoint for website site settings (branding + about owner).
   */
  static websiteSiteSettingsEndpoint = '/api/website/site-settings';

  /**
   * POST endpoint for uploading a single image file (logo / owner photo / product image).
   */
  static websiteUploadImageEndpoint = '/api/website/upload-image';

  /**
   * Team members endpoint (CRUD + reorder).
   */
  static websiteTeamEndpoint = '/api/website/team';

  /**
   * Product images endpoint (CRUD + primary).
   */
  static productImagesEndpoint = (id) => `/api/inventory/products/${id}/images`;
  static productImageEndpoint = (id, imageId) => `/api/inventory/products/${id}/images/${imageId}`;

  /**
   * Base endpoint for inventory products (public read).
   */
  static inventoryProductsEndpoint = '/api/inventory/products';

  /**
   * POST endpoint for cart checkout (public, no JWT required).
   */
  static inventoryOrdersEndpoint = '/api/inventory/orders';

  /**
   * Base endpoint for inventory categories (protected CRUD).
   */
  static inventoryCategoriesEndpoint = '/api/inventory/categories';

  /**
   * GET endpoint for public dynamic categories (storefront filter pills).
   */
  static inventoryCategoriesPublicEndpoint = '/api/inventory/categories/public';

  /**
   * GET endpoint for cPanel dashboard summary KPIs (protected).
   */
  static inventorySummaryEndpoint = '/api/inventory/summary';

  /**
   * Base endpoint for inventory suppliers (protected).
   */
  static inventorySuppliersEndpoint = '/api/inventory/suppliers';

  /**
   * Base endpoint for inventory customers (protected).
   */
  static inventoryCustomersEndpoint = '/api/inventory/customers';

  /**
   * POST endpoint to preview cart checkout totals & live stock availability.
   */
  static inventoryOrderPreviewEndpoint = '/api/inventory/orders/preview';

  /**
   * localStorage key for persisting the shopping cart.
   */
  static cartKey = 'dhakal_cart';

  /**
   * Base endpoint for CRM endpoints (deals, tags, quick replies, notifications, webhooks).
   */
  static crmEndpoint = '/api/crm';

  /**
   * localStorage key under which the JWT token is stored.
   */
  static tokenKey = 'auth_token';

  /**
   * localStorage key under which the cached user profile is stored.
   */
  static userKey = 'cached_user';

  /**
   * localStorage key under which the Dhakal Traders website language is stored.
   */
  static languageKey = 'dhakal_lang';
}

export default AppConstants;
