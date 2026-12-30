import React, { useEffect, useState } from 'react';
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

/**
 * Exact GSS (`gss.edu.np`) visual architecture populated 100% with
 * Dhakal Traders & Suppliers' own heritage, live DB products, ordering flow,
 * team, news, and careers:
 *  - /about-us    (#history, #intro, #philosophy, #chairman, #staff, #registration)
 *  - /programs    (#overview, #herbs, #agriculture, #grains, #daily, #careers)
 *  - /admissions  (#procedure) — How to Order / Wholesale Onboarding
 *  - /news-events
 *  - /careers
 */
export default function InfoPagesScreen({
  page,
  websiteViewModel,
  authViewModel,
  navigateTo,
}) {
  const wvm = useViewModel(websiteViewModel);
  const avm = useViewModel(authViewModel);
  const t = (ne, en) => (wvm.lang === 'en' ? en : ne);

  const [introExpanded, setIntroExpanded] = useState(false);
  const [aboutSlide, setAboutSlide] = useState(0);
  const [newsFilter, setNewsFilter] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [applyJob, setApplyJob] = useState(null);
  const [appForm, setAppForm] = useState({ name: '', phone: '', email: '', note: '' });
  const [appStatus, setAppStatus] = useState(null);

  useEffect(() => {
    if (!wvm.websiteData) wvm.loadWebsiteData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const isChairmanPath = window.location.pathname.replace(/\/+$/, '') === '/chairman';
    const hash = window.location.hash.replace('#', '') || (isChairmanPath ? 'chairman' : '');
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [page]);

  if (!wvm.siteInfo) {
    return (
      <div className="dt-app dt-loader-screen">
        <div className="dt-spinner" aria-hidden="true" />
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>Loading Dhakal Traders...</p>
      </div>
    );
  }

  const brand = wvm.siteInfo.brand;
  const owner = wvm.siteInfo.owner;

  const aboutSlides = [
    { img: salyanHero, caption: t('बागचौर–९, बथान, सल्यान — मुख्य संकलन केन्द्र', 'Bagchaur–9, Bathan, Salyan — Main Trading Hub') },
    { img: timurShowcase, caption: t('शुद्ध सल्यानी टिमुर संकलन तथा ग्रेडिङ', 'Salyani Timur Collection & Export-Grade Sorting') },
    { img: hubWarehouse, caption: t('जडीबुटी, मसला र अर्गानिक कृषि प्रशोधन केन्द्र', 'Herbal Spices & Organic Agro Trading Hub') },
    { img: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=1100&q=85', caption: t('ढकाल ट्रेडर्स मार्ट — दैनिक उपभोग्य सामग्री', 'Dhakal Traders Mart — Wholesale & Daily Goods') },
  ];

  const staffMembers = [
    { name: t(owner.nameNe || 'दिपक शर्मा', owner.nameEn || 'Dipak Sharma'), role: t(owner.roleNe || 'प्रोप्राइटर', owner.roleEn || 'Proprietor'), dept: t('नेतृत्व', 'Executive'), img: owner.imageUrl || ownerPhoto, phone: owner.phone || '+977-9857823400', email: owner.email || brand.email },
  ];

  const approaches = [
    t('प्रत्यक्ष किसान संकलन र उचित मूल्य', 'Direct farm-gate sourcing & fair pricing'),
    t('दोहोरो निफन र चिस्यान जाँच', 'Double winnowing & moisture testing'),
    t('थोक तथा खुद्रा दुवै प्याकेजिङ', 'Retail pouches & 25–50 kg export sacks'),
    t('लाइभ इन्भेन्टरी र पारदर्शी तौल', 'Live SQLite stock & honest weight billing'),
    t('कार्ट पूर्वावलोकन र अनलाइन अर्डर', 'Cart preview & instant invoice confirmation'),
    t('नेपालभरि साप्ताहिक ढुवानी सेवा', 'Weekly scheduled cargo across Nepal'),
    t('१०–१५ टन टिमुर थोक क्षमता', '10–15 tonne seasonal Timur lot capacity'),
    t('किसान परामर्श र खेती मार्गदर्शन', 'On-site farmer advisory & grading training'),
    t('CRM र द्रुत व्हाट्सएप सेवा', 'Dedicated CRM & WhatsApp support'),
  ];

  const newsItems = [
    { id: 'n0', cat: 'harvest', date: '2083 Mangsir 05', titleEn: 'All About Timur: Uses, Market & Farmer Opportunities', titleNe: 'टिमुरबारे जान्नैपर्ने कुरा: उपयोग, बजार र किसानका लागि सम्भावना', excerptEn: 'A simple guide to Timur (Zanthoxylum armatum): what it is, where it grows, culinary & traditional uses, market prices, and opportunities for Salyan farmers.', bodyEn: 'टिमुरबारे जान्नैपर्ने कुरा: उपयोग, बजार र किसानका लागि सम्भावना\n\nअचारमा टिमुर हालेपछि जिब्रो झमझम गर्ने स्वाद धेरैलाई थाहा छ। तर टिमुर के हो, कहाँ पाइन्छ, कति कामको छ र किसानका लागि यसमा कस्तो सम्भावना छ, यी कुरा धेरैलाई थाहा हुँदैन। सल्यानमा बीस वर्षदेखि कृषि उपज र जडीबुटीको कारोबार गर्दै आउँदा मैले टिमुरलाई नजिकबाट देखेको छु। त्यही अनुभव र उपलब्ध तथ्यका आधारमा यहाँ टिमुरबारे सरल भाषामा जानकारी बाँडेको छु।\n\nटिमुर के हो र कहाँ पाइन्छ?\n\nटिमुर (Zanthoxylum armatum) काँडेदार, सुगन्धित झाडी वा सानो रूख हो, जुन सामान्यतया ३ मिटरसम्म अग्लो हुन्छ। यसको पात र फल दुवैमा तीव्र गन्ध हुन्छ। फल सानो र गोलो हुन्छ, पाकेपछि रातो हुन्छ र पूर्ण परिपक्व भएपछि फुट्छ। स्वाद पिरो हुन्छ र जिब्रो झमझमाउँछ।\n\nटिमुर नेपालको पूर्वदेखि पश्चिमसम्मका पहाडी भेगमा करिब १,००० देखि २,५०० मिटर उचाइमा प्राकृतिक रूपमा पाइन्छ। प्रायः यो बारीको डिल र सिमानामा उम्रिन्छ। मध्यपश्चिमी पहाडमा यो प्रशस्त पाइन्छ, र हाम्रो सल्यानजस्ता जिल्लामा टिमुरको उत्पादन र व्यापारले स्थानीय अर्थतन्त्रमा योगदान पुर्‍याएको छ। फल सामान्यतया असोजदेखि पुससम्म सङ्कलन गरिन्छ, र व्यापारका लागि मुख्यतः फल नै प्रयोग हुन्छ।\n\nटिमुरको उपयोग\n\nहाम्रो भान्सामा टिमुर अचार, तरकारी र मासुका परिकारमा मसलाका रूपमा प्रयोग हुन्छ, र यसको मुख्य प्रयोग यही हो। आयुर्वेदिक पद्धतिमा यसको फल टाउको दुखाइ र दाँत दुखाइमा प्रयोग गरिएको उल्लेख छ, र यसलाई कीटनाशकका रूपमा पनि प्रयोग गरिन्छ। फलबाट निकालिने सुगन्धित तेल औषधिजन्य उत्पादन, सुगन्धित पदार्थ, सौन्दर्य प्रसाधन र सरसफाइका सामानमा प्रयोग हुन्छ। यी परम्परागत प्रयोग हुन्, पक्का उपचार होइनन्। स्वास्थ्यका लागि प्रयोग गर्नुअघि योग्य वैद्य वा चिकित्सकसँग सल्लाह लिनुहोला।\n\nटिमुरको बजार\n\nटिमुर नेपालका महत्त्वपूर्ण व्यावसायिक जडीबुटीमध्ये एक हो। सन् २०२२ को एक अनुसन्धानले नेपालबाट वार्षिक करिब १,४०० देखि १,७०० मेट्रिक टन कच्चा टिमुर निर्यात हुने अनुमान गरेको छ, र धेरैजसो फल कच्चा वा सुकाइएको रूपमै बाहिर जान्छ। सोही अनुसन्धानमा टिमुरको आवश्यक तेलको अन्तर्राष्ट्रिय मूल्य प्रतिकिलो करिब अमेरिकी डलर ११० देखि १३० उल्लेख छ। एउटा व्यापारीका रूपमा मेरो पाठ सरल छ: जसले उपजलाई सफा गर्छ, सुकाउँछ, ग्रेडिङ र प्रशोधन गर्छ, मूल्य उसैसँग धेरै रहन्छ। कच्चा फल मात्र गाउँबाट बाहिर पठायौँ भने नाफा पनि सँगै बाहिर जान्छ।\n\nभाउ गुणस्तर, सुकाउने तरिका र बीउसहित वा बीउरहित हुनेमा भर पर्छ। एसिया नेटवर्क फर सस्टेनेबल एग्रिकल्चर एन्ड बायोरिसोर्सेस (ANSAB) को जुन २०२६ को मूल्यसूचीमा राम्रो गुणस्तरको सुकेको टिमुर काठमाडौँमा प्रतिकिलो करिब रु. ९७५ र नेपालगन्जमा रु. ६४० सङ्केतात्मक मूल्यमा देखिएको थियो। यो आजको भाउ होइन, केवल सङ्केत हो।\n\nकिसानका लागि सम्भावना\n\nहाल धेरै ठाउँमा टिमुर प्राकृतिक वनबाट सङ्कलन गरिन्छ, त्यसैले अत्यधिक वा अव्यवस्थित सङ्कलनले प्राकृतिक पुनरुत्पादनमा दबाब पार्न सक्छ। यसको समाधान व्यावसायिक खेती बढाउने, गुणस्तरीय बिरुवा उत्पादन गर्ने, उपयुक्त समयमा फल सङ्कलन गर्ने र दिगो सङ्कलन प्रणाली बनाउने हो। यसले किसानलाई आम्दानी दिन्छ र वनमाथिको दबाब पनि घटाउँछ।\n\nटिमुरका काँडा र तीव्र गन्धका कारण केही वन्यजन्तुले यसलाई कोमल बालीजस्तो रुचाउँदैनन् होला भन्ने सम्भावना छ। त्यसैले बाँदर र बँदेलले बाली बिगार्ने ठाउँमा यो एउटा विकल्प बन्न सक्छ भन्ने चर्चा छ। तर यो कति प्रभावकारी छ भन्ने अझै मापन भएको छैन, त्यसैले टिमुरलाई एकमात्र समाधान नठानी अन्य बाली सुरक्षाका उपायसँगै अपनाउनु राम्रो हुन्छ।\n\nकिसान दाजुभाइ-दिदीबहिनीलाई मेरो सन्देश\n\nपाकेपछि मात्र टिप्नुहोस्, किनकि त्यसबेला सुगन्ध र भाउ दुवै राम्रो हुन्छ। राम्ररी सफा गरेर सुकाउनुहोस्, किनकि चिस्यान र फोहोरले भाउ घटाउँछ। वनको पनि रक्षा गरौँ, किनकि जङ्गलबाट अत्यधिक सङ्कलनले पुनरुत्पादनमा दबाब पर्छ। रोपौँ र दिगो तरिकाले सङ्कलन गरौँ। साथै, के रोपेँ, कति कमाएँ, जनावरले कति क्षति गर्‍यो, सबै लेखेर राखौँ।\n\nमेरो कामको अनुभवमा विश्वास स्वच्छ तौल, पारदर्शी मूल्य, समयमै भुक्तानी र निष्पक्ष ग्रेडिङबाट बन्छ। राम्रो टिमुर उब्जाउने किसानले ठ्याक्कै त्यही पाउनुपर्छ। सानो दानाले ठूलो परिवर्तन ल्याउन सक्छ, तर किसानले आफ्नो मेहनतको उचित प्रतिफल पाउँदा मात्र।\n\nतपाईंको गाउँमा टिमुर उब्जाइन्छ वा सङ्कलन हुन्छ? आफ्नो अनुभव कमेन्टमा लेख्नुहोस्।', img: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=900&q=80' },
    { id: 'n1', cat: 'harvest', date: '2083 Mangsir 14', titleEn: 'New Salyani Timur Harvest 2083 — 15 Tonne Export-Grade Lot Open', titleNe: 'नयाँ सल्यानी टिमुर संकलन २०८३ — १५ टन ग्रेड–ए लट खुला', excerptEn: 'Cleaned, moisture-verified (<9.5%) Zanthoxylum armatum batches ready for dispatch from Bagchaur Hub.', bodyEn: 'Dhakal Traders & Suppliers announces the opening of our fresh 2083 Timur (Zanthoxylum armatum) procurement season. Sourced directly from Banphikot and Bagchaur high hills, every sack undergoes double winnowing and moisture testing before dispatch.', img: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=900&q=80' },
    { id: 'n2', cat: 'event', date: '2083 Kartik 22', titleEn: 'Farmer Quality Grading & Fair Pricing Workshop in Bagchaur', titleNe: 'बागचौरमा किसान गुणस्तर ग्रेडिङ तथा उचित मूल्य कार्यशाला सम्पन्न', excerptEn: 'Over 80 rural herb collectors joined our annual post-harvest drying and sorting seminar.', bodyEn: 'To protect farmer earnings and boost export-readiness of Salyan medicinal herbs, our founder Dipak Sharma led a hands-on workshop covering shade-drying techniques, hygienic woven sack packing, and transparent weighing practices.', img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&q=80' },
    { id: 'n3', cat: 'notice', date: '2083 Ashwin 30', titleEn: 'Expanded Cargo Schedule to Kathmandu, Dang & Butwal', titleNe: 'काठमाडौं, दाङ र बुटवलका लागि विस्तारित ढुवानी तालिका', excerptEn: 'Weekly consolidated trucks cut delivery lead time for spices, ginger, hemp seeds, and grains.', bodyEn: 'Customers ordering 50 kg or above benefit from consolidated weekly dispatch departing every Sunday, Tuesday, and Friday from Bagchaur Municipality–9, Salyan.', img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80' },
    { id: 'n4', cat: 'notice', date: '2083 Bhadra 18', titleEn: 'Updated Wholesale Rate Bulletin: Ginger, Garlic & Beans', titleNe: 'थोक मूल्य बुलेटिन अद्यावधिक: अदुवा, लसुन र सिमी', excerptEn: 'Seasonal farm-gate prices updated in our live SQLite catalog with instant cart checkout.', bodyEn: 'All product prices and live available stock quantities are now updated daily in our digital storefront and Inventory cPanel.', img: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=900&q=80' },
  ];

  const careersData = wvm.pages?.careers || {};
  const defaultJobs = [
    { id: 'j1', title: 'Timur & Herb Quality Grading Specialist', dept: 'Quality & Processing', type: 'Full-Time', location: 'Bagchaur–9, Salyan', desc: 'Inspect incoming Zanthoxylum armatum and medicinal herbs for moisture, purity, and aroma grade before bagging.' },
    { id: 'j2', title: 'Warehouse & Dispatch Coordinator', dept: 'Logistics', type: 'Full-Time', location: 'Bagchaur Hub, Salyan', desc: 'Manage stock counts inside our Inventory cPanel, coordinate truck loading, and handle customer delivery receipts.' },
    { id: 'j3', title: 'Wholesale Sales & CRM Executive', dept: 'Sales & CRM', type: 'Full-Time / Hybrid', location: 'Salyan / Dang / Kathmandu', desc: 'Follow up with spice houses, retailers, and exporters via WhatsApp & phone, manage Kanban pipeline deals, and close bulk orders.' },
    { id: 'j4', title: 'Field Farmer Procurement Officer', dept: 'Sourcing', type: 'Seasonal / Full-Time', location: 'Rural Salyan Belt', desc: 'Build relationships with local farming families, verify organic harvest quality, and facilitate fair-price collection.' },
  ];
  const jobs = Array.isArray(careersData.jobs) && careersData.jobs.length > 0
    ? careersData.jobs.filter((j) => j.active !== false)
    : defaultJobs;

  const orderSteps = [
    { num: '01', icon: '🛒', title: t('उत्पादन र परिमाण छान्नुहोस्', 'Browse Live Catalog & Select Qty'), desc: t('हाम्रो लाइभ इन्भेन्टरी सूचीबाट जडीबुटी, कृषि उत्पादन वा दैनिक सामान र प्याक साइज छान्नुहोस्।', 'Explore live DB prices, available stock, and pack-size variants across all 4 categories.') },
    { num: '02', icon: '📋', title: t('कार्ट पूर्वावलोकन र जाँच', 'Cart Preview & Stock Verification'), desc: t('कार्ट खोलेर आफ्नो नाम/फोन भर्नुहोस् र डाटाबेसबाट तुरुन्त मूल्य र स्टक जाँच गर्नुहोस्।', 'Open your Cart, enter contact details, and run live server stock & invoice preview.') },
    { num: '03', icon: '✅', title: t('अर्डर वा थोक कोटेशन पक्का गर्नुहोस्', 'Confirm Purchase or Bulk Quote'), desc: t('अर्डर पक्का गरेपछि #ORD-XXXX रसिद प्राप्त गर्नुहोस् वा १००+ केजी कोटेशनका लागि WhatsApp गर्नुहोस्।', 'Confirm Buy to receive your instant #ORD-XXXX receipt, or request bulk wholesale rates.') },
    { num: '04', icon: '🚚', title: t('ग्रेडिङ र २४–४८ घण्टामा ढुवानी', 'Grading, Packing & Dispatch'), desc: t('बागचौर केन्द्रबाट चिस्यान जाँच र सुरक्षित प्याकेजिङ सहित समयमै डेलिभरी र पिकअप सुविधा।', 'Order is packed in moisture-sealed sacks for same-day hub pickup or Nepal-wide cargo.') },
  ];

  const submitApplication = async (e) => {
    e.preventDefault();
    setAppStatus('sending');
    const ok = await wvm.submitContact({
      name: appForm.name,
      email: appForm.email,
      phone: appForm.phone,
      subject: `Career Application: ${applyJob.title}`,
      message: appForm.note || `Applying for ${applyJob.title} (${applyJob.location}).`,
    });
    if (ok) {
      setAppStatus('sent');
      setAppForm({ name: '', phone: '', email: '', note: '' });
    } else {
      setAppStatus('err');
    }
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

      <main>
        {/* ══════════════════════════════════════════════════════════════════
            ABOUT US PAGE (/about-us#history, #intro, #philosophy, #chairman, #staff)
            Matches GSS Screenshots 1, 2, 3 & 4
           ══════════════════════════════════════════════════════════════════ */}
        {page === 'about' && (
          <>
            {/* Screenshot 1: Photographic Hero Banner */}
            <section className="gss-photo-hero">
              <img src={salyanHero} alt="Bagchaur Salyan" className="gss-photo-hero-img" />
              <div className="gss-photo-hero-scrim" aria-hidden="true" />
              <div className="gss-container gss-photo-hero-inner">
                <div className="gss-page-bc">
                  <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
                  <span>›</span>
                  <span>{t('हाम्रो बारेमा', 'ABOUT US')}</span>
                </div>
                <h1>{t('हाम्रो बारेमा', 'About Us')}</h1>
                <p>
                  {t(
                    'वि.सं. २०६२ देखि सल्यानका किसान र उपभोक्ताबीच विश्वास, पारदर्शिता र गुणस्तरको सेतु निर्माण गर्दै आएको प्रतिष्ठित संस्था।',
                    'A trusted Salyan trading institution empowering farmers and delivering pure herbs, produce, and daily essentials across Nepal.',
                  )}
                </p>
                <div className="gss-hero-ctas">
                  <button type="button" className="gss-btn gss-btn--navy" onClick={() => navigateTo('/shop')}>
                    {t('उत्पादन हेर्नुहोस् →', 'Explore Shop →')}
                  </button>
                  <button type="button" className="gss-btn gss-btn--white" onClick={() => navigateTo('/chairman')}>
                    {t('प्रोप्राइटरको सन्देश', 'Message from Proprietor')}
                  </button>
                </div>
                <nav className="sub-pill-nav" aria-label="About Us sections">
                  {[
                    ['/about-us/introduction', t('परिचय', 'Introduction')],
                    ['/about-us/history', t('हाम्रो इतिहास', 'Our History')],
                    ['/about-us/mission-vision', t('मिशन र दृष्टि', 'Mission & Vision')],
                    ['/chairman', t('प्रोप्राइटरको सन्देश', 'Message from Proprietor')],
                    ['/about-us/staff', t('हाम्रो टोली', 'Our Staff')],
                  ].map(([href, label]) => (
                    <a
                      key={href}
                      href={href}
                      onClick={(e) => { e.preventDefault(); navigateTo(href); }}
                      className={`sub-pill${window.location.pathname.replace(/\/+$/, '') === href ? ' is-active' : ''}`}
                    >
                      {label}
                    </a>
                  ))}
                </nav>
              </div>
            </section>

            {/* Screenshot 2: Circular Badge + "Our History" + Cyan Left-Border Lead */}
            <section className="gss-section" id="history">
              <div className="gss-container">
                <div className="gss-history-grid">
                  <div className="gss-history-left">
                    <div className="gss-legacy-ring">
                      <div className="gss-legacy-circle">
                        <small>{t('स्थापना', 'LEGACY SINCE')}</small>
                        <strong>2062</strong>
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
                        'ढकाल ट्रेडर्स एण्ड सप्लायर्स वि.सं. २०६२/०८/२३ (२००५ ई.सं.) मा बागचौर नगरपालिका–९, सल्यानमा दर्ता भई सञ्चालनमा आएको हो।',
                        'Dhakal Traders & Suppliers was established in 2062 B.S. (2005 A.D.) in Bagchaur Municipality–9, Salyan as a farmer-first herbal and goods trading enterprise.',
                      )}
                    </blockquote>
                    {wvm.siteInfo.aboutParagraphs.map((p, i) => (
                      <p key={i} className="gss-sub" style={{ marginBottom: 16 }}>{t(p.ne, p.en)}</p>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Screenshot 3: "WELCOME TO..." Split with Read More ⌄ + Rounded Right Photo */}
            <section className="gss-section gss-section--soft" id="intro">
              <div className="gss-container">
                <div className="gss-intro-grid">
                  <div>
                    <span className="gss-eyebrow">{t('ढकाल ट्रेडर्समा स्वागत छ', 'WELCOME TO DHAKAL TRADERS')}</span>
                    <h2 className="gss-h2">{t('सल्यानी जडीबुटी र कृषि व्यापारमा उत्कृष्टता', 'Cultivating Trust in Herbal & Agro Trade')}</h2>
                    <p className="gss-sub" style={{ marginBottom: 14 }}>
                      {t(
                        'हामी ग्रामीण किसान र सहरी बजारबीचको दूरी घटाउँदै टिमुर, अदुवा, भाङ्गो, लसुन, खाद्यान्न र दैनिक उपभोग्य सामग्री निष्पक्ष मूल्यमा उपलब्ध गराउँछौं।',
                        'Dhakal Traders bridges smallholder farmers across Salyan with Nepal’s urban markets by delivering cleaned, moisture-verified Timur (Zanthoxylum armatum), medicinal herbs, fresh produce, and daily essentials.',
                      )}
                    </p>
                    <p className="gss-sub" style={{ marginBottom: 14 }}>
                      {t(
                        'आधुनिक भण्डारण, दोहोरो निफन र डिजिटल इन्भेन्टरी प्रणाली मार्फत हरेक अर्डरमा पारदर्शिता र गुणस्तरको ग्यारेन्टी गरिन्छ।',
                        'Our mainstream trading operations integrate post-harvest shade drying, double winnowing, hygienic sack packaging, and real-time digital inventory tracking for dependable wholesale fulfillment.',
                      )}
                    </p>
                    {introExpanded && (
                      <p className="gss-sub" style={{ marginBottom: 14 }}>
                        {t(
                          'विगत दुई दशकमा सल्यान र आसपासका सयौं किसान परिवारहरूलाई उचित बजार पहुँच दिँदै दाङ, नेपालगञ्ज, बुटवल, पोखरा र काठमाडौंसम्म साप्ताहिक ढुवानी विस्तार गरिएको छ।',
                          'Over two decades, we have connected hundreds of farming households with institutional buyers across Dang, Nepalgunj, Butwal, Pokhara, and Kathmandu — backed by weekly consolidated cargo and dedicated CRM support.',
                        )}
                      </p>
                    )}
                    <button
                      type="button"
                      className="gss-readmore-link"
                      onClick={() => setIntroExpanded((e) => !e)}
                    >
                      {introExpanded ? t('कम पढ्नुहोस् ⌃', 'Show Less ⌃') : t('थप पढ्नुहोस् ⌄', 'Read More ⌄')}
                    </button>
                  </div>

                  <div className="gss-intro-photo-wrap">
                    <div className="gss-intro-deco-blob" aria-hidden="true" />
                    <img
                      src={hubWarehouse}
                      alt="Bagchaur Herbal Trading Hub"
                      className="gss-intro-photo"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Screenshot 4: Centered Philosophy Title + 3 Clean White Cards (MISSION / VISION / OBJECTIVES) */}
            <section className="gss-section" id="philosophy">
              <div className="gss-container">
                <div className="gss-head gss-head--center" style={{ maxWidth: 780 }}>
                  <h2 className="gss-h2">{t('ढकाल ट्रेडर्सको दर्शन', 'Dhakal Traders Philosophy')}</h2>
                  <p className="gss-philo-lead">
                    {t(
                      'गुणस्तर, पारदर्शिता र किसानको सम्मानलाई केन्द्रमा राख्दै ग्रामीण अर्थतन्त्र र उपभोक्ता विश्वासलाई जोड्ने हाम्रो दृष्टिकोण।',
                      '(Dhakal Traders embraces a responsible trading philosophy built on fair farm-gate pricing, rigorous grading, and transparent rural-urban supply chains connecting Salyan with all of Nepal.)',
                    )}
                  </p>
                </div>

                <div className="gss-philo-grid">
                  <article className="gss-philo-card">
                    <div className="gss-philo-ico" aria-hidden="true">🎯</div>
                    <h3>{t('मिशन', 'MISSION')}</h3>
                    <p>{t('साना किसान र स्थानीय उत्पादकहरूलाई ग्रेडिङ, भण्डारण, उचित मूल्य र बजार पहुँच प्रदान गर्दै उपभोक्तालाई शुद्ध, स्थानीय र गुणस्तरीय उत्पादन उपलब्ध गराउनु।', 'To empower smallholder farmers and local growers through quality grading, fair pricing, market access, and reliable support while delivering pure local products.')}</p>
                  </article>
                  <article className="gss-philo-card">
                    <div className="gss-philo-ico" aria-hidden="true">👁</div>
                    <h3>{t('दृष्टि', 'VISION')}</h3>
                    <p>{t('शुद्ध जडीबुटी, कृषि उत्पादन र दैनिक उपभोग्य सामग्रीको विविध पोर्टफोलियो सहित नेपालको विश्वसनीय वान–स्टप आपूर्ति समाधान केन्द्र बन्नु।', 'To be Nepal’s most trusted one-stop solution in the herbal and agricultural supply chain, satisfying consumers and suppliers sustainably.')}</p>
                  </article>
                  <article className="gss-philo-card">
                    <div className="gss-philo-ico" aria-hidden="true">🚩</div>
                    <h3>{t('उद्देश्यहरू', 'OBJECTIVES')}</h3>
                    <p>{t('सल्यान र सहरी बजारबीच दीगो आपूर्ति श्रृंखला निर्माण गर्दै टिमुर तथा जडीबुटीको व्यावसायिक निर्यात क्षमता विस्तार गर्नु।', 'To establish dependable weekly logistics, maintain export-grade moisture and purity standards, and grow direct income opportunities for rural Salyan families.')}</p>
                  </article>
                </div>
              </div>
            </section>

            {/* Numbered 1-2-3-4 Hub Slider */}
            <section className="gss-section gss-section--soft" id="hub-slider">
              <div className="gss-container">
                <div className="ovn-about-top">
                  <div className="ovn-about-copy">
                    <span className="gss-eyebrow">{t('संकलन केन्द्र', 'Our Trading Hub')}</span>
                    <h2 className="gss-h2">{t('ढकाल ट्रेडर्स मार्ट', 'Dhakal Traders Mart')}</h2>
                    <p className="gss-sub">{t('सल्यानको बागचौरमा अवस्थित हाम्रो मुख्य मार्ट, जडीबुटी संकलन र थोक भण्डारण केन्द्रका झलकहरू।', 'Explore scenes from our Bagchaur trading hub, Timur sorting center, herbal processing unit, and daily essentials mart.')}</p>
                  </div>
                  <div className="ovn-slider-card">
                    <div className="ovn-slider-stage">
                      <img src={aboutSlides[aboutSlide].img} alt={aboutSlides[aboutSlide].caption} />
                      <div className="ovn-slider-caption">{aboutSlides[aboutSlide].caption}</div>
                      <button type="button" className="ovn-slider-nav ovn-slider-nav--prev" onClick={() => setAboutSlide((s) => (s > 0 ? s - 1 : aboutSlides.length - 1))}>Prev</button>
                      <button type="button" className="ovn-slider-nav ovn-slider-nav--next" onClick={() => setAboutSlide((s) => (s + 1) % aboutSlides.length)}>Next</button>
                    </div>
                    <div className="ovn-slider-bar">
                      <strong>{t('ढकाल ट्रेडर्स मार्ट', 'Dhakal Traders Mart')}</strong>
                      <div className="ovn-slider-nums">
                        {aboutSlides.map((_, idx) => (
                          <button key={idx} type="button" className={idx === aboutSlide ? 'is-active' : ''} onClick={() => setAboutSlide(idx)}>{idx + 1}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Full Detailed Message from Chairman (distinct arch-portrait editorial style) */}
            <section className="gss-section chair-full-sec" id="chairman">
              <div className="gss-container">
                <div className="gss-head gss-head--center" style={{ marginBottom: 42 }}>
                  <span className="gss-eyebrow">{t('विस्तृत नेतृत्व सन्देश', 'Full Executive Message & Profile')}</span>
                  <h2 className="gss-h2">
                    {t(
                      `${owner.roleNe || 'प्रोप्राइटर'}को पूरा सन्देश`,
                      `Message from ${owner.roleEn || 'Proprietor'}`,
                    )}
                  </h2>
                  <p className="gss-sub">
                    {t(
                      `इमान्दारिता, किसानमैत्री मूल्य र दुई दशकको निरन्तर सेवाको पूर्ण विवरण (${owner.nameNe})।`,
                      `Complete reflections, leadership principles, vision, and credentials of ${owner.nameEn}.`,
                    )}
                  </p>
                </div>

                <div className="chair-full-grid">
                  {/* Left: Distinct Arch Portrait + Detailed Profile Dossier */}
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

                  {/* Right: Full Multi-Section Executive Letter & Credentials */}
                  <div className="chair-full-body">
                    <div className="chair-letter-prose">
                      <p className="chair-salutation">{t('आदरणीय किसान दाजुभाइ, दिदीबहिनी, ग्राहकवर्ग तथा व्यावसायिक साझेदारहरू,', 'Dear Farmers, Valued Customers & Business Partners,')}</p>
                      <p className="chair-salutation" style={{ marginTop: -6 }}>{t('नमस्कार!', 'Namaskar!')}</p>
                      <p>{t(owner.summaryNe, owner.summaryEn)}</p>
                      {owner.biography.map((b, i) => (
                        <p key={i}>{t(b.ne, b.en)}</p>
                      ))}
                      <blockquote className="gss-chair-quote">{t(owner.quoteNe, owner.quoteEn)}</blockquote>
                    </div>

                    <div className="chair-detail-block">
                      <h4>{t('नेतृत्वका मुख्य आधारहरू', 'Core Leadership Pillars')}</h4>
                      <div className="gss-mini-grid">
                        {owner.leadership.map((item) => (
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
                          {owner.missionPoints.map((pt, idx) => (
                            <li key={idx}><span className="gss-check">✓</span><span>{t(pt.ne, pt.en)}</span></li>
                          ))}
                        </ul>
                      </div>
                      <div className="chair-detail-block">
                        <h4>{t('सम्मान र सामाजिक सेवा', 'Honors & Community Service')}</h4>
                        <p className="gss-muted" style={{ marginTop: 0 }}>{t(owner.serviceNe, owner.serviceEn)}</p>
                        <ul className="gss-mission-list">
                          {owner.honors.map((h, idx) => (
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
              </div>
            </section>

            {/* Staff Section */}
            <section className="gss-section gss-section--soft" id="staff">
              <div className="gss-container">
                <div className="gss-head gss-head--center">
                  <span className="gss-eyebrow">{t('हाम्रो टोली', 'Our People')}</span>
                  <h2 className="gss-h2">{t('हाम्रो नेतृत्व र टोली', 'Our Leadership & Team')}</h2>
                </div>
                {staffMembers.map((m) => (
                  <article
                    key={m.name}
                    className="sub-shell-card"
                    style={{
                      maxWidth: 960,
                      margin: '0 auto',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: 32,
                      alignItems: 'center',
                      padding: '32px 36px',
                    }}
                  >
                    <div style={{ maxWidth: 290, width: '100%', margin: '0 auto', position: 'relative' }}>
                      <img
                        src={m.img}
                        alt={m.name}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: 310,
                          objectFit: 'cover',
                          objectPosition: 'top',
                          borderRadius: 20,
                          border: '4px solid #e0f2fe',
                          boxShadow: '0 16px 36px -18px rgba(0, 51, 113, 0.28)',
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
                        }}
                      >
                        EST. 2062 B.S.
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div><span className="gss-pill-tag is-blue">{m.dept}</span></div>
                      <h3 style={{ margin: '4px 0 0', fontSize: 30, color: '#003371', lineHeight: 1.2 }}>{m.name}</h3>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#0e7490' }}>
                        {m.role} · {t('ढकाल ट्रेडर्स एण्ड सप्लायर्स', 'Dhakal Traders & Suppliers')}
                      </div>
                      <p style={{ margin: '4px 0 8px', color: '#334155', lineHeight: 1.75, fontSize: 15.5 }}>
                        {t(owner.summaryNe, owner.summaryEn)}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 6 }}>
                        <CopyButton value={m.phone} label={m.phone} copyLabel={t('कपी', 'Copy')} copiedLabel={t('कपी भयो', 'Copied')} />
                        {m.email && <CopyButton value={m.email} label={m.email} copyLabel={t('कपी', 'Copy')} copiedLabel={t('कपी भयो', 'Copied')} />}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                        <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => navigateTo('/chairman')}>
                          {t('पूरा सन्देश पढ्नुहोस् →', 'Read Full Message →')}
                        </button>
                        <a href={`tel:${m.phone}`} className="gss-btn gss-btn--outline gss-btn--sm">☎ {t('फोन', 'Call')}</a>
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
                ))}
              </div>
            </section>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            PROGRAMS PAGE (/programs#overview, #careers)
            Matches GSS Screenshots 5 & 6 (Navy Hero + Overlapping White Sheet + 3x3 Checks)
           ══════════════════════════════════════════════════════════════════ */}
        {page === 'programs' && (
          <>
            <section className="gss-prog-hero" id="overview">
              <div className="gss-container">
                <div className="gss-prog-hero-grid">
                  <div>
                    <div className="gss-page-bc">
                      <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
                      <span>›</span>
                      <span>{t('व्यापार कार्यक्रम', 'TRADING PROGRAMS')}</span>
                    </div>
                    <div className="gss-prog-icon" aria-hidden="true">🌿</div>
                    <h1>{t('सल्यानी जडीबुटी र थोक आपूर्ति कार्यक्रम', 'Herbs & Agro Trading Program')}</h1>
                    <p className="gss-prog-tagline">
                      {t('शुद्ध सल्यानी उत्पादन, मानक ग्रेडिङ र विश्वासिलो थोक आपूर्ति प्रणाली।', 'Nurturing fair farm-gate trade and export-grade quality standards.')}
                    </p>
                  </div>

                  <div className="gss-prog-badges">
                    <div><span>✓</span> {t('वि.सं. २०६२ देखि दर्ता प्रतिष्ठान', 'REGISTERED SINCE 2062 B.S.')}</div>
                    <div><span>✓</span> {t('प्रत्यक्ष किसान संकलन र ग्रेडिङ', 'DIRECT FARM SOURCING & GRADING')}</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Overlapping Rounded White Sheet (Screenshot 6) */}
            <div className="gss-prog-sheet-wrap">
              <div className="gss-container">
                <div className="gss-prog-sheet">
                  <div className="gss-sheet-head">
                    <span className="gss-sheet-bar" />
                    <h2>{t('व्यापार र गुणस्तर दृष्टिकोण', 'Trading and Quality Approaches')}</h2>
                  </div>
                  <p className="gss-sub" style={{ marginBottom: 28, maxWidth: 820 }}>
                    {t(
                      'ढकाल ट्रेडर्स एण्ड सप्लायर्सले किसान संकलन, वैज्ञानिक सुकाउने, मानक ग्रेडिङ, डिजिटल इन्भेन्टरी र नेपालभरि ढुवानीलाई एउटै भरपर्दो प्रणालीमा जोडेको छ।',
                      'Our comprehensive herbal and agricultural supply program serves spice processors, retailers, exporters, and households across Nepal with transparent pricing, verified stock, and reliable weekly dispatch.',
                    )}
                  </p>

                  <div className="gss-approach-grid">
                    {approaches.map((label) => (
                      <div key={label} className="gss-approach-item">
                        <span className="gss-approach-ico" aria-hidden="true">✓✓</span>
                        <strong>{label}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Catalog by Category */}
            <section className="gss-section">
              <div className="gss-container">
                {wvm.categories.map((cat) => {
                  const list = wvm.products.filter((p) => p.category === cat.slug);
                  return (
                    <div key={cat.id} id={cat.slug} style={{ marginBottom: 52, scrollMarginTop: 100 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '2px solid #e2e8f0', paddingBottom: 10, marginBottom: 22 }}>
                        <h3 style={{ margin: 0, fontFamily: 'var(--gss-serif)', fontSize: 28, color: '#003371' }}>{t(cat.nameNe || cat.name, cat.name)}</h3>
                        <span style={{ fontSize: 13.5, color: '#64748b', fontWeight: 600 }}>{list.length} items</span>
                      </div>
                      <div className="gss-products-grid">
                        {list.map((p) => (
                          <article key={p.id} className="gss-product-card gss-product-card--pro">
                            <div className="gss-product-media gss-product-media--pro" onClick={() => navigateTo(`/product/${p.id}`)}>
                              <img src={p.img} alt={p.nameEn} loading="lazy" />
                              <span className={`gss-stock-chip is-${p.stock <= 0 ? 'out' : p.stock <= 50 ? 'low' : 'in'}`}>
                                <i style={{ background: p.stock <= 0 ? '#dc2626' : p.stock <= 50 ? '#d97706' : '#16a34a' }} />
                                {p.stock} {p.unit}
                              </span>
                            </div>
                            <div className="gss-product-body gss-product-body--pro">
                              <h3><button type="button" className="gss-card-title-btn" onClick={() => navigateTo(`/product/${p.id}`)}>{t(p.nameNe, p.nameEn)}</button></h3>
                              <p className="gss-product-desc">{t(p.descNe, p.descEn)}</p>
                              <div className="gss-product-price-row">
                                <span className="gss-product-price">Rs. {fmt(p.price)}<small> / {p.unit}</small></span>
                              </div>
                              <div className="gss-product-actions">
                                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => navigateTo(`/product/${p.id}`)}>{t('पूरा विवरण', 'Full Specs')}</button>
                                <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" style={{ flex: 1 }} onClick={() => wvm.addToCart(p, 1)}>🛒 {t('कार्टमा थप्नुहोस्', 'Add to Cart')}</button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* /programs#careers Section */}
            <section className="gss-section gss-section--soft" id="careers">
              <div className="gss-container" style={{ maxWidth: 960 }}>
                <div className="gss-head gss-head--center">
                  <span className="gss-eyebrow">{t('करियर र सहकार्य', 'Career Pathways & Opportunities')}</span>
                  <h2 className="gss-h2">{t('ढकाल ट्रेडर्स टोलीमा जोडिनुहोस्', 'Join Our Growing Team')}</h2>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {jobs.map((job) => (
                    <article key={job.id} className="gss-cpanel-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 260 }}>
                        <div style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                          <span className="gss-pill-tag is-blue">{job.dept}</span>
                          <span className="gss-pill-tag is-green">{job.type}</span>
                          <span className="gss-td-sub" style={{ alignSelf: 'center' }}>📍 {job.location}</span>
                        </div>
                        <h3 style={{ margin: '0 0 6px' }}>{job.title}</h3>
                        <p style={{ margin: 0, color: '#475569', fontSize: 14.5 }}>{job.desc}</p>
                      </div>
                      <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => { setApplyJob(job); setAppStatus(null); }}>{t('आवेदन दिनुहोस् →', 'Apply Now →')}</button>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <FannedCarouselSection lang={wvm.lang} navigateTo={navigateTo} slides={wvm.hubSlides} />
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            ADMISSIONS -> ORDERING & WHOLESALE PROCEDURE (/admissions#procedure)
           ══════════════════════════════════════════════════════════════════ */}
        {page === 'admissions' && (
          <>
            <section className="gss-prog-hero" id="procedure">
              <div className="gss-container">
                <div className="gss-prog-hero-grid">
                  <div>
                    <div className="gss-page-bc">
                      <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
                      <span>›</span>
                      <span>{t('अर्डर प्रक्रिया', 'ORDERING & WHOLESALE')}</span>
                    </div>
                    <div className="gss-prog-icon" aria-hidden="true">📋</div>
                    <h1>{t('अर्डर र थोक खरिद प्रक्रिया', 'Ordering & Wholesale Procedure')}</h1>
                    <p className="gss-prog-tagline">
                      {t('खुद्रा कार्ट अर्डरदेखि १०–१५ टन थोक आपूर्तिको सरल ४-चरणीय प्रक्रिया।', 'A simple 4-step procedure from online cart preview to Bagchaur hub dispatch.')}
                    </p>
                  </div>
                  <div className="gss-prog-badges">
                    <div><span>✓</span> {t('COD र बैंक ट्रान्सफर उपलब्ध', 'COD & BANK TRANSFER ACCEPTED')}</div>
                    <div><span>✓</span> {t('२४–४८ घण्टामा ढुवानी', '24–48 HR DISPATCH')}</div>
                  </div>
                </div>
              </div>
            </section>

            <div className="gss-prog-sheet-wrap">
              <div className="gss-container">
                <div className="gss-prog-sheet">
                  <div className="gss-sheet-head">
                    <span className="gss-sheet-bar" />
                    <h2>{t('कसरी अर्डर गर्ने?', 'Step-by-Step Order Procedure')}</h2>
                  </div>
                  <div className="gss-proc-grid">
                    {orderSteps.map((st) => (
                      <article key={st.num} className="gss-proc-card">
                        <span className="gss-proc-num">{st.num}</span>
                        <div className="gss-proc-ico">{st.icon}</div>
                        <h3>{st.title}</h3>
                        <p>{st.desc}</p>
                      </article>
                    ))}
                  </div>
                  <div style={{ textAlign: 'center', marginTop: 32, display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <button type="button" className="gss-btn gss-btn--navy" onClick={() => navigateTo('/programs#overview')}>
                      {t('उत्पादन सूची खोल्नुहोस् →', 'Browse Live Catalog →')}
                    </button>
                    <a href="tel:+9779857823400" className="gss-btn gss-btn--outline">
                      ☎ +977-9857823400
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            NEWS & EVENTS (/news-events)
           ══════════════════════════════════════════════════════════════════ */}
        {page === 'news' && (
          <>
            <section className="gss-photo-hero">
              <img src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1800&q=85" alt="News and Events" className="gss-photo-hero-img" />
              <div className="gss-photo-hero-scrim gss-photo-hero-scrim--light" aria-hidden="true" />
              <div className="gss-container gss-photo-hero-inner">
                <div className="gss-page-bc">
                  <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
                  <span>›</span>
                  <span>{t('समाचार र सूचनाहरू', 'NEWS & EVENTS')}</span>
                </div>
                <h1>{t('समाचार र सूचनाहरू', 'News & Events')}</h1>
                <p>{t('टिमुर संकलन सिजन, मूल्य अद्यावधिक, ढुवानी तालिका र किसान कार्यशालाका ताजा जानकारी।', 'Latest market bulletins, seasonal Timur harvest notices, and farmer events from Bagchaur, Salyan.')}</p>
              </div>
            </section>
            <section className="gss-section">
              <div className="gss-container">
                <div className="gss-tabs" style={{ justifyContent: 'center', borderBottom: 'none', marginBottom: 32 }}>
                  {[
                    { id: 'all', label: t('सबै समाचार', 'All Updates') },
                    { id: 'harvest', label: t('टिमुर संकलन', 'Harvest') },
                    { id: 'event', label: t('कार्यक्रम', 'Events') },
                    { id: 'notice', label: t('सूचना', 'Notices') },
                  ].map((f) => (
                    <button key={f.id} type="button" className={`gss-tab${newsFilter === f.id ? ' is-active' : ''}`} onClick={() => setNewsFilter(f.id)}>{f.label}</button>
                  ))}
                </div>
                <div className="gss-services-grid">
                  {newsItems.filter((n) => newsFilter === 'all' || n.cat === newsFilter).map((item) => (
                    <article key={item.id} className="gss-product-card gss-product-card--pro">
                      <div className="gss-product-media" style={{ aspectRatio: '16 / 10' }}>
                        <img src={item.img} alt={item.titleEn} loading="lazy" />
                        <span className="gss-product-tag">{item.cat}</span>
                      </div>
                      <div className="gss-product-body gss-product-body--pro">
                        <small style={{ color: '#0a4da2', fontWeight: 700 }}>{item.date}</small>
                        <h3 style={{ fontSize: 20, margin: '6px 0 8px' }}>{t(item.titleNe, item.titleEn)}</h3>
                        <p className="gss-product-desc">{item.excerptEn}</p>
                        <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" style={{ marginTop: 12 }} onClick={() => setSelectedArticle(item)}>{t('पूरा पढ्नुहोस् →', 'Read Full Notice →')}</button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            CAREERS (/careers)
           ══════════════════════════════════════════════════════════════════ */}
        {page === 'careers' && (
          <>
            <section className="gss-prog-hero">
              <div className="gss-container">
                <div className="gss-page-bc">
                  <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
                  <span>›</span>
                  <span>{t('करियर', 'CAREERS')}</span>
                </div>
                <h1>{t(careersData.heroTitleNe || 'ढकाल ट्रेडर्स टोलीमा जोडिनुहोस्', careersData.heroTitleEn || 'Careers at Dhakal Traders')}</h1>
                <p className="gss-prog-tagline">{t(careersData.heroSubNe || 'सल्यान र नेपालभरि कृषि, जडीबुटी, लजिस्टिक र बिक्री क्षेत्रमा सक्रिय अवसरहरू।', careersData.heroSubEn || 'Build a meaningful career connecting rural farmers with national markets.')}</p>
              </div>
            </section>
            <section className="gss-section">
              <div className="gss-container" style={{ maxWidth: 960 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {jobs.map((job) => (
                    <article key={job.id} className="gss-cpanel-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 260 }}>
                        <div style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                          <span className="gss-pill-tag is-blue">{job.dept}</span>
                          <span className="gss-pill-tag is-green">{job.type}</span>
                          <span className="gss-td-sub" style={{ alignSelf: 'center' }}>📍 {job.location}</span>
                        </div>
                        <h3 style={{ margin: '0 0 6px' }}>{job.title}</h3>
                        <p style={{ margin: 0, color: '#475569', fontSize: 14.5 }}>{job.desc}</p>
                      </div>
                      <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => { setApplyJob(job); setAppStatus(null); }}>{t('आवेदन दिनुहोस् →', 'Apply Now →')}</button>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <SiteFooter brand={brand} lang={wvm.lang} navigateTo={navigateTo} />

      {selectedArticle && (
        <div
          className="dt-modal-backdrop gss-blog-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedArticle(null)}
        >
          <div className="gss-blog-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="gss-blog-close" onClick={() => setSelectedArticle(null)}>
              ×
            </button>
            <article className="gss-blog-article">
              <header className="gss-blog-header">
                <img
                  src={selectedArticle.img}
                  alt={selectedArticle.titleEn}
                  className="gss-blog-hero-img"
                />
                <div className="gss-blog-meta">
                  <span className="gss-blog-date">{selectedArticle.date}</span>
                  <span className="gss-blog-cat">{selectedArticle.cat}</span>
                </div>
                <h1 className="gss-blog-title">{t(selectedArticle.titleNe, selectedArticle.titleEn)}</h1>
                <p className="gss-blog-eyebrow">
                  {t('समाचार र सूचनाहरू', 'News & Events')} · Dhakal Traders &amp; Suppliers
                </p>
              </header>

              <div className="gss-blog-body">
                {selectedArticle.bodyEn.split('\n\n').map((para, i) => (
                  <p key={i} className="gss-blog-p">{para}</p>
                ))}
              </div>

              <div className="gss-blog-footer">
                <button
                  type="button"
                  className="gss-btn gss-btn--navy"
                  onClick={() => setSelectedArticle(null)}
                >
                  {t('फर्किनुहोस्', 'Back to News')}
                </button>
              </div>
            </article>
          </div>
        </div>
      )}

      {applyJob && (
        <div className="dt-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setApplyJob(null)}>
          <div className="dt-modal gss-checkout-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="dt-modal-close" onClick={() => setApplyJob(null)}>×</button>
            <form className="gss-checkout-body" onSubmit={submitApplication}>
              <span className="gss-eyebrow">{applyJob.dept} · {applyJob.location}</span>
              <h3 className="gss-checkout-title">Apply: {applyJob.title}</h3>
              {appStatus === 'sent' && <div className="gss-alert gss-alert--success">Application submitted! Our team will contact you soon.</div>}
              {appStatus === 'err' && <div className="gss-alert gss-alert--error">Could not send application. Please try again.</div>}
              <label className="gss-field"><span>Full Name *</span><input className="gss-input" required value={appForm.name} onChange={(e) => setAppForm((f) => ({ ...f, name: e.target.value }))} /></label>
              <label className="gss-field"><span>Phone Number *</span><input className="gss-input" required value={appForm.phone} onChange={(e) => setAppForm((f) => ({ ...f, phone: e.target.value }))} /></label>
              <label className="gss-field"><span>Email</span><input className="gss-input" type="email" value={appForm.email} onChange={(e) => setAppForm((f) => ({ ...f, email: e.target.value }))} /></label>
              <label className="gss-field"><span>Experience / Message</span><textarea rows={3} className="gss-input" value={appForm.note} onChange={(e) => setAppForm((f) => ({ ...f, note: e.target.value }))} /></label>
              <div className="gss-checkout-actions">
                <button type="button" className="gss-btn gss-btn--outline" onClick={() => setApplyJob(null)}>Close</button>
                <button type="submit" className="gss-btn gss-btn--navy" disabled={appStatus === 'sending'}>{appStatus === 'sending' ? 'Submitting...' : 'Submit Application'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CartDrawer open={wvm.cartOpen} items={wvm.cartItems} total={wvm.cartTotal} customer={wvm.checkoutCustomer} lang={wvm.lang} onClose={() => wvm.closeCart()} onUpdateQty={(id, q) => wvm.updateCartQty(id, q)} onRemoveItem={(id) => wvm.removeFromCart(id)} onClearCart={() => wvm.clearCart()} onPreviewCheckout={(buyer) => wvm.openCheckoutPreview(buyer)} />
      <CheckoutModal open={wvm.checkoutOpen} step={wvm.checkoutStep} preview={wvm.checkoutPreview} customer={wvm.checkoutCustomer} result={wvm.checkoutResult} error={wvm.checkoutError} isPreviewing={wvm.isPreviewingCheckout} isCheckingOut={wvm.isCheckingOut} lang={wvm.lang} onConfirm={(buyer) => wvm.confirmCheckout(buyer)} onBackToCart={() => wvm.backToCart()} onClose={() => wvm.closeCheckout()} />
    </div>
  );
}
