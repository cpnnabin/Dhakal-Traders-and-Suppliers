import WebsiteDataModel from '../models/websiteDataModel.jsx';
import {
  ContactMessageModel,
  ProductInquiryModel,
} from '../models/contactMessageModel.jsx';

/**
 * Abstract contract for Dhakal Traders public website data access.
 *
 * The ViewModel depends on this interface so the data source can be swapped
 * (e.g. mocked for tests) without touching the presentation layer.
 */
class WebsiteRepository {
  /**
   * Fetches the full public website payload (site info, products, services, gallery).
   * @returns {Promise<WebsiteDataModel>}
   */
  async getWebsiteData() {
    throw new Error('getWebsiteData() is not implemented.');
  }

  /**
   * Submits a public contact message.
   * @param {Object} params
   * @returns {Promise<ContactMessageModel>}
   */
  async submitContact({ name, email, phone, subject, message }) {
    throw new Error('submitContact() is not implemented.');
  }

  /**
   * Submits a public product quote / order inquiry.
   * @param {Object} params
   * @returns {Promise<ProductInquiryModel>}
   */
  async submitInquiry({
    productName,
    qty,
    customerName,
    customerPhone,
    customerEmail,
    address,
    note,
  }) {
    throw new Error('submitInquiry() is not implemented.');
  }

  /**
   * Fetches submitted contact messages (requires auth).
   * @returns {Promise<ContactMessageModel[]>}
   */
  async getContacts() {
    throw new Error('getContacts() is not implemented.');
  }

  /**
   * Fetches submitted product inquiries (requires auth).
   * @returns {Promise<ProductInquiryModel[]>}
   */
  async getInquiries() {
    throw new Error('getInquiries() is not implemented.');
  }

  /**
   * Returns the saved display language (`en` or `ne`).
   * @returns {string}
   */
  getLanguage() {
    throw new Error('getLanguage() is not implemented.');
  }

  /**
   * Persists the selected display language (`en` or `ne`).
   * @param {string} lang
   */
  setLanguage(lang) {
    throw new Error('setLanguage() is not implemented.');
  }
}

export default WebsiteRepository;
