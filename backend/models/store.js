const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const inventoryDb = require('./inventoryDb');
const crmDb = require('./crmDb');
const siteContentDb = require('./siteContentDb');

/**
 * In-memory storage fallback when MongoDB is not configured.
 * Keeps the backend runnable out of the box.
 */
const users = [];
const tasks = [];
let nextTaskId = 1;

/**
 * Dhakal Traders & Suppliers public website seed data (NO POS/ERP).
 * Stored in-memory alongside users/tasks to match the backend architecture.
 */
const siteInfo = {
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
    addressEn: 'Bagchaur Municipality–9, Salyan, Nepal',
    addressNe: 'बागचौर नगरपालिका–९, सल्यान, नेपाल',
    phones: ['+977-9857823400', '+977-9844966734'],
    email: 'info@dhakaltradersandsuppliers.com.np',
    website: 'https://dhakaltradersandsuppliers.com.np',
    facebookUrl: 'https://www.facebook.com/profile.php?id=61563117696366',
    mapsUrl:
      'https://www.google.com/maps/place/Dhakal+Traders+and+Suppliers/@28.4291147,82.3414681,19z/',
    mapsEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d878.5!2d82.3414681!3d28.4291147!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3997fdd370b54dc7%3A0x25bc7cd16c8d0f8c!2sDhakal%20Traders%20and%20Suppliers!5e0!3m2!1sen!2snp!4v1700000000000!5m2!1sen!2snp',
    registrationDateEn: '2062/08/23 B.S.',
    registrationDateNe: 'वि.सं. २०६२/०८/२३',
    registrationOfficeEn: 'Treasury & Accounts Controller Office, Salyan',
    registrationOfficeNe: 'कोष तथा लेखा नियन्त्रक कार्यालय, सल्यान',
  },
  aboutParagraphs: [
    {
      en: 'Dhakal Traders and Suppliers is a trusted and well-established trading institution located in Bagchaur–9, Bathan, Salyan, operating since 2062 B.S. For two decades, it has been a reliable partner of local farmers, offering daily goods and herbal trading services.',
      ne: 'ढकाल ट्रेडर्स एण्ड सप्लायर्स सल्यान जिल्लाको बागचौर नगरपालिका–९, बथानमा अवस्थित वि.सं. २०६२ देखि दर्ता भई सञ्चालनमा रहेको एक विश्वसनीय तथा स्थापित व्यापारिक संस्था हो। विगत दुई दशकदेखि स्थानीय किसानहरूको भरोसाको साझेदारका रूपमा कार्य गर्दै आएको यस प्रतिष्ठानले दैनिक उपभोग्य सामग्रीसँगै विभिन्न जडीबुटीहरूको खरिद–बिक्री सेवा प्रदान गर्दै आएको छ।',
    },
    {
      en: 'The organization was established to ensure fair market access for locally produced herbs and to improve farmers\' income. It prioritizes quality, transparency, and trust, with wholesale supply, organized transportation, proper storage, and clear trading processes.',
      ne: 'स्थानीय स्तरमा उत्पादन हुने जडीबुटीहरूलाई उचित मूल्यमा बजारसम्म पुर्‍याई किसानहरूको आम्दानी वृद्धि गर्ने उद्देश्यका साथ संस्थाको सुरुवात गरिएको हो। गुणस्तर, पारदर्शिता र विश्वासलाई मुख्य आधार मान्दै संस्थाले जिम्मेवार व्यापारिक अभ्यास अपनाउँदै आएको छ।',
    },
    {
      en: 'Various herbs including Timur (Zanthoxylum armatum) are supplied as per demand along with on-site consultation. The organization promotes transparent and sustainable trade among farmers, collectors, traders, and consumers while contributing to the local economy.',
      ne: 'टिमुर (Zanthoxylum armatum) लगायत विभिन्न जडीबुटीहरू माग अनुसार आवश्यक मात्रामा उपलब्ध गराइन्छन् र कार्यस्थलमै परामर्श सेवा पनि प्रदान गरिन्छ। किसान, संकलनकर्ता, व्यापारी तथा उपभोक्ताबीच पारदर्शी र दीगो कारोबार प्रणाली विकास गर्दै स्थानीय अर्थतन्त्रमा योगदान पुर्‍याउने लक्ष्यसहित संस्था सक्रिय रहेको छ।',
    },
  ],
  aboutCards: [
    {
      icon: '🏛️',
      titleEn: 'Two Decades of Experience',
      titleNe: 'दुई दशकको अनुभव',
      descEn: 'Trusted institution registered and operating since 2062 B.S.',
      descNe: 'वि.सं. २०६२ देखि दर्ता भई सञ्चालनमा रहेको भरपर्दो प्रतिष्ठान।',
    },
    {
      icon: '🌿',
      titleEn: 'Herb Collection & Marketing',
      titleNe: 'जडीबुटी संकलन र बजारीकरण',
      descEn: 'Collection, preservation, processing and systematic marketing of herbs.',
      descNe: 'वन तथा कृषिजन्य जडीबुटीको संकलन, संरक्षण, प्रशोधन र व्यवस्थित बजारीकरण।',
    },
    {
      icon: '👨‍🌾',
      titleEn: 'Farmer-Friendly Trade',
      titleNe: 'किसानमैत्री व्यापार',
      descEn: 'Aim to deliver farmer products to markets at fair prices and increase their income.',
      descNe: 'किसानको उत्पादन उचित मूल्यमा बजारसम्म पुर्‍याउने र आम्दानी वृद्धि गर्ने लक्ष्य।',
    },
    {
      icon: '🌐',
      titleEn: 'National & International Reach',
      titleNe: 'राष्ट्रिय र अन्तर्राष्ट्रिय विस्तार',
      descEn: 'Expanding local products to national and international markets.',
      descNe: 'स्थानीय उत्पादनलाई राष्ट्रिय तथा अन्तर्राष्ट्रिय बजारमा विस्तार।',
    },
  ],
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
      'Dipak Sharma is a successful businessman, agricultural entrepreneur, and social worker based in Bathan, Bagchaur Municipality–9, Salyan District. Growing up surrounded by farming, livestock, and local produce, the soil and the life of a farmer are not textbook concepts to him—they are lived reality. In the village, farmers worked day and night yet could not earn a fair price for their sweat due to the lack of a proper market. Many accepted it as "just the way things are," but he refused to leave it to fate. Believing that if farmers can produce, there must be a path to fair value—and that trade is that path—he resolved to build a lasting solution through commerce.',
    summaryNe:
      'दिपक शर्मा सल्यान जिल्लाको बागचौर नगरपालिका–९, बथानमा अवस्थित सफल व्यवसायी, कृषि उद्यमी र समाजसेवी हुनुहुन्छ। खेतीपाती, पशुपालन र स्थानीय उत्पादनकै वरिपरि हुर्किएकाले माटो र किसानको जीवन उहाँका लागि किताबी कुरा होइन, भोगेको यथार्थ हो। गाउँमा किसानहरू दिनरात खटेर उत्पादन गर्थे, तर उचित बजार नपाउँदा आफ्नो पसिनाको सही मूल्य पाउँदैनथे। धेरैले यसलाई "यस्तै हुन्छ" भनेर स्वीकारे, तर उहाँले यसलाई भाग्यको खेल ठान्नुभएन। किसानले उत्पादन गर्न सक्छन् भने उनीहरूलाई उचित मूल्य दिलाउने बाटो पनि बन्न सक्छ, र त्यो बाटो व्यापार हो भन्ने निष्कर्षमा पुगेर उहाँले व्यापारमार्फत समाधान खोज्ने दृढ संकल्प गर्नुभयो।',
    biography: [
      {
        en: 'From that resolve began a small shop named Dhakal Traders & Suppliers in 2062 B.S. (2005 A.D.). The early days were not easy—capital was limited, resources were modest, and challenges were many. Yet tireless effort, honesty, and determination strengthened that small shop over time, establishing it today as one of Salyan’s most trusted and respected trading centers. Through Dhakal Traders & Suppliers, we trade daily essentials, agricultural inputs, and valuable medicinal herbs. Herb collection, Timur procurement and trade, wholesale supply, and transport logistics are our core services—ensuring hillside harvests such as ginger, garlic, turmeric, and Timur reach major markets at fair prices for farmers.',
        ne: 'त्यही संकल्पबाट वि.सं. २०६२ सालमा ढकाल ट्रेडर्स एण्ड सप्लायर्स नामको सानो पसलको सुरुवात भयो। सुरुका दिन सजिला थिएनन्। पूँजी सीमित थियो, स्रोतसाधन थोरै थिए, चुनौती अनेक थिए। तर अथक मेहनत, इमान्दारिता र दृढ इच्छाशक्तिले त्यही सानो पसललाई समयसँगै बलियो बनायो, र आज यो सल्यानकै विश्वसनीय र प्रतिष्ठित व्यापारिक केन्द्रका रूपमा चिनिन्छ। ढकाल ट्रेडर्स एण्ड सप्लायर्समार्फत हामी दैनिक उपभोग्य सामग्री, कृषि सामग्री र बहुमूल्य जडीबुटीको खरिद–बिक्री गर्छौं। जडीबुटी संकलन, टिमुर खरिद–बिक्री, थोक आपूर्ति र ढुवानी सेवा हाम्रा मुख्य सेवा हुन्। अदुवा, लसुन, बेसार र टिमुरजस्ता गाउँका डाँडाकाँडामा फलेका उत्पादन ठूला बजारसम्म पुग्दा किसानले उचित मूल्य पाऊन्, यही हाम्रो मुख्य लक्ष्य हो।',
      },
      {
        en: 'Two decades of experience have taught us one timeless lesson: honest weighing, transparent pricing, timely payments, and quality grading are the foundation of lasting trust. We have always placed trust ahead of profit—and because of those values, farmers across Salyan and wholesale buyers from Kathmandu, Pokhara, Butwal, Nepalgunj, Dang, and Bhairahawa continue to choose Dhakal Traders. Our vision is to establish Dhakal Traders & Suppliers nationally as a farmer-friendly, quality-driven, and trustworthy identity—giving local produce a proper market, securing fair prices for growers, inspiring youth toward entrepreneurship, and building modern, organized, and sustainable commerce. Alongside business, we remain committed to social responsibility in education support, agricultural development, farmer empowerment, and disaster relief. Your trust and support remain our greatest capital.',
        ne: 'विगत दुई दशकको अनुभवले हामीलाई एउटै कुरा सिकाएको छ: स्वच्छ तौल, पारदर्शी मूल्य, समयमै भुक्तानी र गुणस्तरीय ग्रेडिङ नै दीर्घकालीन विश्वासको आधार हो। हामीले नाफाभन्दा पहिले विश्वासलाई स्थान दिएका छौँ, र यही मूल्यका कारण सल्यानका किसानदेखि काठमाडौं, पोखरा, बुटवल, नेपालगञ्ज, दाङ र भैरहवाका थोक व्यापारीसम्मले ढकाल ट्रेडर्सलाई निरन्तर रोज्दै आउनुभएको छ। हाम्रो दृष्टि ढकाल ट्रेडर्स एण्ड सप्लायर्सलाई किसानमैत्री, गुणस्तरीय र विश्वसनीय पहिचानका रूपमा राष्ट्रिय स्तरमा स्थापित गर्नु हो। स्थानीय उत्पादनलाई बजार दिने, किसानलाई उचित मूल्य सुनिश्चित गर्ने, युवालाई उद्यमशीलतातर्फ प्रेरित गर्ने र व्यापारलाई आधुनिक, व्यवस्थित तथा दिगो बनाउने हाम्रो प्रतिबद्धता हो। व्यवसायसँगै शिक्षा सहयोग, कृषि विकास, किसान सशक्तिकरण र विपद् राहतजस्ता सामाजिक कामप्रति पनि हामी जिम्मेवार रहेका छौँ। तपाईंहरूको विश्वास र साथ नै हाम्रो सबैभन्दा ठूलो पूँजी हो।',
      },
    ],
    quotes: [
      { en: 'Never underestimate a small beginning.', ne: 'सानो सुरुवातलाई कम नठान्नु।' },
      { en: 'Honesty is the greatest capital.', ne: 'इमान्दारिता नै सबैभन्दा ठूलो पूँजी हो।' },
      { en: 'Consistency is the key to success.', ne: 'निरन्तरता सफलता प्राप्त गर्ने मुख्य उपाय हो।' },
      { en: 'Failure is the foundation of learning.', ne: 'असफलता सिकाइको आधार हो।' },
      { en: 'Looking for opportunities at home is the first step to success.', ne: 'स्वदेशमै अवसर खोज्ने सोच नै सफलताको पहिलो कदम हो।' },
      { en: 'Hard work and positive thinking can make the impossible possible.', ne: 'कडा परिश्रम र सकारात्मक सोचले असम्भवलाई सम्भव बनाउँछ।' },
    ],
    visionQuoteEn:
      '“To establish Dhakal Traders & Suppliers nationally as a farmer-friendly, high-quality, and trustworthy business identity.”',
    visionQuoteNe:
      '“ढकाल ट्रेडर्स एण्ड सप्लायर्सलाई किसानमैत्री, गुणस्तरीय र विश्वसनीय व्यापारिक पहिचानका रूपमा राष्ट्रिय स्तरमा स्थापित गर्ने।”',
    missionPoints: [
      { en: 'Provide a proper market for local production.', ne: 'स्थानीय उत्पादनलाई उचित बजार उपलब्ध गराउने।' },
      { en: 'Ensure fair prices for farmers.', ne: 'किसानलाई उचित मूल्य सुनिश्चित गर्ने।' },
      { en: 'Provide quality daily and agricultural goods.', ne: 'गुणस्तरीय दैनिक तथा कृषि सामग्री उपलब्ध गराउने।' },
      { en: 'Inspire youth toward entrepreneurship.', ne: 'युवाहरूलाई उद्यमशीलतामा प्रेरित गर्ने।' },
      { en: 'Make the business modern, organized, and sustainable.', ne: 'व्यापारलाई आधुनिक, व्यवस्थित र दिगो बनाउने।' },
    ],
    honors: [
      { en: 'Local Social Contribution Award', ne: 'स्थानीय सामाजिक योगदान पुरस्कार' },
      { en: 'Excellence in Agricultural Trade', ne: 'कृषि व्यापारमा उत्कृष्टता सम्मान' },
      { en: 'Community Leadership Award', ne: 'समुदाय नेतृत्व सम्मान' },
      { en: 'Customer Trust and Service Award', ne: 'ग्राहक विश्वास तथा सेवा सम्मान' },
    ],
    leadership: [
      {
        icon: '♔',
        titleEn: 'Strategic Leadership',
        titleNe: 'रणनीतिक नेतृत्व',
        descEn: 'Setting the long-term plan, direction, and growth strategy for the business.',
        descNe: 'व्यापारको दीर्घकालीन योजना, दिशा र विकास रणनीति तय गर्नु।',
      },
      {
        icon: '⚙',
        titleEn: 'Operations Management',
        titleNe: 'सञ्चालन व्यवस्थापन',
        descEn: 'Making daily operations, supply management, and quality control effective.',
        descNe: 'दैनिक कारोबार, आपूर्ति व्यवस्थापन र गुणस्तर नियन्त्रणलाई प्रभावकारी बनाउनु।',
      },
      {
        icon: '👥',
        titleEn: 'Team Development',
        titleNe: 'टिम विकास',
        descEn: 'Focusing on staff skill development, training, and responsibility distribution.',
        descNe: 'कर्मचारीहरूको सीप विकास, तालिम र जिम्मेवारी वितरणमा ध्यान दिनु।',
      },
      {
        icon: '🌍',
        titleEn: 'Community Growth',
        titleNe: 'समुदाय र वृद्धि',
        descEn: 'Expanding the business by strengthening ties with local markets, farmers, and the community.',
        descNe: 'स्थानीय बजार, किसान र समुदायसँगको सम्बन्ध सुदृढ गर्दै व्यापार विस्तार गर्नु।',
      },
    ],
    serviceEn:
      'Dipak Sharma remains active in the local community and contributes to various social, educational, and relief programs, with special attention to agricultural development, farmer empowerment, educational support, and disaster relief.',
    serviceNe:
      'दिपक शर्मा स्थानीय समुदायमा सक्रिय रहँदै विभिन्न सामाजिक, शैक्षिक तथा राहत कार्यक्रमहरूमा योगदान पुर्‍याउँदै आउनुभएको छ। उहाँले कृषि विकास, किसान सशक्तिकरण, शिक्षा सहयोग तथा विपद् राहतमा विशेष ध्यान दिनुभएको छ।',
    quoteEn:
      '“The true success of business lies not only in profit, but in customer trust and social respect.”',
    quoteNe:
      '“व्यवसायको वास्तविक सफलता नाफामा मात्र होइन, ग्राहकको विश्वास र समाजको सम्मानमा निहित हुन्छ।”',
  },
};

