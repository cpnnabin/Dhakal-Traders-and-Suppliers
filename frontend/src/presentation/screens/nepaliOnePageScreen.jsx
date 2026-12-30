import React, { useEffect } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import SiteHeader from '../widgets/layout/siteHeader.jsx';
import SiteFooter from '../widgets/layout/siteFooter.jsx';
import CartDrawer from '../widgets/cart/cartDrawer.jsx';
import CheckoutModal from '../widgets/cart/checkoutModal.jsx';
import '../../styles/app.css';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

/**
 * One-page bilingual (English + Nepali) SEO landing for Dhakal Traders & Suppliers.
 *
 * ALL sections on ONE page:
 *   1. हाम्रो कथा — ढकाल ट्रेडर्स एण्ड सप्लायर्स (Our Story)
 *   2. हाम्रो इतिहास (Our History)
 *   3. ढकाल ट्रेडर्सको दर्शन (Philosophy)
 *   4. संकलन केन्द्र (Collection Center)
 *   5. विस्तृत नेतृत्व सन्देश (Leadership Message)
 *   6. हाम्रो टोली (Our Team)
 *   7. हाम्रो विशेषता — सल्यानी टिमुर व्यापार (Our Specialty)
 *   8. हाम्रा प्रमुख सेवाहरू (Our Main Services)
 *   9. सम्पर्क (Contact)
 *
 * SEO-optimised with Salyan kiwi, timbur, aalu, suntala, Bagchaur, Bathan,
 * Kotmaula and all related English/Nepali keywords woven in naturally.
 * Additive only — nothing old is removed.
 */
