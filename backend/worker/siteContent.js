/**
 * Static bilingual brand, owner narrative, services, and gallery defaults
 * for the Cloudflare Worker API (merged with live D1 `site_settings` overrides).
 */

export const SITE_INFO = {
  brand: {
    nameEn: 'Dhakal Traders & Suppliers',
    nameNe: 'ढकाल ट्रेडर्स एण्ड सप्लायर्स',
    shortEn: 'Dhakal Traders',
    shortNe: 'ढकाल ट्रेडर्स',
    establishedEn: 'Since 2062 B.S. (2005 A.D.) — Two Decades of Trust',
    establishedNe: 'वि.सं. २०६२ देखि — दुई दशकको अनुभव',
    locationBadgeEn: 'Bagchaur · Salyan · Nepal',
    locationBadgeNe: 'बागचौर · सल्यान · नेपाल',
    taglineEn:
      'We offer various daily consumer goods and trade in various medicinal herbs. Your trusted partner for farmers and customers since 2062 B.S.',
    taglineNe:
      'विभिन्न दैनिक उपभोग्य सामानहरू पाइन्छन् साथै विभिन्न जडीबुटी खरिद बिक्री गरिन्छ। वि.सं. २०६२ देखि स्थानीय किसान र ग्राहकहरूको भरोसाको साथी।',
    addressEn: 'Bagchaur Municipality–9, Bathan, Salyan, Nepal',
    addressNe: 'बागचौर नगरपालिका–९, बथान, सल्यान, नेपाल',
    phones: ['+977-9857823400', '+977-9844966734'],
    email: 'info@dhakaltradersandsuppliers.com.np',
    website: 'https://dhakaltradersandsuppliers.com.np',
    facebookUrl: 'https://www.facebook.com/profile.php?id=61563117696366',
    mapsUrl: 'https://www.google.com/maps/place/Dhakal+Traders+and+Suppliers/@28.4291147,82.3414681,19z/',
    mapsEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d878.5!2d82.3414681!3d28.4291147!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3997fdd370b54dc7%3A0x25bc7cd16c8d0f8c!2sDhakal%20Traders%20and%20Suppliers!5e0!3m2!1sen!2snp!4v1700000000000!5m2!1sen!2snp',
    registrationDateEn: '2062/08/23 B.S.',
    registrationDateNe: 'वि.सं. २०६२/०८/२३',
    registrationOfficeEn: 'Treasury & Accounts Controller Office, Salyan',
    registrationOfficeNe: 'कोष तथा लेखा नियन्त्रक कार्यालय, सल्यान',
  },
  owner: {
    nameEn: 'Dipak Sharma',
    nameNe: 'दिपक शर्मा',
    roleEn: 'Proprietor',
    roleNe: 'प्रोप्राइटर',
    handle: '@dipaksharma',
    hometownEn: 'Bagchaur-9, Bathan, Salyan',
    hometownNe: 'बागचौर–९, बथान, सल्यान',
    phone: '+977-9857823400',
    email: 'dipak.sharma@dhakaltradersandsuppliers.com.np',
    website: 'https://dhakaltradersandsuppliers.com.np',
    summaryEn:
      'Dipak Sharma is a successful businessman, agricultural entrepreneur, and social worker based in Bathan, Bagchaur Municipality–9, Salyan District. Growing up surrounded by farming, livestock, and local produce, the soil and the life of a farmer are not textbook concepts to him—they are lived reality. In the village, farmers worked day and night yet could not earn a fair price for their sweat due to the lack of a proper market. Believing that if farmers can produce, there must be a path to fair value—and that trade is that path—he resolved to build a lasting solution through commerce.',
    summaryNe:
      'दिपक शर्मा सल्यान जिल्लाको बागचौर नगरपालिका–९, बथानमा अवस्थित सफल व्यवसायी, कृषि उद्यमी र समाजसेवी हुनुहुन्छ। खेतीपाती, पशुपालन र स्थानीय उत्पादनकै वरिपरि हुर्किएकाले माटो र किसानको जीवन उहाँका लागि किताबी कुरा होइन, भोगेको यथार्थ हो। गाउँमा किसानहरू दिनरात खटेर उत्पादन गर्थे, तर उचित बजार नपाउँदा आफ्नो पसिनाको सही मूल्य पाउँदैनथे। किसानले उत्पादन गर्न सक्छन् भने उनीहरूलाई उचित मूल्य दिलाउने बाटो पनि बन्न सक्छ, र त्यो बाटो व्यापार हो भन्ने निष्कर्षमा पुगेर उहाँले व्यापारमार्फत समाधान खोज्ने दृढ संकल्प गर्नुभयो।',
    biography: [
      {
        en: 'From that resolve began a small shop named Dhakal Traders & Suppliers in 2062 B.S. (2005 A.D.). Tireless effort, honesty, and determination strengthened that small shop over time, establishing it today as one of Salyan’s most trusted and respected trading centers. Herb collection, Timur procurement and trade, wholesale supply, and transport logistics are our core services.',
        ne: 'त्यही संकल्पबाट वि.सं. २०६२ सालमा ढकाल ट्रेडर्स एण्ड सप्लायर्स नामको सानो पसलको सुरुवात भयो। अथक मेहनत, इमान्दारिता र दृढ इच्छाशक्तिले त्यही सानो पसललाई समयसँगै बलियो बनायो, र आज यो सल्यानकै विश्वसनीय र प्रतिष्ठित व्यापारिक केन्द्रका रूपमा चिनिन्छ। जडीबुटी संकलन, टिमुर खरिद–बिक्री, थोक आपूर्ति र ढुवानी सेवा हाम्रा मुख्य सेवा हुन्।',
      },
      {
        en: 'Two decades of experience have taught us one timeless lesson: honest weighing, transparent pricing, timely payments, and quality grading are the foundation of lasting trust. Farmers across Salyan and wholesale buyers from Kathmandu, Pokhara, Butwal, Nepalgunj, Dang, and Bhairahawa continue to choose Dhakal Traders.',
        ne: 'विगत दुई दशकको अनुभवले हामीलाई एउटै कुरा सिकाएको छ: स्वच्छ तौल, पारदर्शी मूल्य, समयमै भुक्तानी र गुणस्तरीय ग्रेडिङ नै दीर्घकालीन विश्वासको आधार हो। सल्यानका किसानदेखि काठमाडौं, पोखरा, बुटवल, नेपालगञ्ज, दाङ र भैरहवाका थोक व्यापारीसम्मले ढकाल ट्रेडर्सलाई निरन्तर रोज्दै आउनुभएको छ।',
      },
    ],
    quotes: [
      { en: 'Honesty is the greatest capital.', ne: 'इमान्दारिता नै सबैभन्दा ठूलो पूँजी हो।' },
      { en: 'Consistency is the key to success.', ne: 'निरन्तरता सफलता प्राप्त गर्ने मुख्य उपाय हो।' },
    ],
    visionQuoteEn: '“To establish Dhakal Traders & Suppliers nationally as a farmer-friendly, high-quality, and trustworthy business identity.”',
    visionQuoteNe: '“ढकाल ट्रेडर्स एण्ड सप्लायर्सलाई किसानमैत्री, गुणस्तरीय र विश्वसनीय व्यापारिक पहिचानका रूपमा राष्ट्रिय स्तरमा स्थापित गर्ने।”',
    missionPoints: [
      { en: 'Provide a proper market for local production.', ne: 'स्थानीय उत्पादनलाई उचित बजार उपलब्ध गराउने।' },
      { en: 'Ensure fair prices for farmers.', ne: 'किसानलाई उचित मूल्य सुनिश्चित गर्ने।' },
      { en: 'Provide quality daily and agricultural goods.', ne: 'गुणस्तरीय दैनिक तथा कृषि सामग्री उपलब्ध गराउने।' },
      { en: 'Inspire youth toward entrepreneurship.', ne: 'युवाहरूलाई उद्यमशीलतामा प्रेरित गर्ने।' },
    ],
    honors: [
      { en: 'Local Social Contribution Award', ne: 'स्थानीय सामाजिक योगदान पुरस्कार' },
      { en: 'Excellence in Agricultural Trade', ne: 'कृषि व्यापारमा उत्कृष्टता सम्मान' },
      { en: 'Customer Trust and Service Award', ne: 'ग्राहक विश्वास तथा सेवा सम्मान' },
    ],
    leadership: [
      { icon: '♔', titleEn: 'Strategic Leadership', titleNe: 'रणनीतिक नेतृत्व', descEn: 'Setting long-term direction and growth strategy.', descNe: 'व्यापारको दीर्घकालीन योजना र रणनीति तय गर्नु।' },
      { icon: '⚙', titleEn: 'Operations Management', titleNe: 'सञ्चालन व्यवस्थापन', descEn: 'Effective supply management and quality control.', descNe: 'आपूर्ति व्यवस्थापन र गुणस्तर नियन्त्रण।' },
      { icon: '🌍', titleEn: 'Community Growth', titleNe: 'समुदाय र वृद्धि', descEn: 'Strengthening ties with local farmers and markets.', descNe: 'किसान र बजारसँगको सम्बन्ध सुदृढ गर्नु।' },
    ],
    serviceEn: 'Active in agricultural development, farmer empowerment, educational support, and disaster relief across Salyan.',
    serviceNe: 'कृषि विकास, किसान सशक्तिकरण, शिक्षा सहयोग तथा विपद् राहतमा निरन्तर योगदान।',
    quoteEn: '“The true success of business lies not only in profit, but in customer trust and social respect.”',
    quoteNe: '“व्यवसायको वास्तविक सफलता नाफामा मात्र होइन, ग्राहकको विश्वास र समाजको सम्मानमा निहित हुन्छ।”',
  },
  aboutParagraphs: [
    {
      en: 'Dhakal Traders and Suppliers is a trusted trading institution located in Bagchaur–9, Bathan, Salyan, operating since 2062 B.S.',
      ne: 'ढकाल ट्रेडर्स एण्ड सप्लायर्स सल्यान जिल्लाको बागचौर नगरपालिका–९, बथानमा अवस्थित वि.सं. २०६२ देखि सञ्चालित विश्वसनीय व्यापारिक संस्था हो।',
    },
  ],
  aboutCards: [
    { icon: '🏛️', titleEn: 'Two Decades of Experience', titleNe: 'दुई दशकको अनुभव', descEn: 'Trusted institution registered since 2062 B.S.', descNe: 'वि.सं. २०६२ देखि दर्ता भई सञ्चालनमा रहेको प्रतिष्ठान।' },
    { icon: '🌿', titleEn: 'Herb Collection & Marketing', titleNe: 'जडीबुटी संकलन र बजारीकरण', descEn: 'Collection, grading, and systematic marketing.', descNe: 'वन तथा कृषिजन्य जडीबुटीको संकलन र बजारीकरण।' },
    { icon: '👨‍🌾', titleEn: 'Farmer-Friendly Trade', titleNe: 'किसानमैत्री व्यापार', descEn: 'Fair market access and transparent pricing.', descNe: 'किसानको उत्पादन उचित मूल्यमा बजारसम्म पुर्‍याउने।' },
    { icon: '🌐', titleEn: 'National Reach', titleNe: 'राष्ट्रिय विस्तार', descEn: 'Dispatch across major Nepalese cities.', descNe: 'नेपालभरका मुख्य शहरहरूमा थोक आपूर्ति।' },
  ],
};