const products = [
  {
    id: 1,
    nameEn: 'Medicinal Herbs',
    nameNe: 'जडीबुटी',
    subEn: 'Herbs',
    subNe: 'जडीबुटी',
    category: 'herbs',
    img: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=600&q=80',
    highlight: true,
    href: '#herbs',
  },
  {
    id: 2,
    nameEn: 'Timur',
    nameNe: 'टिमुर',
    subEn: 'Herb / Spice',
    subNe: 'जडीबुटी / मसला',
    category: 'herbs',
    img: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=600&q=80',
    highlight: false,
    href: '#timur',
  },
  {
    id: 3,
    nameEn: 'Ginger',
    nameNe: 'अदुवा',
    subEn: 'Fresh Ginger',
    subNe: 'ताजा अदुवा',
    category: 'agriculture',
    img: 'https://baahrakhari.com/uploads/posts/ginger-1696219134.jpg',
    highlight: false,
    href: '#ginger',
  },
  {
    id: 4,
    nameEn: 'Hemp Seeds',
    nameNe: 'भाङ्गो',
    subEn: 'Traditional Seeds',
    subNe: 'परम्परागत बीउ',
    category: 'agriculture',
    img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80',
    highlight: false,
    href: '#hemp-seeds',
  },
  {
    id: 5,
    nameEn: 'Garlic',
    nameNe: 'लसुन',
    subEn: 'Fresh Garlic',
    subNe: 'ताजा लसुन',
    category: 'agriculture',
    img: 'https://sewapoint.com/image-1667270211031-garlic.jpeg',
    highlight: false,
    href: '#garlic',
  },
  {
    id: 6,
    nameEn: 'Beans',
    nameNe: 'सिमी',
    subEn: 'Beans',
    subNe: 'सिमी',
    category: 'grains',
    img: 'https://himalayancrops.org/wp-content/uploads/2015/11/Laxmi-Lama-IMG_0586-1024x520.jpg',
    highlight: false,
    href: '#beans',
  },
  {
    id: 7,
    nameEn: 'Food Grains',
    nameNe: 'खाद्यान्न',
    subEn: 'Grains',
    subNe: 'खाद्यान्न',
    category: 'grains',
    img: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80',
    highlight: false,
    href: '#grains',
  },
  {
    id: 8,
    nameEn: 'Agricultural Supplies',
    nameNe: 'कृषि सामग्री',
    subEn: 'Agri Materials',
    subNe: 'कृषि सामग्री',
    category: 'agriculture',
    img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
    highlight: false,
    href: '#agri-materials',
  },
  {
    id: 9,
    nameEn: 'Daily Consumables',
    nameNe: 'दैनिक उपभोग्य वस्तुहरू',
    subEn: 'Daily Goods',
    subNe: 'दैनिक वस्तुहरू',
    category: 'daily',
    img: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=600&q=80',
    highlight: false,
    href: '#daily-items',
  },
];

