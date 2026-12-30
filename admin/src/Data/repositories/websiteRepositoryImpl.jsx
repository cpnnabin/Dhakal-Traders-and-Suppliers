import AppConstants from '../../core/constants/appConstants.jsx';
import WebsiteDataModel from '../models/websiteDataModel.jsx';
import ProductItemModel from '../models/productItemModel.jsx';
import {
  ContactMessageModel,
  ProductInquiryModel,
} from '../models/contactMessageModel.jsx';
import WebsiteRepository from './websiteRepository.jsx';

/**
 * Concrete implementation of [WebsiteRepository] backed by the Express + SQLite API.
 */
class WebsiteRepositoryImpl extends WebsiteRepository {
  constructor(apiClient, storage) {
    super();
    this.__apiClient = apiClient;
    this.__storage = storage;
  }

  get _apiClient() { return this.__apiClient; }
  get _storage() { return this.__storage; }

  // ── Public Website ──────────────────────────────────────────────────────────
  async getWebsiteData() {
    const response = await this._apiClient.get(AppConstants.websiteEndpoint);
    const json = await response.json();
    return WebsiteDataModel.fromJson(json.data);
  }

  async submitContact({ name, email, phone, subject, message }) {
    const response = await this._apiClient.post(
      AppConstants.websiteContactsEndpoint,
      { name, email, phone, subject, message },
    );
    const json = await response.json();
    return ContactMessageModel.fromJson(json.data);
  }

  async submitInquiry({
    productName, qty, customerName, customerPhone, customerEmail, address, note,
  }) {
    const response = await this._apiClient.post(
      AppConstants.websiteInquiriesEndpoint,
      { productName, qty, customerName, customerPhone, customerEmail, address, note },
    );
    const json = await response.json();
    return ProductInquiryModel.fromJson(json.data);
  }

  // ── Language & Cart persistence ─────────────────────────────────────────────
  getLanguage() {
    if (!this._storage) return 'en';
    return this._storage.getItem(AppConstants.languageKey) === 'ne' ? 'ne' : 'en';
  }

  setLanguage(lang) {
    if (!this._storage) return;
    this._storage.setItem(AppConstants.languageKey, lang === 'ne' ? 'ne' : 'en');
  }

