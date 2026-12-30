-- Migration 0006: Update real verified images & add Kiwi, Kagati, Aalu to web_products
-- Safe & idempotent: never touches existing VAT tables.

-- Ensure the 7 curated homepage crops are highlighted with verified local images
UPDATE web_products SET highlight = 0 WHERE id IN (1, 6, 7, 8, 9);

UPDATE web_products
SET img = '/images/timur-showcase.jpg',
    images_json = '["/images/timur-showcase.jpg","/images/timur-fresh-branch.jpg","/images/timur-dried-dish.jpg"]',
    highlight = 1,
    updated_at = datetime('now')
WHERE id = 2;

UPDATE web_products
SET img = '/images/product-aduwa.jpg',
    images_json = '["/images/product-aduwa.jpg"]',
    highlight = 1,
    updated_at = datetime('now')
WHERE id = 3;

UPDATE web_products
SET img = '/images/product-bhango.jpg',
    images_json = '["/images/product-bhango.jpg"]',
    highlight = 1,
    updated_at = datetime('now')
WHERE id = 4;

UPDATE web_products
SET img = '/images/product-lasun.jpg',
    images_json = '["/images/product-lasun.jpg"]',
    highlight = 1,
    updated_at = datetime('now')
WHERE id = 5;

-- Add Kiwi, Kagati, and Aalu (idempotent via fixed IDs 10, 11, 12)
INSERT OR IGNORE INTO web_products (
  id, sku, nameEn, nameNe, subEn, subNe, descEn, descNe,
  category_id, supplier_id, price, mrp, stock, unit, img, highlight, href,
  origin, rating, review_count, delivery_note, warranty_badge,
  images_json, variants_json, highlights_json, specs_json, overview_en, overview_ne, updated_at
) VALUES (
  10, 'DTS-KWI-010', 'Bathan Kiwi', 'किवी', 'Fresh Kiwi', 'ताजा किवी',
  'Freshly harvested kiwi from Bagchaur–9, Bathan orchards in Salyan. Sweet-tangy flavor, rich in vitamin C, sorted and packed for retail & wholesale.',
  'सल्यानको बागचौर–९, बथानका बगैँचामा फलेको ताजा किवी। भिटामिन सीले भरिपूर्ण, खुद्रा र थोक अर्डरका लागि ग्रेडिङ गरी उपलब्ध।',
  2, 1, 180, 220, 250, 'kg', '/images/product-kiwi.jpg', 1, '#kiwi',
  'Bathan, Bagchaur-9, Salyan', 4.9, 12,
  'Dispatched fresh in ventilated crates across Salyan, Dang, Butwal & Kathmandu.',
  'Farm-Fresh Orchard Grade',
  '["/images/product-kiwi.jpg"]',
  '[{"label":"1 kg","price":180,"stockNote":"Retail Pack"},{"label":"5 kg","price":850,"stockNote":"Family Crate"},{"label":"20 kg","price":3200,"stockNote":"Wholesale Box"}]',
  '[{"icon":"🥝","label":"Origin","value":"Bathan, Salyan"},{"icon":"✓","label":"Grading","value":"Hand-Sorted"},{"icon":"🚚","label":"Supply","value":"Retail & Bulk"}]',
  '[{"label":"Variety","value":"Green Hayward Kiwi"},{"label":"Harvest Area","value":"Bagchaur-9, Bathan, Salyan"},{"label":"Packaging","value":"1 kg, 5 kg & 20 kg crates"}]',
  'Grown in the fertile mid-hill pocket of Bathan alongside oranges, our kiwi is harvested at peak ripeness and carefully graded to ensure consistent sweetness and shelf life.',
  'सल्यानको बथान किवी पकेट क्षेत्रमा सुन्तलासँगै व्यावसायिक रूपमा उत्पादित ताजा किवी। उचित समयमा टिपेर ग्रेडिङ गरिएको उच्च गुणस्तरीय फल।',
  datetime('now')
);