const services = [
  {
    id: 1,
    icon: '🌿',
    accent: '#16a34a',
    titleEn: 'Herb Collection & Marketing',
    titleNe: 'जडीबुटी संकलन र बजारीकरण',
    descEn:
      'Collection, preservation, processing, and expansion of forest and agricultural herbs into national and international markets.',
    descNe:
      'वन तथा कृषिजन्य जडीबुटीको संकलन, संरक्षण, प्रशोधन र राष्ट्रिय–अन्तर्राष्ट्रिय बजारमा विस्तार।',
    href: '#products',
  },
  {
    id: 2,
    icon: '🫚',
    accent: '#ea580c',
    titleEn: 'Timur Trading',
    titleNe: 'टिमुर खरिद बिक्री',
    descEn: 'Systematic purchase, sale, and transportation of Timur — 10–15 tons per batch.',
    descNe: 'टिमुर (Zanthoxylum armatum) को व्यवस्थित खरिद, बिक्री र ढुवानी — प्रति लट १०–१५ टन।',
    href: '#products',
  },
  {
    id: 3,
    icon: '👨‍🌾',
    accent: '#2563eb',
    titleEn: 'Farmer Support',
    titleNe: 'किसान सहयोग',
    descEn:
      'Supporting local farmers by ensuring fair pricing and improving their market access and income.',
    descNe:
      'स्थानीय किसानको उत्पादन उचित मूल्यमा बजारसम्म पुर्‍याई आम्दानी वृद्धि गर्ने।',
    href: '#about',
  },
  {
    id: 4,
    icon: '🛍️',
    accent: '#c8102e',
    titleEn: 'Daily Consumer Goods',
    titleNe: 'दैनिक उपभोग्य वस्तु',
    descEn:
      'Food grains, oils (mustard, sunflower, soybean), spices, salt, and other essential goods.',
    descNe: 'खाद्यान्न, तेल (तोरी, सनफ्लावर, भटमास), मसला, नुन र अन्य आवश्यक सामग्री।',
    href: '#products',
  },
  {
    id: 5,
    icon: '📦',
    accent: '#d97706',
    titleEn: 'Wholesale Supply & Logistics',
    titleNe: 'थोक आपूर्ति र ढुवानी',
    descEn: 'Bulk supply and transportation services for goods and herbal products.',
    descNe: 'थोक मात्रामा सामान तथा जडीबुटी उत्पादनहरूको आपूर्ति र ढुवानी सेवा।',
    href: '#contact',
  },
  {
    id: 6,
    icon: '🏭',
    accent: '#7c3aed',
    titleEn: 'Production & Processing',
    titleNe: 'उत्पादन र प्रसंस्करण',
    descEn:
      'Collection, processing, and standardized preparation of herbs, grains, and agricultural products.',
    descNe: 'जडीबुटी, खाद्यान्न र कृषि उत्पादनको संग्रह, प्रसंस्करण र मानक अनुरूप तयारी।',
    href: '#products',
  },
];

