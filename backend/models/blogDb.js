const { db } = require('./inventoryDb');

db.exec(`
  CREATE TABLE IF NOT EXISTS blog_articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    cat TEXT NOT NULL DEFAULT 'harvest' CHECK(cat IN ('harvest', 'events', 'notices')),
    featured INTEGER NOT NULL DEFAULT 0,
    studio_bg INTEGER NOT NULL DEFAULT 0,
    date_label TEXT NOT NULL DEFAULT '',
    read_time_ne TEXT NOT NULL DEFAULT '३ मिनेट पढाइ',
    read_time_en TEXT NOT NULL DEFAULT '3 min read',
    tag_ne TEXT NOT NULL DEFAULT '',
    tag_en TEXT NOT NULL DEFAULT '',
    title_ne TEXT NOT NULL,
    title_en TEXT NOT NULL DEFAULT '',
    excerpt_ne TEXT NOT NULL DEFAULT '',
    excerpt_en TEXT NOT NULL DEFAULT '',
    caption_ne TEXT NOT NULL DEFAULT '',
    caption_en TEXT NOT NULL DEFAULT '',
    img TEXT NOT NULL DEFAULT '/images/timur-fresh-branch.jpg',
    gallery_json TEXT NOT NULL DEFAULT '[]',
    body_ne TEXT NOT NULL DEFAULT '',
    body_en TEXT NOT NULL DEFAULT '',
    published INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );
`);

