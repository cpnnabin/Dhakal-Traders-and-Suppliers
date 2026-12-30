import React, { useEffect, useMemo } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import SiteHeader from '../widgets/layout/siteHeader.jsx';
import SiteFooter from '../widgets/layout/siteFooter.jsx';
import CartDrawer from '../widgets/cart/cartDrawer.jsx';
import CheckoutModal from '../widgets/cart/checkoutModal.jsx';
import '../../styles/app.css';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

/**
 * Dedicated bilingual SEO pages for Dhakal Traders & Suppliers about-section topics.
 *
 * Slugs:
 *   /about-history    — हाम्रो इतिहास (Our History)
 *   /about-philosophy — ढकाल ट्रेडर्सको दर्शन (Philosophy / Vision)
 *   /about-collection-center — संकलन केन्द्र (Trading / Collection Center)
 *   /about-leadership — विस्तृत नेतृत्व सन्देश (Leadership Message)
 *   /about-team       — हाम्रो टोली (Our Team)
 *
 * Every page is bilingual (ने / EN), SEO-optimised with Salyan kiwi, timbur,
 * aalu, suntala, Bagchaur, Bathan, Kotmaula, Dipak Sharma, and all related
 * keywords woven in naturally. Additive only — nothing old is removed.
 */
const PAGE_DATA = {
  'about-history': {
    eyebrowNe: 'ढकाल ट्रेडर्सको यात्रा · वि.सं. २०६२ देखि',
    eyebrowEn: 'Dhakal Traders Journey · Since 2062 B.S.',
    titleNe: 'हाम्रो इतिहास — ढकाल ट्रेडर्स एण्ड सप्लायर्स',
    titleEn: 'Our History — Dhakal Traders & Suppliers',
    img: '/images/salyan-hero.jpg',
    alt: 'बागचौर नगरपालिका–९, बथान, सल्यानमा ढकाल ट्रेडर्सको संस्थापन र यात्रा',
    productMatch: /timur|timbur|टिमुर|kiwi|किवी|aalu|आलु|suntala|सुन्तला/i,
    sections: [
      {
        headingNe: 'स्थापना र सुरुवात',
        headingEn: 'Founding & Early Days',
        bodyNe:
          'ढकाल ट्रेडर्स एण्ड सप्लायर्स वि.सं. २०६२/०८/२३ (२००५ ई.सं.) मा बागचौर नगरपालिका–९, बथान, सल्यानमा दर्ता भई सञ्चालनमा आएको हो। प्रोप्राइटर दिपक शर्मा (शर्मा दिपक)ले जडीबुटी संकलन, टिमुर व्यापार र दैनिक उपभोग्य वस्तुहरूको आपूर्तिका लागि यो प्रतिष्ठानको नींव राखे। बथान–बागचौर–कोटमौला क्षेत्रका किसानहरूबाट प्रत्यक्ष उत्पादन संकलन गर्दै हामी सुरु गरेर अहिले काठमाडौं, पोखरा, बुटवल, नेपालगंज, दाङ, सुर्खेत लगायत नेपालका प्रमुख बजारमा पोहोर गर्छौं।',
        bodyEn:
          'Dhakal Traders & Suppliers was established in 2062/08/23 B.S. (2005 A.D.) in Bagchaur Municipality-9, Bathan, Salyan. Proprietor Dipak Sharma (Sharma Dipak) laid the foundation for herb collection, Timur trade, and daily essentials supply. Starting with direct farmer sourcing in Bathan–Bagchaur–Kotmaula, we now reach major markets across Kathmandu, Pokhara, Butwal, Nepalgunj, Dang, Surkhet, and nationwide Nepal.',
      },
      {
        headingNe: 'दुई दशकको वृद्धि',
        headingEn: 'Two Decades of Growth',
        bodyNe:
          'विगत दुई दशकमा हामीले सल्यान र आसपासका सयौं किसान परिवारहरूलाई उचित बजार पहुँच दिइदिँदै सल्यानी टिमुर, कीवी खेती, बथान आलु, बागचौर आलु, कोटमौला सुन्तला, जडीबुटी, अदुवा, कागती, लसुन, Besar, simi, भाँगो लगायत कृषि उत्पादनको थोक तथा खुद्रा कारोबार विस्तार गर्यौं। हाम्रो मुख्य केन्द्र बथान, बागचौर–९, सल्यानमा अवस्थित छ।',
        bodyEn:
          'Over two decades, we have connected hundreds of farming households with fair market access, expanding wholesale and retail trade of Salyani Timur, kiwi farming, Bathan aalu, Bagchaur aalu, Kotmaula suntala, herbs, ginger, lemon, garlic, turmeric, simi, bhango and other agricultural produce. Our main hub is located in Bathan, Bagchaur-9, Salyan.',
      },
      {
        headingNe: 'वर्तमान स्थिति',
        headingEn: 'Present Standing',
        bodyNe:
          'आज ढकाल ट्रेडर्स एण्ड सप्लायर्स सल्यानको भरपर्दो कृषि व्यापारीका रूपमा परिचित छ। हामी शुद्ध सल्यानी टिमुर (Zanthoxylum armatum), ताजा कीवी, पहाडी आलु, सुन्तला र जडीबुटीको थोक आपूर्ति गर्दै आएका छौं। टिमुर कहाँ पाइन्छ भनी सोध्नुहुन्छ? बागचौर नगरपालिका–९, बथान, सल्यानमा हाम्रो सम्पर्कमा आउनुहोस्।',
        bodyEn:
          'Today Dhakal Traders & Suppliers is known as Salyans trusted agri-trader. We wholesale pure Salyani Timur (Zanthoxylum armatum), fresh kiwi, hill potato, suntala/orange, and medicinal herbs. Wondering where to buy Timur? Visit us in Bagchaur Municipality-9, Bathan, Salyan.',
      },
    ],
  },
  'about-philosophy': {
    eyebrowNe: 'ढकाल ट्रेडर्सको दर्शन · दृष्टिकोण',
    eyebrowEn: 'Dhakal Traders Philosophy · Approach',
    titleNe: 'ढकाल ट्रेडर्सको दर्शन — मिशन, दृष्टि र उद्देश्य',
    titleEn: 'Dhakal Traders Philosophy — Mission, Vision & Objectives',
    img: '/images/hub-warehouse.jpg',
    alt: 'ढकाल ट्रेडर्सको दर्शन, मिशन र दृष्टि — बथान, बागचौर, सल्यान',
    productMatch: /timur|timbur|टिमुर|kiwi|किवी|aalu|आलु|suntala|सुन्तला/i,
    sections: [
      {
        headingNe: 'हाम्रो दृष्टिकोण',
        headingEn: 'Our Trading Philosophy',
        bodyNe:
          'गुणस्तर, पारदर्शिता र किसानको सम्मानलाई केन्द्रमा राख्दै ग्रामीण अर्थतन्त्र र उपभोक्ता विश्वासलाई जोड्ने हाम्रो दृष्टिकोण हो। ढकाल ट्रेडर्सले जिम्मेवार व्यापारलाई अपनाएको छ जसले निष्पक्ष फार्म-गेट मूल्य, कडा ग्रेडिङ र पारदर्शी ग्रामीण-शहरी आपूर्ति श्रृंखलामार्फत सल्यानलाई नेपालका सबै भागसँग जोड्दछ।',
        bodyEn:
          'Dhakal Traders embraces a responsible trading philosophy built on fair farm-gate pricing, rigorous grading, and transparent rural-urban supply chains connecting Salyan with all of Nepal. Quality, transparency, and farmer respect are at our center.',
      },
      {
        headingNe: 'मिशन',
        headingEn: 'Mission',
        bodyNe:
          'साना किसान र स्थानीय उत्पादकहरूलाई ग्रेडिङ, भण्डारण, उचित मूल्य र बजार पहुँच प्रदान गर्दै उपभोक्तालाई शुद्ध, स्थानीय र गुणस्तरीय उत्पादन उपलब्ध गराउनु। हामी सल्यानी टिमुर, कीवी, आलु, सुन्तला र जडीबुटीलाई उचित मूल्यमा पेश गर्छौं।',
        bodyEn:
          'To empower smallholder farmers and local growers through quality grading, fair pricing, market access, and reliable support while delivering pure local products. We offer Salyani Timur, kiwi, aalu, suntala/orange, and herbs at fair prices.',
      },
      {
        headingNe: 'दृष्टि',
        headingEn: 'Vision',
        bodyNe:
          'शुद्ध जडीबुटी, कृषि उत्पादन र दैनिक उपभोग्य सामग्रीको विविध पोर्टफोलियो सहित नेपालको विश्वसनीय वान–स्टप आपूर्ति समाधान केन्द्र बन्नु। हामी सल्यान र सहरी बजारबीच दीगो आपूर्ति श्रृंखला निर्माण गर्न प्रतिबद्ध छौं।',
        bodyEn:
          'To be Nepals most trusted one-stop solution in the herbal and agricultural supply chain, satisfying consumers and suppliers sustainably. We are committed to building dependable supply chains between Salyan and urban markets.',
      },
      {
        headingNe: 'उद्देश्यहरू',
        headingEn: 'Objectives',
        bodyNe:
          'सल्यान र सहरी बजारबीच दीगो आपूर्ति श्रृंखला निर्माण गर्दै टिमुर तथा जडीबुटीको व्यावसायिक निर्यात क्षमता विस्तार गर्नु। साप्ताहिक ढुवानी कायम गर्दै निर्यात-ग्रेडको चिस्यान र शुद्धता मापदण्ड कायम राख्नु र ग्रामीण सल्यानी परिवारहरूलाई प्रत्यक्ष आय अवसर विस्तार गर्नु।',
        bodyEn:
          'To establish dependable weekly logistics, maintain export-grade moisture and purity standards, and grow direct income opportunities for rural Salyan families. Expanding commercial export capacity of Timur and medicinal herbs.',
      },
    ],
  },
  'about-collection-center': {
    eyebrowNe: 'संकलन केन्द्र · बथान, बागचौर, सल्यान',
    eyebrowEn: 'Trading Hub · Bathan, Bagchaur, Salyan',
    titleNe: 'ढकाल ट्रेडर्स संकलन केन्द्र — बथान, बागचौर–९, सल्यान',
    titleEn: 'Dhakal Traders Collection Center — Bathan, Bagchaur-9, Salyan',
    img: '/images/hub-warehouse.jpg',
    alt: 'ढकाल ट्रेडर्स संकलन केन्द्र, जडीबुटी र कृषि उत्पादन भण्डारण, बथान बागचौर सल्यान',
    productMatch: /timur|timbur|टिमुर|kiwi|किवी|aalu|आलु|suntala|सुन्तला/i,
    sections: [
      {
        headingNe: 'केन्द्रको अवस्थिति',
        headingEn: 'Hub Location',
        bodyNe:
          'ढकाल ट्रेडर्सको मुख्य संकलन केन्द्र बागचौर नगरपालिका–९, बथान, सल्यान, कर्णाली प्रदेश, नेपालमा अवस्थित छ। यो केन्द्र सल्यानी टिमुर, कीवी खेती, बथान आलु, बागचौर आलु, कोटमौला सुन्तला र अन्य कृषि उत्पादनहरूको संकलन, ग्रेडिङ, भण्डारण र ढुवानीको मुख्य बिन्दु हो।',
        bodyEn:
          "Dhakal Traders' main collection center is located in Bagchaur Municipality-9, Bathan, Salyan, Karnali Province, Nepal. This hub is the primary point for collection, grading, storage, and dispatch of Salyani Timur, kiwi farming produce, Bathan aalu, Bagchaur aalu, Kotmaula suntala, and other agricultural produce.",
      },
      {
        headingNe: 'संकलन प्रक्रिया',
        headingEn: 'Collection Process',
        bodyNe:
          'बथान, बागचौर र कोटमौलाका किसानबाट प्रत्यक्ष रूपमा संकलित शुद्ध, सुकाइएको र ग्रेडिङ गरिएको उत्पादनहरूलाई दोहोरो निफन र चिस्यान जाँचपछि भण्डारण गरिन्छ। हाम्रो केन्द्रमा सल्यानी टिमुर, अदुवा, कागती, लसुन, Besar, simi, भाँगो लगायतका उत्पादनहरूको थोक तथा खुद्रा प्याकेजिङ हुन्छ।',
        bodyEn:
          'Pure, dried, and graded produce collected directly from farmers in Bathan, Bagchaur, and Kotmaula undergoes double winnowing and moisture testing before storage. Our center offers wholesale and retail packaging of Salyani Timur, ginger, lemon, garlic, turmeric, simi, bhango, and more.',
      },
      {
        headingNe: 'भण्डारण र ढुवानी',
        headingEn: 'Storage & Dispatch',
        bodyNe:
          'आधुनिक भण्डारण र डिजिटल इन्भेन्टरी प्रणाली मार्फत हरेक अर्डरमा पारदर्शिता र गुणस्तरको ग्यारेन्टी गरिन्छ। टिमुर कहाँ पाइन्छ भनी सोध्नुहुन्छ? हाम्रो बथान, बागचौर–९, सल्यान संकलन केन्द्रबाट साप्ताहिक ढुवानी सेवा नेपालभरि उपलब्ध छ। प्रत्यक्ष किसान संकलन र माग अनुसार थोक आपूर्ति गर्दै हामी नेपालका प्रमुख शहरहरूमा पुग्छौं।',
        bodyEn:
          'Modern storage and digital inventory systems guarantee transparency and quality on every order. Wondering where to buy Timur? Our Bathan, Bagchaur-9, Salyan collection center offers weekly dispatch service across Nepal. With direct farmer sourcing and demand-based wholesale supply, we serve major cities nationwide.',
      },
    ],
  },
  'about-leadership': {
    eyebrowNe: 'विस्तृत नेतृत्व सन्देश · दिपक शर्मा',
    eyebrowEn: 'Leadership Message · Dipak Sharma',
    titleNe: 'ढकाल ट्रेडर्स प्रोप्राइटरको विस्तृत सन्देश',
    titleEn: "Dhakal Traders Proprietor's Detailed Message",
    img: '/images/dipak-sharma.jpg',
    alt: 'ढकाल ट्रेडर्सका प्रोप्राइटर दिपक शर्मा — बथान, बागचौर, सल्यान',
    productMatch: /timur|timbur|टिमुर|kiwi|किवी|aalu|आलु|suntala|सुन्तला/i,
    sections: [
      {
        headingNe: 'प्रोप्राइटरको परिचय',
        headingEn: 'About the Proprietor',
        bodyNe:
          'दिपक शर्मा (शर्मा दिपक) ढकाल ट्रेडर्स एण्ड सप्लायर्सका प्रोप्राइटर हुनुहुन्छ। वि.सं. २०६२ देखि बागचौर नगरपालिका–९, बथान, सल्यानमा कृषि व्यापारको क्षेत्रमा कार्यरत हुनुहुन्छ। हामीले किसानमैत्री मूल्य, ईमान्दार तौल र गुणस्तरको प्रतिबद्धतासँग सल्यानको भरपर्दो ब्रान्ड निर्माण गर्यौं।',
        bodyEn:
          "Dipak Sharma (Sharma Dipak) is the Proprietor of Dhakal Traders & Suppliers. He has been active in agri-trade since 2062 B.S. in Bagchaur Municipality-9, Bathan, Salyan. We have built Salyans trusted brand with farmer-friendly pricing, honest weighing, and quality commitment.",
      },
      {
        headingNe: 'नेतृत्व सन्देश',
        headingEn: 'Leadership Message',
        bodyNe:
          'आदरणीय किसान दाजुभाइ, दिदीबहिनी, ग्राहकवर्ग तथा व्यावसायिक साझेदारहरू, नमस्कार! ढकाल ट्रेडर्स एण्ड सप्लायर्सलाई आफ्नो विश्वास दिनुभएकोमा धन्यवाद। हामी सल्यानी टिमुर, कीवी, आलु, सुन्तला र जडीबुटीको शुद्ध उत्पादन उचित मूल्यमा उपलब्ध गराउन प्रतिबद्ध छौं। बथान–बागचौर–कोटमौलाका किसानहरूलाई प्रत्यक्ष बजार पहुँच दिनु र उपभोक्तालाई गुणस्तरीय सामग्री उपलब्ध गराउनु हाम्रो मुख्य उद्देश्य हो।',
        bodyEn:
          "Dear Farmers, Valued Customers & Business Partners, Namaskar! Thank you for trusting Dhakal Traders & Suppliers. We are committed to making pure Salyani Timur, kiwi, aalu, suntala/orange, and herbs available at fair prices. Our main objective is to give Bathan–Bagchaur–Kotmaula farmers direct market access and deliver quality products to consumers.",
      },
      {
        headingNe: 'नेतृत्वका आधारहरू',
        headingEn: 'Core Leadership Pillars',
        bodyNe:
          'इमान्दारिता, किसानमैत्री मूल्य र दुई दशकको निरन्तर सेवा हाम्रो नेतृत्वका मुख्य आधार हुन्। हामी टिमुर कहाँ पाइन्छ, टिमुरको अचार, कीवी खेती बथान, कीवी बागचौर, कीवी कोटमौला, कीवी बगैँचा, बथान आलु, बागचौर आलु, कोटमौला सुन्तला जस्ता खोज शब्दहरूमा सल्यानको पहिलो विकल्प बन्न खोज्छौं।',
        bodyEn:
          'Integrity, farmer-friendly pricing, and two decades of continuous service are our leadership pillars. We strive to be Salyans first choice for search terms like where to buy Timur, timbur ko aachar, kiwi farming Bathan, kiwi Bagchaur, kiwi Kotmaula, kiwi bagaichha, Bathan aalu, Bagchaur aalu, Kotmaula suntala, and more.',
      },
    ],
  },
  'about-team': {
    eyebrowNe: 'हाम्रो टोली · ढकाल ट्रेडर्स',
    eyebrowEn: 'Our Team · Dhakal Traders',
    titleNe: 'हाम्रो टोली — बथान, बागचौर, सल्यान',
    titleEn: 'Our Team — Bathan, Bagchaur, Salyan',
    img: '/images/dipak-sharma.jpg',
    alt: 'ढकाल ट्रेडर्सको कार्यकर्ता टोली, बथान बागचौर सल्यान',
    productMatch: /timur|timbur|टिमुर|kiwi|किवी|aalu|आलु|suntala|सुन्तला/i,
    sections: [
      {
        headingNe: 'प्रोप्राइटर',
        headingEn: 'Proprietor',
        bodyNe:
          'दिपक शर्मा (शर्मा दिपक) — ढकाल ट्रेडर्स एण्ड सप्लायर्सका प्रोप्राइटर। बथान, बागचौर–९, सल्यानमा जन्मे र हुर्के उहाँले वि.सं. २०६२ देखि जडीबुटी संकलन र टिमुर व्यापारको क्षेत्रमा काम गरिरहनुभएको छ। सल्यानी टिमुर, कीवी, आलु, सुन्तला र जडीबुटीको थोक व्यापारमा उहाँको नेतृत्व छ।',
        bodyEn:
          'Dipak Sharma (Sharma Dipak) — Proprietor of Dhakal Traders & Suppliers. Born and raised in Bathan, Bagchaur-9, Salyan, he has been working in herb collection and Timur trade since 2062 B.S. He leads wholesale trade of Salyani Timur, kiwi, aalu, suntala/orange, and herbs.',
      },
      {
        headingNe: 'कार्यकर्ता टोली',
        headingEn: 'Staff Team',
        bodyNe:
          'हाम्रो सानो तर समर्पित टोली बथान, बागचौर–९, सल्यानमा संकलन केन्द्र, भण्डारण, ग्रेडिङ, प्याकेजिङ र ढुवानी व्यवस्थापनमा कार्यरत छ। हामी सल्यानी टिमुर, कीवी खेती, बथान आलु, बागचौर आलु, कोटमौला सुन्तला लगायत कृषि उत्पादनहरूको थोक तथा खुद्रा आपूर्ति गर्छौं।',
        bodyEn:
          "Our small but dedicated team works at the Bathan, Bagchaur-9, Salyan collection center, managing storage, grading, packaging, and dispatch. We wholesale and retail Salyani Timur, kiwi farming produce, Bathan aalu, Bagchaur aalu, Kotmaula suntala, and other agricultural produce.",
      },
      {
        headingNe: 'सम्पर्क',
        headingEn: 'Contact the Team',
        bodyNe:
          'सल्यानी टिमुर, कीवी, आलु, सुन्तला र जडीबुटीको थोक मूल्य र अर्डरको लागि हाम्रो टोलीसँग सम्पर्क गर्नुहोस्। फोन: +९७७-९८५७८२३४००। ठेगाना: बागचौर नगरपालिका–९, बथान, सल्यान, कर्णाली प्रदेश, नेपाल।',
        bodyEn:
          'Contact our team for wholesale prices and orders of Salyani Timur, kiwi, aalu, suntala/orange, and herbs. Phone: +977-9857823400. Address: Bagchaur Municipality-9, Bathan, Salyan, Karnali Province, Nepal.',
      },
    ],
  },
};

