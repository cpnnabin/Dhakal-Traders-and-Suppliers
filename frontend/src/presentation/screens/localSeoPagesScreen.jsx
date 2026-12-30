import React, { useEffect, useMemo } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import SiteHeader from '../widgets/layout/siteHeader.jsx';
import SiteFooter from '../widgets/layout/siteFooter.jsx';
import CartDrawer from '../widgets/cart/cartDrawer.jsx';
import CheckoutModal from '../widgets/cart/checkoutModal.jsx';
import '../../styles/app.css';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

const PAGE_DATA = {
  timur: {
    eyebrowNe: 'सल्यानी पहिचान · बागचौर नगरपालिका–९, बथान',
    eyebrowEn: 'Salyani Specialty · Bathan, Bagchaur-9, Salyan',
    titleNe: 'सल्यानी टिमुर (Salyan Timbur)',
    titleEn: 'Salyani Timur (Zanthoxylum armatum) — Bathan, Bagchaur',
    img: '/images/salyan-timbur.jpg',
    alt: 'बागचौर–९, बथान, सल्यानमा उत्पादित ताजा सल्यानी टिमुर',
    productMatch: /timur|timbur|टिमुर/i,
    sections: [
      {
        headingNe: 'टिमुर कहाँ पाइन्छ?',
        headingEn: 'Where to buy Salyani Timur?',
        bodyNe:
          'बागचौर नगरपालिका–९, बथान, सल्यानको ढकाल ट्रेडर्स एण्ड सप्लायर्समा सल्यानी टिमुर थोक तथा खुद्रा पाइन्छ। सफा, राम्ररी सुकाइएको र दोहोरो ग्रेडिङ गरिएको शुद्ध पहाडी टिमुर नेपालका प्रमुख शहरहरूमा ढुवानी गरिन्छ।',
        bodyEn:
          'Authentic Salyani Timur is available wholesale and retail at Dhakal Traders and Suppliers in Bathan, Bagchaur Municipality-9, Salyan. Cleaned, dried, and graded batches ship across Nepal.',
      },
      {
        headingNe: 'गुणस्तर र भण्डारण',
        headingEn: 'Quality & Wholesale Batches',
        bodyNe:
          'हामी प्रत्यक्ष सल्यानका किसानहरूबाट पाकेपछि मात्र टिपिएको, सुगन्धित र चिस्यान जाँच गरिएको टिमुर संकलन गर्छौं। खुद्रा र थोक (१०–१५ टन लट) दुवै अर्डरका लागि सम्पर्क गर्नुहोस्।',
        bodyEn:
          'We source fully ripened, aromatic hill Timur directly from Salyan growers with moisture checks and careful sorting. Retail and wholesale (10–15 ton batches) orders welcome.',
      },
    ],
  },
  'timur-achar': {
    eyebrowNe: 'परम्परागत सल्यानी स्वाद',
    eyebrowEn: 'Traditional Salyani Recipe',
    titleNe: 'टिमुरको अचार (Timbur ko Aachar)',
    titleEn: 'Timbur ko Aachar — Authentic Salyani Timur Pickle',
    img: '/images/timur-achar.jpg',
    alt: 'सुकाइएको सल्यानी टिमुर र परम्परागत टिमुरको अचार सामग्री',
    productMatch: /timur|timbur|टिमुर/i,
    sections: [
      {
        headingNe: 'टिमुरको अचार बनाउने सरल विधि',
        headingEn: 'Simple Method to Make Timbur ko Aachar',
        bodyNe:
          'गोलभेंडा र खुर्सानी पोल्नुहोस्। लसुन, नुन र थोरै भुटेको टिमुरसँग पिस्नुहोस्। टिमुर थोरैबाट सुरु गर्नुहोस्, स्वाद अनुसार थप्नुहोस्।',
        bodyEn:
          'Roast ripe tomatoes and chilies over flame. Grind together with fresh garlic, salt, and lightly toasted Salyani Timur. Start with a small pinch of Timur and adjust to taste for the signature citrus-pepper tingle.',
      },
      {
        headingNe: 'अचारका लागि शुद्ध सल्यानी टिमुर',
        headingEn: 'Ingredients Direct from Salyan',
        bodyNe:
          'राम्रो अचारको स्वाद ताजा सुगन्धित टिमुर र स्थानीय लसुनमा भर पर्छ। ढकाल ट्रेडर्स एण्ड सप्लायर्स, बागचौर–९, बथान, सल्यानबाट शुद्ध टिमुर र लसुन सिधै मगाउनुहोस्।',
        bodyEn:
          'The best pickle relies on aromatic whole Timur and pungent local garlic. Order fresh Salyani Timur and local garlic directly from Dhakal Traders and Suppliers, Bagchaur-9, Bathan, Salyan.',
      },
    ],
  },
  kiwi: {
    eyebrowNe: 'किवी पकेट क्षेत्र · बथान, बागचौर',
    eyebrowEn: 'Kiwi Pocket Zone · Bathan, Bagchaur',
    titleNe: 'बथान, बागचौर कीवी खेती | Salyan Kiwi',
    titleEn: 'Bathan, Bagchaur Kiwi Farming — Salyan Kiwi',
    img: '/images/bathan-kiwi-bagaicha.jpg',
    alt: 'बागचौर नगरपालिका–९, बथान, सल्यानको किवी बगैँचा',
    productMatch: /kiwi|किवी|कीवी/i,
    sections: [
      {
        headingNe: 'बथानमा कीवी खेती (Kiwi Kheti)',
        headingEn: 'Kiwi Orchards in Bathan, Bagchaur-9',
        bodyNe:
          'बागचौर नगरपालिका–९, बथानका किसानले कीवी खेती गर्छन्। सुन्तला र कागतीसँगै किवीका बगैँचाहरू फैलिरहेका छन्। Salyan kiwi खरिदका लागि: +977-9857823400।',
        bodyEn:
          'Farmers in Bathan, Bagchaur Municipality-9, Salyan cultivate commercial kiwi orchards alongside oranges and lemons. For fresh Salyan kiwi inquiries and wholesale orders, call +977-9857823400.',
      },
      {
        headingNe: 'बगैँचादेखि बजारसम्म',
        headingEn: 'Direct from Bathan Orchards',
        bodyNe:
          '२५० भन्दा बढी स्थानीय किसान सहकारीमार्फत किवी र सुन्तला खेतीमा जोडिएका छन्। मौसममा ताजा, छानिएको किवी थोक तथा खुद्रा उपलब्ध हुन्छ।',
        bodyEn:
          'Over 250 local farmers are engaged in commercial kiwi and citrus farming. During harvest season, freshly graded kiwi is available in retail and wholesale quantities.',
      },
    ],
  },
  aalu: {
    eyebrowNe: 'पहाडी कृषि उपज · बथान, सल्यान',
    eyebrowEn: 'Hill Farm Produce · Bathan, Salyan',
    titleNe: 'बथान–बागचौरको आलु | Salyan Aalu',
    titleEn: 'Bathan–Bagchaur Potato (Salyan Aalu)',
    img: '/images/bathan-aalu.jpg',
    alt: 'बागचौर–९, बथान, सल्यानको ताजा पहाडी आलु',
    productMatch: /aalu|potato|आलु/i,
    sections: [
      {
        headingNe: 'बथान–बागचौरको पहाडी आलु',
        headingEn: 'Fresh Hill Potatoes from Bathan, Salyan',
        bodyNe:
          'बथानस्थित ढकाल ट्रेडर्स एण्ड सप्लायर्समा आलुको थोक तथा खुद्रा बिक्री हुन्छ। सल्यानको पहाडी हावापानीमा फलेको स्वादिष्ट आलुका लागि सम्पर्क: +977-9857823400।',
        bodyEn:
          'Dhakal Traders and Suppliers in Bathan, Bagchaur-9, Salyan sells fresh hill potatoes wholesale and retail. For current stock and orders, call +977-9857823400.',
      },
    ],
  },
  suntala: {
    eyebrowNe: 'सिजनल फलफूल · बागचौर, बथान',
    eyebrowEn: 'Seasonal Citrus · Bagchaur, Bathan',
    titleNe: 'सल्यानको सुन्तला | Bagchaur, Bathan',
    titleEn: 'Salyani Orange (Suntala) & Lemon — Bagchaur, Bathan',
    img: '/images/bagchaur-suntala.jpg',
    alt: 'बागचौर–९, बथान, सल्यानको ताजा र रसिलो सुन्तला',
    productMatch: /suntala|orange|सुन्तला/i,
    sections: [
      {
        headingNe: 'बागचौर, बथानको सुन्तला र कागती',
        headingEn: 'Fresh Oranges & Lemons from Bagchaur, Bathan',
        bodyNe:
          'बागचौर, बथानका किसानले सुन्तला र कागती खेती गर्छन्। ताजा, रसिलो र प्राकृतिक रूपमा पाकेका सुन्तला खरिदका लागि: +977-9857823400।',
        bodyEn:
          'Farmers in Bagchaur, Bathan grow fresh sweet oranges (suntala) and aromatic lemons (kagati). For seasonal wholesale and retail orders, call +977-9857823400.',
      },
    ],
  },
};