export default function NepaliOnePageScreen({
  websiteViewModel,
  authViewModel,
  navigateTo,
}) {
  const wvm = useViewModel(websiteViewModel);
  const avm = useViewModel(authViewModel);

  const t = (ne, en) => (wvm.lang === 'en' ? en : ne);

  const brand = wvm.siteInfo;
  const phone = brand?.phones?.[0] || '+977-9857823400';
  const waDigits = String(phone).replace(/\D/g, '').slice(-10);
  const waUrl =
    'https://wa.me/977' +
    waDigits +
    '?text=' +
    encodeURIComponent(
      t(
        'नमस्ते ढकाल ट्रेडर्स, मलाई सल्यानी टिमुर, कीवी, आलु र सुन्तलाको मूल्य जानना चाहिएको थियो।',
        'Namaste Dhakal Traders, I would like to know the price of Salyani Timur, kiwi, aalu and suntala.',
      ),
    );

  useEffect(() => {
    if (!wvm.websiteData) wvm.loadWebsiteData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const serviceList = [
    {
      icon: '🌿',
      titleNe: 'सल्यानी टिमुर थोक व्यापार',
      titleEn: 'Salyani Timur Wholesale Trade',
      descNe: 'बागचौर नगरपालिका–९, बथान, सल्यानमा उत्पादित शुद्ध सल्यानी टिमुर (Zanthoxylum armatum) थोक र खुद्रा बिक्री।',
      descEn: 'Authentic Salyani Timur (Zanthoxylum armatum) from Bathan, Bagchaur-9, Salyan — wholesale and retail.',
    },
    {
      icon: '🥝',
      titleNe: 'बथान कीवी खेती र विक्री',
      titleEn: 'Bathan Kiwi Farming & Sales',
      descNe: 'बागचौर, बथानको किवी बगैँचा — ताजा Salyan kiwi, किवी खेती, कीवी बगैँचा र किवी खरीद विक्री।',
      descEn: 'Bathan kiwi orchard — fresh Salyan kiwi, kiwi farming, kiwi orchard and kiwi buy-sell.',
    },
    {
      icon: '🥔',
      titleNe: 'पहाडी आलु आपूर्ति',
      titleEn: 'Hill Potato (Aalu) Supply',
      descNe: 'बथान आलु, बागचौर आलु, कोटमौला आलु र सल्यानको पहाडी आलु थोक तथा खुद्रा आपूर्ति।',
      descEn: 'Bathan aalu, Bagchaur aalu, Kotmaula aalu and Salyan hill potato — wholesale and retail supply.',
    },
    {
      icon: '🍊',
      titleNe: 'सुन्तला र कागती',
      titleEn: 'Orange (Suntala) & Lemon (Kagati)',
      descNe: 'कोटमौला सुन्तला, बथान सुन्तला र सल्यानको ताजा सुन्तला, कागती खरीद विक्री।',
      descEn: 'Kotmaula suntala, Bathan suntala and fresh Salyan orange, lemon — buy and sell.',
    },
  ];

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

      <main style={{ background: '#f8fafc', paddingBottom: 80 }}>
        {/* ===== HERO ===== */}
        <section
          id="top"
          style={{
            background: 'linear-gradient(135deg, #002350 0%, #003371 70%, #0e5a8a 100%)',
            color: '#fff',
            padding: '64px 0 60px',
            textAlign: 'center',
          }}
        >
          <div className="gss-container">
            <span
              className="gss-eyebrow"
              style={{ color: '#7dd3fc', fontSize: 12, letterSpacing: '0.25em' }}
            >
              {t(
                'सल्यानी कृषि व्यापार · बागचौर नगरपालिका–९, बथान, सल्यान',
                'Salyani Agri Trade · Bathan, Bagchaur-9, Salyan',
              )}
            </span>
            <h1
              style={{
                fontFamily: 'Newsreader, Mukta, serif',
                fontSize: 'clamp(34px, 6vw, 56px)',
                lineHeight: 1.12,
                margin: '12px 0 16px',
                color: '#fff',
              }}
            >
              {t('ढकाल ट्रेडर्स एण्ड सप्लायर्स', 'Dhakal Traders & Suppliers')}
            </h1>
            <p style={{ margin: 0, maxWidth: 720, marginInline: 'auto', color: 'rgba(255,255,255,0.88)', fontSize: 17 }}>
              {t(
                'वि.सं. २०६२ देखि बथान, बागचौर–९, सल्यानमा सल्यानी टिमुर, कीवी, आलु, सुन्तला, जडीबुटी र दैनिक उपभोग्य वस्तुहरूको भरपर्दो थोक र खुद्रा आपूर्तिकर्ता। दिपक शर्मा (शर्मा दिपक)द्वारा स्थापित।',
                'Since 2062 B.S., trusted wholesale & retail supplier of Salyani Timur, kiwi, aalu, suntala, herbs & daily essentials from Bathan, Bagchaur-9, Salyan. Founded by Dipak Sharma (Sharma Dipak).',
              )}
            </p>
          </div>
        </section>

        {/* ===== 1. हाम्रो कथा — OUR STORY ===== */}
        <section id="story" className="gss-section gss-section--soft" style={{ paddingTop: 72 }}>
          <div className="gss-container">
            <div className="gss-head gss-head--center">
              <span className="gss-eyebrow" style={{ color: '#003371' }}>
                {t('हाम्रो कथा', 'Our Story')}
              </span>
              <h2 className="gss-h2" style={{ textAlign: 'center' }}>
                {t(
                  'ढकाल ट्रेडर्स एण्ड सप्लायर्स — बथान, बागचौर, सल्यान',
                  'Dhakal Traders & Suppliers — Bathan, Bagchaur, Salyan',
                )}
              </h2>
              <p className="gss-sub" style={{ color: '#475569', textAlign: 'center', maxWidth: 700, marginInline: 'auto', fontSize: 16 }}>
                {t(
                  'ढकाल ट्रेडर्स एण्ड सप्लायर्स वि.सं. २०६२ देखि बागचौर नगरपालिका–९, बथान, सल्यानमा जडीबुटी संकलन, टिमुर व्यापार, कृषि सामग्री र दैनिक उपभोग्य वस्तुहरूको आपूर्ति गर्दै आएको छ। प्रोप्राइटर दिपक शर्मा (शर्मा दिपक)को नेतृत्वमा हाम्रो ब्रान्ड सल्यानको भरपर्दो कृषि व्यापारीका रूपमा परिचित छ। हामी बथान–बागचौर–कोटमौला क्षेत्रका किसानहरूबाट प्रत्यक्ष उत्पादन संकलन गरी काठमाडौं, पोखरा, बुटवल, नेपालगंज, दाङ, सुर्खेत लगायत नेपालका प्रमुख बजारमा पोहोर गर्छौं।',
                  "Dhakal Traders & Suppliers has been collecting medicinal herbs, trading Timur, supplying agricultural inputs and daily essentials in Bagchaur Municipality-9, Bathan, Salyan since 2062 B.S. Led by Proprietor Dipak Sharma (Sharma Dipak), our brand is known as Salyan's trusted agri-trader. We source directly from farmers in Bathan–Bagchaur–Kotmaula and reach major markets across Kathmandu, Pokhara, Butwal, Nepalgunj, Dang, Surkhet and beyond.",
                )}
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 22,
                marginTop: 34,
              }}
            >
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('स्थापना', 'Established')}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#003371', marginBottom: 6 }}>
                  {t('वि.सं. २०६२ (२००५ ई.)', '2062 B.S. (2005 A.D.)')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'बथान, बागचौर–९, सल्यानमा जडीबुटी संकलन र व्यापारको सुरुवात।',
                    'Started herb collection and trading in Bathan, Bagchaur-9, Salyan.',
                  )}
                </p>
              </div>
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('प्रोप्राइटर', 'Proprietor')}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#003371', marginBottom: 6 }}>
                  {t('दिपक शर्मा (शर्मा दिपक)', 'Dipak Sharma (Sharma Dipak)')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'ढकाल ट्रेडर्स एण्ड सप्लायर्सका प्रोप्राइटर।',
                    'Proprietor of Dhakal Traders & Suppliers.',
                  )}
                </p>
              </div>
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('स्थान', 'Location')}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#003371', marginBottom: 6 }}>
                  {t('बागचौर नगरपालिका–९, बथान', 'Bagchaur Municipality-9, Bathan')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'बथान–बागचौर–कोटमौला, सल्यान, कर्णाली प्रदेश, नेपाल।',
                    'Bathan–Bagchaur–Kotmaula, Salyan, Karnali Province, Nepal.',
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 2. हाम्रो इतिहास — OUR HISTORY ===== */}
        <section id="history" className="gss-section" style={{ paddingTop: 60 }}>
          <div className="gss-container">
            <div className="gss-head gss-head--center">
              <span className="gss-eyebrow" style={{ color: '#00b4d8' }}>
                {t('हाम्रो इतिहास', 'Our History')}
              </span>
              <h2 className="gss-h2" style={{ textAlign: 'center' }}>
                {t(
                  'ढकाल ट्रेडर्सको यात्रा — वि.सं. २०६२ देखि',
                  "Dhakal Traders' Journey — Since 2062 B.S.",
                )}
              </h2>
              <p className="gss-sub" style={{ color: '#475569', textAlign: 'center', maxWidth: 700, marginInline: 'auto', fontSize: 16 }}>
                {t(
                  'ढकाल ट्रेडर्स एण्ड सप्लायर्स वि.सं. २०६२/०८/२३ (२००५ ई.सं.) मा बागचौर नगरपालिका–९, बथान, सल्यानमा दर्ता भई सञ्चालनमा आएको हो। प्रोप्राइटर दिपक शर्मा (शर्मा दिपक)ले जडीबुटी संकलन, टिमुर व्यापार र दैनिक उपभोग्य वस्तुहरूको आपूर्तिका लागि यो प्रतिष्ठानको नींव राखे। बथान–बागचौर–कोटमौला क्षेत्रका किसानहरूबाट प्रत्यक्ष उत्पादन संकलन गर्दै हामी सुरु गरेर अहिले काठमाडौं, पोखरा, बुटवल, नेपालगंज, दाङ, सुर्खेत लगायत नेपालका प्रमुख बजारमा पोहोर गर्छौं।',
                  "Dhakal Traders & Suppliers was established in 2062/08/23 B.S. (2005 A.D.) in Bagchaur Municipality-9, Bathan, Salyan. Proprietor Dipak Sharma (Sharma Dipak) laid the foundation for herb collection, Timur trade, and daily essentials supply. Starting with direct farmer sourcing in Bathan–Bagchaur–Kotmaula, we now reach major markets across Kathmandu, Pokhara, Butwal, Nepalgunj, Dang, Surkhet, and nationwide Nepal.",
                )}
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 22,
                marginTop: 34,
              }}
            >
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('सुरुवात', 'Early Days')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'बथान, बागचौर–९, सल्यानमा जडीबुटी संकलन र टिमुर व्यापारबाट सुरु भएको यात्रा।',
                    'Journey began with herb collection and Timur trade in Bathan, Bagchaur-9, Salyan.',
                  )}
                </p>
              </div>
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('वृद्धि', 'Growth')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'सल्यानी टिमुर, कीवी खेती, बथान आलु, बागचौर आलु, कोटमौला सुन्तला र जडीबुटीको थोक तथा खुद्रा कारोबार विस्तार।',
                    'Expanded wholesale and retail trade of Salyani Timur, kiwi farming, Bathan aalu, Bagchaur aalu, Kotmaula suntala, and herbs.',
                  )}
                </p>
              </div>
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('वर्तमान', 'Present')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'सल्यानको भरपर्दो कृषि व्यापारी — बथान, बागचौर–९, सल्यान।',
                    "Salyan's trusted agri-trader — Bathan, Bagchaur-9, Salyan.",
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 3. ढकाल ट्रेडर्सको दर्शन — PHILOSOPHY ===== */}
        <section id="philosophy" className="gss-section gss-section--soft" style={{ paddingTop: 60 }}>
          <div className="gss-container">
            <div className="gss-head gss-head--center">
              <span className="gss-eyebrow" style={{ color: '#003371' }}>
                {t('ढकाल ट्रेडर्सको दर्शन', 'Dhakal Traders Philosophy')}
              </span>
              <h2 className="gss-h2" style={{ textAlign: 'center' }}>
                {t('मिशन, दृष्टि र उद्देश्य', 'Mission, Vision & Objectives')}
              </h2>
              <p className="gss-sub" style={{ color: '#475569', textAlign: 'center', maxWidth: 700, marginInline: 'auto', fontSize: 16 }}>
                {t(
                  'गुणस्तर, पारदर्शिता र किसानको सम्मानलाई केन्द्रमा राख्दै ग्रामीण अर्थतन्त्र र उपभोक्ता विश्वासलाई जोड्ने हाम्रो दृष्टिकोण।',
                  'Dhakal Traders embraces a responsible trading philosophy built on fair farm-gate pricing, rigorous grading, and transparent rural-urban supply chains connecting Salyan with all of Nepal.',
                )}
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 22,
                marginTop: 34,
              }}
            >
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('मिशन', 'MISSION')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'साना किसान र स्थानीय उत्पादकहरूलाई ग्रेडिङ, भण्डारण, उचित मूल्य र बजार पहुँच प्रदान गर्दै उपभोक्तालाई शुद्ध, स्थानीय र गुणस्तरीय उत्पादन उपलब्ध गराउनु।',
                    'To empower smallholder farmers and local growers through quality grading, fair pricing, market access, and reliable support while delivering pure local products.',
                  )}
                </p>
              </div>
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('दृष्टि', 'VISION')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'शुद्ध जडीबुटी, कृषि उत्पादन र दैनिक उपभोग्य सामग्रीको विविध पोर्टफोलियो सहित नेपालको विश्वसनीय वान–स्टप आपूर्ति समाधान केन्द्र बन्नु।',
                    'To be Nepals most trusted one-stop solution in the herbal and agricultural supply chain.',
                  )}
                </p>
              </div>
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('उद्देश्य', 'OBJECTIVES')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'सल्यान र सहरी बजारबीच दीगो आपूर्ति श्रृंखला निर्माण गर्दै टिमुर तथा जडीबुटीको व्यावसायिक निर्यात क्षमता विस्तार गर्नु।',
                    'To establish dependable weekly logistics, maintain export-grade moisture and purity standards, and grow direct income opportunities for rural Salyan families.',
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 4. संकलन केन्द्र — COLLECTION CENTER ===== */}
        <section id="collection-center" className="gss-section" style={{ paddingTop: 60 }}>
          <div className="gss-container">
            <div className="gss-head gss-head--center">
              <span className="gss-eyebrow" style={{ color: '#00b4d8' }}>
                {t('संकलन केन्द्र', 'Collection / Trading Center')}
              </span>
              <h2 className="gss-h2" style={{ textAlign: 'center' }}>
                {t(
                  'ढकाल ट्रेडर्स संकलन केन्द्र — बथान, बागचौर–९, सल्यान',
                  "Dhakal Traders Collection Center — Bathan, Bagchaur-9, Salyan",
                )}
              </h2>
              <p className="gss-sub" style={{ color: '#475569', textAlign: 'center', maxWidth: 700, marginInline: 'auto', fontSize: 16 }}>
                {t(
                  'ढकाल ट्रेडर्सको मुख्य संकलन केन्द्र बागचौर नगरपालिका–९, बथान, सल्यान, कर्णाली प्रदेश, नेपालमा अवस्थित छ। यो केन्द्र सल्यानी टिमुर, कीवी खेती, बथान आलु, बागचौर आलु, कोटमौला सुन्तला र अन्य कृषि उत्पादनहरूको संकलन, ग्रेडिङ, भण्डारण र ढुवानीको मुख्य बिन्दु हो।',
                  "Dhakal Traders' main collection center is located in Bagchaur Municipality-9, Bathan, Salyan, Karnali Province, Nepal. This hub is the primary point for collection, grading, storage, and dispatch of Salyani Timur, kiwi farming produce, Bathan aalu, Bagchaur aalu, Kotmaula suntala, and other agricultural produce.",
                )}
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 22,
                marginTop: 34,
              }}
            >
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('अवस्थिति', 'Location')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'बागचौर नगरपालिका–९, बथान, सल्यान, कर्णाली प्रदेश, नेपाल।',
                    'Bagchaur Municipality-9, Bathan, Salyan, Karnali Province, Nepal.',
                  )}
                </p>
              </div>
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('संकलन', 'Collection')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'बथान, बागचौर र कोटमौलाका किसानबाट प्रत्यक्ष रूपमा संकलित शुद्ध उत्पादन।',
                    'Pure produce collected directly from farmers in Bathan, Bagchaur, and Kotmaula.',
                  )}
                </p>
              </div>
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, color: '#003371', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t('भण्डारण र ढुवानी', 'Storage & Dispatch')}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {t(
                    'आधुनिक भण्डारण र डिजिटल इन्भेन्टरी प्रणाली मार्फत पारदर्शिता र गुणस्तरको ग्यारेन्टी।',
                    'Modern storage and digital inventory systems guarantee transparency and quality.',
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 5. विस्तृत नेतृत्व सन्देश — LEADERSHIP MESSAGE ===== */}
        <section id="leadership" className="gss-section gss-section--soft" style={{ paddingTop: 60 }}>
          <div className="gss-container">
            <div className="gss-head gss-head--center">
              <span className="gss-eyebrow" style={{ color: '#003371' }}>
                {t('विस्तृत नेतृत्व सन्देश', 'Leadership Message')}
              </span>
              <h2 className="gss-h2" style={{ textAlign: 'center' }}>
                {t(
                  'ढकाल ट्रेडर्स प्रोप्राइटरको सन्देश',
                  "Dhakal Traders Proprietor's Message",
                )}
              </h2>
              <p className="gss-sub" style={{ color: '#475569', textAlign: 'center', maxWidth: 700, marginInline: 'auto', fontSize: 16 }}>
                {t(
                  'दिपक शर्मा (शर्मा दिपक) ढकाल ट्रेडर्स एण्ड सप्लायर्सका प्रोप्राइटर हुनुहुन्छ। वि.सं. २०६२ देखि बागचौर नगरपालिका–९, बथान, सल्यानमा कृषि व्यापारको क्षेत्रमा कार्यरत हुनुहुन्छ। हामीले किसानमैत्री मूल्य, ईमान्दार तौल र गुणस्तरको प्रतिबद्धतासँग सल्यानको भरपर्दो ब्रान्ड निर्माण गर्यौं।',
                  "Dipak Sharma (Sharma Dipak) is the Proprietor of Dhakal Traders & Suppliers. He has been active in agri-trade since 2062 B.S. in Bagchaur Municipality-9, Bathan, Salyan. We have built Salyans trusted brand with farmer-friendly pricing, honest weighing, and quality commitment.",
                )}
              </p>
            </div>

            <div style={{ marginTop: 34, textAlign: 'center', maxWidth: 700, marginInline: 'auto' }}>
              <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.8, marginBottom: 20 }}>
                {t(
                  'आदरणीय किसान दाजुभाइ, दिदीबहिनी, ग्राहकवर्ग तथा व्यावसायिक साझेदारहरू, नमस्कार! ढकाल ट्रेडर्स एण्ड सप्लायर्सलाई आफ्नो विश्वास दिनुभएकोमा धन्यवाद। हामी सल्यानी टिमुर, कीवी, आलु, सुन्तला र जडीबुटीको शुद्ध उत्पादन उचित मूल्यमा उपलब्ध गराउन प्रतिबद्ध छौं। बथान–बागचौर–कोटमौलाका किसानहरूलाई प्रत्यक्ष बजार पहुँच दिनु र उपभोक्तालाई गुणस्तरीय सामग्री उपलब्ध गराउनु हाम्रो मुख्य उद्देश्य हो।',
                  'Dear Farmers, Valued Customers & Business Partners, Namaskar! Thank you for trusting Dhakal Traders & Suppliers. We are committed to making pure Salyani Timur, kiwi, aalu, suntala/orange, and herbs available at fair prices. Our main objective is to give Bathan–Bagchaur–Kotmaula farmers direct market access and deliver quality products to consumers.',
                )}
              </p>
              <div style={{ fontSize: 13, color: '#00b4d8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                {t('नेतृत्वका आधारहरू — इमान्दारिता, किसानमैत्री मूल्य र दुई दशकको निरन्तर सेवा', 'Leadership Pillars — Integrity, Farmer-Friendly Pricing & Two Decades of Service')}
              </div>
            </div>
          </div>
        </section>

        {/* ===== 6. हाम्रो टोली — OUR TEAM ===== */}
        <section id="team" className="gss-section" style={{ paddingTop: 60 }}>
          <div className="gss-container">
            <div className="gss-head gss-head--center">
              <span className="gss-eyebrow" style={{ color: '#003371' }}>
                {t('हाम्रो टोली', 'Our Team')}
              </span>
              <h2 className="gss-h2" style={{ textAlign: 'center' }}>
                {t('बथान, बागचौर, सल्यान', 'Bathan, Bagchaur, Salyan')}
              </h2>
              <p className="gss-sub" style={{ color: '#475569', textAlign: 'center', maxWidth: 700, marginInline: 'auto', fontSize: 16 }}>
                {t(
                  'हाम्रो सानो तर समर्पित टोली बथान, बागचौर–९, सल्यानमा संकलन केन्द्र, भण्डारण, ग्रेडिङ, प्याकेजिङ र ढुवानी व्यवस्थापनमा कार्यरत छ। हामी सल्यानी टिमुर, कीवी खेती, बथान आलु, बागचौर आलु, कोटमौला सुन्तला लगायत कृषि उत्पादनहरूको थोक तथा खुद्रा आपूर्ति गर्छौं।',
                  'Our small but dedicated team works at the Bathan, Bagchaur-9, Salyan collection center, managing storage, grading, packaging, and dispatch. We wholesale and retail Salyani Timur, kiwi farming produce, Bathan aalu, Bagchaur aalu, Kotmaula suntala, and other agricultural produce.',
                )}
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 22,
                marginTop: 34,
              }}
            >
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <div style={{ fontSize: 32, marginBottom: 10 }} aria-hidden="true">👨‍💼</div>
                <div style={{ fontSize: 17, fontWeight: 700, color: '#003371', marginBottom: 6 }}>
                  {t('दिपक शर्मा (शर्मा दिपक)', 'Dipak Sharma (Sharma Dipak)')}
                </div>
                <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 10 }}>
                  {t('प्रोप्राइटर', 'Proprietor')}
                </p>
                <a href={'tel:' + phone} className="gss-btn gss-btn--navy gss-btn--sm" style={{ width: '100%' }}>
                  ☎ {t('फोन', 'Call')}
                </a>
              </div>
              <div style={{ background: '#fff', borderRadius: 18, padding: '24px 26px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <div style={{ fontSize: 32, marginBottom: 10 }} aria-hidden="true">👥</div>
                <div style={{ fontSize: 17, fontWeight: 700, color: '#003371', marginBottom: 6 }}>
                  {t('कार्यकर्ता टोली', 'Staff Team')}
                </div>
                <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 10 }}>
                  {t('संकलन केन्द्र, भण्डारण, ग्रेडिङ र ढुवानी', 'Collection Center, Storage, Grading & Dispatch')}
                </p>
                <a href={'tel:' + phone} className="gss-btn gss-btn--outline gss-btn--sm" style={{ width: '100%' }}>
                  ☎ {t('सम्पर्क', 'Contact')}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 7. हाम्रो विशेषता — OUR SPECIALTY ===== */}
        <section id="specialty" className="gss-section gss-section--soft" style={{ paddingTop: 60 }}>
          <div className="gss-container">
            <div className="gss-head gss-head--center">
              <span className="gss-eyebrow" style={{ color: '#00b4d8' }}>
                {t('हाम्रो विशेषता', 'Our Specialty')}
              </span>
              <h2 className="gss-h2" style={{ textAlign: 'center' }}>
                {t(
                  'सल्यानी टिमुर व्यापार — शुद्ध सल्यानी टिमुर',
                  'Salyani Timur Trade — Pure Salyani Timur',
                )}
              </h2>
              <p className="gss-sub" style={{ color: '#475569', textAlign: 'center', maxWidth: 700, marginInline: 'auto', fontSize: 16 }}>
                {t(
                  'हाम्रो मुख्य विशेषता सल्यानी टिमुर (Timbur / Zanthoxylum armatum) व्यापार हो। बथान, बागचौर र कोटमौलाका किसानबाट संकलित शुद्ध, सुकाइएको र ग्रेडिङ गरिएको टिमुर नेपालभर पठाइन्छ। टिमुर कहाँ पाइन्छ भनी सोध्नुहुन्छ? ढकाल ट्रेडर्स, बागचौर–९, बथान, सल्यानमा सम्पर्क गर्नुहोस्।',
                  'Our main specialty is Salyani Timur (Timbur / Zanthoxylum armatum) trade. Pure, dried and graded Timur collected from farmers in Bathan, Bagchaur and Kotmaula is shipped across Nepal. Wondering where to buy Timur? Contact Dhakal Traders, Bagchaur-9, Bathan, Salyan.',
                )}
              </p>
            </div>

            <div style={{ marginTop: 32 }}>
              <div
                style={{
                  background: '#fff',
                  borderRadius: 20,
                  overflow: 'hidden',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 12px 36px rgba(0,51,113,0.06)',
                }}
              >
                <img
                  src="/images/timur-fresh-branch.jpg"
                  alt={t('बथान, बागचौर–९, सल्यानको ताजा सल्यानी टिमुर शाखा', 'Fresh Salyani Timur branch from Bathan, Bagchaur-9, Salyan')}
                  style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '24px 28px' }}>
                  <h3 style={{ margin: '0 0 10px', fontSize: 21, color: '#003371' }}>
                    {t('टिमुर कहाँ पाइन्छ? — बथान, बागचौर, सल्यान', 'Where to buy Timur? — Bathan, Bagchaur, Salyan')}
                  </h3>
                  <p style={{ margin: '0 0 18px', fontSize: 15, color: '#475569', lineHeight: 1.7 }}>
                    {t(
                      'सल्यानी टिमुर थोक तथा खुद्रा खरीद विक्रीको लागि ढकाल ट्रेडर्स एण्ड सप्लायर्स, बागचौर नगरपालिका–९, बथान, सल्यानमा सम्पर्क गर्नुहोस्। शुद्ध टिमुर, टिमुरको अचारको सामग्री र टिमुरको नेपालमा वर्तमान दर जानकारीका लागि हाम्रो सम्पर्क नम्बर +९७७-९८५७८२३४०० मा फोन गर्नुहोस्।',
                      'For Salyani Timur wholesale and retail buy-sell, contact Dhakal Traders & Suppliers, Bagchaur Municipality-9, Bathan, Salyan. For pure Timur, timbur ko aachar ingredients, and current timbur rate in Nepal, call +977-9857823400.',
                    )}
                  </p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <a href={'tel:' + phone} className="gss-btn gss-btn--navy">
                      📞 {t('फोन गर्नुहोस्', 'Call Now')}
                    </a>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gss-btn gss-btn--outline"
                    >
                      💬 WhatsApp
                    </a>
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: 30,
                  background: '#003371',
                  color: '#fff',
                  borderRadius: 20,
                  padding: '28px 30px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 20,
                }}
              >
                <div>
                  <div style={{ fontSize: 12.5, color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                    {t('बथान टिमुर', 'Bathan Timur')}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>
                    {t('शुद्ध सल्यानी टिमुर', 'Pure Salyani Timur')}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12.5, color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                    {t('बागचौर टिमुर', 'Bagchaur Timur')}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>
                    {t('थोक र खुद्रा', 'Wholesale & Retail')}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12.5, color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                    {t('कोटमौला टिमुर', 'Kotmaula Timur')}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>
                    {t('किसान संकलन', 'Farmer Sourcing')}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12.5, color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                    {t('नेपालमा टिमुर दर', 'Timur Rate in Nepal')}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>
                    {t('सम्पर्क गर्नुहोस्', 'Contact Us')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 8. हाम्रा प्रमुख सेवाहरू — OUR MAIN SERVICES ===== */}
        <section id="services" className="gss-section gss-section--soft" style={{ paddingTop: 60 }}>
          <div className="gss-container">
            <div className="gss-head gss-head--center">
              <span className="gss-eyebrow" style={{ color: '#003371' }}>
                {t('हाम्रा प्रमुख सेवाहरू', 'Our Main Services')}
              </span>
              <h2 className="gss-h2" style={{ textAlign: 'center' }}>
                {t('हामीले प्रदान गर्ने उत्पादन र सेवाहरू', 'Products & Services We Provide')}
              </h2>
              <p className="gss-sub" style={{ color: '#475569', textAlign: 'center', maxWidth: 700, marginInline: 'auto', fontSize: 16 }}>
                {t(
                  'हामी सल्यानी टिमुर, कीवी खेती, बथान आलु, बागचौर आलु, कोटमौला सुन्तला, जडीबुटी, अदुवा, कागती, लसुन, Besar, simi, भाँगो लगायत कृषि उत्पादन थोक तथा खुद्रा आपूर्ति गर्छौं।',
                  'We supply Salyani Timur, kiwi farming produce, Bathan aalu, Bagchaur aalu, Kotmaula suntala, herbs, ginger, lemon, garlic, turmeric, simi, bhango and other agricultural produce wholesale and retail.',
                )}
              </p>
            </div>

            <div className="gss-services-grid" style={{ marginTop: 34 }}>
              {serviceList.map((svc, i) => (
                <div key={i} className="gss-service-card">
                  <div className="gss-service-icon">{svc.icon}</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: 19, color: '#003371' }}>
                    {svc.titleNe}
                  </h3>
                  <p style={{ margin: 0, fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                    {svc.descNe}
                  </p>
                  <div
                    style={{
                      marginTop: 14,
                      paddingTop: 12,
                      borderTop: '1px solid #e2e8f0',
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: '#00b4d8',
                    }}
                  >
                    {t('थोक / खुद्रा अर्डर', 'Wholesale / Retail Order')}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 36, textAlign: 'center' }}>
              <a
                href="/shop"
                onClick={(e) => { e.preventDefault(); navigateTo('/shop'); }}
                className="gss-btn gss-btn--navy"
              >
                🛒 {t('सबै उत्पादन हेर्नुहोस् — अनलाइन स्टोर', 'Browse All Products — Online Store')}
              </a>
            </div>
          </div>
        </section>

        {/* ===== 9. CONTACT ===== */}
        <section id="contact" className="gss-section gss-section--navy" style={{ paddingTop: 60, paddingBottom: 40 }}>
          <div className="gss-container">
            <div className="gss-head gss-head--center" style={{ color: '#fff' }}>
              <span className="gss-eyebrow gss-eyebrow--light">{t('सम्पर्क गर्नुहोस्', 'Contact Us')}</span>
              <h2 className="gss-h2 gss-h2--light" style={{ textAlign: 'center' }}>
                {t('ढकाल ट्रेडर्स एण्ड सप्लायर्स', 'Dhakal Traders & Suppliers')}
              </h2>
              <p className="gss-sub gss-sub--light" style={{ textAlign: 'center', maxWidth: 700, marginInline: 'auto', fontSize: 15 }}>
                {t(
                  'सल्यानी टिमुर, कीवी, आलु, सुन्तला र जडीबुटीको थोक मूल्य र अर्डरको लागि हाम्रो सम्पर्कमा आउनुहोस्।',
                  'For wholesale prices and orders of Salyani Timur, kiwi, aalu, suntala and herbs, contact us.',
                )}
              </p>
            </div>

            <div
              style={{
                marginTop: 30,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 18,
              }}
            >
              <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 16, padding: 22 }}>
                <div style={{ fontSize: 12.5, color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
                  {t('ठेगाना', 'Address')}
                </div>
                <div style={{ fontSize: 15, color: '#fff', lineHeight: 1.6 }}>
                  {t('ढकाल ट्रेडर्स एण्ड सप्लायर्स', 'Dhakal Traders & Suppliers')}<br />
                  {t('बागचौर नगरपालिका–९, बथान, सल्यान', 'Bagchaur Municipality-9, Bathan, Salyan')}<br />
                  {t('कर्णाली प्रदेश, नेपाल', 'Karnali Province, Nepal')}
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 16, padding: 22 }}>
                <div style={{ fontSize: 12.5, color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
                  {t('फोन / व्हाट्सएप', 'Phone / WhatsApp')}
                </div>
                <div style={{ fontSize: 15, color: '#fff', lineHeight: 1.6 }}>
                  <a href={'tel:' + phone} style={{ color: '#fff', textDecoration: 'underline' }}>{phone}</a><br />
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#7dd3fc', textDecoration: 'none' }}
                  >
                    💬 WhatsApp
                  </a>
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 16, padding: 22 }}>
                <div style={{ fontSize: 12.5, color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
                  {t('समय', 'Hours')}
                </div>
                <div style={{ fontSize: 15, color: '#fff', lineHeight: 1.6 }}>
                  {t('आइत–शुक्र: बिहान ७:००–बेलुका ७:००', 'Sun–Fri: 7:00 AM – 7:00 PM')}<br />
                  {t('शनिबार: फोन सम्पर्कमा उपलब्ध', 'Saturday: Available on call')}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 32, textAlign: 'center' }}>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, marginBottom: 14 }}>
                {t(
                  'खोज शब्दहरू: सल्यानी टिमुर, टिमुर कहाँ पाइन्छ, टिमुरको अचार, कीवी खेती बथान, कीवी बागचौर, कीवी कोटमौला, कीवी बगैँचा, बथान आलु, बागचौर आलु, कोटमौला सुन्तला, दिपक शर्मा, शर्मा दिपक, नेपालमा टिमुर दर',
                  'Search terms: Salyan Timur, where to buy Timur, timbur ko aachar, kiwi farming Bathan, kiwi Bagchaur, kiwi Kotmaula, kiwi bagaichha, Bathan aalu, Bagchaur aalu, Kotmaula suntala, Dipak Sharma, Sharma Dipak, timbur rate in Nepal',
                )}
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter brand={brand} lang={wvm.lang} navigateTo={navigateTo} />

      <CartDrawer
        open={wvm.cartOpen}
        items={wvm.cartItems}
        total={wvm.cartTotal}
        customer={wvm.checkoutCustomer}
        lang={wvm.lang}
        onClose={() => wvm.closeCart()}
        onUpdateQty={(id, qty) => wvm.updateCartQty(id, qty)}
        onRemoveItem={(id) => wvm.removeFromCart(id)}
        onClearCart={() => wvm.clearCart()}
        onPreviewCheckout={(buyer) => wvm.openCheckoutPreview(buyer)}
      />
      <CheckoutModal
        open={wvm.checkoutOpen}
        step={wvm.checkoutStep}
        preview={wvm.checkoutPreview}
        customer={wvm.checkoutCustomer}
        result={wvm.checkoutResult}
        error={wvm.checkoutError}
        isPreviewing={wvm.isPreviewingCheckout}
        isCheckingOut={wvm.isCheckingOut}
        lang={wvm.lang}
        onConfirm={(buyer) => wvm.confirmCheckout(buyer)}
        onBackToCart={() => wvm.backToCart()}
        onClose={() => wvm.closeCheckout()}
      />
    </div>
  );
}