INSERT OR IGNORE INTO web_products (
  id, sku, nameEn, nameNe, subEn, subNe, descEn, descNe,
  category_id, supplier_id, price, mrp, stock, unit, img, highlight, href,
  origin, rating, review_count, delivery_note, warranty_badge,
  images_json, variants_json, highlights_json, specs_json, overview_en, overview_ne, updated_at
) VALUES (
  11, 'DTS-KGT-011', 'Fresh Salyani Lemon (Kagati)', 'कागती', 'Fresh Lemon', 'ताजा कागती',
  'Juicy, aromatic local Salyani kagati (lemon) picked directly from Bagchaur hillside farms. Naturally grown with zero synthetic wax.',
  'बागचौर, सल्यानका पहाडी बारीबाट सिधै संकलित रसदार र सुगन्धित स्थानीय कागती। प्राकृतिक रूपमा उत्पादित, खुद्रा र थोक उपलब्ध।',
  2, 1, 160, 190, 300, 'kg', '/images/product-kagati.jpg', 1, '#kagati',
  'Bagchaur-9, Salyan', 4.8, 9,
  'Fast dispatch in breathable sacks for hotels, kitchens, and wholesale markets.',
  '100% Natural Citrus',
  '["/images/product-kagati.jpg"]',
  '[{"label":"1 kg","price":160,"stockNote":"Standard"},{"label":"5 kg","price":750,"stockNote":"Kitchen Pack"},{"label":"25 kg","price":3500,"stockNote":"Wholesale Sack"}]',
  '[{"icon":"🍋","label":"Juice","value":"High Acidity & Aroma"},{"icon":"🌿","label":"Grown","value":"Naturally Farmed"},{"icon":"📦","label":"Order","value":"Bulk & Retail"}]',
  '[{"label":"Type","value":"Local Hillside Kagati"},{"label":"Origin","value":"Bagchaur, Salyan"},{"label":"Packaging","value":"1 kg, 5 kg & 25 kg"}]',
  'Salyani kagati is prized across Nepal for its strong natural citrus aroma, thin skin, and abundant juice—ideal for households, restaurants, and pickle makers.',
  'तीव्र सुगन्ध, पातलो बोक्रा र प्रशस्त रसका लागि परिचित सल्यानी स्थानीय कागती। भान्सा, होटल तथा अचार उद्योगका लागि उपयुक्त।',
  datetime('now')
);

INSERT OR IGNORE INTO web_products (
  id, sku, nameEn, nameNe, subEn, subNe, descEn, descNe,
  category_id, supplier_id, price, mrp, stock, unit, img, highlight, href,
  origin, rating, review_count, delivery_note, warranty_badge,
  images_json, variants_json, highlights_json, specs_json, overview_en, overview_ne, updated_at
) VALUES (
  12, 'DTS-ALU-012', 'Pahadi Potato (Aalu)', 'आलु', 'Hill Potato', 'पहाडी आलु',
  'Clean, firm mountain potatoes (Pahadi Aalu) grown in the cool hills of Salyan & Bathan. Rich taste, dry texture, ideal for everyday cooking and bulk supply.',
  'सल्यान र बथानका चिसो पहाडी बारीमा फलेको स्वादिलो पहाडी आलु। सफा, ठोस र लामो समय भण्डारण गर्न मिल्ने।',
  2, 1, 65, 80, 500, 'kg', '/images/product-aalu.jpg', 1, '#aalu',
  'Bathan, Bagchaur-9, Salyan', 4.8, 15,
  'Regular bulk dispatch to Dang, Butwal, Nepalgunj & Kathmandu.',
  'Fresh Hill Harvest',
  '["/images/product-aalu.jpg"]',
  '[{"label":"1 kg","price":65,"stockNote":"Retail"},{"label":"10 kg","price":620,"stockNote":"Family Bag"},{"label":"50 kg","price":2900,"stockNote":"Wholesale Sack"}]',
  '[{"icon":"🥔","label":"Variety","value":"Pahadi (Hill) Potato"},{"icon":"🏔","label":"Origin","value":"Salyan Hills"},{"icon":"⚖","label":"Weighing","value":"Verified Net Weight"}]',
  '[{"label":"Type","value":"Local Pahadi Aalu"},{"label":"Origin","value":"Bathan, Bagchaur-9, Salyan"},{"label":"Packaging","value":"1 kg, 10 kg & 50 kg"}]',
  'Harvested from well-drained hillside soil, our Salyani Pahadi Aalu is loved for its rich, earthy taste and firm cooking texture.',
  'पहाडी माटोमा फलेको स्वादिलो र कम चिस्यानयुक्त सल्यानी आलु। तरकारी, भुजिया तथा थोक भण्डारणका लागि उत्तम।',
  datetime('now')
);
