-- Migration 0007: Add Bathan Suntala (Mandarin Orange) to complete balanced 4x2 (8-card) homepage grid
INSERT OR IGNORE INTO web_products (
  id, sku, nameEn, nameNe, subEn, subNe, descEn, descNe,
  category_id, supplier_id, price, mrp, stock, unit, img, highlight, href,
  origin, rating, review_count, delivery_note, warranty_badge,
  images_json, variants_json, highlights_json, specs_json, overview_en, overview_ne, updated_at
) VALUES (
  13, 'DTS-SNT-013', 'Bathan Suntala (Orange)', 'सुन्तला', 'Sweet Mandarin', 'मिठो सुन्तला',
  'Sweet, juicy Salyani suntala (mandarin oranges) picked fresh from Bagchaur–9, Bathan hillside orchards. Thin skin, rich aroma, retail and wholesale crates.',
  'सल्यानको बागचौर–९, बथानका बगैँचामा फलेको मिठो र रसदार सल्यानी सुन्तला। पातलो बोक्रा, प्राकृतिक स्वाद — खुद्रा र थोक उपलब्ध।',
  2, 1, 140, 175, 400, 'kg', '/images/product-suntala.jpg', 1, '#suntala',
  'Bathan, Bagchaur-9, Salyan', 4.9, 18,
  'Freshly picked and dispatched in ventilated crates across Salyan, Dang, Butwal & Kathmandu.',
  'Direct Orchard Harvest',
  '["/images/product-suntala.jpg"]',
  '[{"label":"1 kg","price":140,"stockNote":"Retail"},{"label":"5 kg","price":670,"stockNote":"Family Pack"},{"label":"20 kg","price":2550,"stockNote":"Wholesale Crate"}]',
  '[{"icon":"🍊","label":"Variety","value":"Salyani Suntala"},{"icon":"🏔","label":"Origin","value":"Bathan, Salyan"},{"icon":"✓","label":"Quality","value":"Hand-Sorted"}]',
  '[{"label":"Type","value":"Sweet Mandarin Orange"},{"label":"Harvest Area","value":"Bagchaur-9, Bathan, Salyan"},{"label":"Packaging","value":"1 kg, 5 kg & 20 kg crates"}]',
  'Known throughout western Nepal for its balanced sweetness and citrus fragrance, Salyani Suntala from Bathan is harvested fresh during peak season.',
  'सन्तुलित मिठास र सुगन्धका लागि परिचित बागचौर–९, बथानको ताजा सल्यानी सुन्तला।',
  datetime('now')
);