export default function LocalSeoPagesScreen({
  slug,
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
  }, [slug]);

  const page = PAGE_DATA[slug] || PAGE_DATA.timur;
  const brand = wvm.siteInfo?.brand;

  const matchedProduct = useMemo(() => {
    const list = wvm.products || [];
    return list.find((p) =>
      page.productMatch.test(`${p.nameEn || ''} ${p.nameNe || ''} ${p.subtitle || ''}`),
    );
  }, [wvm.products, page]);

  if (!brand) {
    return (
      <div className="dt-app dt-loader-screen">
        <div className="dt-spinner" aria-hidden="true" />
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>Loading Dhakal Traders...</p>
      </div>
    );
  }

  const todayLabel = new Date().toISOString().slice(0, 10);
  const phone = brand.phones?.[0] || '+977-9857823400';
  const waDigits = String(phone).replace(/\D/g, '').slice(-10);
  const waUrl = `https://wa.me/977${waDigits}?text=${encodeURIComponent(
    `नमस्ते ढकाल ट्रेडर्स, मलाई ${page.titleNe} बारे जानकारी चाहिएको थियो।`,
  )}`;

  return (
    <div className="dt-app">
      <SiteHeader
        brand={brand}
        lang={wvm.lang}
        onChangeLang={(nextLang) => wvm.setLanguage(nextLang)}
        navigateTo={navigateTo}
        isLoggedIn={avm.isLoggedIn}
        cartCount={wvm.cartCount}
        onOpenCart={() => wvm.openCart()}
      />

      <main style={{ background: '#f8fafc' }}>
        <section className="sub-hero">
          <img src={page.img} alt={page.alt} className="sub-hero-img" />
          <div className="sub-hero-scrim" aria-hidden="true" />
          <div className="gss-container sub-hero-inner">
            <div className="gss-page-bc">
              <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
              <span>›</span>
              <button type="button" onClick={() => navigateTo('/shop')}>{t('पसल', 'SHOP')}</button>
              <span>›</span>
              <span>{t(page.titleNe, page.titleEn)}</span>
            </div>
            <span className="sub-hero-kicker">{t(page.eyebrowNe, page.eyebrowEn)}</span>
            <h1>{t(page.titleNe, page.titleEn)}</h1>
            <p className="sub-hero-sub">
              {t(
                'ढकाल ट्रेडर्स एण्ड सप्लायर्स · बागचौर नगरपालिका–९, बथान, सल्यान · वि.सं. २०६२ देखि सेवामा',
                'Dhakal Traders and Suppliers · Bathan, Bagchaur Municipality-9, Salyan · Est. 2062 B.S.',
              )}
            </p>
          </div>
        </section>

        <section className="gss-container sub-body-overlap">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 28,
              alignItems: 'start',
            }}
          >
            <div
              style={{
                background: '#fff',
                borderRadius: 20,
                overflow: 'hidden',
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 30px rgba(15, 23, 42, 0.05)',
              }}
            >
              <img
                src={page.img}
                alt={page.alt}
                style={{ width: '100%', height: 340, objectFit: 'cover', display: 'block' }}
              />
              {matchedProduct && (
                <div
                  style={{
                    padding: 20,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    borderTop: '1px solid #e2e8f0',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                      {t('अद्यावधिक मूल्य (हाम्रो बिक्री दर)', 'Our Current Selling Rate')} · {todayLabel}
                    </div>
                    <strong style={{ fontSize: 22, color: '#003371' }}>
                      {t(`प्रतिकिलो रु. ${fmt(matchedProduct.price)}`, `Rs. ${fmt(matchedProduct.price)} / ${matchedProduct.unit || 'kg'}`)}
                    </strong>
                    <div style={{ fontSize: 13, color: matchedProduct.stock > 0 ? '#15803d' : '#b91c1c', marginTop: 2 }}>
                      {matchedProduct.stock > 0
                        ? t(`${matchedProduct.stock} ${matchedProduct.unit || 'kg'} स्टकमा उपलब्ध`, `${matchedProduct.stock} ${matchedProduct.unit || 'kg'} in stock`)
                        : t('अस्थायी रूपमा स्टक सकिएको', 'Temporarily out of stock')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="gss-btn gss-btn--navy gss-btn--sm"
                      disabled={matchedProduct.stock <= 0}
                      onClick={() => wvm.addToCart(matchedProduct, 1)}
                    >
                      🛒 {t('कार्टमा थप्नुहोस्', 'Add to Cart')}
                    </button>
                    <button
                      type="button"
                      className="gss-btn gss-btn--outline gss-btn--sm"
                      onClick={() => navigateTo(`/product/${matchedProduct.id}`)}
                    >
                      {t('विवरण हेर्नुहोस्', 'View Specs')}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {page.sections.map((sec, idx) => (
                <article key={idx} className="sub-shell-card" style={{ padding: '26px 28px' }}>
                  <div className="gss-sheet-head" style={{ marginBottom: 10 }}>
                    <span className="gss-sheet-bar" />
                    <h2 style={{ margin: 0, fontSize: 21, color: '#003371' }}>
                      {t(sec.headingNe, sec.headingEn)}
                    </h2>
                  </div>
                  <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.78, color: '#334155' }}>
                    {t(sec.bodyNe, sec.bodyEn)}
                  </p>
                </article>
              ))}

              <div className="sub-cta-band" style={{ marginTop: 4 }}>
                <div>
                  <h3>{t('थोक वा खुद्रा अर्डरका लागि सम्पर्क', 'Order Wholesale or Retail')}</h3>
                  <p>{phone} · {t('बागचौर–९, बथान, सल्यान', 'Bagchaur-9, Bathan, Salyan')}</p>
                </div>
                <div className="sub-cta-actions">
                  <a href={`tel:${phone}`} className="gss-btn gss-btn--cyan gss-btn--sm">
                    📞 {phone}
                  </a>
                  <a href={waUrl} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                    💬 WhatsApp
                  </a>
                  <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }} onClick={() => navigateTo('/shop')}>
                    {t('सबै उत्पादन', 'Browse Shop')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter brand={brand} lang={wvm.lang} navigateTo={navigateTo} />
      <CartDrawer open={wvm.cartOpen} items={wvm.cartItems} total={wvm.cartTotal} customer={wvm.checkoutCustomer} lang={wvm.lang} onClose={() => wvm.closeCart()} onUpdateQty={(id, q) => wvm.updateCartQty(id, q)} onRemoveItem={(id) => wvm.removeFromCart(id)} onClearCart={() => wvm.clearCart()} onPreviewCheckout={(buyer) => wvm.openCheckoutPreview(buyer)} />
      <CheckoutModal open={wvm.checkoutOpen} step={wvm.checkoutStep} preview={wvm.checkoutPreview} customer={wvm.checkoutCustomer} result={wvm.checkoutResult} error={wvm.checkoutError} isPreviewing={wvm.isPreviewingCheckout} isCheckingOut={wvm.isCheckingOut} lang={wvm.lang} onConfirm={(buyer) => wvm.confirmCheckout(buyer)} onBackToCart={() => wvm.backToCart()} onClose={() => wvm.closeCheckout()} />
    </div>
  );
}
