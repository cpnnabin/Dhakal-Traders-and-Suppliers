import React from 'react';

import AppRoutes from './presentation/routes/appRoutes.jsx';
import ProductDetailScreen from './presentation/screens/productDetailScreen.jsx';
import InfoPagesScreen from './presentation/screens/infoPagesScreen.jsx';
import ShopScreen from './presentation/screens/shopScreen.jsx';
import ExtraPagesScreen from './presentation/screens/extraPagesScreen.jsx';
import BlogScreen from './presentation/screens/blogScreen.jsx';
import LocalSeoPagesScreen from './presentation/screens/localSeoPagesScreen.jsx';
import NepaliOnePageScreen from './presentation/screens/nepaliOnePageScreen.jsx';
import AboutPagesScreen from './presentation/screens/aboutPagesScreen.jsx';
import SectionSubPagesScreen from './presentation/screens/sectionSubPagesScreen.jsx';
import SeoHead from './presentation/widgets/seo/seoHead.jsx';

/**
 * Root component of the Task Manager app.
 *
 * Configures the app with client-side routing based on the named route table
 * defined in [AppRoutes].
 */
export default function TaskManagerApp({
  authViewModel,
  taskViewModel,
  websiteViewModel,
  navigateTo,
  currentRoute,
}) {
  const routes = AppRoutes.routes({
    authViewModel,
    taskViewModel,
    websiteViewModel,
    navigateTo,
  });

  const renderWithSeo = (node) => (
    <>
      <SeoHead currentRoute={currentRoute} />
      {node}
    </>
  );

  const cleanPath = (currentRoute || '/').split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';

  if (cleanPath === '/shop' || cleanPath === '/products') {
    return renderWithSeo(
      <ShopScreen
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  if (cleanPath === '/blog' || cleanPath === '/news-events') {
    return renderWithSeo(
      <BlogScreen
        slug={null}
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  const blogMatch = /^\/(?:blog|news-events)\/([a-z0-9-]+)$/i.exec(cleanPath);
  if (blogMatch) {
    return renderWithSeo(
      <BlogScreen
        slug={blogMatch[1].toLowerCase()}
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  const aboutSubMap = {
    '/about-us/introduction': 'introduction',
    '/about-us/history': 'history',
    '/about-us/mission-vision': 'mission-vision',
    '/about-us/chairman': 'chairman',
    '/chairman': 'chairman',
    '/about-us/staff': 'staff',
  };
  if (aboutSubMap[cleanPath]) {
    return renderWithSeo(
      <SectionSubPagesScreen
        section="about"
        subPage={aboutSubMap[cleanPath]}
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  const facilitySubMap = {
    '/facilities/daily-agricultural-supplies': 'daily-agricultural-supplies',
    '/facilities/herb-collection': 'herb-collection',
    '/facilities/timur-trade': 'timur-trade',
    '/facilities/wholesale-transport': 'wholesale-transport',
  };
  if (facilitySubMap[cleanPath]) {
    return renderWithSeo(
      <SectionSubPagesScreen
        section="facilities"
        subPage={facilitySubMap[cleanPath]}
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  const extraPageMap = {
    '/facilities': 'facilities',
    '/gallery': 'gallery',
    '/contact': 'contact',
  };
  if (extraPageMap[cleanPath]) {
    return renderWithSeo(
      <ExtraPagesScreen
        page={extraPageMap[cleanPath]}
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  const localSeoSlugs = ['/timur', '/timur-achar', '/kiwi', '/aalu', '/suntala'];
  if (localSeoSlugs.includes(cleanPath)) {
    return renderWithSeo(
      <LocalSeoPagesScreen
        slug={cleanPath.slice(1)}
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  const infoPageMap = {
    '/about-us': 'about',
    '/programs': 'programs',
    '/admissions': 'admissions',
    '/careers': 'careers',
  };
  if (infoPageMap[cleanPath]) {
    return renderWithSeo(
      <InfoPagesScreen
        page={infoPageMap[cleanPath]}
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  const productMatch = /^\/product\/(\d+)$/.exec(cleanPath);
  if (productMatch) {
    return renderWithSeo(
      <ProductDetailScreen
        productId={Number(productMatch[1])}
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  if (cleanPath === AppRoutes.nepaliOnePage) {
    return renderWithSeo(
      <NepaliOnePageScreen
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  const aboutSlugMap = {
    [AppRoutes.aboutHistory]: 'about-history',
    [AppRoutes.aboutPhilosophy]: 'about-philosophy',
    [AppRoutes.aboutCollectionCenter]: 'about-collection-center',
    [AppRoutes.aboutLeadership]: 'about-leadership',
    [AppRoutes.aboutTeam]: 'about-team',
  };
  if (aboutSlugMap[cleanPath]) {
    return renderWithSeo(
      <AboutPagesScreen
        slug={aboutSlugMap[cleanPath]}
        websiteViewModel={websiteViewModel}
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />,
    );
  }

  const ScreenBuilder = routes[cleanPath] || routes[AppRoutes.dhakal];

  if (!ScreenBuilder) {
    return renderWithSeo(
      <div style={{ padding: 24, textAlign: 'center' }}>
        <p>Page not found</p>
      </div>,
    );
  }

  return renderWithSeo(<ScreenBuilder />);
}

