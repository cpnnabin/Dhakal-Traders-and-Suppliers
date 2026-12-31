const API_ORIGIN = 'https://dhakaltraders-api.dhakaltradersandsuppliers.workers.dev';
const SITE_ORIGIN = 'https://dhakaltradersandsuppliers.com.np';

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const NAV_HTML =
  '<nav aria-label="Primary">' +
  '<a href="/">Home</a> · ' +
  '<a href="/shop">Shop</a> · ' +
  '<a href="/timur">सल्यानी टिमुर (Salyan Timbur)</a> · ' +
  '<a href="/timur-achar">टिमुरको अचार</a> · ' +
  '<a href="/kiwi">बथान कीवी खेती</a> · ' +
  '<a href="/aalu">बथान–बागचौरको आलु</a> · ' +
  '<a href="/suntala">सल्यानको सुन्तला</a> · ' +
  '<a href="/chairman">दिपक शर्मा (Dipak Sharma)</a> · ' +
  '<a href="/about-us">About Us</a> · ' +
  '<a href="/blog">Blog</a> · ' +
  '<a href="/contact">Contact</a>' +
  '</nav>';

const DEFAULT_META = {
  title: 'Dhakal Traders and Suppliers | Salyani Timur, Salyan',
  description:
    'ढकाल ट्रेडर्स एण्ड सप्लायर्स (Dhakal Traders and Suppliers), बागचौर नगरपालिका–९, बथान, सल्यान। वि.सं. २०६२ देखि टिमुर, जडीबुटी, अदुवा, कीवी, सुन्तला र दैनिक उपभोग्य सामग्री।',
  image: `${SITE_ORIGIN}/images/salyan-timbur.jpg`,
  type: 'website',
  bodyHtml:
    '<main>' +
    '<h1>Dhakal Traders and Suppliers | Salyani Timur, Salyan</h1>' +
    '<p>ढकाल ट्रेडर्स एण्ड सप्लायर्स, बागचौर नगरपालिका–९, बथान, सल्यान। वि.सं. २०६२ देखि सेवामा। टिमुर (Salyani Timur), जडीबुटी, अदुवा, लसुन, कीवी, सुन्तला, कागती, आलु, भाङ्गो र सिमीको थोक तथा खुद्रा बिक्री। सम्पर्क: <a href="tel:+9779857823400">+977-9857823400</a></p>' +
    `<img src="${SITE_ORIGIN}/images/salyan-timbur.jpg" alt="बागचौर–९, बथान, सल्यानको ताजा सल्यानी टिमुर" />` +
    NAV_HTML +
    '</main>',
};

