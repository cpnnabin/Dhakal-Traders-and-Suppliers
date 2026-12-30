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

  /**
   * Creates a [WebsiteDataModel].
   * @param {Object} params
   * @param {Object} params.siteInfo
   * @param {ProductItemModel[]} params.products
   * @param {ServiceItemModel[]} params.services
   * @param {GalleryItemModel[]} params.gallery
   */
  constructor({ siteInfo, products, services, gallery }) {
    this.siteInfo = siteInfo;
    this.products = products;
    this.services = services;
    this.gallery = gallery;
  }

  /**
   * Creates a [WebsiteDataModel] from a JSON map returned by the API.
   * @param {Object} json
   * @returns {WebsiteDataModel}
   */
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
    });
  }
}

export default WebsiteDataModel;