const SEED_ARTICLES = [
  {
    slug: 'bathan-kiwi-farming',
    cat: 'harvest',
    featured: 1,
    studio_bg: 0,
    date_label: 'Dec 29, 2026',
    read_time_ne: '४ मिनेट पढाइ',
    read_time_en: '4 min read',
    tag_ne: 'किवीले चम्किएको बथान गाउँ',
    tag_en: 'Bathan Village Report',
    title_ne: 'सुन्तलासँगै किवी खेतीले फेरिँदै सल्यानको बथान',
    title_en: 'Kiwi Farming Along With Oranges Is Transforming Bathan, Salyan',
    excerpt_ne: 'बागचौर नगरपालिका–९, बथानमा २५० भन्दा बढी किसान सुन्तला र किवीको व्यावसायिक खेतीमा जोडिए — यस सिजनमै १०० क्विन्टल किवी बिक्री, सँगै नेटवर्क र बिजुली सुधारको आवश्यकता।',
    excerpt_en: 'Over 250 farmers in Bagchaur–9, Bathan have shifted from maize and wheat to commercial kiwi and orange orchards, selling ~100 quintals this season.',
    caption_ne: 'बागचौर–९, बथान गाउँमा सुन्तलासँगै व्यावसायिक किवी खेतीको विस्तार',
    caption_en: 'Fresh kiwi fruit representing the expanding orchards of Bagchaur–9, Bathan, Salyan.',
    img: 'https://images.unsplash.com/photo-1585059895524-72359e06133a?w=1200&q=85',
    gallery: [],
    body_ne: [
      'बथान (सल्यान): सुन्तलाका लागि चिनिएको सल्यानको बागचौर नगरपालिका–९ को बथान गाउँ पछिल्लो समय किवी खेतीतर्फ आकर्षित भएको छ। परम्परागत रूपमा मकै र गहुँ खेती गरिने बारी किवीका बगैँचामा परिणत हुन थालेका छन्। गाउँमा सुन्तला र किवीसँगै कागती खेती पनि हुन्छ।',
      'सुरुमा परीक्षणका रूपमा रोपिएका किवीका एक–दुई बोटले राम्रो फल दिएपछि किसानको आकर्षण बढेको हो। किवी खेतीको सम्भावना देखेर कृषि विकास कार्यालयले बथानलाई किवी पकेट क्षेत्र घोषणा गरेको छ। पोल, बिरुवा, खाडल खन्ने खर्च, सिँचाइका लागि पानीका ड्रम र पाइप तथा मल ओसार्ने ठेलासम्ममा ५० प्रतिशत अनुदान उपलब्ध भएपछि गाउँभर किवी खेती फैलिएको हो। अहिले स्थानीय सहकारीमार्फत २५० भन्दा बढी किसान सुन्तला र किवीको व्यावसायिक खेतीमा जोडिएका छन्।',
      'किवीको बोटले रोपेको दुईदेखि तीन वर्षमै फल दिन थाल्छ र २० वर्षभन्दा बढी समयसम्म उत्पादन दिन्छ। सुरुमा नयाँ फल बिक्ला कि नबिक्ला भन्ने अन्योलमा रहेका किसान अहिले बजारप्रति ढुक्क हुन थालेका छन्। खरिदका लागि व्यापारी आफैँ गाडी लिएर गाउँमै आइपुग्छन्। यस सिजनमा मात्र बथानबाट करिब १०० क्विन्टल किवी बिक्री भइसकेको छ।',
      'सुरुका वर्षमा प्रतिकिलो २०० देखि २५० रुपैयाँमा बिक्ने किवी उत्पादन बढेसँगै अहिले मुख्य सिजनमा १२० रुपैयाँसम्म र अन्य समयमा १५० देखि २०० रुपैयाँसम्ममा बिक्ने गरेको छ। भाउ घट्दै जाँदा भण्डारण, ग्रेडिङ र प्रशोधनको आवश्यकता बढ्न सक्ने देखिन्छ।',
      'भौगोलिक विविधताका कारण गाउँको तल्लो भेगमा सुन्तला, बीचमा किवी र माथिल्लो लेकाली भेगमा स्याउ खेती गरिन्छ। किसानले किवीका बोटमुनि आलु लगाएर एउटै बारीबाट दोहोरो आम्दानी पनि लिने गरेका छन्। एउटै गाउँमा विभिन्न फलफूल फल्ने भएकाले बथानमा कृषि पर्यटनको सम्भावना पनि देखिन्छ।',
      'सम्भावना धेरै भए पनि पूर्वाधारको समस्या कायमै छ। बथानमै जन्मे–हुर्केका व्यवसायी तथा किसान दीपक शर्माका अनुसार गाउँमा वाइफाई इन्टरनेट भए पनि मोबाइल फोन र डाटा राम्रोसँग चल्दैन। मोबाइल नेटवर्कका लागि अझै डाँडातिर जानुपर्छ। बिजुली पुगे पनि कतिबेला जाने र कतिबेला आउने भन्ने टुङ्गो हुँदैन। भरपर्दो नेटवर्क र नियमित बिजुली उपलब्ध भए किसानलाई बजार भाउ बुझ्न, व्यापारीसँग सम्पर्क गर्न र आफ्नो उत्पादन चिनाउन सहज हुने देखिन्छ।',
    ].join('\n\n'),
    body_en: [
      'Bathan (Salyan): Known traditionally for its oranges, Bathan village in Bagchaur Municipality–9 of Salyan has increasingly turned toward kiwi farming. Fields that once grew maize and wheat are steadily transforming into thriving kiwi orchards alongside oranges and lemons.',
      'Farmer interest surged after a few trial kiwi vines bore strong yields. Recognizing the potential, the Agriculture Development Office declared Bathan a Kiwi Pocket Area. With a 50 percent subsidy covering trellis poles, saplings, pit-digging costs, irrigation drums and pipes, and compost wheelbarrows, kiwi farming spread across the village. More than 250 farmers are now engaged in commercial orange and kiwi cultivation through the local cooperative.',
      'Kiwi vines begin fruiting within two to three years of planting and remain productive for over 20 years. Farmers who were initially unsure whether the new fruit would sell are now confident in the market: traders drive directly into the village to buy the harvest. Roughly 100 quintals of kiwi have already been sold from Bathan this season alone.',
      'While kiwi fetched Rs. 200–250 per kg in earlier years, rising supply has brought peak-season rates down to around Rs. 120/kg and off-peak prices to Rs. 150–200/kg—highlighting a growing need for cold storage, grading, and local processing.',
      'Thanks to its altitude diversity, Bathan grows oranges in the lower belt, kiwi in the mid-zone, and apples in the upper highlands. Farmers also intercrop potatoes beneath kiwi vines for dual income from the same land—pointing toward strong agro-tourism potential.',
      'Yet infrastructure gaps persist. According to local entrepreneur and farmer Dipak Sharma, who was born and raised in Bathan, although Wi-Fi internet exists in the village, mobile voice and cellular data remain weak—forcing residents to climb hillsides for signal. Electricity supply is likewise irregular. Reliable telecom networks and steady power would help farmers check market prices, coordinate directly with buyers, and promote their produce.',
    ].join('\n\n'),
    sort_order: 1,
  },
  {
    slug: 'timur-guide',
    cat: 'harvest',
    featured: 0,
    studio_bg: 0,
    date_label: '2083 Mangsir 05',
    read_time_ne: '६ मिनेट पढाइ',
    read_time_en: '6 min read',
    tag_ne: 'विशेष लेख',
    tag_en: 'Featured Guide',
    title_ne: 'टिमुरबारे जान्नैपर्ने कुरा: उपयोग, बजार र किसानका लागि सम्भावना',
    title_en: 'What You Need to Know About Timur: Uses, Market & Potential for Farmers',
    excerpt_ne: 'सल्यानमा २० वर्षको प्रत्यक्ष कारोबार अनुभवका आधारमा टिमुर (Zanthoxylum armatum) को उपयोग, बजार मूल्य र किसानका लागि सम्भावनाबारे सरल जानकारी।',
    excerpt_en: 'A simple field guide to Timur (Zanthoxylum armatum): where it grows, culinary & traditional uses, market prices, and opportunities for Salyan farmers.',
    caption_ne: 'बागचौर, सल्यानमा हाँगामै पाकेको रातो टिमुर (Zanthoxylum armatum)',
    caption_en: 'Mature red Timur berries (Zanthoxylum armatum) on a thorny branch in Bagchaur, Salyan.',
    img: '/images/timur-fresh-branch.jpg',
    gallery: [
      { url: '/images/timur-dried-dish.jpg', captionNe: 'सफा र सुकाइएको ग्रेड–ए टिमुर', captionEn: 'Cleaned & Dried Grade-A Timur' },
    ],
    body_ne: [
      'अचारमा टिमुर हालेपछि जिब्रो झमझम गर्ने स्वाद धेरैलाई थाहा छ। तर टिमुर के हो, कहाँ पाइन्छ, कति कामको छ र किसानका लागि यसमा कस्तो सम्भावना छ, यी कुरा धेरैलाई थाहा हुँदैन। सल्यानमा बीस वर्षदेखि कृषि उपज र जडीबुटीको कारोबार गर्दै आउँदा मैले टिमुरलाई नजिकबाट देखेको छु। त्यही अनुभव र उपलब्ध तथ्यका आधारमा यहाँ टिमुरबारे सरल भाषामा जानकारी बाँडेको छु।',
      '## टिमुर के हो र कहाँ पाइन्छ?',
      'टिमुर (Zanthoxylum armatum) काँडेदार, सुगन्धित झाडी वा सानो रूख हो, जुन सामान्यतया ३ मिटरसम्म अग्लो हुन्छ। यसको पात र फल दुवैमा तीव्र गन्ध हुन्छ। फल सानो र गोलो हुन्छ, पाकेपछि रातो हुन्छ र पूर्ण परिपक्व भएपछि फुट्छ। स्वाद पिरो हुन्छ र जिब्रो झमझमाउँछ।',
      'टिमुर नेपालको पूर्वदेखि पश्चिमसम्मका पहाडी भेगमा करिब १,००० देखि २,५०० मिटर उचाइमा प्राकृतिक रूपमा पाइन्छ। प्रायः यो बारीको डिल र सिमानामा उम्रिन्छ। मध्यपश्चिमी पहाडमा यो प्रशस्त पाइन्छ, र हाम्रो सल्यानजस्ता जिल्लामा टिमुरको उत्पादन र व्यापारले स्थानीय अर्थतन्त्रमा योगदान पुर्‍याएको छ। फल सामान्यतया असोजदेखि पुससम्म सङ्कलन गरिन्छ, र व्यापारका लागि मुख्यतः फल नै प्रयोग हुन्छ।',
      '## टिमुरको उपयोग',
      'हाम्रो भान्सामा टिमुर अचार, तरकारी र मासुका परिकारमा मसलाका रूपमा प्रयोग हुन्छ, र यसको मुख्य प्रयोग यही हो। आयुर्वेदिक पद्धतिमा यसको फल टाउको दुखाइ र दाँत दुखाइमा प्रयोग गरिएको उल्लेख छ, र यसलाई कीटनाशकका रूपमा पनि प्रयोग गरिन्छ। फलबाट निकालिने सुगन्धित तेल औषधिजन्य उत्पादन, सुगन्धित पदार्थ, सौन्दर्य प्रसाधन र सरसफाइका सामानमा प्रयोग हुन्छ। यी परम्परागत प्रयोग हुन्, पक्का उपचार होइनन्। स्वास्थ्यका लागि प्रयोग गर्नुअघि योग्य वैद्य वा चिकित्सकसँग सल्लाह लिनुहोला।',
      '## टिमुरको बजार',
      'टिमुर नेपालका महत्त्वपूर्ण व्यावसायिक जडीबुटीमध्ये एक हो। सन् २०२२ को एक अनुसन्धानले नेपालबाट वार्षिक करिब १,४०० देखि १,७०० मेट्रिक टन कच्चा टिमुर निर्यात हुने अनुमान गरेको छ, र धेरैजसो फल कच्चा वा सुकाइएको रूपमै बाहिर जान्छ। सोही अनुसन्धानमा टिमुरको आवश्यक तेलको अन्तर्राष्ट्रिय मूल्य प्रतिकिलो करिब अमेरिकी डलर ११० देखि १३० उल्लेख छ। एउटा व्यापारीका रूपमा मेरो पाठ सरल छ: जसले उपजलाई सफा गर्छ, सुकाउँछ, ग्रेडिङ र प्रशोधन गर्छ, मूल्य उसैसँग धेरै रहन्छ। कच्चा फल मात्र गाउँबाट बाहिर पठायौँ भने नाफा पनि सँगै बाहिर जान्छ।',
      'भाउ गुणस्तर, सुकाउने तरिका र बीउसहित वा बीउरहित हुनेमा भर पर्छ। एसिया नेटवर्क फर सस्टेनेबल एग्रिकल्चर एन्ड बायोरिसोर्सेस (ANSAB) को जुन २०२६ को मूल्यसूचीमा राम्रो गुणस्तरको सुकेको टिमुर काठमाडौँमा प्रतिकिलो करिब रु. ९७५ र नेपालगन्जमा रु. ६४० सङ्केतात्मक मूल्यमा देखिएको थियो। यो आजको भाउ होइन, केवल सङ्केत हो।',
      '## किसानका लागि सम्भावना',
      'हाल धेरै ठाउँमा टिमुर प्राकृतिक वनबाट सङ्कलन गरिन्छ, त्यसैले अत्यधिक वा अव्यवस्थित सङ्कलनले प्राकृतिक पुनरुत्पादनमा दबाब पार्न सक्छ। यसको समाधान व्यावसायिक खेती बढाउने, गुणस्तरीय बिरुवा उत्पादन गर्ने, उपयुक्त समयमा फल सङ्कलन गर्ने र दिगो सङ्कलन प्रणाली बनाउने हो। यसले किसानलाई आम्दानी दिन्छ र वनमाथिको दबाब पनि घटाउँछ।',
      'टिमुरका काँडा र तीव्र गन्धका कारण केही वन्यजन्तुले यसलाई कोमल बालीजस्तो रुचाउँदैनन् होला भन्ने सम्भावना छ। त्यसैले बाँदर र बँदेलले बाली बिगार्ने ठाउँमा यो एउटा विकल्प बन्न सक्छ भन्ने चर्चा छ। तर यो कति प्रभावकारी छ भन्ने अझै मापन भएको छैन, त्यसैले टिमुरलाई एकमात्र समाधान नठानी अन्य बाली सुरक्षाका उपायसँगै अपनाउनु राम्रो हुन्छ।',
      '## किसान दाजुभाइ-दिदीबहिनीलाई मेरो सन्देश',
      'पाकेपछि मात्र टिप्नुहोस्, किनकि त्यसबेला सुगन्ध र भाउ दुवै राम्रो हुन्छ। राम्ररी सफा गरेर सुकाउनुहोस्, किनकि चिस्यान र फोहोरले भाउ घटाउँछ। वनको पनि रक्षा गरौँ, किनकि जङ्गलबाट अत्यधिक सङ्कलनले पुनरुत्पादनमा दबाब पर्छ। रोपौँ र दिगो तरिकाले सङ्कलन गरौँ। साथै, के रोपेँ, कति कमाएँ, जनावरले कति क्षति गर्‍यो, सबै लेखेर राखौँ।',
      'मेरो कामको अनुभवमा विश्वास स्वच्छ तौल, पारदर्शी मूल्य, समयमै भुक्तानी र निष्पक्ष ग्रेडिङबाट बन्छ। राम्रो टिमुर उब्जाउने किसानले ठ्याक्कै त्यही पाउनुपर्छ। सानो दानाले ठूलो परिवर्तन ल्याउन सक्छ, तर किसानले आफ्नो मेहनतको उचित प्रतिफल पाउँदा मात्र।',
    ].join('\n\n'),
    body_en: [
      'Many of us know the signature tongue-tingling spark that Timur adds to pickles (achaar). Yet few know what Timur truly is, where it grows, how versatile it is, and what opportunities it holds for rural farmers. Over twenty years of trading agricultural produce and herbs in Salyan, I have worked closely with Timur from harvest to market—here is a straightforward guide built on that experience and available facts.',
      '## What Is Timur and Where Does It Grow?',
      'Timur (Zanthoxylum armatum) is a thorny, aromatic shrub or small tree that typically grows up to 3 meters tall. Both its leaves and fruits carry a strong, unmistakable fragrance. The berries are small and round, turning red as they ripen and splitting open at full maturity—delivering a spicy, citrusy, tongue-tingling flavor.',
      'Across Nepal’s mid-hills from east to west, Timur grows naturally at elevations of roughly 1,000 to 2,500 meters, often thriving along farm edges and terrace borders.',
      '## Uses of Timur',
      'In Nepali kitchens, Timur is primarily prized as a spice for pickles (achaar), curries, and meat dishes. In traditional Ayurvedic practice, its fruit has been cited for relief in headaches and toothaches, and it is also used as a natural insect repellent. Essential oil distilled from the fruit is used in pharmaceuticals, fragrances, cosmetics, and hygiene products.',
      '## The Timur Market',
      'A 2022 study estimated annual exports of roughly 1,400 to 1,700 metric tons of raw Timur, with international essential oil prices cited around USD 110–130/kg. ANSAB’s June 2026 bulletin listed indicative rates at ~Rs. 975/kg (Kathmandu) and ~Rs. 640/kg (Nepalgunj). Indicative only, not today’s live price.',
      '## Potential for Farmers',
      'Expanding commercial cultivation, producing quality seedlings, harvesting at peak maturity, and establishing regulated collection boost farmer incomes while easing pressure on wild forests.',
      '## My Message to Fellow Farmers',
      'Harvest only when ripe, clean and dry thoroughly, protect wild forests through sustainable planting, and keep records of yield and income. Trust is built on honest weighing, transparent pricing, timely payments, and fair grading.',
    ].join('\n\n'),
    sort_order: 2,
  },
  {
    slug: 'salyani-ginger-guide',
    cat: 'harvest',
    featured: 0,
    studio_bg: 0,
    date_label: 'Dec 29, 2026',
    read_time_ne: '४ मिनेट पढाइ',
    read_time_en: '4 min read',
    tag_ne: 'अदुवा खेती र बजार',
    tag_en: 'Ginger Guide',
    title_ne: 'सल्यानी अदुवा (Aduwa): खेती, भण्डारण र किसानका लागि बजार सम्भावना',
    title_en: 'Salyani Ginger (Aduwa): Cultivation, Storage & Market Potential',
    excerpt_ne: 'सल्यानको पहाडी माटोमा फल्ने रसिलो र सुगन्धित अदुवा स्थानीय किसानहरूको प्रमुख नगदे बाली हो — उचित ग्रेडिङ र भण्डारणबाट अझ राम्रो मूल्य पाउने उपाय।',
    excerpt_en: 'Aromatic hill ginger (Aduwa) is a cornerstone cash crop in Salyan — learn how cleaning, grading, and smart storage raise farmer earnings.',
    caption_ne: 'सल्यानको ताजा अर्गानिक अदुवा (Zingiber officinale)',
    caption_en: 'Fresh organic ginger root grown in Salyan mid-hills.',
    img: 'https://images.unsplash.com/photo-1630623093145-f606591c2546?w=1200&q=85',
    gallery: [],
    body_ne: [
      'सल्यान जिल्लाका किसानहरूको मुख्य नगदे बालीमध्ये अदुवा (Zingiber officinale) एक हो। पहाडी भिरालो जग्गा, अर्गानिक मल र अनुकूल हावापानीका कारण सल्यानी अदुवा स्वाद, रस र सुगन्धमा उत्कृष्ट मानिन्छ।',
      '## खेती र संकलनको सही समय',
      'सामान्यतया चैत–वैशाखमा रोपिएको अदुवा मंसिर–पुसदेखि खन्न तयार हुन्छ। परिपक्व भएपछि खनिएको अदुवामा चिस्यान सन्तुलित हुन्छ, रेशा कम हुन्छ र लामो समय भण्डारण गर्न सकिन्छ।',
      '## सरसफाइ, ग्रेडिङ र भण्डारण',
      'माटो राम्रोसँग सफा नगरी बजार पठाउँदा अदुवाको मूल्य घट्छ। खनिसकेपछि माटो झारेर हावादार छायाँमा सुकाउने, ठूला–साना गाँठा छुट्याएर ग्रेडिङ गर्ने र ओस नआउने खाल्डो वा सुक्खा गोदाममा राख्ने गर्नाले मूल्य र गुणस्तर दुवै जोगिन्छ।',
      '## बजार र सुठो प्रशोधनको सम्भावना',
      'ताजा अदुवाको भाउ सिजनअनुसार घटबढ हुन्छ। दाङ, नेपालगञ्ज, बुटवल र काठमाडौंसम्म थोक आपूर्तिसँगै सफा गरेर सुठो (सुकेको अदुवा) र अदुवा पाउडर बनाउने हो भने किसान र स्थानीय व्यापारी दुवैले थप आम्दानी लिन सक्छन्।',
    ].join('\n\n'),
    body_en: [
      'Ginger (Aduwa / Zingiber officinale) is one of Salyan’s most reliable cash crops. Rich hillside soil, organic compost, and favorable mid-hill climate give Salyani ginger bold aroma, strong pungency, and lasting shelf life.',
      '## Cultivation & Harvest Timing',
      'Typically planted in Chaitra–Baisakh (March–May), ginger matures for harvest from Mangsir–Poush (November–January). Harvesting at full maturity ensures balanced moisture, tender fiber, and better storage endurance.',
      '## Cleaning, Grading & Storage',
      'Removing soil carefully, air-drying in shaded ventilated racks, sorting rhizomes by size, and storing in dry cool pits preserves freshness and protects farm-gate rates.',
      '## Market & Value Addition',
      'Fresh ginger rates fluctuate during peak harvest. Alongside wholesale dispatch to Dang, Nepalgunj, Butwal, and Kathmandu, drying into Sutho (dry ginger) and ginger powder lets rural growers capture greater value year-round.',
    ].join('\n\n'),
    sort_order: 3,
  },
  {
    slug: 'salyani-lemon-guide',
    cat: 'harvest',
    featured: 0,
    studio_bg: 0,
    date_label: 'Dec 29, 2026',
    read_time_ne: '३ मिनेट पढाइ',
    read_time_en: '3 min read',
    tag_ne: 'कागती खेती',
    tag_en: 'Lemon Farming',
    title_ne: 'कागती (Kagati) खेती: सल्यानका किसानका लागि दिगो आम्दानीको स्रोत',
    title_en: 'Lemon (Kagati) Farming: A Sustainable Income Stream for Salyan Farmers',
    excerpt_ne: 'बागचौर–९, बथान र आसपासका पहाडी गाउँहरूमा सुन्तला र किवीसँगै कागती खेती विस्तार हुँदैछ — वर्षभरि माग रहने र कम हेरचाहमै राम्रो प्रतिफल दिने बाली।',
    excerpt_en: 'Alongside oranges and kiwi in Bagchaur–9, Bathan, lemon (Kagati) offers steady year-round demand and dependable returns with manageable upkeep.',
    caption_ne: 'पहाडी बगैँचामा फलेको ताजा रसिलो कागती (Kagati)',
    caption_en: 'Fresh sunlit yellow lemons thriving in hillside orchards.',
    img: 'https://images.unsplash.com/photo-1432457990754-c8b5f21448de?w=1200&q=85',
    gallery: [],
    body_ne: [
      'सल्यानको बागचौर–९, बथानजस्ता पहाडी गाउँहरूमा सुन्तला र किवीसँगै कागती (Kagati) खेती पनि लोकप्रिय बन्दै गएको छ। नेपाली भान्सा, अचार, होटल र पेय पदार्थमा वर्षभरि माग रहने भएकाले कागती किसानका लागि भरपर्दो आम्दानीको स्रोत बनेको छ।',
      '## कागती खेतीका फाइदा',
      'किवी र सुन्तलाको तुलनामा कागती कम लागत र सामान्य हेरचाहमै हुर्किन्छ। राम्रो सिँचाइ, कम्पोस्ट मल र समयमै काँटछाँट गरेमा बोटले लामो समयसम्म निरन्तर उत्पादन दिन्छ। बारीको डिल र खाली पाखामा समेत कागती रोप्न सकिन्छ।',
      '## बजार र मूल्य संरक्षण',
      'असोज–मंसिरमा उत्पादन धेरै हुँदा भाउ केही कम हुन्छ, तर चैत–असारको गर्मी सिजनमा कागतीको माग र मूल्य दुवै उच्च रहन्छ। स्थानीय बजारसँगै नेपालगञ्ज, दाङ र काठमाडौंका थोक बजारसम्म ग्रेडिङ गरेर पठाउँदा र रस/अचार प्रशोधन गर्दा किसानले वर्षभरि राम्रो लाभ उठाउन सक्छन्।',
    ].join('\n\n'),
    body_en: [
      'In hilly villages such as Bagchaur–9, Bathan in Salyan, lemon (Kagati) cultivation is steadily expanding alongside oranges and kiwi. With year-round demand across Nepali kitchens, pickles, restaurants, and fresh beverages, Kagati provides dependable household income.',
      '## Advantages of Growing Kagati',
      'Compared to many orchard crops, lemon trees require modest capital and straightforward care. With basic irrigation, organic compost, and periodic pruning, trees produce consistently for many years—even along field borders and sloped terraces.',
      '## Market & Year-Round Value',
      'While peak autumn supply brings softer prices, summer demand from Chaitra to Asar pushes Kagati rates noticeably higher. Grading shipments for Dang, Nepalgunj, and Kathmandu—and processing surplus into juice or pickle—helps farmers protect income all year.',
    ].join('\n\n'),
    sort_order: 4,
  },
];

