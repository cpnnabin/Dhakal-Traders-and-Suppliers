import React, { useEffect, useMemo } from 'react';
import ownerPhoto from '../../assets/dipak-sharma.jpg';
import salyanHero from '../../assets/salyan-hero.jpg';
import timurShowcase from '../../assets/timur-showcase.jpg';
import hubWarehouse from '../../assets/hub-warehouse.jpg';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import SiteHeader from '../widgets/layout/siteHeader.jsx';
import SiteFooter from '../widgets/layout/siteFooter.jsx';
import CartDrawer from '../widgets/cart/cartDrawer.jsx';
import CheckoutModal from '../widgets/cart/checkoutModal.jsx';
import FannedCarouselSection from '../widgets/sections/fannedCarouselSection.jsx';
import CopyButton from '../widgets/ui/copyButton.jsx';
import '../../styles/app.css';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

const ABOUT_TABS = [
  { href: '/about-us/introduction', key: 'introduction', ne: 'परिचय', en: 'Introduction' },
  { href: '/about-us/history', key: 'history', ne: 'हाम्रो इतिहास', en: 'Our History' },
  { href: '/about-us/mission-vision', key: 'mission-vision', ne: 'मिशन र दृष्टि', en: 'Mission & Vision' },
  { href: '/chairman', key: 'chairman', ne: 'प्रोप्राइटरको सन्देश', en: 'Message from Proprietor' },
  { href: '/about-us/staff', key: 'staff', ne: 'हाम्रो टोली', en: 'Our Staff' },
];

const FACILITY_TABS = [
  { href: '/facilities', key: 'overview', ne: 'सबै सुविधा', en: 'Overview' },
  { href: '/facilities/daily-agricultural-supplies', key: 'daily-agricultural-supplies', ne: 'दैनिक तथा कृषि सामग्री', en: 'Daily & Agricultural Supplies' },
  { href: '/facilities/herb-collection', key: 'herb-collection', ne: 'जडीबुटी संकलन', en: 'Herb Collection' },
  { href: '/facilities/timur-trade', key: 'timur-trade', ne: 'टिमुर व्यापार', en: 'Timur Trade' },
  { href: '/facilities/wholesale-transport', key: 'wholesale-transport', ne: 'थोक तथा ढुवानी', en: 'Wholesale & Transport' },
];

const HISTORY_TIMELINE = [
  { yearNe: 'वि.सं. २०६२', yearEn: '2005 A.D.', titleNe: 'सुरुवात — सानो पसलबाट ठूलो यात्रा', titleEn: 'Humble Beginning in Bathan, Bagchaur', descNe: 'दिपक शर्माको नेतृत्वमा बागचौर नगरपालिका–९, बथान, सल्यानमा दैनिक उपभोग्य तथा कृषि सामग्रीको सानो व्यापारिक केन्द्र सुरु।', descEn: 'Founded by Dipak Sharma in Bathan, Bagchaur Municipality-9, Salyan with limited capital and a strong commitment to local farmers.' },
  { yearNe: 'वि.सं. २०६८', yearEn: '2011 A.D.', titleNe: 'जडीबुटी तथा टिमुर संकलन विस्तार', titleEn: 'Herbs & Timur Procurement Network', descNe: 'सल्यानका पहाडी गाउँबाट टिमुर, अदुवा, लसुन र जडीबुटी प्रत्यक्ष किसानबाट संकलन र ग्रेडिङ सुरु।', descEn: 'Expanded direct farm-gate collection of Salyani Timur, ginger, garlic, and medicinal herbs across rural Salyan.' },
  { yearNe: 'वि.सं. २०७५', yearEn: '2018 A.D.', titleNe: 'थोक ढुवानी सञ्जाल विस्तार', titleEn: 'Regional Wholesale & Cargo Dispatch', descNe: 'दाङ, नेपालगञ्ज, बुटवल, पोखरा र काठमाडौंसम्म नियमित साप्ताहिक थोक आपूर्ति सेवा स्थापना।', descEn: 'Built reliable consolidated weekly dispatch routes serving Dang, Nepalgunj, Butwal, Pokhara, and Kathmandu.' },
  { yearNe: 'वि.सं. २०८३', yearEn: '2026 A.D.', titleNe: 'डिजिटल स्टोर र लाइभ इन्भेन्टरी', titleEn: 'Digital Storefront & Live Stock System', descNe: 'लाइभ स्टक, पारदर्शी मूल्य, अनलाइन कार्ट र किसानमैत्री समाचार पोर्टलसहित आधुनिक सेवा विस्तार।', descEn: 'Modernized operations with online cart checkout, live database inventory, and bilingual farmer guides.' },
];

const DISPATCH_ROWS = [
  { dest: 'Bagchaur / Local Salyan', days: 'Daily (Same Day)', lead: '1–4 Hours', min: 'Any qty' },
  { dest: 'Dang (Tulsipur / Ghorahi)', days: 'Sun, Tue, Thu, Fri', lead: '1 Day', min: '25 kg+' },
  { dest: 'Nepalgunj / Kohalpur', days: 'Sun, Tue, Fri', lead: '1–2 Days', min: '50 kg+' },
  { dest: 'Butwal / Bhairahawa', days: 'Tue, Fri', lead: '2 Days', min: '50 kg+' },
  { dest: 'Kathmandu / Pokhara', days: 'Sun, Wed, Fri', lead: '2–3 Days', min: '50 kg+' },
];

