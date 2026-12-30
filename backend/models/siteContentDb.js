const { db } = require('./inventoryDb');

db.exec(`
  CREATE TABLE IF NOT EXISTS site_sections (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

const DEFAULT_HUB_SLIDES = [
  {
    id: 'h1',
    titleNe: 'बागचौर संकलन केन्द्र',
    titleEn: 'COLLECTION HUB',
    subNe: 'सल्यानभरिका किसानबाट प्रत्यक्ष खरिद',
    subEn: 'Direct procurement from Salyan growers',
    img: '/images/salyan-hero.jpg',
    href: '/about-us/history',
  },
  {
    id: 'h2',
    titleNe: 'ढुवानी र लजिस्टिक',
    titleEn: 'TRANSPORTATION',
    subNe: 'नेपालभरि भरपर्दो थोक ढुवानी',
    subEn: 'Scheduled dispatch across Nepal',
    img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80',
    href: '/facilities/wholesale-transport',
  },
  {
    id: 'h3',
    titleNe: 'जडीबुटी ग्रेडिङ',
    titleEn: 'HERB GRADING & HUB',
    subNe: 'चिस्यान जाँच र दोहोरो छनाइ',
    subEn: 'Moisture check & double winnowing',
    img: '/images/hub-warehouse.jpg',
    href: '/facilities/herb-collection',
  },
  {
    id: 'h4',
    titleNe: 'सल्यानी टिमुर प्रशोधन',
    titleEn: 'TIMUR PROCESSING & STORAGE',
    subNe: 'चिस्यान जाँच र ग्रेडिङ गरिएको शुद्ध टिमुर',
    subEn: 'Cleaned, graded & pure Salyani Timur',
    img: '/images/timur-showcase.jpg',
    href: '/facilities/timur-trade',
  },
  {
    id: 'h5',
    titleNe: 'अर्गानिक कृषि भण्डारण',
    titleEn: 'PRODUCE WAREHOUSE',
    subNe: 'अदुवा, लसुन, भाङ्गो र खाद्यान्न गोदाम',
    subEn: 'Clean ventilated agro storage',
    img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=900&q=80',
    href: '/facilities/daily-agricultural-supplies',
  },
  {
    id: 'h6',
    titleNe: 'थोक तथा खुद्रा स्टोर',
    titleEn: 'DAILY GOODS MART',
    subNe: 'उचित मूल्यमा दैनिक उपभोग्य सामग्री',
    subEn: 'Fresh household essentials & FMCG',
    img: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=900&q=80',
    href: '/shop',
  },
  {
    id: 'h7',
    titleNe: 'किसान परामर्श सेवा',
    titleEn: 'FARMER ADVISORY',
    subNe: 'उचित मूल्य र खेती मार्गदर्शन',
    subEn: 'On-site support & fair trade',
    img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&q=80',
    href: '/about-us/mission-vision',
  },
];

const DEFAULT_FAQS = [
  {
    id: 'f1',
    qNe: 'के तपाईंहरू थोक मात्रामा टिमुर आपूर्ति गर्नुहुन्छ?',
    qEn: 'Do you supply Salyani Timur in wholesale quantities?',
    aNe: 'हो, हामी शुद्ध, सुकाइएको र ग्रेडिङ गरिएको सल्यानी टिमुर माग अनुसार थोक तथा खुद्रा मात्रामा आपूर्ति र ढुवानी गर्छौं।',
    aEn: 'Yes. We supply cleaned, dried, and graded Salyani Timur in wholesale and retail quantities with coordinated transport across Nepal.',
  },
  {
    id: 'f2',
    qNe: 'उत्पादन कोटेशन वा अर्डर कसरी गर्ने?',
    qEn: 'How can I request a quote or place an order?',
    aNe: 'कुनै पनि उत्पादन कार्डमा "Order / Quote" थिच्नुहोस् वा सिधै सम्पर्क फारम / फोन नम्बर (+977-9857823400) मार्फत सम्पर्क गर्नुहोस्।',
    aEn: 'Click "Order / Quote" on any product card to pre-fill the inquiry form, or call us directly at +977-9857823400.',
  },
  {
    id: 'f3',
    qNe: 'के स्थानीय किसानहरूले आफ्ना जडीबुटी बिक्री गर्न सक्छन्?',
    qEn: 'Can local farmers sell herbs and produce directly to you?',
    aNe: 'अवश्य! हामी सल्यान र आसपासका किसानहरूबाट टिमुर, अदुवा, भाङ्गो, लसुन र सिमी लगायत उत्पादन उचित मूल्यमा प्रत्यक्ष खरिद गर्छौं।',
    aEn: 'Yes. We buy Timur, ginger, hemp seeds, garlic, beans, and medicinal herbs directly from local farmers at fair market prices.',
  },
  {
    id: 'f4',
    qNe: 'ढकाल ट्रेडर्स एण्ड सप्लायर्स कहाँ अवस्थित छ?',
    qEn: 'Where is Dhakal Traders & Suppliers located?',
    aNe: 'हाम्रो मुख्य कार्यालय तथा संकलन केन्द्र बागचौर नगरपालिका–९, बथान, सल्यान, नेपालमा अवस्थित छ।',
    aEn: 'Our main trading hub is located at Bagchaur Municipality–9, Bathan, Salyan District, Karnali Province, Nepal.',
  },
];

const DEFAULT_GALLERY = [
  { id: 'g1', type: 'photo', src: '/images/salyan-hero.jpg', altNe: 'सल्यान जिल्लाका रमणीय पहाडी परिदृश्यहरू', altEn: 'Scenic hilly landscapes of Salyan District' },
  { id: 'g2', type: 'photo', src: '/images/timur-showcase.jpg', altNe: 'परम्परागत रूपमा सुकाइएका शुद्ध सल्यानी टिमुर', altEn: 'Traditionally dried pure Salyani Timur' },
  { id: 'g3', type: 'photo', src: '/images/timur-fresh-branch.jpg', altNe: 'बगैँचामा फलेको ताजा सल्यानी टिमुर', altEn: 'Fresh red Timur berries on branch in Salyan' },
  { id: 'g4', type: 'photo', src: '/images/hub-warehouse.jpg', altNe: 'बागचौर संकलन केन्द्र र जडीबुटी भण्डारण', altEn: 'Bagchaur collection hub & herb grading center' },
  { id: 'g5', type: 'photo', src: '/images/product-aduwa.jpg', altNe: 'ताजा र अर्गानिक सल्यानी अदुवा', altEn: 'Fresh organic Salyani ginger (Aduwa)' },
  { id: 'g6', type: 'photo', src: '/images/product-bhango.jpg', altNe: 'परम्परागत सल्यानी भाङ्गोका दानाहरू', altEn: 'Traditional Salyani hemp seeds (Bhango)' },
  { id: 'g7', type: 'photo', src: '/images/product-lasun.jpg', altNe: 'ताजा स्थानीय सल्यानी लसुन', altEn: 'Fresh locally grown Salyani garlic (Lasun)' },
  { id: 'g8', type: 'photo', src: '/images/product-kiwi.jpg', altNe: 'बागचौर–९, बथानमा उत्पादित ताजा किवी', altEn: 'Fresh orchard kiwi from Bathan, Salyan' },
  { id: 'g9', type: 'photo', src: '/images/product-kagati.jpg', altNe: 'सुगन्धित स्थानीय सल्यानी कागती र सुन्तला', altEn: 'Aromatic fresh Salyani lemon (Kagati)' },
  {
    id: 'v1',
    type: 'video',
    src: 'https://www.youtube.com/embed/P72ZlW99h-U',
    altNe: 'नेपालमा अर्गानिक कृषि प्रणाली र जडीबुटी खेती वृत्तचित्र',
    altEn: 'Organic Agriculture and Herb Farming in Nepal Documentary',
  },
  {
    id: 'v2',
    type: 'video',
    src: 'https://www.youtube.com/embed/rPqA1tNfK3A',
    altNe: 'सल्यानी टिमुर संकलन तथा वैज्ञानिक प्रशोधन विधि',
    altEn: 'Harvesting and Scientific Processing of Salyani Timur',
  },
  {
    id: 'v3',
    type: 'video',
    src: 'https://www.youtube.com/embed/G6gEipQ-w90',
    altNe: 'नेपालका बहुमूल्य जडीबुटीहरू र तिनको व्यावसायिक महत्त्व',
    altEn: 'Valuable Medicinal Herbs of Nepal and Commercial Importance',
  },
];

const DEFAULT_LOCATION = {
  eyebrowNe: 'हाम्रो स्थान',
  eyebrowEn: 'Visit Us',
  headingNe: 'बागचौर, सल्यानमा भेट्नुहोस्',
  headingEn: 'Find Us in Bagchaur, Salyan',
  addressNe: 'बागचौर नगरपालिका–९, सल्यान, नेपाल',
  addressEn: 'Bagchaur Municipality–9, Salyan, Nepal',
  phones: ['+977-9857823400', '+977-9844966734'],
  email: 'info@dhakaltradersandsuppliers.com.np',
  hoursNe: 'आइतबार – शुक्रबार: बिहान ६:०० – बेलुका ७:००',
  hoursEn: 'Sun – Fri: 6:00 AM – 7:00 PM',
  mapsUrl: 'https://www.google.com/maps/place/Dhakal+Traders+and+Suppliers/@28.4291147,82.3414681,19z/',
  mapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d878.5!2d82.3414681!3d28.4291147!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3997fdd370b54dc7%3A0x25bc7cd16c8d0f8c!2sDhakal%20Traders%20and%20Suppliers!5e0!3m2!1sen!2snp!4v1700000000000!5m2!1sen!2snp',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61563117696366',
};

const DEFAULT_HERO = {
  bgImage: '/images/salyan-hero.jpg',
  titleNe: 'सल्यानबाट राष्ट्रिय बजारसम्म विश्वसनीय व्यापार',
  titleEn: 'Trusted Herbal & Agricultural Trading from Salyan',
  pills: [
    { icon: '✦', textNe: 'वि.सं. २०६२ देखि — दुई दशकको अनुभव', textEn: 'Since 2062 B.S. (2005 A.D.) — Two Decades of Trust' },
    { icon: '📍', textNe: 'बागचौर · सल्यान · नेपाल', textEn: 'Bagchaur · Salyan · Nepal' },
    { icon: '🌿', textNe: 'शुद्ध सल्यानी टिमुर तथा जडीबुटी संकलन', textEn: 'Direct Sourcing of Salyani Timur & Medicinal Herbs' },
  ],
  primaryBtnNe: 'उत्पादन सूची हेर्नुहोस् →',
  primaryBtnEn: 'Explore Products →',
  primaryBtnHref: '#products',
  secondaryBtnNe: 'कोटेशन प्राप्त गर्नुहोस्',
  secondaryBtnEn: 'Request a Quote',
  secondaryBtnHref: '#contact',
  stats: [
    { value: '2062 B.S.', labelNe: 'स्थापना वर्ष (वि.सं.)', labelEn: 'Established' },
    { value: '20+', labelNe: 'वर्षको अनुभव', labelEn: 'Years of Trust' },
    { value: 'Direct', labelNe: 'प्रत्यक्ष किसान संकलन', labelEn: 'Farmer Sourcing' },
    { value: '100%', labelNe: 'प्राकृतिक र स्थानीय स्रोत', labelEn: 'Local & Natural' },
  ],
};

const DEFAULT_ABOUT = {
  eyebrowNe: 'हाम्रो कथा',
  eyebrowEn: 'Our Heritage',
  headingNe: 'ढकाल ट्रेडर्स एण्ड सप्लायर्स',
  headingEn: 'About Dhakal Traders & Suppliers',
  photo1: '/images/hub-warehouse.jpg',
  photo2: '/images/timur-showcase.jpg',
  registrationDateEn: '2062/08/23 B.S.',
  registrationDateNe: 'वि.सं. २०६२/०८/२३',
  registrationOfficeEn: 'Treasury & Accounts Controller Office, Salyan',
  registrationOfficeNe: 'कोष तथा लेखा नियन्त्रक कार्यालय, सल्यान',
  paragraphs: [
    {
      en: 'Dhakal Traders and Suppliers is a trusted and well-established trading institution located in Bagchaur–9, Bathan, Salyan, operating since 2062 B.S. For two decades, it has been a reliable partner of local farmers, offering daily goods and herbal trading services.',
      ne: 'ढकाल ट्रेडर्स एण्ड सप्लायर्स सल्यान जिल्लाको बागचौर नगरपालिका–९, बथानमा अवस्थित वि.सं. २०६२ देखि दर्ता भई सञ्चालनमा रहेको एक विश्वसनीय तथा स्थापित व्यापारिक संस्था हो। विगत दुई दशकदेखि स्थानीय किसानहरूको भरोसाको साझेदारका रूपमा कार्य गर्दै आएको यस प्रतिष्ठानले दैनिक उपभोग्य सामग्रीसँगै विभिन्न जडीबुटीहरूको खरिद–बिक्री सेवा प्रदान गर्दै आएको छ।',
    },
    {
      en: "The organization was established to ensure fair market access for locally produced herbs and to improve farmers' income. It prioritizes quality, transparency, and trust, with wholesale supply, organized transportation, proper storage, and clear trading processes.",
      ne: 'स्थानीय स्तरमा उत्पादन हुने जडीबुटीहरूलाई उचित मूल्यमा बजारसम्म पुर्‍याई किसानहरूको आम्दानी वृद्धि गर्ने उद्देश्यका साथ संस्थाको सुरुवात गरिएको हो। गुणस्तर, पारदर्शिता र विश्वासलाई मुख्य आधार मान्दै संस्थाले जिम्मेवार व्यापारिक अभ्यास अपनाउँदै आएको छ।',
    },
    {
      en: 'Various herbs including Timur (Zanthoxylum armatum) are supplied as per demand along with on-site consultation. The organization promotes transparent and sustainable trade among farmers, collectors, traders, and consumers while contributing to the local economy.',
      ne: 'टिमुर (Zanthoxylum armatum) लगायत विभिन्न जडीबुटीहरू माग अनुसार आवश्यक मात्रामा उपलब्ध गराइन्छन् र कार्यस्थलमै परामर्श सेवा पनि प्रदान गरिन्छ। किसान, संकलनकर्ता, व्यापारी तथा उपभोक्ताबीच पारदर्शी र दीगो कारोबार प्रणाली विकास गर्दै स्थानीय अर्थतन्त्रमा योगदान पुर्‍याउने लक्ष्यसहित संस्था सक्रिय रहेको छ।',
    },
  ],
  cards: [
    { icon: '🏛️', titleEn: 'Two Decades of Experience', titleNe: 'दुई दशकको अनुभव', descEn: 'Trusted institution registered and operating since 2062 B.S.', descNe: 'वि.सं. २०६२ देखि दर्ता भई सञ्चालनमा रहेको भरपर्दो प्रतिष्ठान।' },
    { icon: '🌿', titleEn: 'Herb Collection & Marketing', titleNe: 'जडीबुटी संकलन र बजारीकरण', descEn: 'Collection, preservation, processing and systematic marketing of herbs.', descNe: 'वन तथा कृषिजन्य जडीबुटीको संकलन, संरक्षण, प्रशोधन र व्यवस्थित बजारीकरण।' },
    { icon: '👨‍🌾', titleEn: 'Farmer-Friendly Trade', titleNe: 'किसानमैत्री व्यापार', descEn: 'Aim to deliver farmer products to markets at fair prices and increase their income.', descNe: 'किसानको उत्पादन उचित मूल्यमा बजारसम्म पुर्‍याउने र आम्दानी वृद्धि गर्ने लक्ष्य।' },
    { icon: '🌐', titleEn: 'National & International Reach', titleNe: 'राष्ट्रिय र अन्तर्राष्ट्रिय विस्तार', descEn: 'Expanding local products to national and international markets.', descNe: 'स्थानीय उत्पादनलाई राष्ट्रिय तथा अन्तर्राष्ट्रिय बजारमा विस्तार।' },
  ],
};

const DEFAULT_SERVICES = [
  { id: 's1', icon: '🌿', accent: '#1a7a4a', titleEn: 'Herb Collection & Marketing', titleNe: 'जडीबुटी संकलन र बजारीकरण', descEn: 'Collection, preservation, processing, and systematic marketing of forest and agricultural medicinal herbs.', descNe: 'वन तथा कृषिजन्य जडीबुटीको संकलन, संरक्षण, प्रशोधन र व्यवस्थित बजारीकरण।', href: '#herbs' },
  { id: 's2', icon: '🫑', accent: '#7c3aed', titleEn: 'Timur Procurement & Trade', titleNe: 'टिमुर खरिद बिक्री', descEn: 'High quality Timur sourced directly from local farmers. Wholesale and retail supply available as per demand.', descNe: 'स्थानीय किसानबाट सीधा खरिद गरिएको उच्च गुणस्तरीय टिमुर। माग अनुसार थोक तथा खुद्रा मात्रा उपलब्ध।', href: '/facilities/timur-trade' },
  { id: 's3', icon: '🤝', accent: '#2563eb', titleEn: 'Farmer Support', titleNe: 'किसान सहयोग', descEn: 'Supporting local farmers by ensuring fair pricing and improving their market access and income.', descNe: 'स्थानीय किसानको उत्पादन उचित मूल्यमा बजारसम्म पुर्‍याई आम्दानी वृद्धि गर्ने।', href: '#about' },
  { id: 's4', icon: '🛍️', accent: '#c8102e', titleEn: 'Daily Consumer Goods', titleNe: 'दैनिक उपभोग्य वस्तु', descEn: 'Food grains, oils (mustard, sunflower, soybean), spices, salt, and other essential goods.', descNe: 'खाद्यान्न, तेल (तोरी, सनफ्लावर, भटमास), मसला, नुन र अन्य आवश्यक सामग्री।', href: '#products' },
  { id: 's5', icon: '📦', accent: '#d97706', titleEn: 'Wholesale Supply & Logistics', titleNe: 'थोक आपूर्ति र ढुवानी', descEn: 'Bulk supply and transportation services for goods and herbal products.', descNe: 'थोक मात्रामा सामान तथा जडीबुटी उत्पादनहरूको आपूर्ति र ढुवानी सेवा।', href: '#contact' },
  { id: 's6', icon: '🏭', accent: '#7c3aed', titleEn: 'Production & Processing', titleNe: 'उत्पादन र प्रसंस्करण', descEn: 'Collection, processing, and standardized preparation of herbs, grains, and agricultural products.', descNe: 'जडीबुटी, खाद्यान्न र कृषि उत्पादनको संग्रह, प्रसंस्करण र मानक अनुरूप तयारी।', href: '#products' },
];

const DEFAULT_SPECIALTY = {
  eyebrowNe: 'हाम्रो विशेषता',
  eyebrowEn: 'Flagship Specialty',
  headingNe: 'सल्यानी टिमुर व्यापार',
  headingEn: 'Salyani Timur Wholesale Trade',
  descNe: 'Zanthoxylum armatum — नेपालको बहुमूल्य जडीबुटी। हामी स्थानीय किसानलाई उचित मूल्य दिलाउँदै थोक खरिद, प्रशोधन र ढुवानी सेवा प्रदान गर्छौं।',
  descEn: 'Zanthoxylum armatum — prized for its bold aroma and medicinal value. We guarantee fair farm-gate pricing, grading, and dependable wholesale delivery.',
  stats: [
    { value: '2062 B.S.', labelNe: 'सञ्चालन सुरुवात', labelEn: 'Trading Since' },
    { value: 'Direct', labelNe: 'प्रत्यक्ष किसान संकलन', labelEn: 'Farmer Sourcing' },
    { value: '100%', labelNe: 'शुद्ध पहाडी स्रोत', labelEn: 'Pure Hill Origin' },
    { value: 'Salyan', labelNe: 'संकलन केन्द्र', labelEn: 'Collection Hub' },
  ],
  cards: [
    { icon: '🌿', titleNe: 'प्रत्यक्ष संकलन', titleEn: 'Direct Collection', descNe: 'सल्यानका किसान र संकलनकर्ताहरूबाट सीधा उच्च गुणस्तरीय टिमुर संकलन।', descEn: 'Sourced directly from rural growers and collectors across Salyan.' },
    { icon: '🧪', titleNe: 'ग्रेडिङ र सरसफाइ', titleEn: 'Sorting & Grading', descNe: 'परम्परागत सुकाउने र मानक ग्रेडिङमार्फत शुद्ध र सुगन्धित उत्पादन।', descEn: 'Cleaned, sun-dried, and systematically graded for aroma and purity.' },
    { icon: '📦', titleNe: 'थोक आपूर्ति', titleEn: 'Bulk Supply', descNe: 'माग अनुसार सुरक्षित प्याकेजिङ र थोक तथा खुद्रा आपूर्ति तयारी।', descEn: 'Fulfilling wholesale and retail orders safely on schedule.' },
    { icon: '🚛', titleNe: 'व्यवस्थित ढुवानी', titleEn: 'Organized Dispatch', descNe: 'राष्ट्रिय तथा अन्तर्राष्ट्रिय बजारसम्म समयमै भरपर्दो ढुवानी समन्वय।', descEn: 'Coordinated road logistics to national hubs and export buyers.' },
  ],
};

const DEFAULT_PAGES = {
  introduction: {
    heroTitleNe: 'परिचय र स्वागत',
    heroTitleEn: 'Introduction — Who We Are',
    heroSubNe: 'वि.सं. २०६२ देखि बागचौर नगरपालिका–९, बथान, सल्यानबाट गुणस्तरीय जडीबुटी, कृषि उपज र दैनिक सामग्रीको विश्वसनीय सेवा।',
    heroSubEn: 'Trusted wholesale & retail agricultural trading hub serving farmers and buyers from Bathan, Bagchaur-9, Salyan since 2062 B.S.',
    headingNe: 'ढकाल ट्रेडर्स एण्ड सप्लायर्स के हो?',
    headingEn: 'Who We Are',
    leadNe: 'सल्यान जिल्लाको बागचौर नगरपालिका–९, बथानमा अवस्थित एक विश्वासिलो कृषि, जडीबुटी तथा दैनिक उपभोग्य वस्तुको थोक र खुद्रा व्यापार केन्द्र।',
    leadEn: 'A trusted wholesale and retail hub in Bathan, Bagchaur Municipality-9, Salyan connecting rural growers directly with buyers across Nepal.',
    p1Ne: 'हामी सल्यानका पहाडी गाउँहरूमा उत्पादन हुने शुद्ध टिमुर, अदुवा, लसुन, भाङ्गो, किवी, सुन्तला, कागती, आलु, सिमी र जडीबुटी प्रत्यक्ष किसानबाट खरिद गरी सफा, ग्रेडिङ र सुरक्षित प्याकेजिङमार्फत देशभरका बजारमा पुर्‍याउँछौं।',
    p1En: 'We source pure Salyani Timur, ginger, garlic, hemp seeds, kiwi, oranges, lemons, potatoes, beans, and medicinal herbs directly from hill farmers — cleaning, grading, and dispatching across Nepal.',
    p2Ne: 'साथै, स्थानीय परिवार र किसानहरूका लागि उचित मूल्यमा खाद्यान्न, कृषि सामग्री, बीउविजन र दैनिक उपभोग्य सामानहरू एउटै छानामुनि उपलब्ध गराउँछौं।',
    p2En: 'At the same time, our Bagchaur hub supplies local households and farmers with quality grains, agricultural inputs, seeds, and daily essentials under one roof.',
    img: '/images/salyan-hero.jpg',
    cards: [
      { icon: '🌶️', href: '/facilities/timur-trade', ne: 'टिमुर तथा जडीबुटी', en: 'Timur & Herbs', subNe: 'चिस्यान जाँच र ग्रेडिङ गरिएको शुद्ध टिमुर', subEn: 'Moisture-checked, pure Salyani Timur' },
      { icon: '🥝', href: '/shop', ne: 'ताजा पहाडी कृषि उपज', en: 'Fresh Hill Produce', subNe: 'अदुवा, लसुन, किवी, सुन्तला, कागती र आलु', subEn: 'Ginger, garlic, kiwi, citrus & potatoes' },
      { icon: '🛍️', href: '/facilities/daily-agricultural-supplies', ne: 'दैनिक तथा कृषि सामग्री', en: 'Daily & Agri Supplies', subNe: 'खाद्यान्न, बीउविजन र घरायसी सामग्री', subEn: 'Grains, seeds & everyday essentials' },
      { icon: '🚚', href: '/facilities/wholesale-transport', ne: 'थोक ढुवानी सेवा', en: 'Wholesale Logistics', subNe: 'दाङ, बुटवल, पोखरा र काठमाडौंसम्म आपूर्ति', subEn: 'Scheduled weekly dispatch across Nepal' },
    ],
  },
  history: {
    heroTitleNe: 'हाम्रो इतिहास (वि.सं. २०६२ देखि)',
    heroTitleEn: 'Our History & Heritage (Est. 2062 B.S.)',
    heroSubNe: 'सानो पसलबाट सुरु भई सल्यानको प्रतिष्ठित कृषि तथा जडीबुटी व्यापार केन्द्रसम्मको दुई दशकको यात्रा।',
    heroSubEn: 'Two decades of honest weighing, fair farmer pricing, and sustainable market linkage across Nepal.',
    badgeYear: '2062',
    leadNe: 'ढकाल ट्रेडर्स एण्ड सप्लायर्स वि.सं. २०६२/०८/२३ (२००५ ई.सं.) मा बागचौर नगरपालिका–९, सल्यानमा दर्ता भई सञ्चालनमा आएको हो।',
    leadEn: 'Dhakal Traders & Suppliers was established in 2062 B.S. (2005 A.D.) in Bagchaur Municipality–9, Salyan as a farmer-first herbal and goods trading enterprise.',
    img: '/images/hub-warehouse.jpg',
    timeline: [
      { yearNe: 'वि.सं. २०६२', yearEn: '2005 A.D.', titleNe: 'सुरुवात — सानो पसलबाट ठूलो यात्रा', titleEn: 'Humble Beginning in Bathan, Bagchaur', descNe: 'दिपक शर्माको नेतृत्वमा बागचौर नगरपालिका–९, बथान, सल्यानमा दैनिक उपभोग्य तथा कृषि सामग्रीको सानो व्यापारिक केन्द्र सुरु।', descEn: 'Founded by Dipak Sharma in Bathan, Bagchaur Municipality-9, Salyan with limited capital and a strong commitment to local farmers.' },
      { yearNe: 'वि.सं. २०६८', yearEn: '2011 A.D.', titleNe: 'जडीबुटी तथा टिमुर संकलन विस्तार', titleEn: 'Herbs & Timur Procurement Network', descNe: 'सल्यानका पहाडी गाउँबाट टिमुर, अदुवा, लसुन र जडीबुटी प्रत्यक्ष किसानबाट संकलन र ग्रेडिङ सुरु।', descEn: 'Expanded direct farm-gate collection of Salyani Timur, ginger, garlic, and medicinal herbs across rural Salyan.' },
      { yearNe: 'वि.सं. २०७५', yearEn: '2018 A.D.', titleNe: 'थोक ढुवानी सञ्जाल विस्तार', titleEn: 'Regional Wholesale & Cargo Dispatch', descNe: 'दाङ, नेपालगञ्ज, बुटवल, पोखरा र काठमाडौंसम्म नियमित साप्ताहिक थोक आपूर्ति सेवा स्थापना।', descEn: 'Built reliable consolidated weekly dispatch routes serving Dang, Nepalgunj, Butwal, Pokhara, and Kathmandu.' },
      { yearNe: 'वि.सं. २०८३', yearEn: '2026 A.D.', titleNe: 'डिजिटल स्टोर र लाइभ इन्भेन्टरी', titleEn: 'Digital Storefront & Live Stock System', descNe: 'लाइभ स्टक, पारदर्शी मूल्य, अनलाइन कार्ट र किसानमैत्री समाचार पोर्टलसहित आधुनिक सेवा विस्तार।', descEn: 'Modernized operations with online cart checkout, live database inventory, and bilingual farmer guides.' },
    ],
  },
  missionVision: {
    heroTitleNe: 'हाम्रो लक्ष्य, दृष्टि र मिशन',
    heroTitleEn: 'Mission, Vision & Core Values',
    heroSubNe: 'नाफाभन्दा पहिले विश्वास — किसानलाई उचित मूल्य र उपभोक्तालाई शुद्ध उत्पादन पुर्‍याउने हाम्रो प्रतिबद्धता।',
    heroSubEn: 'Putting trust before profit — connecting rural growers with urban markets through ethical, transparent trade.',
    leadNe: 'नाफाभन्दा पहिले विश्वास — किसानलाई उचित मूल्य, उपभोक्तालाई शुद्ध उत्पादन र समाजलाई सम्मानजनक व्यापारिक पहिचान।',
    leadEn: 'Trust before profit — fair prices for farmers, pure Salyan products for buyers, and an ethical trading standard built over two decades.',
    pillars: [
      { icon: '🎯', titleNe: 'लक्ष्य (Goal)', titleEn: 'Our Goal', textNe: 'सल्यानका ग्रामीण किसान र शहरका उपभोक्ताबीच विश्वासिलो, न्यायपूर्ण र दिगो कृषि तथा जडीबुटी आपूर्ति शृङ्खला स्थापना गर्नु।', textEn: 'Establish a fair, reliable, and ecological rural-urban agricultural and herbal supply chain starting from Salyan.' },
      { icon: '👁️', titleNe: 'दृष्टि (Vision)', titleEn: 'Our Vision', textNe: 'ढकाल ट्रेडर्स एण्ड सप्लायर्सलाई किसानमैत्री, गुणस्तरीय र विश्वसनीय पहिचानका रूपमा राष्ट्रिय स्तरमा स्थापित गर्नु।', textEn: 'Become a nationally trusted, farmer-friendly one-stop hub for Salyani Timur, herbs, produce, and daily goods.' },
      { icon: '🤝', titleNe: 'मिशन (Mission)', titleEn: 'Our Mission', textNe: 'स्थानीय किसानलाई उचित मूल्य, स्वच्छ तौल, समयमै भुक्तानी र बजार पहुँच सुनिश्चित गर्दै उपभोक्तालाई शुद्ध उत्पादन उपलब्ध गराउनु।', textEn: 'Empower local growers with honest weighing, fair pricing, timely payment, and market access while delivering pure goods.' },
    ],
    values: [
      { titleNe: 'स्वच्छ तौल', titleEn: 'Honest Weight', subNe: 'पारदर्शी डिजिटल तौल', subEn: 'Accurate digital weighing' },
      { titleNe: 'पारदर्शी मूल्य', titleEn: 'Transparent Pricing', subNe: 'सिधा किसान र बजार दर', subEn: 'Clear farm-to-market rates' },
      { titleNe: 'समयमै भुक्तानी', titleEn: 'Timely Payment', subNe: 'तुरुन्त र भरपर्दो भुक्तानी', subEn: 'Prompt farmer settlements' },
      { titleNe: 'गुणस्तरीय ग्रेडिङ', titleEn: 'Quality Grading', subNe: 'चिस्यान जाँच र सफाइ', subEn: 'Double-cleaned pure lots' },
    ],
  },
  facilities: {
    'daily-agricultural-supplies': {
      titleNe: 'दैनिक तथा कृषि सामग्री मार्ट',
      titleEn: 'Daily & Agricultural Supplies',
      subNe: 'उचित मूल्यमा दैनिक उपभोग्य सामग्री, खाद्यान्न, गुणस्तरीय बीउविजन र कृषि सामग्री एकै स्थानमा।',
      subEn: 'Household essentials, mixed grains, organic fertilizers, seeds, and farm inputs at honest wholesale & retail prices.',
      img: '/images/salyan-hero.jpg',
    },
    'herb-collection': {
      titleNe: 'प्रत्यक्ष जडीबुटी संकलन केन्द्र',
      titleEn: 'Herb Collection & Grading Center',
      subNe: 'सल्यानका पहाडी भेगका किसानबाट प्रत्यक्ष संकलन, चिस्यान जाँच, सफाइ र दोहोरो ग्रेडिङ।',
      subEn: 'Direct farm-gate procurement from Salyan hills with shade drying, double winnowing, and moisture verification.',
      img: '/images/hub-warehouse.jpg',
    },
    'timur-trade': {
      titleNe: 'सल्यानी टिमुर व्यापार',
      titleEn: 'Salyani Timur Trade & Supply',
      subNe: 'बागचौर, सल्यानको प्रसिद्ध टिमुर (Zanthoxylum armatum) सफा, ग्रेडिङ गरी थोक तथा खुद्रा आपूर्ति।',
      subEn: 'Authentic Salyani Timur (Zanthoxylum armatum) cleaned, graded, and supplied wholesale & retail.',
      img: '/images/timur-showcase.jpg',
    },
    'wholesale-transport': {
      titleNe: 'थोक आपूर्ति तथा साप्ताहिक ढुवानी सेवा',
      titleEn: 'Wholesale Supply & Transport Logistics',
      subNe: 'बागचौर केन्द्रबाट दाङ, नेपालगञ्ज, बुटवल, पोखरा र काठमाडौंसम्म नियमित र सुरक्षित ढुवानी।',
      subEn: 'Consolidated weekly trucks delivering wholesale spices, herbs, and produce reliably across Nepal.',
      img: '/images/hub-warehouse.jpg',
      dispatchRows: [
        { dest: 'Bagchaur / Local Salyan', days: 'Daily (Same Day)', lead: '1–4 Hours', min: 'Any qty' },
        { dest: 'Dang (Tulsipur / Ghorahi)', days: 'Sun, Tue, Thu, Fri', lead: '1 Day', min: '25 kg+' },
        { dest: 'Nepalgunj / Kohalpur', days: 'Sun, Tue, Fri', lead: '1–2 Days', min: '50 kg+' },
        { dest: 'Butwal / Bhairahawa', days: 'Tue, Fri', lead: '2 Days', min: '50 kg+' },
        { dest: 'Kathmandu / Pokhara', days: 'Sun, Wed, Fri', lead: '2–3 Days', min: '50 kg+' },
      ],
    },
  },
  careers: {
    heroTitleNe: 'ढकाल ट्रेडर्स टोलीमा जोडिनुहोस्',
    heroTitleEn: 'Careers at Dhakal Traders',
    heroSubNe: 'सल्यान र नेपालभरि कृषि, जडीबुटी, लजिस्टिक र बिक्री क्षेत्रमा सक्रिय अवसरहरू।',
    heroSubEn: 'Build a meaningful career connecting rural farmers with national markets.',
    jobs: [
      { id: 'j1', title: 'Timur & Herb Quality Grading Specialist', dept: 'Quality & Processing', type: 'Full-Time', location: 'Bagchaur–9, Salyan', desc: 'Inspect incoming Zanthoxylum armatum and medicinal herbs for moisture, purity, and aroma grade before bagging.', active: true },
      { id: 'j2', title: 'Warehouse & Dispatch Coordinator', dept: 'Logistics', type: 'Full-Time', location: 'Bagchaur Hub, Salyan', desc: 'Manage stock counts inside our Inventory cPanel, coordinate truck loading, and handle customer delivery receipts.', active: true },
      { id: 'j3', title: 'Wholesale Sales & CRM Executive', dept: 'Sales & CRM', type: 'Full-Time / Hybrid', location: 'Salyan / Dang / Kathmandu', desc: 'Follow up with spice houses, retailers, and exporters via WhatsApp & phone, manage Kanban pipeline deals, and close bulk orders.', active: true },
      { id: 'j4', title: 'Field Farmer Procurement Officer', dept: 'Sourcing', type: 'Seasonal / Full-Time', location: 'Rural Salyan Belt', desc: 'Build relationships with local farming families, verify organic harvest quality, and facilitate fair-price collection.', active: true },
    ],
  },
};

const DEFAULTS = {
  hero: DEFAULT_HERO,
  about: DEFAULT_ABOUT,
  services: DEFAULT_SERVICES,
  specialty: DEFAULT_SPECIALTY,
  hubSlides: DEFAULT_HUB_SLIDES,
  faqs: DEFAULT_FAQS,
  gallery: DEFAULT_GALLERY,
  location: DEFAULT_LOCATION,
  pages: DEFAULT_PAGES,
};

const ALLOWED_KEYS = Object.keys(DEFAULTS);

const safeParse = (txt, fallback) => {
  try {
    const v = JSON.parse(txt);
    return v ?? fallback;
  } catch {
    return fallback;
  }
};

const getSection = (key) => {
  if (!ALLOWED_KEYS.includes(key)) return null;
  const row = db.prepare('SELECT value_json FROM site_sections WHERE key = ?').get(key);
  if (!row) return DEFAULTS[key];
  const parsed = safeParse(row.value_json, DEFAULTS[key]);
  if (Array.isArray(DEFAULTS[key])) {
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULTS[key];
  }
  return parsed && typeof parsed === 'object' ? { ...DEFAULTS[key], ...parsed } : DEFAULTS[key];
};

const getAllSections = () => ({
  hero: getSection('hero'),
  about: getSection('about'),
  services: getSection('services'),
  specialty: getSection('specialty'),
  hubSlides: getSection('hubSlides'),
  faqs: getSection('faqs'),
  gallery: getSection('gallery'),
  location: getSection('location'),
  pages: getSection('pages'),
});

const saveSection = (key, value) => {
  if (!ALLOWED_KEYS.includes(key)) {
    throw new Error(`Invalid section key: ${key}`);
  }
  const now = new Date().toISOString();
  const def = DEFAULTS[key];
  const payload =
    key === 'location' && value && typeof value === 'object'
      ? {
          ...DEFAULT_LOCATION,
          ...value,
          phones: Array.isArray(value.phones)
            ? value.phones.map((p) => String(p || '').trim()).filter(Boolean)
            : DEFAULT_LOCATION.phones,
        }
      : !Array.isArray(def) && value && typeof value === 'object'
        ? { ...def, ...value }
        : Array.isArray(value)
          ? value
          : def;

  db.prepare(
    `INSERT INTO site_sections (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value_json = excluded.value_json,
       updated_at = excluded.updated_at`,
  ).run(key, JSON.stringify(payload), now);

  return getSection(key);
};

// Seed defaults once if missing so DB stays inspectable
ALLOWED_KEYS.forEach((key) => {
  const exists = db.prepare('SELECT 1 FROM site_sections WHERE key = ?').get(key);
  if (!exists) {
    saveSection(key, DEFAULTS[key]);
  }
});

module.exports = {
  ALLOWED_KEYS,
  DEFAULTS,
  getSection,
  getAllSections,
  saveSection,
};
