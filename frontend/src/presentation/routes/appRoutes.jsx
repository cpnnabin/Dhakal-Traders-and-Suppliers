import React from 'react';

// Lazy imports to avoid circular dependency issues with screens.
import SplashScreen from '../screens/splashScreen.jsx';
import LoginScreen from '../screens/loginScreen.jsx';
import RegisterScreen from '../screens/registerScreen.jsx';
import HomeScreen from '../screens/homeScreen.jsx';
import ProfileScreen from '../screens/profileScreen.jsx';
import DhakalWebsiteScreen from '../screens/dhakalWebsiteScreen.jsx';
import AdminRedirectScreen from '../screens/adminRedirectScreen.jsx';
import ProductDetailScreen from '../screens/productDetailScreen.jsx';
import NepaliOnePageScreen from '../screens/nepaliOnePageScreen.jsx';
import AboutPagesScreen from '../screens/aboutPagesScreen.jsx';

/**
 * Central definition of the app's named routes.
 *
 * Use [AppRoutes.splash], [AppRoutes.login], [AppRoutes.register],
 * [AppRoutes.home], and [AppRoutes.profile] when navigating, rather than
 * hard-coded strings.
 */
class AppRoutes {
  // Prevent direct instantiation; routes are accessed statically.
  constructor() {
    if (new.target === AppRoutes) {
      throw new Error('AppRoutes is a static class and cannot be instantiated.');
    }
  }

  /** Dhakal Traders & Suppliers public website screen (main landing page). */
  static dhakal = '/';

  /** Initial splash / session-check screen for the To-Do app. */
  static splash = '/splash';

  /** Login screen for existing users. */
  static login = '/login';

  /** Registration screen for new users. */
  static register = '/register';

  /** Home / task list screen (requires authentication). */
  static home = '/home';

  /** Profile screen for viewing and editing account details. */
  static profile = '/profile';

  /** Inventory Management cPanel screen (products, stock, buy/sell orders). */
  static cpanel = '/cpanel';

  /** Alias route for the Superadmin (cPanel) dashboard. */
  static superadmin = '/superadmin';

  /** Product detail route helper. */
  static productDetail(id) {
    return `/product/${id}`;
  }

  /** Nepali one-page SEO landing page. */
  static nepaliOnePage = '/nepali-one-page';

  /** Dedicated about-section SEO pages. */
  static aboutHistory = '/about-history';
  static aboutPhilosophy = '/about-philosophy';
  static aboutCollectionCenter = '/about-collection-center';
  static aboutLeadership = '/about-leadership';
  static aboutTeam = '/about-team';

  /**
   * Map of route names to their corresponding component builders.
   * @param {Object} deps - Dependencies injected into each screen.
   * @param {Object} deps.authViewModel - The AuthViewModel instance.
   * @param {Object} deps.taskViewModel - The TaskViewModel instance.
   * @param {Object} deps.websiteViewModel - The WebsiteViewModel instance.
   * @param {Function} deps.navigateTo - Navigation callback.
   * @returns {Object}
   */
  static routes({ authViewModel, taskViewModel, websiteViewModel, navigateTo }) {
    const renderWebsite = () =>
      React.createElement(DhakalWebsiteScreen, {
        websiteViewModel,
        authViewModel,
        navigateTo,
      });

    return {
      [AppRoutes.dhakal]: renderWebsite,
      '/dhakal': renderWebsite,
      [AppRoutes.nepaliOnePage]: () =>
        React.createElement(NepaliOnePageScreen, {
          websiteViewModel,
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.aboutHistory]: () =>
        React.createElement(AboutPagesScreen, {
          slug: 'about-history',
          websiteViewModel,
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.aboutPhilosophy]: () =>
        React.createElement(AboutPagesScreen, {
          slug: 'about-philosophy',
          websiteViewModel,
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.aboutCollectionCenter]: () =>
        React.createElement(AboutPagesScreen, {
          slug: 'about-collection-center',
          websiteViewModel,
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.aboutLeadership]: () =>
        React.createElement(AboutPagesScreen, {
          slug: 'about-leadership',
          websiteViewModel,
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.aboutTeam]: () =>
        React.createElement(AboutPagesScreen, {
          slug: 'about-team',
          websiteViewModel,
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.splash]: () =>
        React.createElement(SplashScreen, { navigateTo }),
      [AppRoutes.login]: () =>
        React.createElement(LoginScreen, {
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.register]: () =>
        React.createElement(RegisterScreen, {
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.home]: () =>
        React.createElement(HomeScreen, {
          taskViewModel,
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.profile]: () =>
        React.createElement(ProfileScreen, {
          authViewModel,
          navigateTo,
        }),
      [AppRoutes.cpanel]: () =>
        React.createElement(AdminRedirectScreen, { navigateTo }),
      [AppRoutes.superadmin]: () =>
        React.createElement(AdminRedirectScreen, { navigateTo }),
    };
  }
}

export default AppRoutes;