  getCart() {
    if (!this._storage) return [];
    try {
      const raw = this._storage.getItem(AppConstants.cartKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  saveCart(items) {
    if (!this._storage) return;
    try {
      this._storage.setItem(AppConstants.cartKey, JSON.stringify(items));
    } catch { /* ignore quota errors */ }
  }

  // ── Public Dynamic Inventory & Checkout ─────────────────────────────────────
  async getPublicCategories() {
    const response = await this._apiClient.get(AppConstants.inventoryCategoriesPublicEndpoint);
    const json = await response.json();
    return json.data ?? [];
  }

  async getInventoryProducts() {
    const response = await this._apiClient.get(AppConstants.inventoryProductsEndpoint);
    const json = await response.json();
    return (json.data ?? []).map((item) => ProductItemModel.fromJson(item));
  }

  async previewOrder({ order_type = 'sale', items }) {
    const response = await this._apiClient.post(AppConstants.inventoryOrderPreviewEndpoint, {
      order_type,
      items,
    });
    const json = await response.json();
    return json.data;
  }

  async placeOrder({
    order_type = 'sale',
    items,
    customer_id = null,
    supplier_id = null,
    customerName = '',
    customerPhone = '',
    customerEmail = '',
    customerAddress = '',
    notes = '',
    allOrNothing = false,
  }) {
    const response = await this._apiClient.post(AppConstants.inventoryOrdersEndpoint, {
      order_type,
      items,
      customer_id,
      supplier_id,
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      notes,
      allOrNothing,
    });
    const json = await response.json();
    return {
      success: Boolean(json.success),
      status: json.status || (json.success ? 'completed' : 'failed'),
      order: json.data ?? null,
      stockErrors: json.stockErrors ?? [],
      message: json.message ?? '',
    };
  }

  // ── Protected cPanel Endpoints ──────────────────────────────────────────────
  async getInventorySummary() {
    const response = await this._apiClient.get(AppConstants.inventorySummaryEndpoint);
    const json = await response.json();
    return json.data;
  }

  async createProduct(payload) {
    const response = await this._apiClient.post(AppConstants.inventoryProductsEndpoint, payload);
    const json = await response.json();
    return ProductItemModel.fromJson(json.data);
  }

  async updateProduct(id, payload) {
    const response = await this._apiClient.patch(
      `${AppConstants.inventoryProductsEndpoint}/${id}`,
      payload,
    );
    const json = await response.json();
    return ProductItemModel.fromJson(json.data);
  }

  async deleteProduct(id) {
    await this._apiClient.delete(`${AppConstants.inventoryProductsEndpoint}/${id}`);
    return true;
  }

  async getCategories() {
    const response = await this._apiClient.get(AppConstants.inventoryCategoriesEndpoint);
    const json = await response.json();
    return json.data ?? [];
  }

  async createCategory(payload) {
    const response = await this._apiClient.post(AppConstants.inventoryCategoriesEndpoint, payload);
    const json = await response.json();
    return json.data;
  }

  async updateCategory(id, payload) {
    const response = await this._apiClient.patch(
      `${AppConstants.inventoryCategoriesEndpoint}/${id}`,
      payload,
    );
    const json = await response.json();
    return json.data;
  }

  async deleteCategory(id) {
    await this._apiClient.delete(`${AppConstants.inventoryCategoriesEndpoint}/${id}`);
    return true;
  }

  async getSuppliers() {
    const response = await this._apiClient.get(AppConstants.inventorySuppliersEndpoint);
    const json = await response.json();
    return json.data ?? [];
  }

  async createSupplier(payload) {
    const response = await this._apiClient.post(AppConstants.inventorySuppliersEndpoint, payload);
    const json = await response.json();
    return json.data;
  }

  async updateSupplier(id, payload) {
    const response = await this._apiClient.patch(
      `${AppConstants.inventorySuppliersEndpoint}/${id}`,
      payload,
    );
    const json = await response.json();
    return json.data;
  }

  async deleteSupplier(id) {
    await this._apiClient.delete(`${AppConstants.inventorySuppliersEndpoint}/${id}`);
    return true;
  }

  async getCustomers() {
    const response = await this._apiClient.get(AppConstants.inventoryCustomersEndpoint);
    const json = await response.json();
    return json.data ?? [];
  }

  async createCustomer(payload) {
    const response = await this._apiClient.post(AppConstants.inventoryCustomersEndpoint, payload);
    const json = await response.json();
    return json.data;
  }

  async updateCustomer(id, payload) {
    const response = await this._apiClient.patch(
      `${AppConstants.inventoryCustomersEndpoint}/${id}`,
      payload,
    );
    const json = await response.json();
    return json.data;
  }

  async deleteCustomer(id) {
    await this._apiClient.delete(`${AppConstants.inventoryCustomersEndpoint}/${id}`);
    return true;
  }

  async getOrders() {
    const response = await this._apiClient.get(AppConstants.inventoryOrdersEndpoint);
    const json = await response.json();
    return json.data ?? [];
  }

  async updateOrder(id, payload) {
    const response = await this._apiClient.patch(
      `${AppConstants.inventoryOrdersEndpoint}/${id}`,
      payload,
    );
    const json = await response.json();
    return json.data;
  }

  async deleteOrder(id, { restoreStock = false } = {}) {
    const q = restoreStock ? '?restoreStock=true' : '';
    await this._apiClient.delete(`${AppConstants.inventoryOrdersEndpoint}/${id}${q}`);
    return true;
  }

  async getContacts() {
    const response = await this._apiClient.get(AppConstants.websiteContactsEndpoint);
    const json = await response.json();
    return (json.data ?? []).map((item) => ContactMessageModel.fromJson(item));
  }

  async updateContactStatus(id, status) {
    const response = await this._apiClient.patch(
      `${AppConstants.websiteContactsEndpoint}/${id}`,
      { status },
    );
    const json = await response.json();
    return ContactMessageModel.fromJson(json.data);
  }

  async deleteContact(id) {
    await this._apiClient.delete(`${AppConstants.websiteContactsEndpoint}/${id}`);
    return true;
  }

  async getInquiries() {
    const response = await this._apiClient.get(AppConstants.websiteInquiriesEndpoint);
    const json = await response.json();
    return (json.data ?? []).map((item) => ProductInquiryModel.fromJson(item));
  }

  async updateInquiryStatus(id, status) {
    const response = await this._apiClient.patch(
      `${AppConstants.websiteInquiriesEndpoint}/${id}`,
      { status },
    );
    const json = await response.json();
    return ProductInquiryModel.fromJson(json.data);
  }

  async deleteInquiry(id) {
    await this._apiClient.delete(`${AppConstants.websiteInquiriesEndpoint}/${id}`);
    return true;
  }

  // ── Website Site Settings (branding + about owner) ─────────────────────────
  async getSiteSettings() {
    const response = await this._apiClient.get(AppConstants.websiteSiteSettingsEndpoint);
    const json = await response.json();
    return json.data ?? null;
  }

  async updateSiteSettings(payload) {
    const response = await this._apiClient.patch(
      AppConstants.websiteSiteSettingsEndpoint,
      payload,
    );
    const json = await response.json();
    return json.data ?? {};
  }

  // ── Team Members ────────────────────────────────────────────────────────────
  async getTeamMembers() {
    const response = await this._apiClient.get(AppConstants.websiteTeamEndpoint);
    const json = await response.json();
    return json.data ?? [];
  }

  async createTeamMember(payload) {
    const response = await this._apiClient.post(
      AppConstants.websiteTeamEndpoint,
      payload,
    );
    const json = await response.json();
    return json.data ?? {};
  }

  async updateTeamMember(id, payload) {
    const response = await this._apiClient.patch(
      `${AppConstants.websiteTeamEndpoint}/${id}`,
      payload,
    );
    const json = await response.json();
    return json.data ?? {};
  }

  async deleteTeamMember(id) {
    await this._apiClient.delete(`${AppConstants.websiteTeamEndpoint}/${id}`);
    return true;
  }

  async reorderTeamMembers(ids) {
    const response = await this._apiClient.patch(
      `${AppConstants.websiteTeamEndpoint}/reorder`,
      { ids },
    );
    const json = await response.json();
    return json.data ?? [];
  }

  // ── Product Images ──────────────────────────────────────────────────────────
  async getProductImages(productId) {
    const response = await this._apiClient.get(AppConstants.productImagesEndpoint(productId));
    const json = await response.json();
    return json.data ?? [];
  }

  async addProductImage(productId, file) {
    const token = this._storage ? this._storage.getItem(AppConstants.tokenKey) : null;
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(
      `${AppConstants.baseUrl}${AppConstants.productImagesEndpoint(productId)}`,
      { method: 'POST', headers, body: formData },
    );
    if (!response.ok) {
      let message = 'Image upload failed';
      try {
        const text = await response.text();
        const json = JSON.parse(text);
        if (typeof json.message === 'string') message = json.message;
      } catch { /* ignore */ }
      throw new Error(message);
    }
    const json = await response.json();
    return json.data ?? {};
  }

  async updateProductImage(productId, imageId, payload) {
    const response = await this._apiClient.patch(
      AppConstants.productImageEndpoint(productId, imageId),
      payload,
    );
    const json = await response.json();
    return json.data ?? {};
  }

  async setProductImagePrimary(productId, imageId) {
    const response = await this._apiClient.patch(
      `${AppConstants.productImagesEndpoint(productId)}/${imageId}/primary`,
      {},
    );
    const json = await response.json();
    return json.data ?? {};
  }

  async deleteProductImage(productId, imageId) {
    await this._apiClient.delete(AppConstants.productImageEndpoint(productId, imageId));
    return true;
  }

  /**
   * Upload a single image file (multipart). Returns the public image URL.
   * Uses raw fetch because the request must be multipart/form-data, not JSON.
   */
  async uploadImage(file) {
    const token = this._storage ? this._storage.getItem(AppConstants.tokenKey) : null;
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(
      `${AppConstants.baseUrl}${AppConstants.websiteUploadImageEndpoint}`,
      { method: 'POST', headers, body: formData },
    );
    if (!response.ok) {
      let message = 'Image upload failed';
      try {
        const text = await response.text();
        const json = JSON.parse(text);
        if (typeof json.message === 'string') message = json.message;
      } catch { /* ignore */ }
      throw new Error(message);
    }
    const json = await response.json();
    return json.data?.url ?? '';
  }

  // ── CRM Endpoints (ported from wacrm) ───────────────────────────────────────
  async getCrmOverview() {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/overview`);
    return (await res.json()).data;
  }

  async getDeals() {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/deals`);
    return (await res.json()).data ?? [];
  }

  async createDeal(payload) {
    const res = await this._apiClient.post(`${AppConstants.crmEndpoint}/deals`, payload);
    return (await res.json()).data;
  }

  async updateDeal(id, payload) {
    const res = await this._apiClient.patch(`${AppConstants.crmEndpoint}/deals/${id}`, payload);
    return (await res.json()).data;
  }

  async deleteDeal(id) {
    await this._apiClient.delete(`${AppConstants.crmEndpoint}/deals/${id}`);
    return true;
  }

  async convertDealToOrder(id) {
    const res = await this._apiClient.post(`${AppConstants.crmEndpoint}/deals/${id}/convert`, {});
    return res.json();
  }

  async getTags() {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/tags`);
    return res.json();
  }

  async createTag(payload) {
    const res = await this._apiClient.post(`${AppConstants.crmEndpoint}/tags`, payload);
    return (await res.json()).data;
  }

  async deleteTag(id) {
    await this._apiClient.delete(`${AppConstants.crmEndpoint}/tags/${id}`);
    return true;
  }

  async setCustomerTags(customerId, tagIds) {
    const res = await this._apiClient.put(`${AppConstants.crmEndpoint}/customers/${customerId}/tags`, { tagIds });
    return (await res.json()).data;
  }

  async getQuickReplies() {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/quick-replies`);
    return (await res.json()).data ?? [];
  }

  async createQuickReply(payload) {
    const res = await this._apiClient.post(`${AppConstants.crmEndpoint}/quick-replies`, payload);
    return (await res.json()).data;
  }

  async deleteQuickReply(id) {
    await this._apiClient.delete(`${AppConstants.crmEndpoint}/quick-replies/${id}`);
    return true;
  }

  async getNotifications() {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/notifications`);
    return (await res.json()).data ?? [];
  }

  async markAllNotificationsRead() {
    await this._apiClient.post(`${AppConstants.crmEndpoint}/notifications/read-all`, {});
    return true;
  }

  async getWebhooks() {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/webhooks`);
    return (await res.json()).data ?? [];
  }