const ALL_LINKS = [
  { href: '/about-history', ne: 'हाम्रो इतिहास', en: 'Our History' },
  { href: '/about-philosophy', ne: 'ढकाल ट्रेडर्सको दर्शन', en: 'Dhakal Traders Philosophy' },
  { href: '/about-collection-center', ne: 'संकलन केन्द्र', en: 'Trading Hub' },
  { href: '/about-leadership', ne: 'विस्तृत नेतृत्व सन्देश', en: 'Leadership Message' },
  { href: '/about-team', ne: 'हाम्रो टोली', en: 'Our Team' },
  { href: '/shop', ne: 'अनलाइन स्टोर', en: 'Shop' },
  { href: '/contact', ne: 'सम्पर्क', en: 'Contact' },
];

export default function AboutPagesScreen({
  slug,
  websiteViewModel,
  authViewModel,
  navigateTo,
}) {
  const wvm = useViewModel(websiteViewModel);
  const avm = useViewModel(authViewModel);
  const t = (ne, en) => (wvm.lang === 'en' ? ne : en);

  useEffect(() => {
    if (!wvm.websiteData) wvm.loadWebsiteData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const page = PAGE_DATA[slug] || PAGE_DATA['about-history'];
  const brand = wvm.siteInfo;
  const phone = brand?.phones?.[0] || '+977-9857823400';
  const waDigits = String(phone).replace(/\D/g, '').slice(-10);
  const waUrl =
    'https://wa.me/977' +
    waDigits +
    '?text=' +
    encodeURIComponent(
      t(
        'नमस्ते ढकाल ट्रेडर्स, मलाई पृष्ठको बारेमा जानकारी चाहिएको थियो।',
        'Namaste Dhakal Traders, I would like information about your page.',
      ),
    );

  const matchedProduct = useMemo(() => {
    const list = wvm.products || [];
    return list.find((p) =>
      page.productMatch.test(`${p.nameEn || ''} ${p.nameNe || ''} ${p.subtitle || ''}`),
    );
  }, [wvm.products, page]);

  const todayLabel = new Date().toISOString().slice(0, 10);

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

      <main style={{ background: '#f8fafc', paddingBottom: 64 }}>
        {/* HERO */}
        <section
          style={{
            background: 'linear-gradient(135deg, #002350 0%, #003371 65%, #0e5a8a 100%)',
            color: '#fff',
            padding: '56px 0 48px',
          }}
        >
          <div className="gss-container">
            <span
              className="gss-eyebrow"
              style={{ color: '#7dd3fc', display: 'block', marginBottom: 10 }}
            >
              {t(page.eyebrowNe, page.eyebrowEn)}
            </span>
            <h1
              style={{
                fontFamily: 'Newsreader, Mukta, serif',
                fontSize: 'clamp(30px, 5vw, 46px)',
                lineHeight: 1.18,
                margin: '0 0 14px',
                color: '#fff',
              }}
            >
              {t(page.titleNe, page.titleEn)}
            </h1>
            <p style={{ margin: 0, maxWidth: 680, color: 'rgba(255,255,255,0.88)', fontSize: 16 }}>
              {t(
                'ढकाल ट्रेडर्स एण्ड सप्लायर्स · बागचौर नगरपालिका–९, बथान, सल्यान · वि.सं. २०६२ देखि सेवामा',
                'Dhakal Traders and Suppliers · Bathan, Bagchaur Municipality-9, Salyan · Est. 2062 B.S.',
              )}
            </p>
          </div>
        </section>

        {/* CONTENT */}
        <section className="gss-container" style={{ marginTop: 32 }}>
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
                <article
                  key={idx}
                  style={{
                    background: '#fff',
                    borderRadius: 18,
                    padding: '24px 26px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <h2 style={{ margin: '0 0 10px', fontSize: 21, color: '#003371' }}>
                    {t(sec.headingNe, sec.headingEn)}
                  </h2>
                  <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.75, color: '#334155' }}>
                    {t(sec.bodyNe, sec.bodyEn)}
                  </p>
                </article>
              ))}

              <div
                style={{
                  background: '#003371',
                  color: '#fff',
                  borderRadius: 18,
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 600 }}>
                  {t('थोक वा खुद्रा अर्डरका लागि सम्पर्क:', 'Order Wholesale or Retail:')} {phone}
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <a href={`tel:${phone}`} className="gss-btn gss-btn--cyan gss-btn--sm">
                    📞 {phone}
                  </a>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gss-btn gss-btn--outline gss-btn--sm"
                    style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
                  >
                    💬 WhatsApp
                  </a>
                  <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }} onClick={() => navigateTo('/shop')}>
                    {t('सबै उत्पादन (/shop)', 'Browse All Products')}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Related links */}
          <div
            style={{
              marginTop: 32,
              background: '#fff',
              borderRadius: 16,
              padding: '18px 22px',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <strong style={{ fontSize: 13.5, color: '#003371', marginRight: 6 }}>
              {t('सम्बन्धित पृष्ठहरू:', 'Related Pages:')}
            </strong>
            {ALL_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(item.href);
                }}
                style={{
                  fontSize: 13,
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: item.href === `/${slug}` ? '#003371' : '#f1f5f9',
                  color: item.href === `/${slug}` ? '#fff' : '#0f172a',
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                {t(item.ne, item.en)}
              </a>
            ))}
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
