import React, { useEffect } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import SiteHeader from '../widgets/layout/siteHeader.jsx';
import SiteFooter from '../widgets/layout/siteFooter.jsx';
import CartDrawer from '../widgets/cart/cartDrawer.jsx';
import CheckoutModal from '../widgets/cart/checkoutModal.jsx';
import FannedCarouselSection from '../widgets/sections/fannedCarouselSection.jsx';
import GallerySection from '../widgets/sections/gallerySection.jsx';
import LocationSection from '../widgets/sections/locationSection.jsx';
import FaqSection from '../widgets/sections/faqSection.jsx';
import ContactSection from '../widgets/sections/contactSection.jsx';
import '../../styles/app.css';

/**
 * Additional dedicated GSS-pattern standalone pages:
 *  - /facilities   (3D Fanned Carousel + Hub Specs + Weekly Dispatch Schedule)
 *  - /gallery      (Full Photos & Documentaries Gallery)
 *  - /contact      (Location Map + FAQs + Contact & Wholesale Quote Form)
 */
export default function ExtraPagesScreen({
  page,
  websiteViewModel,
  authViewModel,
  navigateTo,
}) {
  const wvm = useViewModel(websiteViewModel);
  const avm = useViewModel(authViewModel);
  const t = (ne, en) => (wvm.lang === 'en' ? en : ne);

  useEffect(() => {
    if (!wvm.websiteData) wvm.loadWebsiteData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  if (!wvm.siteInfo) {
    return (
      <div className="dt-app dt-loader-screen">
        <div className="dt-spinner" aria-hidden="true" />
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>Loading page...</p>
      </div>
    );
  }

  const brand = wvm.siteInfo.brand;

  const dispatchRows = [
    { dest: 'Bagchaur / Local Salyan', days: 'Daily (Same Day)', lead: '1–4 Hours', min: 'Any qty' },
    { dest: 'Dang (Tulsipur / Ghorahi)', days: 'Sun, Tue, Thu, Fri', lead: '1 Day', min: '25 kg+' },
    { dest: 'Nepalgunj / Kohalpur', days: 'Sun, Tue, Fri', lead: '1–2 Days', min: '50 kg+' },
    { dest: 'Butwal / Bhairahawa', days: 'Tue, Fri', lead: '2 Days', min: '50 kg+' },
    { dest: 'Kathmandu / Pokhara', days: 'Sun, Wed, Fri', lead: '2–3 Days', min: '50 kg+' },
  ];

  return (
    <div className="dt-app gss-subpage">
      <SiteHeader
        brand={brand}
        lang={wvm.lang}
        onChangeLang={(next) => wvm.setLanguage(next)}
        navigateTo={navigateTo}
        isLoggedIn={avm.isLoggedIn}
        cartCount={wvm.cartCount}
        onOpenCart={() => wvm.openCart()}
      />

      <main>
        {page === 'facilities' && (
          <>
            <section className="gss-prog-hero">
              <div className="gss-container">
                <div className="gss-prog-hero-grid">
                  <div>
                    <div className="gss-page-bc">
                      <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
                      <span>›</span>
                      <span>{t('सुविधाहरू', 'FACILITIES')}</span>
                    </div>
                    <div className="gss-prog-icon" aria-hidden="true">🏭</div>
                    <h1>{t('हाम्रा सुविधा र आपूर्ति केन्द्र', 'Facilities & Operations Hub')}</h1>
                    <p className="gss-prog-tagline">{t('बागचौर, सल्यानमा अवस्थित आधुनिक संकलन, ग्रेडिङ, भण्डारण र ढुवानी पूर्वाधार।', 'End-to-end collection, moisture grading, storage, and dispatch infrastructure in Bagchaur, Salyan.')}</p>
                    <nav className="sub-pill-nav" aria-label="Facilities sections">
                      {[
                        ['/facilities', t('सबै सुविधा', 'Overview')],
                        ['/facilities/daily-agricultural-supplies', t('दैनिक तथा कृषि सामग्री', 'Daily & Agricultural Supplies')],
                        ['/facilities/herb-collection', t('जडीबुटी संकलन', 'Herb Collection')],
                        ['/facilities/timur-trade', t('टिमुर व्यापार', 'Timur Trade')],
                        ['/facilities/wholesale-transport', t('थोक तथा ढुवानी', 'Wholesale & Transport')],
                      ].map(([href, label]) => (
                        <a
                          key={href}
                          href={href}
                          onClick={(e) => { e.preventDefault(); navigateTo(href); }}
                          className={`sub-pill${href === '/facilities' ? ' is-active' : ''}`}
                        >
                          {label}
                        </a>
                      ))}
                    </nav>
                  </div>
                  <div className="gss-prog-badges">
                    <div><span>✓</span> {t('प्रत्यक्ष किसान संकलन र ग्रेडिङ', 'DIRECT FARM SOURCING & GRADING')}</div>
                    <div><span>✓</span> {t('लाइभ SQLite स्टक ट्र्याकिङ', 'DIGITAL INVENTORY TRACKING')}</div>
                  </div>
                </div>
              </div>
            </section>

            <div className="gss-prog-sheet-wrap">
              <div className="gss-container">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16, marginBottom: 24 }}>
                  {[
                    { href: '/facilities/daily-agricultural-supplies', cls: '', icon: '🛍️', ne: 'दैनिक तथा कृषि सामग्री', en: 'Daily & Agricultural Supplies', subNe: 'खाद्यान्न, बीउविजन र दैनिक सामान', subEn: 'Household goods & farm inputs' },
                    { href: '/facilities/herb-collection', cls: 'sub-accent-card--cyan', icon: '🌿', ne: 'जडीबुटी संकलन', en: 'Herb Collection', subNe: 'चिस्यान जाँच र दोहोरो ग्रेडिङ', subEn: 'Direct sourcing & moisture grading' },
                    { href: '/facilities/timur-trade', cls: 'sub-accent-card--teal', icon: '🌶️', ne: 'टिमुर व्यापार', en: 'Timur Trade', subNe: 'सफा र ग्रेडिङ गरिएको सल्यानी टिमुर', subEn: 'Cleaned, graded Salyani Timur' },
                    { href: '/facilities/wholesale-transport', cls: '', icon: '🚚', ne: 'थोक तथा ढुवानी', en: 'Wholesale & Transport', subNe: 'नेपालभरि साप्ताहिक ढुवानी सेवा', subEn: 'Scheduled weekly dispatch' },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => { e.preventDefault(); navigateTo(item.href); }}
                      className={`sub-accent-card ${item.cls}`}
                      style={{ textDecoration: 'none', color: '#0f172a', padding: '22px 22px', display: 'flex', flexDirection: 'column', gap: 6 }}
                    >
                      <span style={{ fontSize: 28 }}>{item.icon}</span>
                      <strong style={{ color: '#003371', fontSize: 17 }}>{t(item.ne, item.en)}</strong>
                      <span style={{ color: '#64748b', fontSize: 13.5 }}>{t(item.subNe, item.subEn)}</span>
                    </a>
                  ))}
                </div>

                <div className="gss-prog-sheet">
                  <div className="gss-sheet-head">
                    <span className="gss-sheet-bar" />
                    <h2>{t('साप्ताहिक ढुवानी तालिका', 'Weekly Dispatch Schedule')}</h2>
                  </div>
                  <div className="gss-table-wrap">
                    <table className="gss-table">
                      <thead>
                        <tr>
                          <th>Destination</th>
                          <th>Dispatch Days</th>
                          <th>Estimated Lead Time</th>
                          <th>Min. Consolidated Load</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dispatchRows.map((r) => (
                          <tr key={r.dest}>
                            <td><strong>{r.dest}</strong></td>
                            <td>{r.days}</td>
                            <td><span className="gss-pill-tag is-blue">{r.lead}</span></td>
                            <td>{r.min}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <FannedCarouselSection lang={wvm.lang} navigateTo={navigateTo} slides={wvm.hubSlides} />
          </>
        )}

        {page === 'gallery' && (
          <>
            <section className="gss-photo-hero">
              <img src="https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=1800&q=85" alt="Dhakal Traders Gallery" className="gss-photo-hero-img" />
              <div className="gss-photo-hero-scrim" aria-hidden="true" />
              <div className="gss-container gss-photo-hero-inner">
                <div className="gss-page-bc">
                  <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
                  <span>›</span>
                  <span>{t('ग्यालेरी', 'GALLERY')}</span>
                </div>
                <h1>{t('फोटो तथा भिडियो ग्यालेरी', 'Photos & Field Documentaries')}</h1>
                <p>{t('सल्यानका पहाडी संकलन क्षेत्र, टिमुर प्रशोधन र दैनिक व्यापारका झलकहरू।', 'Scenes from our Salyan sourcing hills, Timur processing batches, and herbal field documentaries.')}</p>
              </div>
            </section>
            <GallerySection photos={wvm.photos} videos={wvm.videos} lang={wvm.lang} />
          </>
        )}

        {page === 'contact' && (
          <>
            <section className="gss-prog-hero">
              <div className="gss-container">
                <div className="gss-page-bc">
                  <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
                  <span>›</span>
                  <span>{t('सम्पर्क', 'CONTACT US')}</span>
                </div>
                <h1>{t('सम्पर्क तथा थोक कोटेशन', 'Contact & Wholesale Inquiries')}</h1>
                <p className="gss-prog-tagline">{t('बागचौर नगरपालिका–९, सल्यान — फोन, व्हाट्सएप वा सिधै फारम मार्फत जोडिनुहोस्।', 'Reach our Bagchaur trading hub by phone, WhatsApp, email, or the inquiry form below.')}</p>
                <nav className="sub-pill-nav" aria-label="Contact sections">
                  {[
                    ['/contact', t('सम्पर्क र नक्सा', 'Contact & Map')],
                    ['/admissions#procedure', t('अर्डर प्रक्रिया', 'Order Procedure')],
                    ['/gallery', t('फोटो र भिडियो ग्यालेरी', 'Media Gallery')],
                  ].map(([href, label]) => (
                    <a
                      key={href}
                      href={href}
                      onClick={(e) => { e.preventDefault(); navigateTo(href); }}
                      className={`sub-pill${href === '/contact' ? ' is-active' : ''}`}
                    >
                      {label}
                    </a>
                  ))}
                </nav>
              </div>
            </section>
            <LocationSection brand={brand} lang={wvm.lang} />
            <ContactSection
              brand={brand}
              lang={wvm.lang}
              orderProduct={wvm.orderProduct}
              isSubmitting={wvm.isSubmitting}
              submitError={wvm.submitError}
              submitSuccess={wvm.submitSuccess}
              onSubmitContact={(p) => wvm.submitContact(p)}
              onSubmitInquiry={(p) => wvm.submitInquiry(p)}
              onClearOrderProduct={() => wvm.selectProductForInquiry(null)}
              onClearStatus={() => wvm.clearSubmissionState()}
            />
            <FaqSection lang={wvm.lang} faqs={wvm.faqs} />
          </>
        )}
      </main>

      <SiteFooter brand={brand} lang={wvm.lang} navigateTo={navigateTo} />
      <CartDrawer open={wvm.cartOpen} items={wvm.cartItems} total={wvm.cartTotal} customer={wvm.checkoutCustomer} lang={wvm.lang} onClose={() => wvm.closeCart()} onUpdateQty={(id, q) => wvm.updateCartQty(id, q)} onRemoveItem={(id) => wvm.removeFromCart(id)} onClearCart={() => wvm.clearCart()} onPreviewCheckout={(buyer) => wvm.openCheckoutPreview(buyer)} />
      <CheckoutModal open={wvm.checkoutOpen} step={wvm.checkoutStep} preview={wvm.checkoutPreview} customer={wvm.checkoutCustomer} result={wvm.checkoutResult} error={wvm.checkoutError} isPreviewing={wvm.isPreviewingCheckout} isCheckingOut={wvm.isCheckingOut} lang={wvm.lang} onConfirm={(buyer) => wvm.confirmCheckout(buyer)} onBackToCart={() => wvm.backToCart()} onClose={() => wvm.closeCheckout()} />
    </div>
  );
}