const REMOVED_SLUGS = [
  'farmer-grading-workshop',
  'expanded-cargo-schedule',
  'wholesale-rate-bulletin',
  'timur-harvest-2083',
];

function syncSeedArticles() {
  const now = new Date().toISOString();

  // Remove the 3 filler notices & duplicate Timur harvest notice if present
  const delStmt = db.prepare('DELETE FROM blog_articles WHERE slug = ?');
  for (const oldSlug of REMOVED_SLUGS) {
    delStmt.run(oldSlug);
  }

  // Ensure the 4 core real crop guides exist with consistent top-2 order (Kiwi, Timur)
  const existsStmt = db.prepare('SELECT id FROM blog_articles WHERE slug = ?');
  const ins = db.prepare(`
    INSERT INTO blog_articles (
      slug, cat, featured, studio_bg, date_label, read_time_ne, read_time_en,
      tag_ne, tag_en, title_ne, title_en, excerpt_ne, excerpt_en,
      caption_ne, caption_en, img, gallery_json, body_ne, body_en,
      published, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);
  for (const a of SEED_ARTICLES) {
    if (!existsStmt.get(a.slug)) {
      ins.run(
        a.slug, a.cat, a.featured, a.studio_bg, a.date_label, a.read_time_ne, a.read_time_en,
        a.tag_ne, a.tag_en, a.title_ne, a.title_en, a.excerpt_ne, a.excerpt_en,
        a.caption_ne, a.caption_en, a.img, JSON.stringify(a.gallery || []), a.body_ne, a.body_en,
        a.sort_order, now,
      );
    }
  }
}

syncSeedArticles();

const slugify = (raw) =>
  String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `post-${Date.now()}`;

const formatArticle = (row) => {
  if (!row) return null;
  let gallery = [];
  try { gallery = JSON.parse(row.gallery_json || '[]'); } catch { gallery = []; }
  return {
    id: row.id,
    slug: row.slug,
    cat: row.cat,
    featured: Boolean(row.featured),
    studioBg: Boolean(row.studio_bg),
    date: row.date_label,
    readTimeNe: row.read_time_ne,
    readTimeEn: row.read_time_en,
    tagNe: row.tag_ne,
    tagEn: row.tag_en,
    titleNe: row.title_ne,
    titleEn: row.title_en,
    excerptNe: row.excerpt_ne,
    excerptEn: row.excerpt_en,
    captionNe: row.caption_ne,
    captionEn: row.caption_en,
    img: row.img,
    publicImg: row.img,
    gallery: Array.isArray(gallery) ? gallery : [],
    bodyNe: row.body_ne,
    bodyEn: row.body_en,
    published: Boolean(row.published),
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  };
};

const getBlogArticles = ({ cat, includeUnpublished = false } = {}) => {
  let sql = 'SELECT * FROM blog_articles';
  const params = [];
  const where = [];
  if (!includeUnpublished) where.push('published = 1');
  if (cat && cat !== 'all') { where.push('cat = ?'); params.push(cat); }
  if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
  sql += ' ORDER BY featured DESC, sort_order ASC, id DESC';
  return db.prepare(sql).all(...params).map(formatArticle);
};

const getBlogArticleBySlug = (slug) =>
  formatArticle(db.prepare('SELECT * FROM blog_articles WHERE slug = ? LIMIT 1').get(String(slug || '').toLowerCase()));

const getBlogArticleById = (id) =>
  formatArticle(db.prepare('SELECT * FROM blog_articles WHERE id = ? LIMIT 1').get(Number(id)));

const createBlogArticle = (d) => {
  const now = new Date().toISOString();
  let slug = slugify(d.slug || d.titleEn || d.titleNe);
  if (db.prepare('SELECT id FROM blog_articles WHERE slug = ?').get(slug)) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }
  if (d.featured) db.prepare('UPDATE blog_articles SET featured = 0').run();
  const gallery = Array.isArray(d.gallery) ? d.gallery : [];
  const info = db.prepare(`
    INSERT INTO blog_articles (
      slug, cat, featured, studio_bg, date_label, read_time_ne, read_time_en,
      tag_ne, tag_en, title_ne, title_en, excerpt_ne, excerpt_en,
      caption_ne, caption_en, img, gallery_json, body_ne, body_en,
      published, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    slug,
    ['harvest', 'events', 'notices'].includes(d.cat) ? d.cat : 'harvest',
    d.featured ? 1 : 0,
    d.studioBg ? 1 : 0,
    String(d.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })),
    String(d.readTimeNe || '३ मिनेट पढाइ'),
    String(d.readTimeEn || '3 min read'),
    String(d.tagNe || ''),
    String(d.tagEn || ''),
    String(d.titleNe || d.titleEn || 'Untitled Article').trim(),
    String(d.titleEn || d.titleNe || 'Untitled Article').trim(),
    String(d.excerptNe || ''),
    String(d.excerptEn || ''),
    String(d.captionNe || ''),
    String(d.captionEn || ''),
    String(d.img || '/images/timur-fresh-branch.jpg').trim(),
    JSON.stringify(gallery),
    String(d.bodyNe || ''),
    String(d.bodyEn || ''),
    d.published === false ? 0 : 1,
    Number(d.sortOrder || 0),
    now,
  );
  return getBlogArticleById(info.lastInsertRowid);
};