export default function SectionSubPagesScreen({
  section, // 'about' | 'facilities'
  subPage,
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
    if (section === 'about' && subPage === 'chairman') {
      document.title = 'प्रोप्राइटर दिपक शर्माको भनाइ | Message from Dipak Sharma';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, subPage]);

  const brand = wvm.siteInfo?.brand;
  const owner = wvm.siteInfo?.owner;
  const phone = brand?.phones?.[0] || '+977-9857823400';
  const tabs = section === 'about' ? ABOUT_TABS : FACILITY_TABS;

  const teamRows = useMemo(() => {
    const dynamicTeam = Array.isArray(wvm.team) ? wvm.team : [];
    const leader = {
      id: 'founder',
      nameNe: owner?.nameNe || 'दिपक शर्मा',
      nameEn: owner?.nameEn || 'Dipak Sharma',
      roleNe: owner?.roleNe || 'प्रोप्राइटर',
      roleEn: owner?.roleEn || 'Proprietor',
      deptNe: 'नेतृत्व',
      deptEn: 'Executive Leadership',
      phone: owner?.phone || phone,
      email: owner?.email || brand?.email || '',
      img: owner?.imageUrl || ownerPhoto,
    };
    const rest = dynamicTeam.map((m) => ({
      id: m.id,
      nameNe: m.name_ne || m.name_en,
      nameEn: m.name_en || m.name_ne,
      roleNe: m.role_ne || m.role_en,
      roleEn: m.role_en || m.role_ne,
      deptNe: m.dept_ne || m.dept_en || 'टोली',
      deptEn: m.dept_en || m.dept_ne || 'Team',
      phone: m.phone || '',
      email: m.email || '',
      img: m.photo_url || '',
    }));
    return [leader, ...rest];
  }, [wvm.team, owner, phone, brand?.email]);

  const matchingProducts = useMemo(() => {
    const list = wvm.products || [];
    if (subPage === 'timur-trade') {
      return list.filter((p) => /timur|timbur|टिमुर/i.test(`${p.nameEn} ${p.nameNe} ${p.category}`));
    }
    if (subPage === 'herb-collection') {
      return list.filter((p) => /herb|timur|ginger|garlic|bhango|जडीबुटी|टिमुर|अदुवा|लसुन/i.test(`${p.nameEn} ${p.nameNe} ${p.categoryName || p.category}`));
    }
    if (subPage === 'daily-agricultural-supplies') {
      return list.filter((p) => /daily|grain|agri|supply|bean|potato|kiwi|lemon|orange|दैनिक|कृषि|खाद्यान्न/i.test(`${p.nameEn} ${p.nameNe} ${p.categoryName || p.category}`));
    }
    return list.slice(0, 4);
  }, [wvm.products, subPage]);

  if (!wvm.siteInfo) {
    return (
      <div className="dt-app dt-loader-screen">
        <div className="dt-spinner" aria-hidden="true" />
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>Loading Dhakal Traders...</p>
      </div>
    );
  }

  const pagesData = wvm.pages || {};
  const introP = pagesData.introduction || {};
  const histP = pagesData.history || {};
  const mvP = pagesData.missionVision || {};
  const facMap = pagesData.facilities || {};
  const curFac = facMap[subPage] || {};
  const timelineRows = Array.isArray(histP.timeline) && histP.timeline.length > 0 ? histP.timeline : HISTORY_TIMELINE;
  const dispatchRows =
    Array.isArray(facMap['wholesale-transport']?.dispatchRows) && facMap['wholesale-transport'].dispatchRows.length > 0
      ? facMap['wholesale-transport'].dispatchRows
      : DISPATCH_ROWS;

  const heroMeta = {
    'about:introduction': {
      bc: t('परिचय', 'INTRODUCTION'),
      icon: '🏢',
      title: t(introP.heroTitleNe || 'परिचय र स्वागत', introP.heroTitleEn || 'Introduction — Who We Are'),
      sub: t(introP.heroSubNe || 'वि.सं. २०६२ देखि बागचौर नगरपालिका–९, बथान, सल्यानबाट गुणस्तरीय जडीबुटी, कृषि उपज र दैनिक सामग्रीको विश्वसनीय सेवा।', introP.heroSubEn || 'Trusted wholesale & retail agricultural trading hub serving farmers and buyers from Bathan, Bagchaur-9, Salyan since 2062 B.S.'),
    },
    'about:history': {
      bc: t('हाम्रो इतिहास', 'OUR HISTORY'),
      icon: '📜',
      title: t(histP.heroTitleNe || 'हाम्रो इतिहास (वि.सं. २०६२ देखि)', histP.heroTitleEn || 'Our History & Heritage (Est. 2062 B.S.)'),
      sub: t(histP.heroSubNe || 'सानो पसलबाट सुरु भई सल्यानको प्रतिष्ठित कृषि तथा जडीबुटी व्यापार केन्द्रसम्मको दुई दशकको यात्रा।', histP.heroSubEn || 'Two decades of honest weighing, fair farmer pricing, and sustainable market linkage across Nepal.'),
    },
    'about:mission-vision': {
      bc: t('मिशन र दृष्टि', 'MISSION & VISION'),
      icon: '🎯',
      title: t(mvP.heroTitleNe || 'हाम्रो लक्ष्य, दृष्टि र मिशन', mvP.heroTitleEn || 'Mission, Vision & Core Values'),
      sub: t(mvP.heroSubNe || 'नाफाभन्दा पहिले विश्वास — किसानलाई उचित मूल्य र उपभोक्तालाई शुद्ध उत्पादन पुर्‍याउने हाम्रो प्रतिबद्धता।', mvP.heroSubEn || 'Putting trust before profit — connecting rural growers with urban markets through ethical, transparent trade.'),
    },
    'about:chairman': {
      bc: t('प्रोप्राइटरको सन्देश', 'MESSAGE FROM PROPRIETOR'),
      icon: '👤',
      title: t(
        `${owner?.roleNe || 'प्रोप्राइटर'}को पूरा सन्देश`,
        `Message from ${owner?.roleEn || 'Proprietor'}`,
      ),
      sub: t(
        `इमान्दारिता, किसानमैत्री मूल्य र दुई दशकको निरन्तर सेवाको पूर्ण विवरण (${owner?.nameNe || 'दिपक शर्मा'})।`,
        `Complete reflections, leadership principles, vision, and credentials of ${owner?.nameEn || 'Dipak Sharma'}.`,
      ),
    },
    'about:staff': {
      bc: t('हाम्रो टोली', 'OUR STAFF'),
      icon: '👥',
      title: t('हाम्रो समर्पित टोली', 'Our Leadership & Dedicated Staff'),
      sub: t('बागचौर–९, बथान, सल्यान केन्द्रबाट संकलन, ग्रेडिङ र ग्राहक सेवामा खटिने नेतृत्व र सदस्यहरू।', 'The leadership and staff keeping sourcing, quality grading, and Nepal-wide dispatch running smoothly.'),
    },
    'facilities:daily-agricultural-supplies': {
      bc: t('दैनिक तथा कृषि सामग्री', 'DAILY & AGRICULTURAL SUPPLIES'),
      icon: '🛍️',
      title: t(curFac.titleNe || 'दैनिक तथा कृषि सामग्री मार्ट', curFac.titleEn || 'Daily & Agricultural Supplies'),
      sub: t(curFac.subNe || 'उचित मूल्यमा दैनिक उपभोग्य सामग्री, खाद्यान्न, गुणस्तरीय बीउविजन र कृषि सामग्री एकै स्थानमा।', curFac.subEn || 'Household essentials, mixed grains, organic fertilizers, seeds, and farm inputs at honest wholesale & retail prices.'),
    },
    'facilities:herb-collection': {
      bc: t('जडीबुटी संकलन', 'HERB COLLECTION'),
      icon: '🌿',
      title: t(curFac.titleNe || 'प्रत्यक्ष जडीबुटी संकलन केन्द्र', curFac.titleEn || 'Herb Collection & Grading Center'),
      sub: t(curFac.subNe || 'सल्यानका पहाडी भेगका किसानबाट प्रत्यक्ष संकलन, चिस्यान जाँच, सफाइ र दोहोरो ग्रेडिङ।', curFac.subEn || 'Direct farm-gate procurement from Salyan hills with shade drying, double winnowing, and moisture verification.'),
    },
    'facilities:timur-trade': {
      bc: t('टिमुर व्यापार', 'TIMUR TRADE'),
      icon: '🌶️',
      title: t(curFac.titleNe || 'सल्यानी टिमुर व्यापार', curFac.titleEn || 'Salyani Timur Trade & Supply'),
      sub: t(curFac.subNe || 'बागचौर, सल्यानको प्रसिद्ध टिमुर (Zanthoxylum armatum) सफा, ग्रेडिङ गरी थोक तथा खुद्रा आपूर्ति।', curFac.subEn || 'Authentic Salyani Timur (Zanthoxylum armatum) cleaned, graded, and supplied wholesale & retail.'),
    },
    'facilities:wholesale-transport': {
      bc: t('थोक तथा ढुवानी', 'WHOLESALE & TRANSPORT'),
      icon: '🚚',
      title: t(curFac.titleNe || 'थोक आपूर्ति तथा साप्ताहिक ढुवानी सेवा', curFac.titleEn || 'Wholesale Supply & Transport Logistics'),
      sub: t(curFac.subNe || 'बागचौर केन्द्रबाट दाङ, नेपालगञ्ज, बुटवल, पोखरा र काठमाडौंसम्म नियमित र सुरक्षित ढुवानी।', curFac.subEn || 'Consolidated weekly trucks delivering wholesale spices, herbs, and produce reliably across Nepal.'),
    },
  }[`${section}:${subPage}`] || {
    bc: section.toUpperCase(),
    icon: '📄',
    title: t('ढकाल ट्रेडर्स एण्ड सप्लायर्स', 'Dhakal Traders & Suppliers'),
    sub: '',
  };

  const go = (e, href) => {
    e.preventDefault();
    navigateTo(href);
  };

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

      <main style={{ background: '#f8fafc' }}>
        <section className="sub-hero">
          <img
            src={
              subPage === 'timur-trade'
                ? timurShowcase
                : subPage === 'herb-collection' || subPage === 'wholesale-transport' || subPage === 'history'
                  ? hubWarehouse
                  : salyanHero
            }
            alt={heroMeta.title}
            className="sub-hero-img"
          />
          <div className="sub-hero-scrim" aria-hidden="true" />
          <div className="gss-container sub-hero-inner">
            <div className="gss-page-bc">
              <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
              <span>›</span>
              <button type="button" onClick={() => navigateTo(section === 'about' ? '/about-us' : '/facilities')}>
                {section === 'about' ? t('हाम्रो बारेमा', 'ABOUT US') : t('सुविधाहरू', 'FACILITIES')}
              </button>
              <span>›</span>
              <span>{heroMeta.bc}</span>
            </div>
            <span className="sub-hero-kicker">
              {section === 'about'
                ? t('ढकाल ट्रेडर्स एण्ड सप्लायर्स · वि.सं. २०६२', 'DHAKAL TRADERS & SUPPLIERS · EST. 2062 B.S.')
                : t('सल्यान संकलन तथा आपूर्ति केन्द्र', 'SALYAN COLLECTION & SUPPLY HUB')}
            </span>
            <h1>{heroMeta.title}</h1>
            <p className="sub-hero-sub">{heroMeta.sub}</p>

            <nav className="sub-pill-nav" aria-label="Section navigation">
              {tabs.map((tab) => {
                const active = tab.key === subPage;
                return (
                  <a
                    key={tab.href}
                    href={tab.href}
                    onClick={(e) => go(e, tab.href)}
                    className={`sub-pill${active ? ' is-active' : ''}`}
                  >
                    {t(tab.ne, tab.en)}
                  </a>
                );
              })}
            </nav>
          </div>
        </section>

        <section className="sub-body-overlap">
          <div className="gss-container">
            {/* ABOUT: INTRODUCTION (Who We Are Today — distinct from History!) */}
            {section === 'about' && subPage === 'introduction' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                <div className="sub-shell-card">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 32, alignItems: 'center' }}>
                    <div>
                      <div className="gss-sheet-head" style={{ marginBottom: 14 }}>
                        <span className="gss-sheet-bar" />
                        <h2 style={{ margin: 0, fontSize: 26, color: '#003371' }}>
                          {t(introP.headingNe || 'ढकाल ट्रेडर्स एण्ड सप्लायर्स के हो?', introP.headingEn || 'Who We Are')}
                        </h2>
                      </div>
                      <blockquote className="gss-lead-bar" style={{ marginBottom: 16 }}>
                        {t(
                          introP.leadNe || 'सल्यान जिल्लाको बागचौर नगरपालिका–९, बथानमा अवस्थित एक विश्वासिलो कृषि, जडीबुटी तथा दैनिक उपभोग्य वस्तुको थोक र खुद्रा व्यापार केन्द्र।',
                          introP.leadEn || 'A trusted wholesale and retail hub in Bathan, Bagchaur Municipality-9, Salyan connecting rural growers directly with buyers across Nepal.',
                        )}
                      </blockquote>
                      <p className="gss-sub" style={{ marginBottom: 14 }}>
                        {t(
                          introP.p1Ne || 'हामी सल्यानका पहाडी गाउँहरूमा उत्पादन हुने शुद्ध टिमुर, अदुवा, लसुन, भाङ्गो, किवी, सुन्तला, कागती, आलु, सिमी र जडीबुटी प्रत्यक्ष किसानबाट खरिद गरी सफा, ग्रेडिङ र सुरक्षित प्याकेजिङमार्फत देशभरका बजारमा पुर्‍याउँछौं।',
                          introP.p1En || 'We source pure Salyani Timur, ginger, garlic, hemp seeds, kiwi, oranges, lemons, potatoes, beans, and medicinal herbs directly from hill farmers — cleaning, grading, and dispatching across Nepal.',
                        )}
                      </p>
                      <p className="gss-sub" style={{ marginBottom: 18 }}>
                        {t(
                          introP.p2Ne || 'साथै, स्थानीय परिवार र किसानहरूका लागि उचित मूल्यमा खाद्यान्न, कृषि सामग्री, बीउविजन र दैनिक उपभोग्य सामानहरू एउटै छानामुनि उपलब्ध गराउँछौं।',
                          introP.p2En || 'At the same time, our Bagchaur hub supplies local households and farmers with quality grains, agricultural inputs, seeds, and daily essentials under one roof.',
                        )}
                      </p>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => navigateTo('/shop')}>
                          {t('उत्पादनहरू हेर्नुहोस् →', 'Explore Shop →')}
                        </button>
                        <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => navigateTo('/about-us/history')}>
                          {t('हाम्रो इतिहास (२०६२)', 'Our History (2062 B.S.)')}
                        </button>
                      </div>
                    </div>

                    <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 16px 36px -20px rgba(0,51,113,0.28)' }}>
                      <img src={introP.img || salyanHero} alt="बागचौर नगरपालिका–९, बथान, सल्यान" style={{ width: '100%', height: 340, objectFit: 'cover', display: 'block' }} />
                      <div style={{ position: 'absolute', inset: 'auto 0 0 0', padding: '16px 18px', background: 'linear-gradient(180deg, transparent, rgba(0,26,62,0.88))', color: '#fff', fontSize: 13.5, fontWeight: 700 }}>
                        📍 {t('बागचौर नगरपालिका–९, बथान, सल्यान, नेपाल', 'Bathan, Bagchaur Municipality-9, Salyan, Nepal')}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
                  {(Array.isArray(introP.cards) && introP.cards.length > 0
                    ? introP.cards.map((c, idx) => ({ ...c, cls: idx === 1 ? 'sub-accent-card--cyan' : idx === 2 ? 'sub-accent-card--teal' : '' }))
                    : [
                        { icon: '🌶️', cls: '', href: '/facilities/timur-trade', ne: 'टिमुर तथा जडीबुटी', en: 'Timur & Herbs', subNe: 'चिस्यान जाँच र ग्रेडिङ गरिएको शुद्ध टिमुर', subEn: 'Moisture-checked, export-grade Salyani Timur' },
                        { icon: '🥝', cls: 'sub-accent-card--cyan', href: '/shop', ne: 'ताजा पहाडी कृषि उपज', en: 'Fresh Hill Produce', subNe: 'अदुवा, लसुन, किवी, सुन्तला, कागती र आलु', subEn: 'Ginger, garlic, kiwi, citrus & potatoes' },
                        { icon: '🛍️', cls: 'sub-accent-card--teal', href: '/facilities/daily-agricultural-supplies', ne: 'दैनिक तथा कृषि सामग्री', en: 'Daily & Agri Supplies', subNe: 'खाद्यान्न, बीउविजन र घरायसी सामग्री', subEn: 'Grains, seeds & everyday essentials' },
                        { icon: '🚚', cls: '', href: '/facilities/wholesale-transport', ne: 'थोक ढुवानी सेवा', en: 'Wholesale Logistics', subNe: 'दाङ, बुटवल, पोखरा र काठमाडौंसम्म आपूर्ति', subEn: 'Scheduled weekly dispatch across Nepal' },
                      ]
                  ).map((c) => (
                    <a
                      key={c.en}
                      href={c.href}
                      onClick={(e) => { e.preventDefault(); navigateTo(c.href); }}
                      className={`sub-accent-card ${c.cls}`}
                      style={{ textDecoration: 'none', color: '#0f172a', padding: '22px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}
                    >
                      <span style={{ fontSize: 28 }}>{c.icon}</span>
                      <strong style={{ color: '#003371', fontSize: 16.5 }}>{t(c.ne, c.en)}</strong>
                      <span style={{ color: '#64748b', fontSize: 13.5, lineHeight: 1.5 }}>{t(c.subNe, c.subEn)}</span>
                    </a>
                  ))}
                </div>

                <div className="sub-kpi-row" style={{ marginBottom: 0 }}>
                  <div className="sub-kpi-tile">
                    <strong>2062 B.S.</strong>
                    <span>{t('स्थापना वर्ष (वि.सं.)', 'Founded in Salyan')}</span>
                  </div>
                  <div className="sub-kpi-tile">
                    <strong>{wvm.products.length || 13}</strong>
                    <span>{t('उपलब्ध उत्पादनहरू', 'Listed Products')}</span>
                  </div>
                  <div className="sub-kpi-tile">
                    <strong>{t('प्रत्यक्ष', 'Direct')}</strong>
                    <span>{t('किसानबाट खरिद र पारदर्शी तौल', 'Farm Sourcing & Fair Weight')}</span>
                  </div>
                  <div className="sub-kpi-tile">
                    <strong>{t('थोक / खुद्रा', 'Bulk & Retail')}</strong>
                    <span>{t('सल्यानदेखि नेपालभरि आपूर्ति', 'Salyan to Nationwide Dispatch')}</span>
                  </div>
                </div>
              </div>
            )}

            {/* ABOUT: HISTORY */}
            {section === 'about' && subPage === 'history' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                <div className="sub-shell-card">
                  <div className="gss-history-grid">
                    <div className="gss-history-left">
                      <div className="gss-legacy-ring">
                        <div className="gss-legacy-circle">
                          <small>{t('स्थापना', 'LEGACY SINCE')}</small>
                          <strong>{histP.badgeYear || '2062'}</strong>
                          <span>B.S.</span>
                        </div>
                      </div>
                      <h2 className="gss-history-title">
                        {t('हाम्रो', 'Our')} <span>{t('इतिहास', 'History')}</span>
                      </h2>
                      <div className="gss-short-bar" />
                    </div>

                    <div className="gss-history-right">
                      <blockquote className="gss-lead-bar">
                        {t(
                          histP.leadNe || 'ढकाल ट्रेडर्स एण्ड सप्लायर्स वि.सं. २०६२/०८/२३ (२००५ ई.सं.) मा बागचौर नगरपालिका–९, सल्यानमा दर्ता भई सञ्चालनमा आएको हो।',
                          histP.leadEn || 'Dhakal Traders & Suppliers was established in 2062 B.S. (2005 A.D.) in Bagchaur Municipality–9, Salyan as a farmer-first herbal and goods trading enterprise.',
                        )}
                      </blockquote>
                      {(wvm.siteInfo.aboutParagraphs || []).map((p, i) => (
                        <p key={i} className="gss-sub" style={{ marginBottom: 16 }}>
                          {t(p.ne, p.en)}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {timelineRows.map((item, idx) => (
                    <article key={idx} className="sub-timeline-row">
                      <div className="sub-timeline-year">{t(item.yearNe, item.yearEn)}</div>
                      <div>
                        <h3 style={{ margin: '0 0 8px', color: '#003371', fontSize: 20 }}>{t(item.titleNe, item.titleEn)}</h3>
                        <p style={{ margin: 0, color: '#334155', lineHeight: 1.75, fontSize: 15.5 }}>{t(item.descNe, item.descEn)}</p>
                      </div>
                    </article>
                  ))}
                  <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 14px 32px -22px rgba(0,51,113,0.22)' }}>
                    <img src={histP.img || hubWarehouse} alt="ढकाल ट्रेडर्स एण्ड सप्लायर्स बागचौर केन्द्र" style={{ width: '100%', maxHeight: 340, objectFit: 'cover', display: 'block' }} />
                  </div>
                </div>
              </div>
            )}

            {/* ABOUT: MISSION & VISION */}
            {section === 'about' && subPage === 'mission-vision' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
                <div className="sub-shell-card" style={{ padding: '28px 32px' }}>
                  <blockquote className="gss-lead-bar" style={{ marginBottom: 0 }}>
                    {t(
                      mvP.leadNe || 'नाफाभन्दा पहिले विश्वास — किसानलाई उचित मूल्य, उपभोक्तालाई शुद्ध उत्पादन र समाजलाई सम्मानजनक व्यापारिक पहिचान।',
                      mvP.leadEn || 'Trust before profit — fair prices for farmers, pure Salyan products for buyers, and an ethical trading standard built over two decades.',
                    )}
                  </blockquote>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
                  {(Array.isArray(mvP.pillars) && mvP.pillars.length > 0
                    ? mvP.pillars.map((c, idx) => ({ ...c, cls: idx === 1 ? 'sub-accent-card--cyan' : idx === 2 ? 'sub-accent-card--teal' : '' }))
                    : [
                        { icon: '🎯', cls: '', titleNe: 'लक्ष्य (Goal)', titleEn: 'Our Goal', textNe: 'सल्यानका ग्रामीण किसान र शहरका उपभोक्ताबीच विश्वासिलो, न्यायपूर्ण र दिगो कृषि तथा जडीबुटी आपूर्ति शृङ्खला स्थापना गर्नु।', textEn: 'Establish a fair, reliable, and ecological rural-urban agricultural and herbal supply chain starting from Salyan.' },
                        { icon: '👁️', cls: 'sub-accent-card--cyan', titleNe: 'दृष्टि (Vision)', titleEn: 'Our Vision', textNe: 'ढकाल ट्रेडर्स एण्ड सप्लायर्सलाई किसानमैत्री, गुणस्तरीय र विश्वसनीय पहिचानका रूपमा राष्ट्रिय स्तरमा स्थापित गर्नु।', textEn: 'Become a nationally trusted, farmer-friendly one-stop hub for Salyani Timur, herbs, produce, and daily goods.' },
                        { icon: '🤝', cls: 'sub-accent-card--teal', titleNe: 'मिशन (Mission)', titleEn: 'Our Mission', textNe: 'स्थानीय किसानलाई उचित मूल्य, स्वच्छ तौल, समयमै भुक्तानी र बजार पहुँच सुनिश्चित गर्दै उपभोक्तालाई शुद्ध उत्पादन उपलब्ध गराउनु।', textEn: 'Empower local growers with honest weighing, fair pricing, timely payment, and market access while delivering pure goods.' },
                      ]
                  ).map((card) => (
                    <article key={card.titleEn} className={`sub-accent-card ${card.cls}`}>
                      <div style={{ fontSize: 32, marginBottom: 12 }}>{card.icon}</div>
                      <h2 style={{ margin: '0 0 10px', color: '#003371', fontSize: 21 }}>{t(card.titleNe, card.titleEn)}</h2>
                      <p style={{ margin: 0, color: '#334155', lineHeight: 1.75, fontSize: 15.5 }}>{t(card.textNe, card.textEn)}</p>
                    </article>
                  ))}
                </div>

                <div className="sub-shell-card" style={{ background: 'linear-gradient(135deg, #002350, #003371)', color: '#fff', border: 'none' }}>
                  <h3 style={{ margin: '0 0 16px', color: '#7dd3fc', fontSize: 20 }}>{t('हाम्रा ४ मूल मूल्य', 'Our Core Values')}</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                    {(Array.isArray(mvP.values) && mvP.values.length > 0
                      ? mvP.values
                      : [
                          { titleNe: 'स्वच्छ तौल', titleEn: 'Honest Weight', subNe: 'पारदर्शी डिजिटल तौल', subEn: 'Accurate digital weighing' },
                          { titleNe: 'पारदर्शी मूल्य', titleEn: 'Transparent Pricing', subNe: 'सिधा किसान र बजार दर', subEn: 'Clear farm-to-market rates' },
                          { titleNe: 'समयमै भुक्तानी', titleEn: 'Timely Payment', subNe: 'तुरुन्त र भरपर्दो भुक्तानी', subEn: 'Prompt farmer settlements' },
                          { titleNe: 'गुणस्तरीय ग्रेडिङ', titleEn: 'Quality Grading', subNe: 'चिस्यान जाँच र सफाइ', subEn: 'Double-cleaned pure lots' },
                        ]
                    ).map((v) => (
                      <div key={v.titleEn || v.titleNe} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 14, padding: '16px 18px' }}>
                        <strong style={{ display: 'block', fontSize: 16, marginBottom: 4 }}>✓ {t(v.titleNe, v.titleEn)}</strong>
                        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.82)' }}>{t(v.subNe, v.subEn)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ABOUT: CHAIRMAN (Dedicated Executive Message & Profile) */}
            {section === 'about' && subPage === 'chairman' && (
              <div className="chair-full-grid" id="chairman">
                <aside className="chair-full-aside">
                  <div className="chair-arch-outer">
                    <div className="chair-arch-frame">
                      <img src={owner.imageUrl || ownerPhoto} alt={owner.nameEn} />
                    </div>
                    <span className="chair-arch-badge">EST. 2062 B.S.</span>
                  </div>

                  <div className="chair-dossier">
                    <h3>{t(owner.nameNe, owner.nameEn)}</h3>
                    <div className="chair-dossier-role">{t(owner.roleNe, owner.roleEn)}</div>

                    <dl className="chair-dossier-list">
                      <div>
                        <dt>{t('गृह स्थान', 'Hometown')}</dt>
                        <dd>{t(owner.hometownNe, owner.hometownEn)}</dd>
                      </div>
                      <div>
                        <dt>{t('दर्ता कार्यालय', 'Registration')}</dt>
                        <dd>{t(brand.registrationDateNe, brand.registrationDateEn)}</dd>
                      </div>
                      <div>
                        <dt>{t('प्रत्यक्ष फोन', 'Direct Phone')}</dt>
                        <dd>
                          <CopyButton
                            value={owner.phone}
                            label={owner.phone}
                            copyLabel={t('कपी', 'Copy')}
                            copiedLabel={t('कपी भयो', 'Copied')}
                          />
                        </dd>
                      </div>
                      <div>
                        <dt>{t('इमेल', 'Email')}</dt>
                        <dd>
                          <CopyButton
                            value={owner.email}
                            label={owner.email}
                            copyLabel={t('कपी', 'Copy')}
                            copiedLabel={t('कपी भयो', 'Copied')}
                          />
                        </dd>
                      </div>
                    </dl>

                    <div className="chair-dossier-ctas">
                      <a href={`tel:${owner.phone}`} className="gss-btn gss-btn--navy gss-btn--sm" style={{ flex: 1 }}>
                        ☎ {t('फोन', 'Call')}
                      </a>
                      <a
                        href={`https://wa.me/977${String(owner.phone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent('Namaste Dipak ji, reaching out via Dhakal Traders & Suppliers.')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gss-btn gss-btn--cyan gss-btn--sm"
                        style={{ flex: 1 }}
                      >
                        💬 WhatsApp
                      </a>
                    </div>
                  </div>
                </aside>

                <div className="chair-full-body">
                  <div className="chair-letter-prose">
                    <p className="chair-salutation">{t('आदरणीय किसान दाजुभाइ, दिदीबहिनी, ग्राहकवर्ग तथा व्यावसायिक साझेदारहरू,', 'Dear Farmers, Valued Customers & Business Partners,')}</p>
                    <p className="chair-salutation" style={{ marginTop: 0 }}>{t('नमस्कार!', 'Namaskar!')}</p>
                    <p>{t(owner.summaryNe, owner.summaryEn)}</p>
                    {(owner.biography || []).map((b, i) => (
                      <p key={i}>{t(b.ne, b.en)}</p>
                    ))}
                    <blockquote className="gss-chair-quote">
                      {t(
                        owner.quoteNe || 'व्यवसायको वास्तविक सफलता नाफामा मात्र होइन, ग्राहकको विश्वास र समाजको सम्मानमा निहित हुन्छ।',
                        owner.quoteEn || 'The true success of business lies not only in profit, but in customer trust and social respect.',
                      )}
                    </blockquote>
                  </div>

                  {Array.isArray(owner.quotes) && owner.quotes.length > 0 && (
                    <div className="chair-detail-block">
                      <h4>{t('प्रेरक विचारहरू', 'Guiding Quotes')}</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                        {owner.quotes.map((q, idx) => (
                          <div
                            key={idx}
                            style={{
                              background: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              borderLeft: '3px solid #00a9ce',
                              borderRadius: 12,
                              padding: '12px 14px',
                              fontSize: 14.5,
                              lineHeight: 1.6,
                              color: '#0f172a',
                              fontWeight: 500,
                            }}
                          >
                            “{t(q.ne || q.en, q.en || q.ne)}”
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="chair-detail-block">
                    <h4>{t('नेतृत्वका मुख्य आधारहरू', 'Core Leadership Pillars')}</h4>
                    <div className="gss-mini-grid">
                      {(owner.leadership || []).map((item) => (
                        <div key={item.titleEn} className="gss-mini-card gss-mini-card--pro">
                          <div className="gss-mini-icon" aria-hidden="true">{item.icon}</div>
                          <strong>{t(item.titleNe, item.titleEn)}</strong>
                          <p>{t(item.descNe, item.descEn)}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="chair-detail-split">
                    <div className="chair-detail-block">
                      <h4>{t('दृष्टि र प्रतिबद्धता', 'Vision & Commitments')}</h4>
                      <ul className="gss-mission-list">
                        {(owner.missionPoints || []).map((pt, idx) => (
                          <li key={idx}><span className="gss-check">✓</span><span>{t(pt.ne, pt.en)}</span></li>
                        ))}
                      </ul>
                    </div>
                    <div className="chair-detail-block">
                      <h4>{t('सम्मान र सामाजिक सेवा', 'Honors & Community Service')}</h4>
                      <p className="gss-muted" style={{ marginTop: 0 }}>{t(owner.serviceNe, owner.serviceEn)}</p>
                      <ul className="gss-mission-list">
                        {(owner.honors || []).map((h, idx) => (
                          <li key={idx}><span className="gss-check">★</span><span>{t(h.ne, h.en)}</span></li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="gss-chair-footer">
                    <div className="gss-chair-sign">
                      <div className="gss-chair-sig">{t(owner.nameNe, `Mr. ${owner.nameEn}`)}</div>
                      <small>{t(`${owner.roleNe || 'प्रोप्राइटर'} · ढकाल ट्रेडर्स एण्ड सप्लायर्स, बागचौर, सल्यान`, `${owner.roleEn || 'Proprietor'} · Dhakal Traders & Suppliers, Bagchaur, Salyan`)}</small>
                    </div>
                    <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => navigateTo('/shop')}>
                      {t('उत्पादन स्टोर हेर्नुहोस् →', 'Browse Live Store →')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ABOUT: STAFF */}
            {section === 'about' && subPage === 'staff' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {teamRows.map((m) => (
                  m.id === 'founder' ? (
                    <article
                      key={m.id}
                      className="sub-shell-card"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                        gap: 32,
                        alignItems: 'center',
                        padding: '32px 36px',
                      }}
                    >
                      <div style={{ maxWidth: 300, width: '100%', margin: '0 auto', position: 'relative' }}>
                        <img
                          src={m.img || ownerPhoto}
                          alt={t(m.nameNe, m.nameEn)}
                          style={{
                            width: '100%',
                            height: 320,
                            objectFit: 'cover',
                            objectPosition: 'top',
                            borderRadius: 20,
                            border: '4px solid #e0f2fe',
                            boxShadow: '0 16px 36px -18px rgba(0, 51, 113, 0.3)',
                            display: 'block',
                          }}
                        />
                        <span
                          style={{
                            position: 'absolute',
                            bottom: -12,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            background: '#003371',
                            color: '#67e8f9',
                            fontSize: 11.5,
                            fontWeight: 800,
                            letterSpacing: '0.06em',
                            padding: '5px 14px',
                            borderRadius: 999,
                            whiteSpace: 'nowrap',
                            boxShadow: '0 6px 16px rgba(0, 35, 80, 0.25)',
                          }}
                        >
                          EST. 2062 B.S.
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div>
                          <span className="gss-pill-tag is-blue">{t(m.deptNe, m.deptEn)}</span>
                        </div>
                        <h2 style={{ margin: '4px 0 0', fontSize: 30, color: '#003371', lineHeight: 1.2 }}>
                          {t(m.nameNe, m.nameEn)}
                        </h2>
                        <div style={{ fontSize: 16, fontWeight: 700, color: '#0e7490' }}>
                          {t(m.roleNe, m.roleEn)} · {t('ढकाल ट्रेडर्स एण्ड सप्लायर्स', 'Dhakal Traders & Suppliers')}
                        </div>
                        <p style={{ margin: '4px 0 8px', color: '#334155', lineHeight: 1.75, fontSize: 15.5 }}>
                          {t(
                            owner.summaryNe || 'सल्यान जिल्लाको बागचौर नगरपालिका–९, बथानमा वि.सं. २०६२ देखि किसानमैत्री कृषि, जडीबुटी र टिमुर व्यापारको नेतृत्व गर्दै आउनुभएको छ।',
                            owner.summaryEn || 'Leading farmer-first herbal, Timur, and agricultural trading from Bathan, Bagchaur-9, Salyan since 2062 B.S.',
                          )}
                        </p>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                          {m.phone && (
                            <CopyButton value={m.phone} label={m.phone} copyLabel={t('कपी', 'Copy')} copiedLabel={t('कपी भयो', 'Copied')} />
                          )}
                          {m.email && (
                            <CopyButton value={m.email} label={m.email} copyLabel={t('कपी', 'Copy')} copiedLabel={t('कपी भयो', 'Copied')} />
                          )}
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                          <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => navigateTo('/chairman')}>
                            {t('पूरा सन्देश पढ्नुहोस् →', 'Read Full Message →')}
                          </button>
                          <a href={`tel:${m.phone}`} className="gss-btn gss-btn--outline gss-btn--sm">
                            ☎ {t('फोन', 'Call')}
                          </a>
                          <a
                            href={`https://wa.me/977${String(m.phone || '').replace(/\D/g, '').slice(-10)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="gss-btn gss-btn--cyan gss-btn--sm"
                          >
                            💬 WhatsApp
                          </a>
                        </div>
                      </div>
                    </article>
                  ) : null
                ))}

                {teamRows.length > 1 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 320px))', gap: 20, justifyContent: 'center' }}>
                    {teamRows.filter((m) => m.id !== 'founder').map((m) => (
                      <article key={m.id} className="sub-staff-card">
                        <div style={{ background: 'linear-gradient(155deg, #002350, #0e5a8a)', padding: '24px 20px 0' }}>
                          {m.img ? (
                            <img src={m.img} alt={t(m.nameNe, m.nameEn)} style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top', border: '4px solid #22d3ee', display: 'block', margin: '0 auto -20px', background: '#fff' }} />
                          ) : (
                            <div style={{ width: 110, height: 110, borderRadius: '50%', background: 'rgba(255,255,255,0.18)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800, margin: '0 auto -20px', border: '4px solid #22d3ee' }}>
                              {(m.nameEn || 'D').charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div style={{ padding: '32px 20px 22px' }}>
                          <span className="gss-pill-tag is-blue">{t(m.deptNe, m.deptEn)}</span>
                          <h3 style={{ margin: '10px 0 4px', fontSize: 19, color: '#003371' }}>{t(m.nameNe, m.nameEn)}</h3>
                          <p style={{ margin: '0 0 10px', color: '#475569', fontSize: 14 }}>{t(m.roleNe, m.roleEn)}</p>
                          {m.phone && (
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                              <CopyButton value={m.phone} label={m.phone} copyLabel={t('कपी', 'Copy')} copiedLabel={t('कपी भयो', 'Copied')} />
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* FACILITIES: WHOLESALE & TRANSPORT */}
            {section === 'facilities' && subPage === 'wholesale-transport' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div className="sub-kpi-row">
                  <div className="sub-kpi-tile">
                    <strong>5 Routes</strong>
                    <span>{t('मुख्य शहर ढुवानी', 'Major Nepal Corridors')}</span>
                  </div>
                  <div className="sub-kpi-tile">
                    <strong>24–72h</strong>
                    <span>{t('अनुमानित डेलिभरी समय', 'Delivery Lead Time')}</span>
                  </div>
                  <div className="sub-kpi-tile">
                    <strong>25 kg+</strong>
                    <span>{t('न्यूनतम थोक लोड', 'Consolidated Min. Load')}</span>
                  </div>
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
                          <th>Min. Load</th>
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
            )}

            {/* FACILITIES: DAILY / HERBS / TIMUR */}
            {section === 'facilities' && subPage !== 'wholesale-transport' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
                <div className="sub-shell-card" style={{ padding: 26 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, alignItems: 'center' }}>
                    <img
                      src={curFac.img || (subPage === 'timur-trade' ? timurShowcase : subPage === 'herb-collection' ? hubWarehouse : salyanHero)}
                      alt={heroMeta.title}
                      style={{ width: '100%', height: 270, objectFit: 'cover', borderRadius: 16, display: 'block' }}
                    />
                    <div>
                      <div className="gss-sheet-head" style={{ marginBottom: 12 }}>
                        <span className="gss-sheet-bar" />
                        <h2 style={{ margin: 0, fontSize: 22, color: '#003371' }}>{heroMeta.title}</h2>
                      </div>
                      <blockquote className="gss-lead-bar" style={{ fontSize: 15.5, marginBottom: 18 }}>{heroMeta.sub}</blockquote>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => navigateTo('/shop')}>
                          {t('अनलाइन स्टोर हेर्नुहोस् →', 'Open Shop →')}
                        </button>
                        {subPage === 'timur-trade' && (
                          <>
                            <button type="button" className="gss-btn gss-btn--cyan gss-btn--sm" onClick={() => navigateTo('/timur')}>
                              {t('टिमुर दर र विवरण', 'Salyan Timbur Rate')}
                            </button>
                            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => navigateTo('/timur-achar')}>
                              {t('टिमुरको अचार विधि', 'Timbur ko Aachar')}
                            </button>
                          </>
                        )}
                        <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => navigateTo('/contact')}>
                          {t('सम्पर्क गर्नुहोस्', 'Contact Hub')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {matchingProducts.length > 0 && (
                  <div>
                    <div className="gss-sheet-head" style={{ marginBottom: 16 }}>
                      <span className="gss-sheet-bar" />
                      <h3 style={{ margin: 0, color: '#003371', fontSize: 20 }}>
                        {t('उपलब्ध सम्बन्धित उत्पादनहरू', 'Related Live Stock Products')}
                      </h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
                      {matchingProducts.map((p) => (
                        <article key={p.id} className="sub-prod-card">
                          <img src={p.img} alt={t(p.nameNe, p.nameEn)} style={{ width: '100%', height: 155, objectFit: 'cover', display: 'block' }} />
                          <div style={{ padding: 15, display: 'flex', flexDirection: 'column', flex: 1 }}>
                            <strong style={{ display: 'block', color: '#0f172a', marginBottom: 4 }}>{t(p.nameNe, p.nameEn)}</strong>
                            <div style={{ color: '#003371', fontWeight: 800, marginBottom: 12 }}>Rs. {fmt(p.price)} / {p.unit || 'kg'}</div>
                            <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                              <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" style={{ flex: 1 }} onClick={() => navigateTo(`/product/${p.id}`)}>
                                {t('विवरण', 'Details')}
                              </button>
                              <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" style={{ flex: 1 }} disabled={p.stock <= 0} onClick={() => wvm.addToCart(p, 1)}>
                                {t('कार्ट', 'Add')}
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Consistent executive CTA band across all sub-pages */}
            <div className="sub-cta-band">
              <div>
                <h3>{t('थोक वा खुद्रा अर्डरका लागि सम्पर्क गर्नुहोस्', 'Need Wholesale Rates or Quick Dispatch?')}</h3>
                <p>{t('बागचौर नगरपालिका–९, बथान, सल्यान · प्रत्यक्ष फोन र व्हाट्सएप सेवा', 'Bagchaur Municipality–9, Bathan, Salyan · Direct call & WhatsApp support')}</p>
              </div>
              <div className="sub-cta-actions">
                <a href={`tel:${phone}`} className="gss-btn gss-btn--cyan gss-btn--sm">📞 {phone}</a>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }} onClick={() => navigateTo('/shop')}>
                  {t('पसल खोल्नुहोस्', 'Browse Shop')}
                </button>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }} onClick={() => navigateTo('/contact')}>
                  {t('सम्पर्क', 'Contact')}
                </button>
              </div>
            </div>
          </div>
        </section>

        {section === 'facilities' && (
          <FannedCarouselSection lang={wvm.lang} navigateTo={navigateTo} slides={wvm.hubSlides} />
        )}
      </main>

      <SiteFooter brand={brand} lang={wvm.lang} navigateTo={navigateTo} />
      <CartDrawer open={wvm.cartOpen} items={wvm.cartItems} total={wvm.cartTotal} customer={wvm.checkoutCustomer} lang={wvm.lang} onClose={() => wvm.closeCart()} onUpdateQty={(id, q) => wvm.updateCartQty(id, q)} onRemoveItem={(id) => wvm.removeFromCart(id)} onClearCart={() => wvm.clearCart()} onPreviewCheckout={(buyer) => wvm.openCheckoutPreview(buyer)} />
      <CheckoutModal open={wvm.checkoutOpen} step={wvm.checkoutStep} preview={wvm.checkoutPreview} customer={wvm.checkoutCustomer} result={wvm.checkoutResult} error={wvm.checkoutError} isPreviewing={wvm.isPreviewingCheckout} isCheckingOut={wvm.isCheckingOut} lang={wvm.lang} onConfirm={(buyer) => wvm.confirmCheckout(buyer)} onBackToCart={() => wvm.backToCart()} onClose={() => wvm.closeCheckout()} />
    </div>
  );
}