export const SERVICES = [
  { id: 1, icon: '🌿', accent: '#16a34a', titleEn: 'Herb Collection & Marketing', titleNe: 'जडीबुटी संकलन र बजारीकरण', descEn: 'Collection, preservation, processing, and marketing of Himalayan herbs.', descNe: 'जडीबुटीको संकलन, संरक्षण, प्रशोधन र बजारीकरण।', href: '/shop' },
  { id: 2, icon: '🫚', accent: '#ea580c', titleEn: 'Timur Trading', titleNe: 'टिमुर खरिद बिक्री', descEn: 'Systematic purchase, sale, and transport of Timur — 10–15 tons per batch.', descNe: 'टिमुरको व्यवस्थित खरिद, बिक्री र ढुवानी — प्रति लट १०–१५ टन।', href: '/shop' },
  { id: 3, icon: '👨‍🌾', accent: '#2563eb', titleEn: 'Farmer Support', titleNe: 'किसान सहयोग', descEn: 'Ensuring fair pricing and reliable market access for local growers.', descNe: 'स्थानीय किसानको उत्पादन उचित मूल्यमा बजारसम्म पुर्‍याउने।', href: '/about-us' },
  { id: 4, icon: '🛍️', accent: '#c8102e', titleEn: 'Daily Consumer Goods', titleNe: 'दैनिक उपभोग्य वस्तु', descEn: 'Food grains, oils, spices, salt, and daily household essentials.', descNe: 'खाद्यान्न, तेल, मसला, नुन र दैनिक आवश्यक सामग्री।', href: '/shop' },
  { id: 5, icon: '📦', accent: '#d97706', titleEn: 'Wholesale Supply & Logistics', titleNe: 'थोक आपूर्ति र ढुवानी', descEn: 'Bulk supply and scheduled transport to Kathmandu, Dang, Butwal & Nepalgunj.', descNe: 'थोक मात्रामा सामान तथा जडीबुटीको ढुवानी सेवा।', href: '/contact' },
  { id: 6, icon: '🏭', accent: '#7c3aed', titleEn: 'Cleaning & Grading', titleNe: 'सरसफाइ र ग्रेडिङ', descEn: 'Standardized cleaning, drying, moisture-checking, and packing.', descNe: 'जडीबुटी र कृषि उपजको मानक अनुरूप तयारी।', href: '/facilities' },
];