const updateBlogArticle = (id, d) => {
  const existing = db.prepare('SELECT * FROM blog_articles WHERE id = ?').get(Number(id));
  if (!existing) return null;
  if (d.featured === true || d.featured === 1) {
    db.prepare('UPDATE blog_articles SET featured = 0 WHERE id != ?').run(Number(id));
  }
  const nextSlug = d.slug !== undefined && String(d.slug).trim() ? slugify(d.slug) : existing.slug;
  const nextGallery = Array.isArray(d.gallery) ? JSON.stringify(d.gallery) : existing.gallery_json;

  db.prepare(`
    UPDATE blog_articles SET
      slug = ?, cat = ?, featured = ?, studio_bg = ?,
      date_label = ?, read_time_ne = ?, read_time_en = ?,
      tag_ne = ?, tag_en = ?, title_ne = ?, title_en = ?,
      excerpt_ne = ?, excerpt_en = ?, caption_ne = ?, caption_en = ?,
      img = ?, gallery_json = ?, body_ne = ?, body_en = ?,
      published = ?, sort_order = ?, updated_at = ?
    WHERE id = ?
  `).run(
    nextSlug,
    ['harvest', 'events', 'notices'].includes(d.cat) ? d.cat : existing.cat,
    d.featured !== undefined ? (d.featured ? 1 : 0) : existing.featured,
    d.studioBg !== undefined ? (d.studioBg ? 1 : 0) : existing.studio_bg,
    d.date !== undefined ? String(d.date) : existing.date_label,
    d.readTimeNe !== undefined ? String(d.readTimeNe) : existing.read_time_ne,
    d.readTimeEn !== undefined ? String(d.readTimeEn) : existing.read_time_en,
    d.tagNe !== undefined ? String(d.tagNe) : existing.tag_ne,
    d.tagEn !== undefined ? String(d.tagEn) : existing.tag_en,
    d.titleNe !== undefined ? String(d.titleNe) : existing.title_ne,
    d.titleEn !== undefined ? String(d.titleEn) : existing.title_en,
    d.excerptNe !== undefined ? String(d.excerptNe) : existing.excerpt_ne,
    d.excerptEn !== undefined ? String(d.excerptEn) : existing.excerpt_en,
    d.captionNe !== undefined ? String(d.captionNe) : existing.caption_ne,
    d.captionEn !== undefined ? String(d.captionEn) : existing.caption_en,
    d.img !== undefined ? String(d.img).trim() : existing.img,
    nextGallery,
    d.bodyNe !== undefined ? String(d.bodyNe) : existing.body_ne,
    d.bodyEn !== undefined ? String(d.bodyEn) : existing.body_en,
    d.published !== undefined ? (d.published ? 1 : 0) : existing.published,
    d.sortOrder !== undefined ? Number(d.sortOrder) : existing.sort_order,
    new Date().toISOString(),
    Number(id),
  );
  return getBlogArticleById(id);
};

const deleteBlogArticle = (id) =>
  db.prepare('DELETE FROM blog_articles WHERE id = ?').run(Number(id)).changes > 0;

module.exports = {
  getBlogArticles,
  getBlogArticleBySlug,
  getBlogArticleById,
  createBlogArticle,
  updateBlogArticle,
  deleteBlogArticle,
};