const STATIC_ROUTE_META = {
  '/': { ...DEFAULT_META },
  '/about-us': {
    title: 'About Dhakal Traders and Suppliers | Since 2062 B.S.',
    description:
      'Founded in 2062 B.S. (2005 A.D.) in Bathan, Bagchaur Municipality-9, Salyan by Dipak Sharma. Connecting rural growers across Nepal with fair trade.',
    image: `${SITE_ORIGIN}/images/dipak-sharma.jpg`,
    type: 'website',
    bodyHtml:
      '<main>' +
      '<h1>About Dhakal Traders and Suppliers | Since 2062 B.S.</h1>' +
      '<p>वि.सं. २०६२ सालमा बागचौर नगरपालिका–९, बथान, सल्यानमा स्थापना भएको ढकाल ट्रेडर्स एण्ड सप्लायर्स किसानमैत्री कृषि उपज, जडीबुटी तथा दैनिक उपभोग्य वस्तुको विश्वसनीय व्यापारिक केन्द्र हो।</p>' +
      '<p>प्रोप्राइटर: <a href="/chairman">दिपक शर्मा (Dipak Sharma)</a> · सम्पर्क: +977-9857823400</p>' +
      NAV_HTML +
      '</main>',
  },
  '/chairman': {
    title: 'प्रोप्राइटर दिपक शर्माको भनाइ | Message from Dipak Sharma',
    description:
      '“व्यवसायको वास्तविक सफलता नाफामा मात्र होइन, ग्राहकको विश्वास र समाजको सम्मानमा निहित हुन्छ।” — दिपक शर्मा, प्रोप्राइटर, ढकाल ट्रेडर्स एण्ड सप्लायर्स, बागचौर–९, बथान, सल्यान।',
    image: `${SITE_ORIGIN}/images/dipak-sharma.jpg`,
    type: 'article',
    bodyHtml:
      '<main>' +
      '<h1>प्रोप्राइटर दिपक शर्माको भनाइ | Message from Dipak Sharma</h1>' +
      '<blockquote>“व्यवसायको वास्तविक सफलता नाफामा मात्र होइन, ग्राहकको विश्वास र समाजको सम्मानमा निहित हुन्छ।”</blockquote>' +
      '<p>सल्यानको बागचौर नगरपालिका–९, बथानमा जन्मिएका दिपक शर्मा कृषि उद्यमी, समाजसेवी तथा ढकाल ट्रेडर्स एण्ड सप्लायर्सका प्रोप्राइटर हुन्।</p>' +
      `<img src="${SITE_ORIGIN}/images/dipak-sharma.jpg" alt="दिपक शर्मा (Dipak Sharma), प्रोप्राइटर, ढकाल ट्रेडर्स एण्ड सप्लायर्स, बथान, सल्यान" />` +
      '<p>सम्पर्क: +977-9857823400 · dipak.sharma@dhakaltradersandsuppliers.com.np</p>' +
      NAV_HTML +
      '</main>',
  },
  '/timur-achar': {
    title: 'टिमुरको अचार (Timbur ko Aachar)',
    description:
      'गोलभेंडा र खुर्सानी पोल्नुहोस्। लसुन, नुन र थोरै भुटेको टिमुरसँग पिस्नुहोस्। टिमुर थोरैबाट सुरु गर्नुहोस्, स्वाद अनुसार थप्नुहोस्।',
    image: `${SITE_ORIGIN}/images/timur-achar.jpg`,
    type: 'article',
    bodyHtml:
      '<main>' +
      '<h1>टिमुरको अचार (Timbur ko Aachar)</h1>' +
      '<p>गोलभेंडा र खुर्सानी पोल्नुहोस्। लसुन, नुन र थोरै भुटेको टिमुरसँग पिस्नुहोस्। टिमुर थोरैबाट सुरु गर्नुहोस्, स्वाद अनुसार थप्नुहोस्।</p>' +
      `<img src="${SITE_ORIGIN}/images/timur-achar.jpg" alt="सुकाइएको सल्यानी टिमुर र टिमुरको अचार सामग्री" />` +
      '<p>शुद्ध सल्यानी टिमुर खरिदका लागि: <a href="/timur">सल्यानी टिमुर</a> · +977-9857823400</p>' +
      NAV_HTML +
      '</main>',
  },
  '/kiwi': {
    title: 'बथान, बागचौर कीवी खेती | Salyan Kiwi',
    description:
      'बागचौर नगरपालिका–९, बथानका किसानले कीवी खेती गर्छन्। Salyan kiwi खरिदका लागि: +977-9857823400',
    image: `${SITE_ORIGIN}/images/bathan-kiwi-bagaicha.jpg`,
    type: 'article',
    bodyHtml:
      '<main>' +
      '<h1>बथान, बागचौर कीवी खेती | Salyan Kiwi</h1>' +
      '<p>बागचौर नगरपालिका–९, बथानका किसानले कीवी खेती गर्छन्। Salyan kiwi खरिदका लागि: <a href="tel:+9779857823400">+977-9857823400</a></p>' +
      `<img src="${SITE_ORIGIN}/images/bathan-kiwi-bagaicha.jpg" alt="बागचौर नगरपालिका–९, बथान, सल्यानको किवी बगैँचा" />` +
      NAV_HTML +
      '</main>',
  },
  '/aalu': {
    title: 'बथान–बागचौरको आलु | Salyan Aalu',
    description:
      'बथानस्थित ढकाल ट्रेडर्स एण्ड सप्लायर्समा आलुको थोक तथा खुद्रा बिक्री हुन्छ। सम्पर्क: +977-9857823400',
    image: `${SITE_ORIGIN}/images/bathan-aalu.jpg`,
    type: 'article',
    bodyHtml:
      '<main>' +
      '<h1>बथान–बागचौरको आलु | Salyan Aalu</h1>' +
      '<p>बथानस्थित ढकाल ट्रेडर्स एण्ड सप्लायर्समा आलुको थोक तथा खुद्रा बिक्री हुन्छ। सम्पर्क: <a href="tel:+9779857823400">+977-9857823400</a></p>' +
      `<img src="${SITE_ORIGIN}/images/bathan-aalu.jpg" alt="बथान–बागचौर, सल्यानको ताजा पहाडी आलु" />` +
      NAV_HTML +
      '</main>',
  },
  '/suntala': {
    title: 'सल्यानको सुन्तला | Bagchaur, Bathan',
    description:
      'बागचौर, बथानका किसानले सुन्तला र कागती खेती गर्छन्। खरिदका लागि: +977-9857823400',
    image: `${SITE_ORIGIN}/images/bagchaur-suntala.jpg`,
    type: 'article',
    bodyHtml:
      '<main>' +
      '<h1>सल्यानको सुन्तला | Bagchaur, Bathan</h1>' +
      '<p>बागचौर, बथानका किसानले सुन्तला र कागती खेती गर्छन्। खरिदका लागि: <a href="tel:+9779857823400">+977-9857823400</a></p>' +
      `<img src="${SITE_ORIGIN}/images/bagchaur-suntala.jpg" alt="बागचौर, बथान, सल्यानको ताजा सुन्तला" />` +
      NAV_HTML +
      '</main>',
  },
  '/facilities': {
    title: 'Inside Dhakal Traders Hub | Bathan, Bagchaur, Salyan',
    description:
      'Explore our collection hub, herb grading center, Timur processing facility, produce warehouse, and dispatch logistics at बागचौर नगरपालिका–९, बथान, सल्यान.',
    image: `${SITE_ORIGIN}/images/hub-warehouse.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Inside Dhakal Traders Hub — Bagchaur, Salyan</h1><p>सल्यानभरिका किसानबाट प्रत्यक्ष संकलन, जडीबुटी ग्रेडिङ, टिमुर प्रशोधन तथा नेपालभरि थोक ढुवानी केन्द्र।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/gallery': {
    title: 'Photos & Field Documentaries | Bagchaur, Salyan',
    description:
      'Scenes from Salyan hills, Timur harvests, Bathan orchards, farm-fresh produce, and herbal field documentaries from Bagchaur-9, Bathan, Salyan.',
    image: `${SITE_ORIGIN}/images/salyan-hero.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Photos &amp; Field Documentaries — Salyan</h1><p>सल्यान जिल्ला, बथान, बागचौर–९ का टिमुर, किवी, सुन्तला र पहाडी कृषि उपजका तस्बिर तथा भिडियोहरू।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/contact': {
    title: 'Contact Dhakal Traders and Suppliers | Bathan, Salyan',
    description:
      'बागचौर नगरपालिका–९, बथान, सल्यान (Bathan, Bagchaur-9, Salyan). Phone: +977-9857823400, +977-9844966734. Email: info@dhakaltradersandsuppliers.com.np.',
    image: `${SITE_ORIGIN}/images/hub-warehouse.jpg`,
    type: 'website',
    bodyHtml:
      '<main>' +
      '<h1>Contact Dhakal Traders and Suppliers | Bathan, Salyan</h1>' +
      '<p><strong>Address:</strong> बागचौर नगरपालिका–९, बथान, सल्यान (Bathan, Bagchaur Municipality-9, Salyan, Karnali Province, Nepal)</p>' +
      '<p><strong>Phone:</strong> <a href="tel:+9779857823400">+977-9857823400</a>, <a href="tel:+9779844966734">+977-9844966734</a></p>' +
      '<p><strong>Email:</strong> <a href="mailto:info@dhakaltradersandsuppliers.com.np">info@dhakaltradersandsuppliers.com.np</a></p>' +
      NAV_HTML +
      '</main>',
  },
  '/blog': {
    title: 'News & Events | Dhakal Traders, Bagchaur, Salyan',
    description:
      'News, events, harvest bulletins, and practical guides on Salyani Timur, Bathan kiwi farming, ginger, and lemon from Bagchaur-9, Salyan.',
    image: `${SITE_ORIGIN}/images/salyan-timbur.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>News &amp; Events — Dhakal Traders, Salyan</h1><p>टिमुर, किवी खेती, अदुवा, कागती र सल्यानी कृषि बजारसम्बन्धी समाचार, कार्यक्रम तथा उपयोगी लेखहरू।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/news-events': {
    title: 'News & Events | Dhakal Traders and Suppliers, Salyan',
    description:
      'Latest news, farmer workshops, harvest reports, and market updates from Dhakal Traders and Suppliers, Bathan, Bagchaur-9, Salyan.',
    image: `${SITE_ORIGIN}/images/salyan-timbur.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>News &amp; Events — Dhakal Traders and Suppliers</h1><p>सल्यानको कृषि, टिमुर, किवी खेती, अदुवा, कागती र व्यापारसम्बन्धी ताजा समाचार र कार्यक्रमहरू।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/about-us/introduction': {
    title: 'Introduction | About Dhakal Traders and Suppliers, Salyan',
    description:
      'Welcome to Dhakal Traders and Suppliers in Bathan, Bagchaur Municipality-9, Salyan — serving farmers and buyers since 2062 B.S.',
    image: `${SITE_ORIGIN}/images/salyan-hero.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Introduction — Dhakal Traders and Suppliers</h1><p>वि.सं. २०६२ देखि बागचौर नगरपालिका–९, बथान, सल्यानबाट गुणस्तरीय जडीबुटी, कृषि उपज र दैनिक सामग्रीको विश्वसनीय सेवा।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/about-us/history': {
    title: 'Our History (Since 2062 B.S.) | Dhakal Traders, Salyan',
    description:
      'Two decades of heritage from a small shop in Bathan, Bagchaur-9, Salyan (2062 B.S.) to a trusted herbal and agricultural trading hub.',
    image: `${SITE_ORIGIN}/images/hub-warehouse.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Our History — Since 2062 B.S.</h1><p>वि.सं. २०६२ मा दिपक शर्माको नेतृत्वमा सानो पसलबाट सुरु भई सल्यानको प्रतिष्ठित कृषि तथा जडीबुटी व्यापार केन्द्रसम्मको यात्रा।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/about-us/mission-vision': {
    title: 'Mission & Vision | Dhakal Traders and Suppliers, Salyan',
    description:
      'Our goal, vision, mission, and core values: honest weight, transparent pricing, timely payment, and quality grading.',
    image: `${SITE_ORIGIN}/images/salyan-hero.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Mission &amp; Vision — Dhakal Traders and Suppliers</h1><p>स्वच्छ तौल, पारदर्शी मूल्य, समयमै भुक्तानी र गुणस्तरीय ग्रेडिङमार्फत किसान र उपभोक्ताबीच दिगो सम्बन्ध।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/about-us/staff': {
    title: 'Our Staff & Leadership | Dhakal Traders, Bathan, Salyan',
    description:
      'Meet Proprietor Dipak Sharma and the dedicated team behind Dhakal Traders and Suppliers in Bagchaur-9, Bathan, Salyan.',
    image: `${SITE_ORIGIN}/images/dipak-sharma.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Our Staff &amp; Leadership</h1><p>दिपक शर्मा र बागचौर नगरपालिका–९, बथान, सल्यान केन्द्रको समर्पित टोली।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/facilities/daily-agricultural-supplies': {
    title: 'Daily & Agricultural Supplies | Dhakal Traders, Salyan',
    description:
      'Household essentials, mixed grains, organic fertilizers, seeds, and agricultural supplies at fair prices in Bagchaur-9, Salyan.',
    image: `${SITE_ORIGIN}/images/salyan-hero.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Daily &amp; Agricultural Supplies</h1><p>उचित मूल्यमा दैनिक उपभोग्य सामग्री, खाद्यान्न, बीउविजन र कृषि सामग्री एकै स्थानमा।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/facilities/herb-collection': {
    title: 'Herb Collection Center | Dhakal Traders, Bagchaur, Salyan',
    description:
      'Direct farm-gate medicinal herb collection, shade drying, moisture testing, and grading in Bathan, Bagchaur-9, Salyan.',
    image: `${SITE_ORIGIN}/images/hub-warehouse.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Herb Collection Center — Salyan</h1><p>सल्यानका किसानबाट प्रत्यक्ष जडीबुटी संकलन, चिस्यान जाँच, सफाइ र दोहोरो ग्रेडिङ।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/facilities/timur-trade': {
    title: 'Timur Trade | Dhakal Traders and Suppliers, Salyan',
    description:
      'Wholesale and retail Salyani Timur (Zanthoxylum armatum) grading, packing, and nationwide supply from Bagchaur-9, Salyan.',
    image: `${SITE_ORIGIN}/images/salyan-timbur.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Timur Trade — Bathan, Bagchaur, Salyan</h1><p>बागचौर, सल्यानको प्रसिद्ध टिमुर (Zanthoxylum armatum) को थोक तथा खुद्रा व्यापार।</p>' +
      NAV_HTML +
      '</main>',
  },
  '/facilities/wholesale-transport': {
    title: 'Wholesale & Transport Logistics | Dhakal Traders, Salyan',
    description:
      'Scheduled weekly cargo trucks from Bagchaur, Salyan to Dang, Nepalgunj, Butwal, Pokhara, and Kathmandu.',
    image: `${SITE_ORIGIN}/images/hub-warehouse.jpg`,
    type: 'website',
    bodyHtml:
      '<main><h1>Wholesale &amp; Transport Logistics</h1><p>बागचौर केन्द्रबाट दाङ, नेपालगञ्ज, बुटवल, पोखरा र काठमाडौंसम्म नियमित साप्ताहिक ढुवानी सेवा।</p>' +
      NAV_HTML +
      '</main>',
  },
};

const toAbsoluteUrl = (raw) => {
  const s = String(raw || '').trim();
  if (!s || /^data:/i.test(s)) return DEFAULT_META.image;
  if (/^https?:\/\//i.test(s)) return s;
  return `${SITE_ORIGIN}${s.startsWith('/') ? '' : '/'}${s}`;
};

async function fetchProducts() {
  try {
    const r = await fetch(`${API_ORIGIN}/api/inventory/products`);
    if (!r.ok) return [];
    const j = await r.json();
    return Array.isArray(j?.data) ? j.data : [];
  } catch {
    return [];
  }
}

async function resolveMeta(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';

  // Live product catalog SSR for /shop
  if (clean === '/shop' || clean === '/products') {
    const products = await fetchProducts();
    const listHtml = products.length
      ? '<ul>' +
        products
          .map(
            (p) =>
              `<li><a href="/product/${p.id}">${esc(p.nameEn)}${p.nameNe ? ` (${esc(p.nameNe)})` : ''}</a> — Rs. ${esc(p.price)} / ${esc(p.unit || 'kg')} (${Number(p.stock) > 0 ? `${esc(p.stock)} in stock` : 'Out of stock'})</li>`,
          )
          .join('') +
        '</ul>'
      : '';
    return {
      title: 'Buy Salyani Timur, Ginger & Herbs | Salyan',
      description:
        'ढकाल ट्रेडर्स एण्ड सप्लायर्स, बागचौर नगरपालिका–९, बथान, सल्यान। वि.सं. २०६२ देखि सेवामा। टिमुर, जडीबुटी, अदुवा, लसुन, कीवी, सुन्तला, कागती, आलु र सिमीको थोक तथा खुद्रा बिक्री। सम्पर्क: +977-9857823400',
      image: `${SITE_ORIGIN}/images/timur-showcase.jpg`,
      type: 'website',
      url: `${SITE_ORIGIN}/shop`,
      bodyHtml:
        '<main>' +
        '<h1>Buy Salyani Timur, Ginger &amp; Herbs | Salyan</h1>' +
        '<p>ढकाल ट्रेडर्स एण्ड सप्लायर्स, बागचौर नगरपालिका–९, बथान, सल्यान। वि.सं. २०६२ देखि सेवामा। टिमुर, जडीबुटी, अदुवा, लसुन, कीवी, सुन्तला, कागती, आलु र सिमीको थोक तथा खुद्रा बिक्री। सम्पर्क: <a href="tel:+9779857823400">+977-9857823400</a></p>' +
        (listHtml ? `<h2>उपलब्ध उत्पादनहरू (Live Products)</h2>${listHtml}` : '') +
        NAV_HTML +
        '</main>',
    };
  }

  // Live selling rate SSR for /timur
  if (clean === '/timur') {
    const products = await fetchProducts();
    const timur = products.find((p) => /timur|timbur|टिमुर/i.test(`${p.nameEn || ''} ${p.nameNe || ''}`));
    const rateLine = timur ? `प्रतिकिलो रु. ${esc(timur.price)}` : 'सम्पर्क गर्नुहोस्';
    const today = new Date().toISOString().slice(0, 10);
    return {
      title: 'सल्यानी टिमुर (Salyan Timbur) | Bathan, Bagchaur',
      description: `बागचौर नगरपालिका–९, बथान, सल्यानको ढकाल ट्रेडर्स एण्ड सप्लायर्समा टिमुर थोक तथा खुद्रा पाइन्छ। बिक्री दर: ${rateLine} (${today})। सम्पर्क: +977-9857823400`,
      image: `${SITE_ORIGIN}/images/salyan-timbur.jpg`,
      type: 'product',
      url: `${SITE_ORIGIN}/timur`,
      bodyHtml:
        '<main>' +
        '<h1>सल्यानी टिमुर (Salyan Timbur)</h1>' +
        '<p><strong>टिमुर कहाँ पाइन्छ?</strong> बागचौर नगरपालिका–९, बथान, सल्यानको ढकाल ट्रेडर्स एण्ड सप्लायर्समा टिमुर थोक तथा खुद्रा पाइन्छ।</p>' +
        `<p><strong>Timur rate:</strong> ${rateLine}, अद्यावधिक मिति: ${today}</p>` +
        '<p>अर्डरका लागि: <a href="tel:+9779857823400">+977-9857823400</a></p>' +
        `<img src="${SITE_ORIGIN}/images/salyan-timbur.jpg" alt="बागचौर–९, बथान, सल्यानमा उत्पादित ताजा सल्यानी टिमुर" />` +
        NAV_HTML +
        '</main>',
    };
  }

  if (STATIC_ROUTE_META[clean]) {
    return { ...STATIC_ROUTE_META[clean], url: `${SITE_ORIGIN}${clean}` };
  }

  const blogMatch = /^\/(?:blog|news-events)\/([a-z0-9-]+)$/i.exec(clean);
  if (blogMatch) {
    try {
      const r = await fetch(`${API_ORIGIN}/api/blog/${blogMatch[1]}`);
      if (r.ok) {
        const json = await r.json();
        const a = json?.data;
        if (a) {
          const title = `${a.titleNe || a.titleEn} | Dhakal Traders`;
          const desc = a.excerptNe || a.excerptEn || DEFAULT_META.description;
          const img = toAbsoluteUrl(a.img);
          return {
            title,
            description: desc,
            image: img,
            type: 'article',
            url: `${SITE_ORIGIN}${clean}`,
            bodyHtml: `<main><article><h1>${esc(a.titleNe || a.titleEn)}</h1><p>${esc(desc)}</p><img src="${esc(img)}" alt="${esc(a.titleNe || a.titleEn)}" /></article>${NAV_HTML}</main>`,
          };
        }
      }
    } catch { /* fallback below */ }
  }

  const prodMatch = /^\/product\/(\d+)$/.exec(clean);
  if (prodMatch) {
    try {
      const r = await fetch(`${API_ORIGIN}/api/inventory/products/${prodMatch[1]}`);
      if (r.ok) {
        const json = await r.json();
        const p = json?.data;
        if (p) {
          const title = `${p.nameEn || p.nameNe} — Rs. ${p.price}/${p.unit || 'kg'} | Dhakal Traders`;
          const desc = p.descEn || p.descNe || DEFAULT_META.description;
          const img = toAbsoluteUrl(p.img);
          return {
            title,
            description: desc,
            image: img,
            type: 'product',
            url: `${SITE_ORIGIN}${clean}`,
            bodyHtml: `<main><h1>${esc(p.nameEn)}${p.nameNe ? ` (${esc(p.nameNe)})` : ''}</h1><p>${esc(desc)}</p><p><strong>Price:</strong> Rs. ${esc(p.price)} / ${esc(p.unit || 'kg')}</p><img src="${esc(img)}" alt="${esc(p.nameNe || p.nameEn)}" />${NAV_HTML}</main>`,
          };
        }
      }
    } catch { /* fallback below */ }
  }

  return { ...DEFAULT_META, url: `${SITE_ORIGIN}${clean}` };
}

class MetaRewriter {
  constructor(meta) {
    this.meta = meta;
  }
  element(el) {
    const tag = el.tagName;
    if (tag === 'title') {
      el.setInnerContent(this.meta.title);
      return;
    }
    if (tag === 'div' && el.getAttribute('id') === 'app' && this.meta.bodyHtml) {
      el.setInnerContent(this.meta.bodyHtml, { html: true });
      return;
    }
    const name = el.getAttribute('name');
    const prop = el.getAttribute('property');
    if (name === 'description' || prop === 'og:description' || name === 'twitter:description') {
      el.setAttribute('content', this.meta.description);
    } else if (prop === 'og:title' || name === 'twitter:title') {
      el.setAttribute('content', this.meta.title);
    } else if (prop === 'og:image' || name === 'twitter:image') {
      el.setAttribute('content', this.meta.image);
    } else if (
      (prop === 'og:image:width' || prop === 'og:image:height') &&
      this.meta.image !== DEFAULT_META.image
    ) {
      el.remove();
    } else if (prop === 'og:type') {
      el.setAttribute('content', this.meta.type);
    } else if (prop === 'og:url') {
      el.setAttribute('content', this.meta.url);
    } else if (tag === 'link' && el.getAttribute('rel') === 'canonical') {
      el.setAttribute('href', this.meta.url);
    }
  }
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname;

  // Proxy dynamic SEO/AI discovery files directly on the primary domain
  if (path === '/sitemap.xml' || path === '/llms.txt' || path === '/llms-full.txt') {
    try {
      const upstream = await fetch(`${API_ORIGIN}${path}`);
      if (upstream.ok) {
        const body = await upstream.text();
        const ct = path.endsWith('.xml')
          ? 'application/xml; charset=utf-8'
          : 'text/plain; charset=utf-8';
        return new Response(body, {
          status: 200,
          headers: {
            'content-type': ct,
            'cache-control': 'public, max-age=3600',
          },
        });
      }
    } catch { /* fall through to static asset if upstream unavailable */ }
  }

  // Let static assets pass straight through untouched
  if (
    path.startsWith('/assets/') ||
    path.startsWith('/images/') ||
    path.startsWith('/api/') ||
    /\.[a-z0-9]{2,6}$/i.test(path)
  ) {
    return context.next();
  }

  const res = await context.next();
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) return res;

  const meta = await resolveMeta(path);
  return new HTMLRewriter()
    .on('title', new MetaRewriter(meta))
    .on('meta', new MetaRewriter(meta))
    .on('link[rel="canonical"]', new MetaRewriter(meta))
    .on('div#app', new MetaRewriter(meta))
    .transform(res);
}