export const GALLERY = [
  { id: 'g1', type: 'photo', src: '/images/salyan-hero.jpg', altNe: 'सल्यान जिल्लाका रमणीय पहाडी परिदृश्यहरू', altEn: 'Scenic hilly landscapes of Salyan District' },
  { id: 'g2', type: 'photo', src: '/images/timur-showcase.jpg', altNe: 'परम्परागत रूपमा सुकाइएका शुद्ध सल्यानी टिमुर', altEn: 'Traditionally dried pure Salyani Timur' },
  { id: 'g3', type: 'photo', src: '/images/timur-fresh-branch.jpg', altNe: 'बगैँचामा फलेको ताजा सल्यानी टिमुर', altEn: 'Fresh red Timur berries on branch in Salyan' },
  { id: 'g4', type: 'photo', src: '/images/hub-warehouse.jpg', altNe: 'बागचौर संकलन केन्द्र र जडीबुटी भण्डारण', altEn: 'Bagchaur collection hub & herb grading center' },
  { id: 'g5', type: 'photo', src: '/images/product-aduwa.jpg', altNe: 'ताजा र अर्गानिक सल्यानी अदुवा', altEn: 'Fresh organic Salyani ginger (Aduwa)' },
  { id: 'g6', type: 'photo', src: '/images/product-bhango.jpg', altNe: 'परम्परागत सल्यानी भाङ्गोका दानाहरू', altEn: 'Traditional Salyani hemp seeds (Bhango)' },
  { id: 'g7', type: 'photo', src: '/images/product-lasun.jpg', altNe: 'ताजा स्थानीय सल्यानी लसुन', altEn: 'Fresh locally grown Salyani garlic (Lasun)' },
  { id: 'g8', type: 'photo', src: '/images/product-kiwi.jpg', altNe: 'बागचौर–९, बथानमा उत्पादित ताजा किवी', altEn: 'Fresh orchard kiwi from Bathan, Salyan' },
  { id: 'g9', type: 'photo', src: '/images/product-kagati.jpg', altNe: 'सुगन्धित स्थानीय सल्यानी कागती र सुन्तला', altEn: 'Aromatic fresh Salyani lemon (Kagati)' },
  { id: 'v1', type: 'video', src: 'https://www.youtube.com/embed/P72ZlW99h-U', altNe: 'नेपालमा अर्गानिक कृषि प्रणाली', altEn: 'Organic Agriculture and Herb Farming in Nepal' },
  { id: 'v2', type: 'video', src: 'https://www.youtube.com/embed/rPqA1tNfK3A', altNe: 'सल्यानी टिमुर संकलन विधि', altEn: 'Harvesting and Processing of Salyani Timur' },
  { id: 'v3', type: 'video', src: 'https://www.youtube.com/embed/G6gEipQ-w90', altNe: 'नेपालका बहुमूल्य जडीबुटीहरू', altEn: 'Valuable Medicinal Herbs of Nepal' },
];
