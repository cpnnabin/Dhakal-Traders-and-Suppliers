import BaseViewModel from './baseViewModel.jsx';

/**
 * ViewModel for the Dhakal Traders & Suppliers public storefront,
 * shopping cart / checkout flow, and Inventory cPanel.
 */
class WebsiteViewModel extends BaseViewModel {
  constructor(websiteRepository) {
    super();
    this.__websiteRepository = websiteRepository;

    // Website & dynamic catalog state
    this._websiteData = null;
    this._categories = [];
    this._lang = websiteRepository.getLanguage();
    this._activeCategory = 'all';
    this._searchQuery = '';
    this._selectedProductDetail = null;

    // Contact / quote form state
    this._isSubmitting = false;
    this._submitError = null;
    this._submitSuccess = null;
    this._orderProduct = null;

    // Cart & Checkout state (persisted in localStorage)
    this._cartItems = websiteRepository.getCart ? websiteRepository.getCart() : [];
    this._cartOpen = false;
    this._checkoutOpen = false;
    this._checkoutStep = 'preview'; // 'preview' | 'success' | 'failed'
    this._checkoutPreview = null;
    this._checkoutCustomer = { name: '', phone: '', email: '', address: '', notes: '' };
    this._checkoutResult = null;
    this._checkoutError = null;
    this._isPreviewingCheckout = false;
    this._isCheckingOut = false;

    // cPanel state
    this._cpanelLoading = false;
    this._cpanelError = null;
    this._cpanelSummary = null;
    this._siteSettings = null;
    this._siteSettingsLoading = false;
    this._team = [];
    this._cpanelProducts = [];
    this._cpanelCategories = [];
    this._cpanelSuppliers = [];
    this._cpanelCustomers = [];
    this._cpanelOrders = [];
    this._cpanelContacts = [];
    this._cpanelInquiries = [];
    // CRM state
    this._crmOverview = null;
    this._crmDeals = [];
    this._crmTags = [];
    this._crmCustomerTagMap = {};
    this._crmQuickReplies = [];
    this._crmNotifications = [];
    this._crmWebhooks = [];
    this._crmConversations = [];
    this._crmBroadcasts = [];
    this._crmAutomations = [];
  }

  get _websiteRepository() { return this.__websiteRepository; }

  // ── Storefront getters ──────────────────────────────────────────────────────
  get websiteData() { return this._websiteData; }
  get siteInfo() { return this._websiteData?.siteInfo ?? null; }
  get products() { return this._websiteData?.products ?? []; }
  get categories() { return this._categories; }
  get activeCategory() { return this._activeCategory; }
  get searchQuery() { return this._searchQuery; }
  get selectedProductDetail() { return this._selectedProductDetail; }
  get services() { return this._websiteData?.services ?? []; }
  get gallery() { return this._websiteData?.gallery ?? []; }
  get photos() { return this.gallery.filter((item) => item.type === 'photo'); }
  get videos() { return this.gallery.filter((item) => item.type === 'video'); }
  get lang() { return this._lang; }
  get isSubmitting() { return this._isSubmitting; }
  get submitError() { return this._submitError; }
  get submitSuccess() { return this._submitSuccess; }
  get orderProduct() { return this._orderProduct; }