const gallery = [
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

const contacts = [];
const inquiries = [];
let nextContactId = 1;
let nextInquiryId = 1;

// ─── Inventory ───────────────────────────────────────────────────────────────

const inventoryCategories = [
  { id: 1, name: 'Herbs & Spices', description: 'Medicinal herbs and spice products from Salyan' },
  { id: 2, name: 'Agriculture',    description: 'Fresh agricultural produce sourced from local farmers' },
  { id: 3, name: 'Grains & Pulses', description: 'Food grains and pulses in bulk or retail quantities' },
  { id: 4, name: 'Daily Goods',    description: 'Essential daily consumer products' },
];
let nextCategoryId = inventoryCategories.length + 1;

const inventorySuppliers = [
  { id: 1, name: 'Dhakal Traders & Suppliers', contact_email: 'info@dhakaltradersandsuppliers.com.np', phone: '+977-9857823400', address: 'Bagchaur Municipality-9, Salyan, Nepal' },
];
let nextSupplierId = inventorySuppliers.length + 1;

const inventoryCustomers = [];
let nextCustomerId = 1;

/** Products — mirrors the Django Product model, adds bilingual fields + img */
const inventoryProducts = [
  {
    id: 1,
    nameEn: 'Medicinal Herbs',
    nameNe: 'जडीबुटी',
    subEn: 'Herbs',
    subNe: 'जडीबुटी',
    descEn: 'Premium quality medicinal herbs collected from the hills of Salyan. Cleaned, graded, and packed on demand.',
    descNe: 'सल्यानका पहाडी भेगबाट संकलित उच्च गुणस्तरका औषधीय जडीबुटीहरू। माग अनुसार सफा, ग्रेड र प्याकेज गरी उपलब्ध।',
    category_id: 1,
    supplier_id: 1,
    price: 850.00,
    stock: 500,
    img: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=600&q=80',
    highlight: true,
    href: '#herbs',
  },
  {
    id: 2,
    nameEn: 'Timur',
    nameNe: 'टिमुर',
    subEn: 'Herb / Spice',
    subNe: 'जडीबुटी / मसला',
    descEn: 'Zanthoxylum armatum — prized Salyani Timur with bold citrus-pepper aroma. Wholesale batches of 10–15 tonnes available.',
    descNe: 'Zanthoxylum armatum — सल्यानी टिमुर, तीव्र सुगन्ध र औषधीय गुणका लागि प्रसिद्ध। थोक लटमा १०–१५ टन सम्म उपलब्ध।',
    category_id: 1,
    supplier_id: 1,
    price: 1200.00,
    stock: 2000,
    img: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=600&q=80',
    highlight: false,
    href: '#timur',
  },
  {
    id: 3,
    nameEn: 'Ginger',
    nameNe: 'अदुवा',
    subEn: 'Fresh Ginger',
    subNe: 'ताजा अदुवा',
    descEn: 'Fresh organic ginger from Salyan farms. Sold in kg. Available year-round for retail and wholesale buyers.',
    descNe: 'सल्यानका फार्मबाट ताजा अर्गानिक अदुवा। केजीमा उपलब्ध। खुद्रा र थोक दुवैमा।',
    category_id: 2,
    supplier_id: 1,
    price: 120.00,
    stock: 300,
    img: 'https://baahrakhari.com/uploads/posts/ginger-1696219134.jpg',
    highlight: false,
    href: '#ginger',
  },
  {
    id: 4,
    nameEn: 'Hemp Seeds',
    nameNe: 'भाङ्गो',
    subEn: 'Traditional Seeds',
    subNe: 'परम्परागत बीउ',
    descEn: 'Traditional Salyani hemp seeds (Bhango). Used in traditional cooking and herbal preparations.',
    descNe: 'परम्परागत सल्यानी भाङका दानाहरू। परम्परागत खाना र जडीबुटी तयारीमा प्रयोग।',
    category_id: 2,
    supplier_id: 1,
    price: 350.00,
    stock: 150,
    img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80',
    highlight: false,
    href: '#hemp-seeds',
  },
  {
    id: 5,
    nameEn: 'Garlic',
    nameNe: 'लसुन',
    subEn: 'Fresh Garlic',
    subNe: 'ताजा लसुन',
    descEn: 'Fresh locally grown garlic. High pungency, long shelf-life. Sold per kg.',
    descNe: 'ताजा स्थानीय लसुन। तीव्र सुगन्ध र लामो भण्डारण। प्रति केजीमा।',
    category_id: 2,
    supplier_id: 1,
    price: 180.00,
    stock: 200,
    img: 'https://sewapoint.com/image-1667270211031-garlic.jpeg',
    highlight: false,
    href: '#garlic',
  },
  {
    id: 6,
    nameEn: 'Beans',
    nameNe: 'सिमी',
    subEn: 'Beans',
    subNe: 'सिमी',
    descEn: 'Locally harvested beans. Nutritious, farm-fresh, available in bulk and retail packs.',
    descNe: 'स्थानीय रूपमा उत्पादित सिमी। पौष्टिक, ताजा, थोक र खुद्रा प्याकेजमा।',
    category_id: 3,
    supplier_id: 1,
    price: 90.00,
    stock: 400,
    img: 'https://himalayancrops.org/wp-content/uploads/2015/11/Laxmi-Lama-IMG_0586-1024x520.jpg',
    highlight: false,
    href: '#beans',
  },
  {
    id: 7,
    nameEn: 'Food Grains',
    nameNe: 'खाद्यान्न',
    subEn: 'Grains',
    subNe: 'खाद्यान्न',
    descEn: 'Mixed food grains including rice, maize, wheat, and millet sourced from Salyan farms.',
    descNe: 'धान, मकै, गहुँ र कोदो लगायत मिश्रित खाद्यान्न सल्यानका फार्मबाट।',
    category_id: 3,
    supplier_id: 1,
    price: 75.00,
    stock: 1000,
    img: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80',
    highlight: false,
    href: '#grains',
  },
  {
    id: 8,
    nameEn: 'Agricultural Supplies',
    nameNe: 'कृषि सामग्री',
    subEn: 'Agri Materials',
    subNe: 'कृषि सामग्री',
    descEn: 'Quality organic fertilizers, seeds, and tools for farmers. Available on demand.',
    descNe: 'गुणस्तरीय जैविक मल, बीउ र उपकरण। माग अनुसार उपलब्ध।',
    category_id: 2,
    supplier_id: 1,
    price: 500.00,
    stock: 80,
    img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
    highlight: false,
    href: '#agri-materials',
  },
  {
    id: 9,
    nameEn: 'Daily Consumables',
    nameNe: 'दैनिक उपभोग्य वस्तुहरू',
    subEn: 'Daily Goods',
    subNe: 'दैनिक वस्तुहरू',
    descEn: 'Everyday essentials: edible oils (mustard, sunflower, soybean), salt, spices, and more.',
    descNe: 'दैनिक आवश्यक वस्तुहरू: खाने तेल (तोरी, सनफ्लावर, भटमास), नुन, मसला र अन्य।',
    category_id: 4,
    supplier_id: 1,
    price: 200.00,
    stock: 600,
    img: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=600&q=80',
    highlight: false,
    href: '#daily-items',
  },
];
let nextProductId = inventoryProducts.length + 1;

/** Sale orders placed through the cart */
const inventoryOrders = [];
let nextOrderId = 1;

const findUserByEmail = (email) => users.find((u) => u.email === email);
const findUserById = (id) => users.find((u) => u.id === id);
const createUser = (user) => {
  users.push(user);
  return user;
};
const getTasksByUser = (userId) => tasks.filter((t) => t.userId === userId);
const createTask = (task) => {
  const newTask = { ...task, id: nextTaskId++ };
  tasks.push(newTask);
  return newTask;
};
const updateTask = (id, userId, updates) => {
  const idx = tasks.findIndex((t) => t.id === id && t.userId === userId);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...updates, id, userId };
  return tasks[idx];
};