  async createWebhook(payload) {
    const res = await this._apiClient.post(`${AppConstants.crmEndpoint}/webhooks`, payload);
    return (await res.json()).data;
  }

  async deleteWebhook(id) {
    await this._apiClient.delete(`${AppConstants.crmEndpoint}/webhooks/${id}`);
    return true;
  }

  // ── Product Reviews (Public) ────────────────────────────────────────────────
  async getProductReviews(productId) {
    const res = await this._apiClient.get(`${AppConstants.inventoryProductsEndpoint}/${productId}/reviews`);
    return (await res.json()).data ?? [];
  }

  async addProductReview(productId, payload) {
    const res = await this._apiClient.post(`${AppConstants.inventoryProductsEndpoint}/${productId}/reviews`, payload);
    return (await res.json()).data;
  }

  // ── Full CRM Flow (Shared Inbox, Broadcasts, Automations) ──────────────────
  async getConversations() {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/conversations`);
    return (await res.json()).data ?? [];
  }

  async getConversationMessages(id) {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/conversations/${id}/messages`);
    return (await res.json()).data ?? [];
  }

  async createConversation(payload) {
    const res = await this._apiClient.post(`${AppConstants.crmEndpoint}/conversations`, payload);
    return (await res.json()).data;
  }

  async sendConversationMessage(id, payload) {
    const res = await this._apiClient.post(`${AppConstants.crmEndpoint}/conversations/${id}/messages`, payload);
    return (await res.json()).data ?? [];
  }

  async updateConversationStatus(id, status) {
    const res = await this._apiClient.patch(`${AppConstants.crmEndpoint}/conversations/${id}`, { status });
    return (await res.json()).data;
  }

  async getBroadcasts() {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/broadcasts`);
    return (await res.json()).data ?? [];
  }

  async createBroadcast(payload) {
    const res = await this._apiClient.post(`${AppConstants.crmEndpoint}/broadcasts`, payload);
    return (await res.json()).data;
  }

  async getAutomations() {
    const res = await this._apiClient.get(`${AppConstants.crmEndpoint}/automations`);
    return (await res.json()).data ?? [];
  }

  async createAutomation(payload) {
    const res = await this._apiClient.post(`${AppConstants.crmEndpoint}/automations`, payload);
    return (await res.json()).data;
  }

  async toggleAutomation(id, active) {
    const res = await this._apiClient.patch(`${AppConstants.crmEndpoint}/automations/${id}`, { active });
    return (await res.json()).data;
  }

  async deleteAutomation(id) {
    await this._apiClient.delete(`${AppConstants.crmEndpoint}/automations/${id}`);
    return true;
  }
}

export default WebsiteRepositoryImpl;