  get filteredProducts() {
    const q = this._searchQuery.trim().toLowerCase();
    return this.products.filter((p) => {
      const catMatch = this._activeCategory === 'all' || p.category === this._activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        (p.nameEn || '').toLowerCase().includes(q) ||
        (p.nameNe || '').includes(q) ||
        (p.subEn || '').toLowerCase().includes(q) ||
        (p.descEn || '').toLowerCase().includes(q)
      );
    });
  }

  // ── Cart & Checkout getters ─────────────────────────────────────────────────
  get cartItems() { return this._cartItems; }
  get cartCount() { return this._cartItems.reduce((sum, i) => sum + Number(i.quantity || 0), 0); }
  get cartTotal() {
    return this._cartItems.reduce(
      (sum, i) => sum + Number(i.product?.price ?? 0) * Number(i.quantity || 0),
      0,
    );
  }
  get cartOpen() { return this._cartOpen; }
  get checkoutOpen() { return this._checkoutOpen; }
  get checkoutStep() { return this._checkoutStep; }
  get checkoutPreview() { return this._checkoutPreview; }
  get checkoutCustomer() { return this._checkoutCustomer; }
  get checkoutResult() { return this._checkoutResult; }
  get checkoutError() { return this._checkoutError; }
  get isPreviewingCheckout() { return this._isPreviewingCheckout; }
  get isCheckingOut() { return this._isCheckingOut; }

  // ── cPanel getters ──────────────────────────────────────────────────────────
  get cpanelLoading() { return this._cpanelLoading; }
  get cpanelError() { return this._cpanelError; }
  get cpanelSummary() { return this._cpanelSummary; }
  get cpanelProducts() { return this._cpanelProducts; }
  get cpanelCategories() { return this._cpanelCategories; }
  get cpanelSuppliers() { return this._cpanelSuppliers; }
  get cpanelCustomers() { return this._cpanelCustomers; }
  get cpanelOrders() { return this._cpanelOrders; }
  get cpanelContacts() { return this._cpanelContacts; }
  get cpanelInquiries() { return this._cpanelInquiries; }
  get siteSettings() { return this._siteSettings; }
  get siteSettingsLoading() { return this._siteSettingsLoading; }
  get team() { return this._team; }
  get crmOverview() { return this._crmOverview; }
  get crmDeals() { return this._crmDeals; }
  get crmTags() { return this._crmTags; }
  get crmCustomerTagMap() { return this._crmCustomerTagMap; }
  get crmQuickReplies() { return this._crmQuickReplies; }
  get crmNotifications() { return this._crmNotifications; }
  get crmWebhooks() { return this._crmWebhooks; }
  get crmConversations() { return this._crmConversations; }
  get crmBroadcasts() { return this._crmBroadcasts; }
  get crmAutomations() { return this._crmAutomations; }
  get crmUnreadCount() { return this._crmNotifications.filter((n) => !n.is_read).length; }

  // ── Helpers ─────────────────────────────────────────────────────────────────
  t(ne, en) { return this._lang === 'en' ? en : ne; }

  _persistCart() {
    if (this._websiteRepository.saveCart) {
      this._websiteRepository.saveCart(this._cartItems);
    }
  }

  setLanguage(nextLang) {
    this._lang = nextLang === 'ne' ? 'ne' : 'en';
    this._websiteRepository.setLanguage(this._lang);
    this.notify();
  }

  setCategory(category) {
    this._activeCategory = category || 'all';
    this.notify();
  }

  setSearchQuery(query) {
    this._searchQuery = query ?? '';
    this.notify();
  }

  setProductDetail(product) {
    this._selectedProductDetail = product;
    this.notify();
  }

  selectProductForInquiry(product) {
    this._orderProduct = product;
    this._submitError = null;
    this._submitSuccess = null;
    this.notify();
  }

  clearSubmissionState() {
    this._submitError = null;
    this._submitSuccess = null;
    this.notify();
  }

  // ── Storefront Loading ──────────────────────────────────────────────────────
  async loadWebsiteData() {
    this.setBusy(true);
    try {
      const [websiteData, inventoryProducts, categories] = await Promise.all([
        this._websiteRepository.getWebsiteData(),
        this._websiteRepository.getInventoryProducts().catch(() => null),
        this._websiteRepository.getPublicCategories().catch(() => []),
      ]);
      this._websiteData = websiteData;
      if (inventoryProducts) {
        this._websiteData.products = inventoryProducts;
        this._syncCartWithLiveProducts(inventoryProducts);
      }
      this._categories = categories ?? [];
      this.setBusy(false);
      return true;
    } catch (e) {
      this.setError(e.message || e.toString());
      return false;
    }
  }

  async refreshStoreProducts() {
    try {
      const [inventoryProducts, categories] = await Promise.all([
        this._websiteRepository.getInventoryProducts(),
        this._websiteRepository.getPublicCategories().catch(() => this._categories),
      ]);
      if (this._websiteData) {
        this._websiteData.products = inventoryProducts;
      }
      this._categories = categories;
      this._syncCartWithLiveProducts(inventoryProducts);
      this.notify();
    } catch { /* ignore transient errors */ }
  }

  _syncCartWithLiveProducts(liveProducts) {
    const map = new Map(liveProducts.map((p) => [p.id, p]));
    this._cartItems = this._cartItems
      .map((item) => {
        const live = map.get(item.product?.id);
        return live ? { product: live.toJson ? live.toJson() : live, quantity: item.quantity } : item;
      })
      .filter((item) => item.product && item.quantity > 0);
    this._persistCart();
  }

  // ── Cart Actions ────────────────────────────────────────────────────────────
  openCart() {
    this._cartOpen = true;
    this.notify();
  }

  closeCart() {
    this._cartOpen = false;
    this.notify();
  }

  addToCart(product, qty = 1) {
    if (!product || product.stock <= 0) return false;
    const safeQty = Math.max(1, Math.floor(Number(qty) || 1));
    const idx = this._cartItems.findIndex((i) => i.product.id === product.id);
    const snapshot = product.toJson ? product.toJson() : { ...product };
    if (idx >= 0) {
      const nextQty = Math.min(product.stock, this._cartItems[idx].quantity + safeQty);
      this._cartItems[idx] = { product: snapshot, quantity: nextQty };
    } else {
      this._cartItems.push({ product: snapshot, quantity: Math.min(product.stock, safeQty) });
    }
    this._persistCart();
    this._cartOpen = true;
    this.notify();
    return true;
  }

  updateCartQty(productId, qty) {
    const nextQty = Math.floor(Number(qty));
    if (!Number.isFinite(nextQty) || nextQty <= 0) {
      return this.removeFromCart(productId);
    }
    this._cartItems = this._cartItems.map((i) =>
      i.product.id === productId ? { ...i, quantity: nextQty } : i,
    );
    this._persistCart();
    this.notify();
  }

  removeFromCart(productId) {
    this._cartItems = this._cartItems.filter((i) => i.product.id !== productId);
    this._persistCart();
    this.notify();
  }

  clearCart() {
    this._cartItems = [];
    this._persistCart();
    this.notify();
  }

  // ── Checkout Preview → Confirm → Success / Failure ──────────────────────────
  async openCheckoutPreview(customerInfo = {}) {
    if (this._cartItems.length === 0) return false;
    this._checkoutCustomer = { ...this._checkoutCustomer, ...customerInfo };
    this._checkoutStep = 'preview';
    this._checkoutResult = null;
    this._checkoutError = null;
    this._checkoutOpen = true;
    this._cartOpen = false;
    this._isPreviewingCheckout = true;
    this.notify();

    try {
      const preview = await this._websiteRepository.previewOrder({
        order_type: 'sale',
        items: this._cartItems.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
      });
      this._checkoutPreview = preview;
      this._isPreviewingCheckout = false;
      this.notify();
      return true;
    } catch (e) {
      this._isPreviewingCheckout = false;
      this._checkoutError = e.message || 'Unable to verify cart with server.';
      this.notify();
      return false;
    }
  }

  backToCart() {
    this._checkoutOpen = false;
    this._cartOpen = true;
    this.notify();
  }

  closeCheckout() {
    this._checkoutOpen = false;
    this._checkoutResult = null;
    this._checkoutError = null;
    this.notify();
  }

  async confirmCheckout(customerInfo = {}) {
    const buyer = { ...this._checkoutCustomer, ...customerInfo };
    this._checkoutCustomer = buyer;
    this._isCheckingOut = true;
    this._checkoutError = null;
    this.notify();

    try {
      const result = await this._websiteRepository.placeOrder({
        order_type: 'sale',
        allOrNothing: false,
        customerName: buyer.name || '',
        customerPhone: buyer.phone || '',
        customerEmail: buyer.email || '',
        customerAddress: buyer.address || '',
        notes: buyer.notes || '',
        items: this._cartItems.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
      });

      this._isCheckingOut = false;
      this._checkoutResult = result;

      if (result.success && result.status !== 'failed') {
        this._checkoutStep = 'success';
        this._cartItems = [];
        this._persistCart();
        await this.refreshStoreProducts();
      } else {
        this._checkoutStep = 'failed';
      }
      this.notify();
      return result.success;
    } catch (e) {
      this._isCheckingOut = false;
      this._checkoutStep = 'failed';
      this._checkoutError = e.message || 'Purchase failed. Please try again.';
      this._checkoutResult = {
        success: false,
        status: 'failed',
        message: this._checkoutError,
        stockErrors: e.data?.stockErrors ?? [],
        order: e.data?.data ?? null,
      };
      this.notify();
      return false;
    }
  }

  // ── Contact & Inquiry Actions ───────────────────────────────────────────────
  async submitContact(payload) {
    this._isSubmitting = true;
    this._submitError = null;
    this._submitSuccess = null;
    this.notify();
    try {
      await this._websiteRepository.submitContact(payload);
      this._isSubmitting = false;
      this._submitSuccess = 'contact';
      this.notify();
      return true;
    } catch (e) {
      this._isSubmitting = false;
      this._submitError = e.message || e.toString();
      this.notify();
      return false;
    }
  }

  async submitInquiry(payload) {
    this._isSubmitting = true;
    this._submitError = null;
    this._submitSuccess = null;
    this.notify();
    try {
      await this._websiteRepository.submitInquiry(payload);
      this._isSubmitting = false;
      this._submitSuccess = 'inquiry';
      this.notify();
      return true;
    } catch (e) {
      this._isSubmitting = false;
      this._submitError = e.message || e.toString();
      this.notify();
      return false;
    }
  }

  // ── Inventory cPanel Actions (JWT Protected) ────────────────────────────────
  async loadCpanelData() {
    this._cpanelLoading = true;
    this._cpanelError = null;
    this.notify();
    try {
      const [
        summary,
        products,
        categories,
        suppliers,
        customers,
        orders,
        contacts,
        inquiries,
        crmOverview,
        crmDeals,
        tagRes,
        crmQuickReplies,
        crmNotifications,
        crmWebhooks,
        crmConversations,
        crmBroadcasts,
        crmAutomations,
      ] = await Promise.all([
        this._websiteRepository.getInventorySummary(),
        this._websiteRepository.getInventoryProducts(),
        this._websiteRepository.getCategories(),
        this._websiteRepository.getSuppliers(),
        this._websiteRepository.getCustomers(),
        this._websiteRepository.getOrders(),
        this._websiteRepository.getContacts().catch(() => []),
        this._websiteRepository.getInquiries().catch(() => []),
        this._websiteRepository.getCrmOverview().catch(() => null),
        this._websiteRepository.getDeals().catch(() => []),
        this._websiteRepository.getTags().catch(() => ({ data: [], customerTagMap: {} })),
        this._websiteRepository.getQuickReplies().catch(() => []),
        this._websiteRepository.getNotifications().catch(() => []),
        this._websiteRepository.getWebhooks().catch(() => []),
        this._websiteRepository.getConversations().catch(() => []),
        this._websiteRepository.getBroadcasts().catch(() => []),
        this._websiteRepository.getAutomations().catch(() => []),
      ]);
      this._cpanelSummary = summary;
      this._cpanelProducts = products;
      this._cpanelCategories = categories;
      this._cpanelSuppliers = suppliers;
      this._cpanelCustomers = customers;
      this._cpanelOrders = orders;
      this._cpanelContacts = contacts;
      this._cpanelInquiries = inquiries;
      this._crmOverview = crmOverview;
      this._crmDeals = crmDeals;
      this._crmTags = tagRes?.data ?? [];
      this._crmCustomerTagMap = tagRes?.customerTagMap ?? {};
      this._crmQuickReplies = crmQuickReplies;
      this._crmNotifications = crmNotifications;
      this._crmWebhooks = crmWebhooks;
      this._crmConversations = crmConversations;
      this._crmBroadcasts = crmBroadcasts;
      this._crmAutomations = crmAutomations;
      if (this._websiteData) {
        this._websiteData.products = products;
      }
      this._categories = categories;
      this._cpanelLoading = false;
      this.notify();
      return true;
    } catch (e) {
      this._cpanelLoading = false;
      this._cpanelError = e.message || 'Failed to load cPanel data.';
      this.notify();
      return false;
    }
  }

  async loadSiteSettings() {
    this._siteSettingsLoading = true;
    this.notify();
    try {
      this._siteSettings = await this._websiteRepository.getSiteSettings();
      this._siteSettingsLoading = false;
      this.notify();
      return true;
    } catch (e) {
      this._siteSettingsLoading = false;
      this.notify();
      return false;
    }
  }

  async saveSiteSettings(payload) {
    this._siteSettings = await this._websiteRepository.updateSiteSettings(payload);
    this.notify();
    return this._siteSettings;
  }

  async uploadImage(file) {
    const url = await this._websiteRepository.uploadImage(file);
    this.notify();
    return url;
  }

  // ── Team Members ────────────────────────────────────────────────────────────
  async loadTeamMembers() {
    this._team = await this._websiteRepository.getTeamMembers();
    this.notify();
    return this._team;
  }

  async createTeamMember(payload) {
    const row = await this._websiteRepository.createTeamMember(payload);
    await this.loadTeamMembers();
    return row;
  }

  async updateTeamMember(id, payload) {
    const row = await this._websiteRepository.updateTeamMember(id, payload);
    await this.loadTeamMembers();
    return row;
  }

  async deleteTeamMember(id) {
    await this._websiteRepository.deleteTeamMember(id);
    await this.loadTeamMembers();
  }

  async reorderTeamMembers(ids) {
    this._team = await this._websiteRepository.reorderTeamMembers(ids);
    this.notify();
    return this._team;
  }

  // ── Product Images ──────────────────────────────────────────────────────────
  async loadProductImages(productId) {
    return this._websiteRepository.getProductImages(productId);
  }

  async addProductImage(productId, file) {
    const image = await this._websiteRepository.addProductImage(productId, file);
    this.notify();
    return image;
  }

  async updateProductImage(productId, imageId, payload) {
    const image = await this._websiteRepository.updateProductImage(productId, imageId, payload);
    this.notify();
    return image;
  }

  async setProductImagePrimary(productId, imageId) {
    const image = await this._websiteRepository.setProductImagePrimary(productId, imageId);
    this.notify();
    return image;
  }

  async deleteProductImage(productId, imageId) {
    await this._websiteRepository.deleteProductImage(productId, imageId);
    this.notify();
  }

  async saveProduct(id, payload) {
    if (id) {
      await this._websiteRepository.updateProduct(id, payload);
    } else {
      await this._websiteRepository.createProduct(payload);
    }
    await this.loadCpanelData();
  }

  async removeProduct(id) {
    await this._websiteRepository.deleteProduct(id);
    await this.loadCpanelData();
  }

  async saveCategory(id, payload) {
    if (id) {
      await this._websiteRepository.updateCategory(id, payload);
    } else {
      await this._websiteRepository.createCategory(payload);
    }
    await this.loadCpanelData();
  }

  async removeCategory(id) {
    await this._websiteRepository.deleteCategory(id);
    await this.loadCpanelData();
  }

  async saveSupplier(id, payload) {
    if (id) {
      await this._websiteRepository.updateSupplier(id, payload);
    } else {
      await this._websiteRepository.createSupplier(payload);
    }
    await this.loadCpanelData();
  }

  async removeSupplier(id) {
    await this._websiteRepository.deleteSupplier(id);
    await this.loadCpanelData();
  }

  async saveCustomer(id, payload) {
    if (id) {
      await this._websiteRepository.updateCustomer(id, payload);
    } else {
      await this._websiteRepository.createCustomer(payload);
    }
    await this.loadCpanelData();
  }

  async removeCustomer(id) {
    await this._websiteRepository.deleteCustomer(id);
    await this.loadCpanelData();
  }

  async previewCpanelOrder(payload) {
    return this._websiteRepository.previewOrder(payload);
  }

  async createCpanelOrder(payload) {
    const result = await this._websiteRepository.placeOrder(payload);
    await this.loadCpanelData();
    return result;
  }

  async updateOrder(id, payload) {
    await this._websiteRepository.updateOrder(id, payload);
    await this.loadCpanelData();
  }

  async removeOrder(id, options) {
    await this._websiteRepository.deleteOrder(id, options);
    await this.loadCpanelData();
  }

  async updateContactStatus(id, status) {
    const updated = await this._websiteRepository.updateContactStatus(id, status);
    this._cpanelContacts = this._cpanelContacts.map((c) => (c.id === id ? updated : c));
    this.notify();
    return updated;
  }

  async removeContact(id) {
    await this._websiteRepository.deleteContact(id);
    await this.loadCpanelData();
  }

  async updateInquiryStatus(id, status) {
    const updated = await this._websiteRepository.updateInquiryStatus(id, status);
    this._cpanelInquiries = this._cpanelInquiries.map((q) => (q.id === id ? updated : q));
    this.notify();
    return updated;
  }

  async removeInquiry(id) {
    await this._websiteRepository.deleteInquiry(id);
    await this.loadCpanelData();
  }

  // ── CRM Actions ─────────────────────────────────────────────────────────────
  async saveDeal(id, payload) {
    if (id) await this._websiteRepository.updateDeal(id, payload);
    else await this._websiteRepository.createDeal(payload);
    await this.loadCpanelData();
  }

  async removeDeal(id) {
    await this._websiteRepository.deleteDeal(id);
    await this.loadCpanelData();
  }

  async convertDealToOrder(id) {
    const res = await this._websiteRepository.convertDealToOrder(id);
    await this.loadCpanelData();
    return res;
  }

  async saveTag(payload) {
    await this._websiteRepository.createTag(payload);
    await this.loadCpanelData();
  }

  async removeTag(id) {
    await this._websiteRepository.deleteTag(id);
    await this.loadCpanelData();
  }

  async assignCustomerTags(customerId, tagIds) {
    await this._websiteRepository.setCustomerTags(customerId, tagIds);
    await this.loadCpanelData();
  }

  async saveQuickReply(payload) {
    await this._websiteRepository.createQuickReply(payload);
    await this.loadCpanelData();
  }

  async removeQuickReply(id) {
    await this._websiteRepository.deleteQuickReply(id);
    await this.loadCpanelData();
  }

  async markAllNotificationsRead() {
    await this._websiteRepository.markAllNotificationsRead();
    await this.loadCpanelData();
  }

  async saveWebhook(payload) {
    await this._websiteRepository.createWebhook(payload);
    await this.loadCpanelData();
  }

  async removeWebhook(id) {
    await this._websiteRepository.deleteWebhook(id);
    await this.loadCpanelData();
  }

  async getProductReviews(productId) {
    return this._websiteRepository.getProductReviews(productId);
  }

  async submitProductReview(productId, payload) {
    const rev = await this._websiteRepository.addProductReview(productId, payload);
    await this.refreshStoreProducts();
    return rev;
  }

  async getConversationMessages(id) {
    return this._websiteRepository.getConversationMessages(id);
  }

  async createConversation(payload) {
    const row = await this._websiteRepository.createConversation(payload);
    await this.loadCpanelData();
    return row;
  }

  async sendConversationMessage(id, payload) {
    const msgs = await this._websiteRepository.sendConversationMessage(id, payload);
    await this.loadCpanelData();
    return msgs;
  }

  async updateConversationStatus(id, status) {
    await this._websiteRepository.updateConversationStatus(id, status);
    await this.loadCpanelData();
  }

  async createBroadcast(payload) {
    await this._websiteRepository.createBroadcast(payload);
    await this.loadCpanelData();
  }

  async createAutomation(payload) {
    await this._websiteRepository.createAutomation(payload);
    await this.loadCpanelData();
  }

  async toggleAutomation(id, active) {
    await this._websiteRepository.toggleAutomation(id, active);
    await this.loadCpanelData();
  }

  async removeAutomation(id) {
    await this._websiteRepository.deleteAutomation(id);
    await this.loadCpanelData();
  }
}

export default WebsiteViewModel;
