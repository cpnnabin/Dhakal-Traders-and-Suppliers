import React from 'react';
import LoginScreen from './presentation/screens/loginScreen.jsx';
import CpanelScreen from './presentation/superadmin/index.jsx';
import { PUBLIC_SITE_URL } from './presentation/routes/appRoutes.jsx';

/**
 * Standalone Admin / Superadmin App (`admin/` on port 5174).
 * Connects directly to the Express + SQLite backend API (`http://localhost:5002`).
 */
export default function AdminApp({
  authViewModel,
  websiteViewModel,
  navigateTo,
  currentRoute,
}) {
  const cleanPath = (currentRoute || '/').split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';

  // Wrap navigateTo so public storefront links jump smoothly to the public website
  const adminNavigate = (target) => {
    const dest = String(target || '/');
    if (/^https?:\/\//i.test(dest)) {
      window.open(dest, '_blank', 'noopener,noreferrer');
      return;
    }
    const isAdminRoute =
      dest === '/' ||
      dest === '/login' ||
      dest.startsWith('/cpanel') ||
      dest.startsWith('/superadmin');
    if (!isAdminRoute) {
      window.open(`${PUBLIC_SITE_URL}${dest.startsWith('/') ? '' : '/'}${dest}`, '_blank', 'noopener,noreferrer');
      return;
    }
    navigateTo(dest);
  };

  if (cleanPath === '/login') {
    return <LoginScreen authViewModel={authViewModel} navigateTo={adminNavigate} />;
  }

  return (
    <CpanelScreen
      websiteViewModel={websiteViewModel}
      authViewModel={authViewModel}
      navigateTo={adminNavigate}
    />
  );
}
