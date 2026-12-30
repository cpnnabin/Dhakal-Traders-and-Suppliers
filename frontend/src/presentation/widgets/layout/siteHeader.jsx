import React, { useEffect, useState } from 'react';
import dhakalLogo from '../../../assets/dhakal-logo.png';
import AppConstants from '../../../core/constants/appConstants.jsx';

/**
 * GSS-inspired 80px crisp white header with single-row navigation,
 * live Cart button, rounded-full deep-navy `Menu` slide-over drawer,
 * and non-overlapping floating chrome.
 */
export default function SiteHeader({
  brand,
  lang,
  onChangeLang,
  navigateTo,
  cartCount = 0,
  onOpenCart,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [showFab, setShowFab] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = (ne, en) => (lang === 'en' ? en : ne);

  const navItems = [
    { href: '/', label: t('गृहपृष्ठ', 'Home') },
    {
      href: '/about-us',
      label: t('हाम्रो बारेमा', 'About Us'),
      children: [
        { href: '/about-us/introduction', label: t('परिचय', 'Introduction') },
        { href: '/about-us/history', label: t('हाम्रो इतिहास', 'Our History') },
        { href: '/about-us/mission-vision', label: t('मिशन र दृष्टि', 'Mission & Vision') },
        { href: '/chairman', label: t('प्रोप्राइटरको सन्देश', 'Message from Proprietor') },
        { href: '/about-us/staff', label: t('हाम्रो टोली', 'Our Staff') },
      ],
    },
    {
      href: '/news-events',
      label: t('समाचार र कार्यक्रम', 'News & Events'),
      children: [
        { href: '/news-events', label: t('सबै समाचार र कार्यक्रम', 'All News & Events') },
        { href: '/timur', label: t('सल्यानी टिमुर गाइड', 'Salyan Timbur Guide') },
        { href: '/timur-achar', label: t('टिमुरको अचार', 'Timbur ko Aachar') },
        { href: '/news-events/bathan-kiwi-farming', label: t('बथान किवी रिपोर्ट', 'Bathan Kiwi Report') },
        { href: '/news-events/salyani-ginger-guide', label: t('सल्यानी अदुवा गाइड', 'Salyani Ginger Guide') },
      ],
    },
    {
      href: '/facilities',
      label: t('सुविधाहरू', 'Facilities'),
      children: [
        { href: '/facilities/daily-agricultural-supplies', label: t('दैनिक तथा कृषि सामग्री', 'Daily & Agricultural Supplies') },
        { href: '/facilities/herb-collection', label: t('जडीबुटी संकलन', 'Herb Collection') },
        { href: '/facilities/timur-trade', label: t('टिमुर व्यापार', 'Timur Trade') },
        { href: '/facilities/wholesale-transport', label: t('थोक तथा ढुवानी', 'Wholesale & Transport') },
      ],
    },
    {
      href: '/shop',
      label: t('पसल / स्टोर', 'Shop'),
      children: [
        { href: '/shop', label: t('सबै उत्पादन स्टोर', 'All Products') },
        { href: '/timur', label: t('सल्यानी टिमुर', 'Salyan Timbur') },
        { href: '/kiwi', label: t('बथान कीवी', 'Salyan Kiwi') },
        { href: '/aalu', label: t('बथान–बागचौरको आलु', 'Salyan Aalu') },
        { href: '/suntala', label: t('सल्यानको सुन्तला', 'Bagchaur Suntala') },
      ],
    },
    {
      href: '/contact',
      label: t('सम्पर्क', 'Contact'),
      children: [
        { href: '/contact', label: t('सम्पर्क र नक्सा', 'Contact & Map') },
        { href: '/admissions#procedure', label: t('अर्डर प्रक्रिया', 'Order Procedure') },
        { href: '/gallery', label: t('फोटो र भिडियो ग्यालेरी', 'Media Gallery') },
      ],
    },
  ];

  const handleLink = (e, href) => {
    e.preventDefault();
    setDrawerOpen(false);
    if (href.startsWith('/#')) {
      const id = href.slice(2);
      if (navigateTo) navigateTo('/');
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 90);
      return;
    }
    if (navigateTo) navigateTo(href);
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      const docHeight = document.documentElement.scrollHeight;
      const nearFooter = y + window.innerHeight > docHeight - 260;
      setShowFab(y > 420 && !nearFooter);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <>
      <header className={`gss-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="gss-header-inner">
          <a href="#top" className="gss-brand" aria-label={brand.nameEn}>
            <img src={brand.logoUrl || dhakalLogo} alt={brand.shortEn} />
            <span className="gss-brand-text">
              <span className="gss-brand-name">
                {t(brand.shortNe, brand.shortEn)}
              </span>
              <span className="gss-brand-sub">
                {t('सल्यान · वि.सं. २०६२', 'Salyan · Est. 2062')}
              </span>
            </span>
          </a>

          <nav className="gss-nav" aria-label="Primary navigation">
            {navItems.map((item) =>
              item.children ? (
                <div key={item.href} className="gss-nav-group">
                  <a
                    href={item.href}
                    className="gss-nav-link"
                    onClick={(e) => handleLink(e, item.href)}
                  >
                    {item.label} <span className="gss-caret" aria-hidden="true">⌄</span>
                  </a>
                  <div className="gss-dropdown">
                    {item.children.map((ch) => (
                      <a
                        key={ch.href}
                        href={ch.href}
                        onClick={(e) => handleLink(e, ch.href)}
                      >
                        {ch.label}
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  className="gss-nav-link"
                  onClick={(e) => handleLink(e, item.href)}
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>

          <div className="gss-header-right">
            <div className="gss-lang" role="group" aria-label="Language">
              <button
                type="button"
                className={lang === 'ne' ? 'is-active' : ''}
                onClick={() => onChangeLang('ne')}
              >
                ने
              </button>
              <button
                type="button"
                className={lang === 'en' ? 'is-active' : ''}
                onClick={() => onChangeLang('en')}
              >
                EN
              </button>
            </div>

            {onOpenCart && (
              <button
                type="button"
                className="gss-cart-pill"
                onClick={onOpenCart}
                aria-label={t('कार्ट खोल्नुहोस्', 'Open shopping cart')}
              >
                <span aria-hidden="true">🛒</span>
                <span className="gss-cart-pill-label">{t('कार्ट', 'Cart')}</span>
                <span className="gss-cart-badge">{cartCount}</span>
              </button>
            )}

            <button
              type="button"
              className="gss-menu-pill"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-label="Open menu"
            >
              <span>☰</span>
              <span className="gss-menu-label">{t('मेनु', 'Menu')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Right-edge vertical Quick Inquiry tab */}
      <button
        type="button"
        className="gss-edge-tab"
        aria-label={t('सम्पर्क', 'Quick Inquiry')}
        onClick={() =>
          document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })
        }
      >
        <span style={{ writingMode: 'horizontal-tb', fontSize: 15 }} aria-hidden="true">
          🔔
        </span>
        <span>{t('सूचना', 'INQUIRY')}</span>
      </button>

      {/* Floating CTA pill — hidden on Hero & near Footer to avoid overlap */}
      {showFab && (
        <a href="#contact" className="gss-fab" aria-label={t('सोधपुछ गर्नुहोस्', 'Inquire Now')}>
          <span aria-hidden="true">💬</span>
          <span className="gss-fab-label">{t('सोधपुछ गर्नुहोस्', 'Inquire Now')}</span>
        </a>
      )}

      {/* Slide-over Site Menu Drawer */}
      {drawerOpen && (
        <div
          className="gss-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Site Menu"
          onClick={() => setDrawerOpen(false)}
        >
          <div className="gss-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="gss-drawer-head">
              <strong>{t(brand.shortNe, brand.shortEn)}</strong>
              <button
                type="button"
                className="gss-drawer-close"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="gss-drawer-lang" role="group" aria-label="Language switcher">
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b' }}>{t('भाषा:', 'Language:')}</span>
              <div className="gss-lang" style={{ display: 'inline-flex' }}>
                <button
                  type="button"
                  className={lang === 'ne' ? 'is-active' : ''}
                  onClick={() => onChangeLang('ne')}
                >
                  नेपाली (ने)
                </button>
                <button
                  type="button"
                  className={lang === 'en' ? 'is-active' : ''}
                  onClick={() => onChangeLang('en')}
                >
                  English (EN)
                </button>
              </div>
            </div>

            <div className="gss-drawer-links">
              <a href="/" onClick={(e) => handleLink(e, '/')}>{t('गृहपृष्ठ', 'Home')}</a>
              <a href="/about-us/introduction" onClick={(e) => handleLink(e, '/about-us/introduction')}>{t('हाम्रो बारेमा · परिचय', 'About Us · Introduction')}</a>
              <a href="/about-us/history" onClick={(e) => handleLink(e, '/about-us/history')}>{t('हाम्रो इतिहास', 'Our History')}</a>
              <a href="/about-us/mission-vision" onClick={(e) => handleLink(e, '/about-us/mission-vision')}>{t('मिशन र दृष्टि', 'Mission & Vision')}</a>
              <a href="/chairman" onClick={(e) => handleLink(e, '/chairman')}>{t('प्रोप्राइटरको सन्देश', 'Message from Proprietor')}</a>
              <a href="/about-us/staff" onClick={(e) => handleLink(e, '/about-us/staff')}>{t('हाम्रो टोली', 'Our Staff')}</a>
              <a href="/news-events" onClick={(e) => handleLink(e, '/news-events')}>{t('समाचार र कार्यक्रम', 'News & Events')}</a>
              <a href="/facilities/daily-agricultural-supplies" onClick={(e) => handleLink(e, '/facilities/daily-agricultural-supplies')}>{t('सुविधा · दैनिक तथा कृषि सामग्री', 'Facilities · Daily & Agri Supplies')}</a>
              <a href="/facilities/herb-collection" onClick={(e) => handleLink(e, '/facilities/herb-collection')}>{t('सुविधा · जडीबुटी संकलन', 'Facilities · Herb Collection')}</a>
              <a href="/facilities/timur-trade" onClick={(e) => handleLink(e, '/facilities/timur-trade')}>{t('सुविधा · टिमुर व्यापार', 'Facilities · Timur Trade')}</a>
              <a href="/facilities/wholesale-transport" onClick={(e) => handleLink(e, '/facilities/wholesale-transport')}>{t('सुविधा · थोक तथा ढुवानी', 'Facilities · Wholesale & Transport')}</a>
              <a href="/shop" onClick={(e) => handleLink(e, '/shop')}>{t('पसल / अनलाइन स्टोर', 'Shop')}</a>
              <a href="/gallery" onClick={(e) => handleLink(e, '/gallery')}>{t('फोटो र भिडियो ग्यालेरी', 'Media Gallery')}</a>
              <a href="/contact" onClick={(e) => handleLink(e, '/contact')}>{t('सम्पर्क', 'Contact')}</a>
              <a href="/careers" onClick={(e) => handleLink(e, '/careers')}>{t('करियर', 'Careers')}</a>
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <a
                href={`${AppConstants.adminUrl}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="gss-btn gss-btn--cyan"
                onClick={() => setDrawerOpen(false)}
              >
                ⚙ {t('एडमिन प्यानल खोल्नुहोस्', 'Open Admin Panel ↗')}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
