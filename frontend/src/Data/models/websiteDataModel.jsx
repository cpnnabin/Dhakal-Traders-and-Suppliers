import ProductItemModel from './productItemModel.jsx';
import ServiceItemModel from './serviceItemModel.jsx';
import GalleryItemModel from './galleryItemModel.jsx';

/**
 * Aggregated payload returned by `GET /api/website`.
 *
 * Contains Dhakal Traders & Suppliers public website information (no POS/ERP).
 */
class WebsiteDataModel {
  siteInfo;
  products;
  services;
  gallery;
  hubSlides;
  faqs;
  hero;
  about;
  specialty;
  location;

  constructor({
    siteInfo,
    products,
    services,
    gallery,
    hubSlides = [],
    faqs = [],
    hero = null,
    about = null,
    specialty = null,
    location = null,
  }) {
    this.siteInfo = siteInfo;
    this.products = products;
    this.services = services;
    this.gallery = gallery;
    this.hubSlides = hubSlides;
    this.faqs = faqs;
    this.hero = hero;
    this.about = about;
    this.specialty = specialty;
    this.location = location;
  }

  static fromJson(json) {
    return new WebsiteDataModel({
      siteInfo: json.siteInfo ?? {},
      products: Array.isArray(json.products)
        ? json.products.map((item) => ProductItemModel.fromJson(item))
        : [],
      services: Array.isArray(json.services)
        ? json.services.map((item) => ServiceItemModel.fromJson(item))
        : [],
      gallery: Array.isArray(json.gallery)
        ? json.gallery.map((item) => GalleryItemModel.fromJson(item))
        : [],
      hubSlides: Array.isArray(json.hubSlides) ? json.hubSlides : [],
      faqs: Array.isArray(json.faqs) ? json.faqs : [],
      hero: json.hero ?? null,
      about: json.about ?? null,
      specialty: json.specialty ?? null,
      location: json.location ?? null,
    });
  }
}

export default WebsiteDataModel;
