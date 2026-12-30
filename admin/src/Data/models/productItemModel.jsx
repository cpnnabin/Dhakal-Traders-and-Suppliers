/**
 * International-standard product model for Dhakal Traders & Suppliers.
 * All fields (variants, highlights, specs, images, overview, MRP, SKU, reviews)
 * are stored in SQLite and editable from `/cpanel`.
 */
class ProductItemModel {
  id;
  sku;
  nameEn;
  nameNe;
  subEn;
  subNe;
  descEn;
  descNe;
  category;
  category_id;
  categoryName;
  categoryNameNe;
  supplier_id;
  supplierName;
  img;
  images;
  variants;
  highlights;
  specs;
  overviewEn;
  overviewNe;
  origin;
  rating;
  review_count;
  delivery_note;
  warranty_badge;
  highlight;
  href;
  price;
  mrp;
  stock;
  unit;
  updated_at;

  constructor(data) {
    Object.assign(this, {
      sku: '',
      nameEn: '',
      nameNe: '',
      subEn: '',
      subNe: '',
      descEn: '',
      descNe: '',
      category: 'general',
      category_id: null,
      categoryName: '',
      categoryNameNe: '',
      supplier_id: null,
      supplierName: '',
      img: '',
      images: [],
      variants: [],
      highlights: [],
      specs: [],
      overviewEn: '',
      overviewNe: '',
      origin: 'Bagchaur, Salyan, Nepal',
      rating: 4.8,
      review_count: 0,
      delivery_note: '',
      warranty_badge: '',
      highlight: false,
      href: '#products',
      price: 0,
      mrp: 0,
      stock: 0,
      unit: 'kg',
      updated_at: '',
      ...data,
    });
  }

  static fromJson(json) {
    const idMap = { 1: 'herbs', 2: 'agriculture', 3: 'grains', 4: 'daily' };
    const categoryId = json.category_id != null ? parseInt(json.category_id, 10) : null;
    const category =
      json.category ||
      json.category_slug ||
      (categoryId ? idMap[categoryId] : null) ||
      'general';
    const img = json.img ?? '';
    const images = Array.isArray(json.images) && json.images.length > 0
      ? json.images
      : (img ? [img] : []);

    return new ProductItemModel({
      id: typeof json.id === 'number' ? json.id : parseInt(json.id, 10),
      sku: json.sku ?? '',
      nameEn: json.nameEn ?? '',
      nameNe: json.nameNe ?? '',
      subEn: json.subEn ?? '',
      subNe: json.subNe ?? '',
      descEn: json.descEn ?? '',
      descNe: json.descNe ?? '',
      category,
      category_id: categoryId,
      categoryName: json.categoryName ?? json.category_name ?? '',
      categoryNameNe: json.categoryNameNe ?? json.category_nameNe ?? '',
      supplier_id: json.supplier_id != null ? parseInt(json.supplier_id, 10) : null,
      supplierName: json.supplierName ?? json.supplier_name ?? '',
      img: img || images[0] || '',
      images,
      variants: Array.isArray(json.variants) ? json.variants : [],
      highlights: Array.isArray(json.highlights) ? json.highlights : [],
      specs: Array.isArray(json.specs) ? json.specs : [],
      overviewEn: json.overviewEn ?? json.descEn ?? '',
      overviewNe: json.overviewNe ?? json.descNe ?? '',
      origin: json.origin ?? 'Bagchaur, Salyan, Nepal',
      rating: json.rating != null ? parseFloat(json.rating) : 4.8,
      review_count: json.review_count != null ? parseInt(json.review_count, 10) : 0,
      delivery_note: json.delivery_note ?? '',
      warranty_badge: json.warranty_badge ?? '',
      highlight: Boolean(json.highlight),
      href: json.href ?? '#products',
      price: json.price != null ? parseFloat(json.price) : 0,
      mrp: json.mrp != null ? parseFloat(json.mrp) : 0,
      stock: json.stock != null ? parseInt(json.stock, 10) : 0,
      unit: json.unit ?? 'kg',
      updated_at: json.updated_at ?? '',
    });
  }

  toJson() {
    return { ...this };
  }
}

export default ProductItemModel;