const updateUser = (id, updates) => {
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...updates, id };
  return users[idx];
};
const deleteTask = (id, userId) => {
  const idx = tasks.findIndex((t) => t.id === id && t.userId === userId);
  if (idx === -1) return false;
  tasks.splice(idx, 1);
  return true;
};
const getWebsiteData = () => {
  const settings = inventoryDb.getSiteSettings();
  const sections = siteContentDb.getAllSections();
  const loc = sections.location || {};
  const brand = {
    ...siteInfo.brand,
    ...(loc.addressEn ? { addressEn: loc.addressEn } : {}),
    ...(loc.addressNe ? { addressNe: loc.addressNe } : {}),
    ...(Array.isArray(loc.phones) && loc.phones.length > 0 ? { phones: loc.phones } : {}),
    ...(loc.email ? { email: loc.email } : {}),
    ...(loc.mapsUrl ? { mapsUrl: loc.mapsUrl } : {}),
    ...(loc.mapsEmbedUrl ? { mapsEmbedUrl: loc.mapsEmbedUrl } : {}),
    ...(loc.facebookUrl ? { facebookUrl: loc.facebookUrl } : {}),
    ...(loc.hoursEn ? { hoursEn: loc.hoursEn } : {}),
    ...(loc.hoursNe ? { hoursNe: loc.hoursNe } : {}),
    locationEyebrowEn: loc.eyebrowEn || 'Visit Us',
    locationEyebrowNe: loc.eyebrowNe || 'हाम्रो स्थान',
    locationHeadingEn: loc.headingEn || 'Find Us in Bagchaur, Salyan',
    locationHeadingNe: loc.headingNe || 'बागचौर, सल्यानमा भेट्नुहोस्',
  };
  if (settings) {
    if (settings.logoUrl) brand.logoUrl = settings.logoUrl;
    if (settings.taglineEn) brand.taglineEn = settings.taglineEn;
    if (settings.taglineNe) brand.taglineNe = settings.taglineNe;
    if (settings.siteNameEn) brand.nameEn = settings.siteNameEn;
    if (settings.siteNameNe) brand.nameNe = settings.siteNameNe;
  }
  const owner = { ...siteInfo.owner };
  if (settings) {
    if (settings.ownerImageUrl) owner.imageUrl = settings.ownerImageUrl;
    if (settings.ownerNameEn) owner.nameEn = settings.ownerNameEn;
    if (settings.ownerNameNe) owner.nameNe = settings.ownerNameNe;
    if (settings.ownerRoleEn) owner.roleEn = settings.ownerRoleEn;
    if (settings.ownerRoleNe) owner.roleNe = settings.ownerRoleNe;
    if (settings.ownerHometownEn) owner.hometownEn = settings.ownerHometownEn;
    if (settings.ownerHometownNe) owner.hometownNe = settings.ownerHometownNe;
    if (settings.ownerHandle) owner.handle = settings.ownerHandle;
    if (settings.ownerWebsite) owner.website = settings.ownerWebsite;
    if (settings.ownerPhone) owner.phone = settings.ownerPhone;
    if (settings.ownerEmail) owner.email = settings.ownerEmail;
    if (settings.ownerSummaryEn) owner.summaryEn = settings.ownerSummaryEn;
    if (settings.ownerSummaryNe) owner.summaryNe = settings.ownerSummaryNe;
    if (Array.isArray(settings.ownerBiography) && settings.ownerBiography.length > 0) owner.biography = settings.ownerBiography;
    if (Array.isArray(settings.ownerQuotes) && settings.ownerQuotes.length > 0) owner.quotes = settings.ownerQuotes;
    if (Array.isArray(settings.ownerMissionPoints) && settings.ownerMissionPoints.length > 0) owner.missionPoints = settings.ownerMissionPoints;
    if (Array.isArray(settings.ownerKpis) && settings.ownerKpis.length > 0) owner.kpis = settings.ownerKpis;
  }
  const aboutData = sections.about || {};
  const mergedBrand = {
    ...brand,
    ...(aboutData.registrationDateEn ? { registrationDateEn: aboutData.registrationDateEn } : {}),
    ...(aboutData.registrationDateNe ? { registrationDateNe: aboutData.registrationDateNe } : {}),
    ...(aboutData.registrationOfficeEn ? { registrationOfficeEn: aboutData.registrationOfficeEn } : {}),
    ...(aboutData.registrationOfficeNe ? { registrationOfficeNe: aboutData.registrationOfficeNe } : {}),
  };
  const mergedSiteInfo = {
    ...siteInfo,
    brand: mergedBrand,
    owner,
    ...(Array.isArray(aboutData.paragraphs) && aboutData.paragraphs.length > 0 ? { aboutParagraphs: aboutData.paragraphs } : {}),
    ...(Array.isArray(aboutData.cards) && aboutData.cards.length > 0 ? { aboutCards: aboutData.cards } : {}),
  };
  return {
    siteInfo: mergedSiteInfo,
    team: inventoryDb.getTeamMembers ? inventoryDb.getTeamMembers() : [],
    products: inventoryDb.getInventoryProducts(),
    categories: inventoryDb.getCategories(),
    services: Array.isArray(sections.services) && sections.services.length > 0 ? sections.services : services,
    gallery: sections.gallery,
    hubSlides: sections.hubSlides,
    faqs: sections.faqs,
    hero: sections.hero,
    about: aboutData,
    specialty: sections.specialty,
    location: loc,
    pages: sections.pages,
  };
};
const getProducts = () => inventoryDb.getInventoryProducts();
const getServices = () => siteContentDb.getSection('services');
const getGallery = () => siteContentDb.getSection('gallery');

const createContact = (contact) => {
  const newContact = { ...contact, id: nextContactId++ };
  contacts.unshift(newContact);
  return newContact;
};
const getContacts = () => contacts;
const deleteContact = (id) => {
  const idx = contacts.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  contacts.splice(idx, 1);
  return true;
};

const createInquiry = (inquiry) => {
  const newInquiry = { ...inquiry, id: nextInquiryId++ };
  inquiries.unshift(newInquiry);
  return newInquiry;
};
const getInquiries = () => inquiries;
const deleteInquiry = (id) => {
  const idx = inquiries.findIndex((i) => i.id === id);
  if (idx === -1) return false;
  inquiries.splice(idx, 1);
  return true;
};

const clearAll = () => {
  users.length = 0;
  tasks.length = 0;
  contacts.length = 0;
  inquiries.length = 0;
  nextTaskId = 1;
  nextContactId = 1;
  nextInquiryId = 1;
};

// ─── Inventory helpers ────────────────────────────────────────────────────────

// Categories
const getCategories = () => inventoryCategories;
const getCategoryById = (id) => inventoryCategories.find((c) => c.id === id);
const createCategory = (data) => {
  const item = { ...data, id: nextCategoryId++ };
  inventoryCategories.push(item);
  return item;
};
const updateCategory = (id, data) => {
  const idx = inventoryCategories.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  inventoryCategories[idx] = { ...inventoryCategories[idx], ...data, id };
  return inventoryCategories[idx];
};
const deleteCategory = (id) => {
  const idx = inventoryCategories.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  inventoryCategories.splice(idx, 1);
  return true;
};

// Suppliers
const getSuppliers = () => inventorySuppliers;
const getSupplierById = (id) => inventorySuppliers.find((s) => s.id === id);
const createSupplier = (data) => {
  const item = { ...data, id: nextSupplierId++ };
  inventorySuppliers.push(item);
  return item;
};
const updateSupplier = (id, data) => {
  const idx = inventorySuppliers.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  inventorySuppliers[idx] = { ...inventorySuppliers[idx], ...data, id };
  return inventorySuppliers[idx];
};
const deleteSupplier = (id) => {
  const idx = inventorySuppliers.findIndex((s) => s.id === id);
  if (idx === -1) return false;
  inventorySuppliers.splice(idx, 1);
  return true;
};

// Customers
const getInventoryCustomers = () => inventoryCustomers;
const getInventoryCustomerById = (id) => inventoryCustomers.find((c) => c.id === id);
const createInventoryCustomer = (data) => {
  const item = { ...data, id: nextCustomerId++ };
  inventoryCustomers.push(item);
  return item;
};
const updateInventoryCustomer = (id, data) => {
  const idx = inventoryCustomers.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  inventoryCustomers[idx] = { ...inventoryCustomers[idx], ...data, id };
  return inventoryCustomers[idx];
};
const deleteInventoryCustomer = (id) => {
  const idx = inventoryCustomers.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  inventoryCustomers.splice(idx, 1);
  return true;
};

// Products
const getInventoryProducts = () => inventoryProducts;
const getInventoryProductById = (id) => inventoryProducts.find((p) => p.id === id);
const createInventoryProduct = (data) => {
  const item = { ...data, id: nextProductId++ };
  inventoryProducts.push(item);
  return item;
};
const updateInventoryProduct = (id, data) => {
  const idx = inventoryProducts.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  inventoryProducts[idx] = { ...inventoryProducts[idx], ...data, id };
  return inventoryProducts[idx];
};
const deleteInventoryProduct = (id) => {
  const idx = inventoryProducts.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  inventoryProducts.splice(idx, 1);
  return true;
};

// Orders — placing a sale order decrements stock; purchase increments it
const getInventoryOrders = () => inventoryOrders;
const getInventoryOrderById = (id) => inventoryOrders.find((o) => o.id === id);

/**
 * Creates an order and mutates product stock.
 * items: [{ product_id, quantity, price }]
 * Returns { order, stockErrors } where stockErrors lists any items that had
 * insufficient stock (order is still created for items that did pass).
 */
const createInventoryOrder = ({ customer_id, supplier_id, order_type, items }) => {
  const stockErrors = [];
  const resolvedItems = [];
  let total = 0;

  for (const item of items) {
    const product = getInventoryProductById(item.product_id);
    if (!product) {
      stockErrors.push({ product_id: item.product_id, reason: 'Product not found' });
      continue;
    }
    if (order_type === 'sale' && product.stock < item.quantity) {
      stockErrors.push({
        product_id: item.product_id,
        nameEn: product.nameEn,
        available: product.stock,
        requested: item.quantity,
        reason: 'Insufficient stock',
      });
      continue;
    }
    // Mutate stock
    if (order_type === 'sale') {
      product.stock -= item.quantity;
    } else {
      product.stock += item.quantity;
    }
    const linePrice = item.price ?? product.price;
    total += linePrice * item.quantity;
    resolvedItems.push({
      product_id: item.product_id,
      product_name: product.nameEn,
      quantity: item.quantity,
      price: linePrice,
    });
  }

  const order = {
    id: nextOrderId++,
    customer_id: customer_id ?? null,
    supplier_id: supplier_id ?? null,
    order_type,
    date: new Date().toISOString(),
    total,
    items: resolvedItems,
  };
  inventoryOrders.unshift(order);
  return { order, stockErrors };
};

const deleteInventoryOrder = (id) => {
  const idx = inventoryOrders.findIndex((o) => o.id === id);
  if (idx === -1) return false;
  inventoryOrders.splice(idx, 1);
  return true;
};

const DEFAULT_OWNER_KPIS = [
  { value: '20+', labelEn: 'Years Leadership', labelNe: 'वर्ष नेतृत्व' },
  { value: '2062', labelEn: 'Est. Year (B.S.)', labelNe: 'स्थापना (वि.सं.)' },
  { value: '100%', labelEn: 'Direct Farm Trade', labelNe: 'किसानमैत्री मूल्य' },
];

const getEffectiveSiteSettings = () => {
  const row = inventoryDb.getSiteSettings ? inventoryDb.getSiteSettings() : null;
  const b = siteInfo.brand;
  const o = siteInfo.owner;
  return {
    id: row?.id ?? 1,
    siteNameEn: row?.siteNameEn || b.nameEn,
    siteNameNe: row?.siteNameNe || b.nameNe,
    taglineEn: row?.taglineEn || b.taglineEn,
    taglineNe: row?.taglineNe || b.taglineNe,
    logoUrl: row?.logoUrl || '',
    ownerNameEn: row?.ownerNameEn || o.nameEn,
    ownerNameNe: row?.ownerNameNe || o.nameNe,
    ownerRoleEn: row?.ownerRoleEn || o.roleEn,
    ownerRoleNe: row?.ownerRoleNe || o.roleNe,
    ownerImageUrl: row?.ownerImageUrl || '',
    ownerHometownEn: row?.ownerHometownEn || o.hometownEn,
    ownerHometownNe: row?.ownerHometownNe || o.hometownNe,
    ownerHandle: row?.ownerHandle || o.handle,
    ownerWebsite: row?.ownerWebsite || o.website,
    ownerPhone: row?.ownerPhone || o.phone,
    ownerEmail: row?.ownerEmail || o.email,
    ownerSummaryEn: row?.ownerSummaryEn || o.summaryEn,
    ownerSummaryNe: row?.ownerSummaryNe || o.summaryNe,
    ownerBiography: Array.isArray(row?.ownerBiography) && row.ownerBiography.length > 0 ? row.ownerBiography : o.biography,
    ownerQuotes: Array.isArray(row?.ownerQuotes) && row.ownerQuotes.length > 0 ? row.ownerQuotes : o.quotes,
    ownerMissionPoints: Array.isArray(row?.ownerMissionPoints) && row.ownerMissionPoints.length > 0 ? row.ownerMissionPoints : o.missionPoints,
    ownerKpis: Array.isArray(row?.ownerKpis) && row.ownerKpis.length > 0 ? row.ownerKpis : DEFAULT_OWNER_KPIS,
    ownerLeadership: o.leadership || [],
    ownerHonors: o.honors || [],
    ownerServiceEn: o.serviceEn || '',
    ownerServiceNe: o.serviceNe || '',
    ownerFeaturedQuoteEn: o.quoteEn || '',
    ownerFeaturedQuoteNe: o.quoteNe || '',
    ownerVisionQuoteEn: o.visionQuoteEn || '',
    ownerVisionQuoteNe: o.visionQuoteNe || '',
    updatedAt: row?.updatedAt || null,
  };
};

module.exports = {
  users,
  tasks,
  contacts,
  inquiries,
  getWebsiteData,
  getEffectiveSiteSettings,
  getProducts,
  getServices,
  getGallery,
  clearAll,
  // Inventory (persisted in SQLite via models/inventoryDb.js)
  ...inventoryDb,
  // Users, Tasks, Contacts, Inquiries & CRM (persisted in SQLite via models/crmDb.js)
  ...crmDb,
};
