import React, { useEffect, useRef, useState } from 'react';
import dhakalLogo from '../../assets/dhakal-logo.png';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import AppRoutes from '../routes/appRoutes.jsx';
import ImageUploader from './components/imageUploader.jsx';
import CopyButton from '../widgets/ui/copyButton.jsx';
import { CrmPipelineTab, CrmToolsTab, CrmAlertsTab } from './components/crmTabs.jsx';
import { CrmInboxTab, CrmBroadcastsTab, CrmAutomationsTab } from './components/crmFullTabs.jsx';
import { CrmTemplatesTab, CrmFlowsTab, CrmAiTab, CrmWaSettingsTab } from './components/crmExtraTabs.jsx';
import { BlogManagerTab } from './components/blogManagerTab.jsx';
import { MessagesTab } from './components/messagesTab.jsx';
import { SeoManagerTab } from './components/seoManagerTab.jsx';
import { SiteSectionsTab } from './components/siteSectionsTab.jsx';
import { HomeSectionsTab } from './components/homeSectionsTab.jsx';
import { WebsitePagesTab } from './components/websitePagesTab.jsx';
import { PaginatedSection } from './components/paginationBar.jsx';
import { WebsiteSettingsTab } from './components/websiteSettingsTab.jsx';
import { OwnerProfileTab } from './components/ownerProfileTab.jsx';
import { ProductUploadTab } from './components/productUploadTab.jsx';
import { PosTab } from './components/posTab.jsx';
import LoginScreen from '../screens/loginScreen.jsx';
import '../../styles/app.css';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

const EMPTY_PRODUCT = {
  sku: '',
  nameEn: '',
  nameNe: '',
  subEn: '',
  subNe: '',
  descEn: '',
  descNe: '',
  overviewEn: '',
  overviewNe: '',
  origin: 'Bagchaur, Salyan, Nepal',
  delivery_note: '',
  warranty_badge: '',
  category_id: 1,
  supplier_id: '',
  price: 0,
  mrp: 0,
  stock: 0,
  unit: 'kg',
  img: '',
  imagesText: '',
  specsText: '[]',
  highlightsText: '[]',
  variantsText: '[]',
  highlight: false,
};

/**
 * GSS-styled Inventory Management cPanel (`/cpanel`).
 * Mirrors D:\inventory_management-main\inventory_management-main models:
 * Categories, Suppliers, Customers, Products, and Sale/Purchase Orders.
 */
export default function CpanelScreen({
  websiteViewModel,
  authViewModel,
  navigateTo,
}) {
  const wvm = useViewModel(websiteViewModel);
  const avm = useViewModel(authViewModel);

  const [activeTab, setActiveTab] = useState(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('tab');
      return q || 'overview';
    } catch {
      return 'overview';
    }
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [navQuery, setNavQuery] = useState('');
  const [toast, setToast] = useState(null); // { type: 'ok' | 'err', text }
  const [inlineEdits, setInlineEdits] = useState({}); // { [id]: { price, stock, unit } }
  const [productModal, setProductModal] = useState(null); // null | { id?, data }
  const [savingProduct, setSavingProduct] = useState(false);

  // ── Website settings (logo + about owner) state ───────────────────────────
  const [siteSettings, setSiteSettings] = useState(null);
  const [siteForm, setSiteForm] = useState({
    siteNameEn: '', siteNameNe: '', taglineEn: '', taglineNe: '', logoUrl: '',
    ownerNameEn: '', ownerNameNe: '', ownerRoleEn: '', ownerRoleNe: '',
    ownerImageUrl: '', ownerHometownEn: '', ownerHometownNe: '',
    ownerHandle: '', ownerWebsite: '', ownerPhone: '', ownerEmail: '',
    ownerSummaryEn: '', ownerSummaryNe: '',
  });
  const [siteSaving, setSiteSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState(null); // 'logo' | 'owner' | 'product'

  // ── Owner Profile editable arrays ───────────────────────────────────────────
  const [ownerBio, setOwnerBio] = useState([]);   // [{en, ne}]
  const [ownerQuotes, setOwnerQuotes] = useState([]); // [{en, ne}]
  const [ownerMission, setOwnerMission] = useState([]); // [{en, ne}]
  const [ownerKpis, setOwnerKpis] = useState([]); // [{value, labelEn, labelNe}]

  const buildOwnerForm = (s) => ({
    siteNameEn: s?.siteNameEn || '',
    siteNameNe: s?.siteNameNe || '',
    taglineEn: s?.taglineEn || '',
    taglineNe: s?.taglineNe || '',
    logoUrl: s?.logoUrl || '',
    ownerNameEn: s?.ownerNameEn || '',
    ownerNameNe: s?.ownerNameNe || '',
    ownerRoleEn: s?.ownerRoleEn || '',
    ownerRoleNe: s?.ownerRoleNe || '',
    ownerImageUrl: s?.ownerImageUrl || '',
    ownerHometownEn: s?.ownerHometownEn || '',
    ownerHometownNe: s?.ownerHometownNe || '',
    ownerHandle: s?.ownerHandle || '',
    ownerWebsite: s?.ownerWebsite || '',
    ownerPhone: s?.ownerPhone || '',
    ownerEmail: s?.ownerEmail || '',
    ownerSummaryEn: s?.ownerSummaryEn || '',
    ownerSummaryNe: s?.ownerSummaryNe || '',
  });

  // ── Product upload page state ─────────────────────────────────────────────
  const [productUpload, setProductUpload] = useState({
    ...EMPTY_PRODUCT,
    imageFile: null,
    imagePreview: null,
  });
  const [productUploading, setProductUploading] = useState(false);

  // Simple CRUD form states
  const [catForm, setCatForm] = useState({ id: null, slug: '', name: '', nameNe: '', description: '' });
  const [supForm, setSupForm] = useState({ id: null, name: '', contact_email: '', phone: '', address: '' });
  const [custForm, setCustForm] = useState({ id: null, name: '', email: '', phone: '', address: '' });

  // Buy / Sell Order Builder state
  const [orderType, setOrderType] = useState('purchase'); // 'purchase' | 'sale'
  const [orderParty, setOrderParty] = useState({ supplier_id: '', customer_name: '', customer_phone: '', notes: '' });
  const [orderLines, setOrderLines] = useState([{ product_id: '', quantity: 10, price: '' }]);
  const [orderPreview, setOrderPreview] = useState(null);
  const [orderFeedback, setOrderFeedback] = useState(null); // { type, message, order, stockErrors }
  const [orderFilter, setOrderFilter] = useState('all');
  const [prodSearch, setProdSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [catSearch, setCatSearch] = useState('');
  const [supSearch, setSupSearch] = useState('');
  const [custSearch, setCustSearch] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const downloadCsv = (filename, headers, rows) => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const showToast = (first, second = 'ok') => {
    const isSwapped = (first === 'ok' || first === 'err') && typeof second === 'string' && second !== 'ok' && second !== 'err';
    const text = isSwapped ? second : first;
    const type = isSwapped ? first : second;
    setToast({ text, type });
    window.setTimeout(() => setToast(null), 3200);
  };

  const profileRefreshedRef = useRef(false);

  useEffect(() => {
    if (avm.isLoggedIn) {
      wvm.loadCpanelData();
      handleLoadSiteSettings();
      if (!avm.currentUser?.role && !profileRefreshedRef.current) {
        profileRefreshedRef.current = true;
        authViewModel.refreshProfile().then((ok) => {
          if (!ok && /401|token|authorized/i.test(authViewModel.error || '')) {
            authViewModel.logout();
          }
        });
      }
    } else {
      profileRefreshedRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avm.isLoggedIn]);

  useEffect(() => {
    if (avm.isLoggedIn && avm.currentUser?.role === 'admin') {
      wvm.loadTeamMembers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avm.isLoggedIn, avm.currentUser?.role]);

  useEffect(() => {
    const map = {};
    wvm.cpanelProducts.forEach((p) => {
      map[p.id] = { price: p.price, stock: p.stock, unit: p.unit || 'kg' };
    });
    setInlineEdits(map);
  }, [wvm.cpanelProducts]);

  const buildSiteForm = (s) => buildOwnerForm(s);

  const handleLoadSiteSettings = async () => {
    const ok = await wvm.loadSiteSettings();
    if (!ok) return;
    const s = websiteViewModel.siteSettings;
    setSiteSettings(s);
    setSiteForm(buildOwnerForm(s));
    setOwnerBio(Array.isArray(s?.ownerBiography) ? s.ownerBiography : []);
    setOwnerQuotes(Array.isArray(s?.ownerQuotes) ? s.ownerQuotes : []);
    setOwnerMission(Array.isArray(s?.ownerMissionPoints) ? s.ownerMissionPoints : []);
    setOwnerKpis(Array.isArray(s?.ownerKpis) ? s.ownerKpis : []);
  };

  const isWebsiteDirty = Boolean(
    siteSettings && (
      siteForm.siteNameEn !== (siteSettings.siteNameEn || '') ||
      siteForm.siteNameNe !== (siteSettings.siteNameNe || '') ||
      siteForm.taglineEn !== (siteSettings.taglineEn || '') ||
      siteForm.taglineNe !== (siteSettings.taglineNe || '') ||
      siteForm.logoUrl !== (siteSettings.logoUrl || '')
    ),
  );

  const isOwnerDirty = Boolean(
    siteSettings && (
      siteForm.ownerNameEn !== (siteSettings.ownerNameEn || '') ||
      siteForm.ownerNameNe !== (siteSettings.ownerNameNe || '') ||
      siteForm.ownerRoleEn !== (siteSettings.ownerRoleEn || '') ||
      siteForm.ownerRoleNe !== (siteSettings.ownerRoleNe || '') ||
      siteForm.ownerImageUrl !== (siteSettings.ownerImageUrl || '') ||
      siteForm.ownerHometownEn !== (siteSettings.ownerHometownEn || '') ||
      siteForm.ownerHometownNe !== (siteSettings.ownerHometownNe || '') ||
      siteForm.ownerHandle !== (siteSettings.ownerHandle || '') ||
      siteForm.ownerWebsite !== (siteSettings.ownerWebsite || '') ||
      siteForm.ownerPhone !== (siteSettings.ownerPhone || '') ||
      siteForm.ownerEmail !== (siteSettings.ownerEmail || '') ||
      siteForm.ownerSummaryEn !== (siteSettings.ownerSummaryEn || '') ||
      siteForm.ownerSummaryNe !== (siteSettings.ownerSummaryNe || '') ||
      JSON.stringify(ownerBio) !== JSON.stringify(Array.isArray(siteSettings.ownerBiography) ? siteSettings.ownerBiography : []) ||
      JSON.stringify(ownerQuotes) !== JSON.stringify(Array.isArray(siteSettings.ownerQuotes) ? siteSettings.ownerQuotes : []) ||
      JSON.stringify(ownerMission) !== JSON.stringify(Array.isArray(siteSettings.ownerMissionPoints) ? siteSettings.ownerMissionPoints : []) ||
      JSON.stringify(ownerKpis) !== JSON.stringify(Array.isArray(siteSettings.ownerKpis) ? siteSettings.ownerKpis : [])
    ),
  );

  const uploadLogo = async (file) => {
    setUploadingField('logo');
    try {
      return await wvm.uploadImage(file);
    } finally {
      setUploadingField(null);
    }
  };

  const uploadOwnerImage = async (file) => {
    setUploadingField('owner');
    try {
      return await wvm.uploadImage(file);
    } finally {
      setUploadingField(null);
    }
  };

  const uploadProductImage = async (file) => {
    setUploadingField('product');
    try {
      return await wvm.uploadImage(file);
    } finally {
      setUploadingField(null);
    }
  };

  const handleLogoUploaded = (url) => setSiteForm((f) => ({ ...f, logoUrl: url }));
  const handleOwnerImageUploaded = (url) => setSiteForm((f) => ({ ...f, ownerImageUrl: url }));
  const handleProductImageUploaded = (url) =>
    setProductUpload((p) => ({ ...p, img: url, imagePreview: url }));

  const isUploading = (field) => uploadingField === field;

  // ── Direct Email & Password Login Screen (no extra gate click) ───────────────
  if (!avm.isLoggedIn) {
    return (
      <LoginScreen
        authViewModel={authViewModel}
        navigateTo={navigateTo}
      />
    );
  }

  // ── Product Handlers ────────────────────────────────────────────────────────
  const handleInlineSave = async (productId) => {
    const edit = inlineEdits[productId];
    if (!edit) return;
    try {
      await wvm.saveProduct(productId, {
        price: Number(edit.price),
        stock: Math.floor(Number(edit.stock)),
        unit: edit.unit || 'kg',
      });
      showToast(`Product #${productId} updated!`);
    } catch (e) {
      showToast(e.message || 'Update failed', 'err');
    }
  };

  const adjustInlineStock = (productId, delta) => {
    setInlineEdits((prev) => {
      const cur = prev[productId] || { stock: 0 };
      return {
        ...prev,
        [productId]: { ...cur, stock: Math.max(0, Math.floor(Number(cur.stock || 0) + delta)) },
      };
    });
  };

  const openAddProduct = () => {
    const firstCat = wvm.cpanelCategories[0]?.id ?? 1;
    const firstSup = wvm.cpanelSuppliers[0]?.id ?? '';
    setProductModal({ id: null, data: { ...EMPTY_PRODUCT, category_id: firstCat, supplier_id: firstSup } });
  };

  const openEditProduct = (p) => {
    setProductModal({
      id: p.id,
      data: {
        sku: p.sku || '',
        nameEn: p.nameEn || '',
        nameNe: p.nameNe || '',
        subEn: p.subEn || '',
        subNe: p.subNe || '',
        descEn: p.descEn || '',
        descNe: p.descNe || '',
        overviewEn: p.overviewEn || '',
        overviewNe: p.overviewNe || '',
        origin: p.origin || 'Bagchaur, Salyan, Nepal',
        delivery_note: p.delivery_note || '',
        warranty_badge: p.warranty_badge || '',
        category_id: p.category_id || 1,
        supplier_id: p.supplier_id || '',
        price: p.price ?? 0,
        mrp: p.mrp ?? 0,
        stock: p.stock ?? 0,
        unit: p.unit || 'kg',
        img: p.img || '',
        imagesText: (p.images || []).join('\n'),
        specsText: JSON.stringify(p.specs || [], null, 2),
        highlightsText: JSON.stringify(p.highlights || [], null, 2),
        variantsText: JSON.stringify(p.variants || [], null, 2),
        highlight: Boolean(p.highlight),
      },
    });
  };

  const handleSaveProductModal = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const parseArr = (txt, label) => {
        try {
          const parsed = JSON.parse(txt || '[]');
          if (!Array.isArray(parsed)) throw new Error();
          return parsed;
        } catch {
          throw new Error(`${label} format is invalid. Please provide a valid list.`);
        }
      };
      const images = String(productModal.data.imagesText || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      await wvm.saveProduct(productModal.id, {
        ...productModal.data,
        category_id: Number(productModal.data.category_id),
        supplier_id: productModal.data.supplier_id ? Number(productModal.data.supplier_id) : null,
        price: Number(productModal.data.price),
        mrp: Number(productModal.data.mrp) || 0,
        stock: Math.floor(Number(productModal.data.stock)),
        img: productModal.data.img || images[0] || '',
        images,
        specs: parseArr(productModal.data.specsText, 'Specifications'),
        highlights: parseArr(productModal.data.highlightsText, 'Highlights'),
        variants: parseArr(productModal.data.variantsText, 'Variants'),
      });
      setProductModal(null);
      showToast(productModal.id ? 'Product & specifications updated!' : 'New product added!');
    } catch (err) {
      showToast(err.message || 'Failed to save product', 'err');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await wvm.removeProduct(id);
      showToast(`Deleted "${name}"`);
    } catch (e) {
      showToast(e.message || 'Delete failed', 'err');
    }
  };

  // ── Website Settings Handlers ─────────────────────────────────────────────
  const handleSaveSiteSettings = async (e) => {
    e.preventDefault();
    setSiteSaving(true);
    try {
      const payload = {
        ...siteForm,
        ownerBiography: ownerBio,
        ownerQuotes: ownerQuotes,
        ownerMissionPoints: ownerMission,
        ownerKpis: ownerKpis,
      };
      const updated = await wvm.saveSiteSettings(payload);
      setSiteSettings(updated);
      setSiteForm(buildOwnerForm(updated));
      setOwnerBio(Array.isArray(updated?.ownerBiography) ? updated.ownerBiography : []);
      setOwnerQuotes(Array.isArray(updated?.ownerQuotes) ? updated.ownerQuotes : []);
      setOwnerMission(Array.isArray(updated?.ownerMissionPoints) ? updated.ownerMissionPoints : []);
      setOwnerKpis(Array.isArray(updated?.ownerKpis) ? updated.ownerKpis : []);
      showToast('Owner profile & website settings saved & live on the storefront!');
    } catch (err) {
      showToast(err.message || 'Failed to save website settings', 'err');
    } finally {
      setSiteSaving(false);
    }
  };

  // ── Product Upload Page Handler ───────────────────────────────────────────
  const parseJsonSafe = (txt, label) => {
    if (!txt || String(txt).trim() === '') return [];
    try {
      const parsed = JSON.parse(txt);
      if (!Array.isArray(parsed)) throw new Error();
      return parsed;
    } catch {
      throw new Error(`${label} format is invalid. Please provide a valid list.`);
    }
  };

  const handleSaveProductUpload = async (e) => {
    e.preventDefault();
    setProductUploading(true);
    try {
      const images = productUpload.img ? [productUpload.img] : [];
      await wvm.saveProduct(null, {
        ...productUpload,
        category_id: Number(productUpload.category_id),
        supplier_id: productUpload.supplier_id ? Number(productUpload.supplier_id) : null,
        price: Number(productUpload.price),
        mrp: Number(productUpload.mrp) || 0,
        stock: Math.floor(Number(productUpload.stock)),
        img: productUpload.img || '',
        images,
        specs: parseJsonSafe(productUpload.specsText, 'Specifications'),
        highlights: parseJsonSafe(productUpload.highlightsText, 'Highlights'),
        variants: parseJsonSafe(productUpload.variantsText, 'Variants'),
      });
      setProductUpload({ ...EMPTY_PRODUCT, imageFile: null, imagePreview: null });
      showToast('Product uploaded & saved!');
      await wvm.loadCpanelData();
    } catch (err) {
      showToast(err.message || 'Product upload failed', 'err');
    } finally {
      setProductUploading(false);
    }
  };

  // ── Category / Supplier / Customer Handlers ─────────────────────────────────
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      await wvm.saveCategory(catForm.id, catForm);
      setCatForm({ id: null, slug: '', name: '', nameNe: '', description: '' });
      showToast(catForm.id ? 'Category updated!' : 'Category added!');
    } catch (err) {
      showToast(err.message || 'Category save failed', 'err');
    }
  };

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    try {
      await wvm.saveSupplier(supForm.id, supForm);
      setSupForm({ id: null, name: '', contact_email: '', phone: '', address: '' });
      showToast(supForm.id ? 'Supplier updated!' : 'Supplier added!');
    } catch (err) {
      showToast(err.message || 'Supplier save failed', 'err');
    }
  };

  const handleSaveCustomer = async (e) => {
    e.preventDefault();
    try {
      await wvm.saveCustomer(custForm.id, custForm);
      setCustForm({ id: null, name: '', email: '', phone: '', address: '' });
      showToast(custForm.id ? 'Customer updated!' : 'Customer added!');
    } catch (err) {
      showToast(err.message || 'Customer save failed', 'err');
    }
  };

  // ── Buy / Sell Order Builder Handlers ───────────────────────────────────────
  const buildOrderItems = () =>
    orderLines
      .filter((l) => l.product_id && Number(l.quantity) > 0)
      .map((l) => ({
        product_id: Number(l.product_id),
        quantity: Math.floor(Number(l.quantity)),
        ...(l.price !== '' ? { price: Number(l.price) } : {}),
      }));

  const handlePreviewOrder = async () => {
    const items = buildOrderItems();
    if (items.length === 0) {
      showToast('Add at least one product row.', 'err');
      return;
    }
    setOrderFeedback(null);
    try {
      const preview = await wvm.previewCpanelOrder({ order_type: orderType, items });
      setOrderPreview(preview);
    } catch (e) {
      showToast(e.message || 'Preview failed', 'err');
    }
  };

  const handleExecuteOrder = async () => {
    const items = buildOrderItems();
    if (items.length === 0) return;
    try {
      const res = await wvm.createCpanelOrder({
        order_type: orderType,
        supplier_id: orderType === 'purchase' && orderParty.supplier_id ? Number(orderParty.supplier_id) : null,
        customerName: orderType === 'sale' ? orderParty.customer_name : '',
        customerPhone: orderType === 'sale' ? orderParty.customer_phone : '',
        notes: orderParty.notes,
        items,
        allOrNothing: false,
      });
      setOrderPreview(null);
      setOrderFeedback({
        type: res.success ? 'ok' : 'err',
        message: res.message,
        order: res.order,
        stockErrors: res.stockErrors,
      });
      if (res.success) {
        setOrderLines([{ product_id: '', quantity: 10, price: '' }]);
        setOrderParty({ supplier_id: '', customer_name: '', customer_phone: '', notes: '' });
      }
      showToast(res.message, res.success ? 'ok' : 'err');
    } catch (e) {
      setOrderFeedback({
        type: 'err',
        message: e.message || 'Order execution failed.',
        stockErrors: e.data?.stockErrors ?? [],
      });
      showToast(e.message || 'Order failed', 'err');
    }
  };

  const filteredOrders = wvm.cpanelOrders.filter((o) => {
    if (orderFilter === 'failed' && o.status !== 'failed') return false;
    if ((orderFilter === 'sale' || orderFilter === 'purchase') && o.order_type !== orderFilter) return false;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      `#ord-${String(o.id).padStart(4, '0')}`.includes(q) ||
      (o.customer_name || '').toLowerCase().includes(q) ||
      (o.supplier_name || '').toLowerCase().includes(q) ||
      (o.notes || '').toLowerCase().includes(q) ||
      (o.items || []).some((it) => (it.product_name || '').toLowerCase().includes(q))
    );
  });

  const filteredCpanelProducts = wvm.cpanelProducts.filter((p) => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (p.nameEn || '').toLowerCase().includes(q) ||
      (p.nameNe || '').includes(q) ||
      (p.categoryName || '').toLowerCase().includes(q)
    );
  });

  const filteredCategories = wvm.cpanelCategories.filter((c) => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return true;
    return (c.name || '').toLowerCase().includes(q) || (c.slug || '').toLowerCase().includes(q);
  });

  const filteredSuppliers = wvm.cpanelSuppliers.filter((s) => {
    const q = supSearch.trim().toLowerCase();
    if (!q) return true;
    return (s.name || '').toLowerCase().includes(q) || (s.phone || '').toLowerCase().includes(q) || (s.contact_email || '').toLowerCase().includes(q);
  });

  const filteredCustomers = wvm.cpanelCustomers.filter((c) => {
    const q = custSearch.trim().toLowerCase();
    if (!q) return true;
    return (c.name || '').toLowerCase().includes(q) || (c.phone || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q);
  });

  const navItems = [
    { id: 'overview', icon: '📊', label: 'Overview', group: 'Core' },
    { id: 'alerts', icon: '🔔', label: `Alerts (${wvm.crmUnreadCount})`, group: 'Core' },
    { id: 'inquiries', icon: '✉', label: `Messages (${wvm.cpanelContacts.length + wvm.cpanelInquiries.length})`, group: 'Core' },
    { id: 'home-sections', icon: '🏠', label: 'गृहपृष्ठ (Home)', group: 'Website CMS' },
    { id: 'about-pages', icon: 'ℹ️', label: 'हाम्रो बारेमा (About Us)', group: 'Website CMS' },
    { id: 'owner', icon: '👤', label: 'प्रोप्राइटर र टोली', group: 'Website CMS' },
    { id: 'blog', icon: '📰', label: 'समाचार र कार्यक्रम', group: 'Website CMS' },
    { id: 'facilities-pages', icon: '🛠️', label: 'सुविधाहरू (Facilities)', group: 'Website CMS' },
    { id: 'sections', icon: '🖼️', label: 'ग्यालेरी र हब', group: 'Website CMS' },
    { id: 'contact-location', icon: '📍', label: 'सम्पर्क र नक्सा', group: 'Website CMS' },
    { id: 'careers-page', icon: '💼', label: 'करियर (Careers)', group: 'Website CMS' },
    { id: 'website', icon: '🏢', label: 'Website Settings', group: 'Website CMS' },
    { id: 'seo', icon: '🔎', label: 'SEO & AI Search', group: 'Website CMS' },
    { id: 'pos', icon: '⚡', label: 'Quick POS & Udharo', group: 'Inventory' },
    { id: 'products', icon: '📦', label: `Products (${wvm.cpanelProducts.length})`, group: 'Inventory' },
    { id: 'product-upload', icon: '📤', label: 'Product Upload', group: 'Inventory' },
    { id: 'orders', icon: '🔁', label: `Buy / Sell (${wvm.cpanelOrders.length})`, group: 'Inventory' },
    { id: 'categories', icon: '🗂', label: `Categories (${wvm.cpanelCategories.length})`, group: 'Inventory' },
    { id: 'suppliers', icon: '🚛', label: `Suppliers (${wvm.cpanelSuppliers.length})`, group: 'Inventory' },
    { id: 'customers', icon: '👥', label: `Customers (${wvm.cpanelCustomers.length})`, group: 'Inventory' },
    { id: 'inbox', icon: '💬', label: `CRM Inbox (${wvm.crmConversations.length})`, group: 'CRM & WhatsApp' },
    { id: 'pipeline', icon: '📈', label: `CRM Pipeline (${wvm.crmDeals.length})`, group: 'CRM & WhatsApp' },
    { id: 'broadcasts', icon: '📣', label: `Broadcasts (${wvm.crmBroadcasts.length})`, group: 'CRM & WhatsApp' },
    { id: 'automations', icon: '⚡', label: `Automations (${wvm.crmAutomations.length})`, group: 'CRM & WhatsApp' },
    { id: 'templates', icon: '📝', label: 'Templates', group: 'CRM & WhatsApp' },
    { id: 'flows', icon: '🔀', label: 'Flows & Cron', group: 'CRM & WhatsApp' },
    { id: 'ai', icon: '🤖', label: 'AI Assistant', group: 'CRM & WhatsApp' },
    { id: 'wa_settings', icon: '🔌', label: 'WA & CRM Sync', group: 'CRM & WhatsApp' },
    { id: 'crm_tools', icon: '🏷', label: 'Tags & Replies', group: 'CRM & WhatsApp' },
  ];
  const navGroups = ['Core', 'Website CMS', 'Inventory', 'CRM & WhatsApp'];

  const sum = wvm.cpanelSummary;

  return (
    <div className="dt-app gss-cpanel">
      {/* Compact sticky mobile/tablet bar (hidden on desktop > 1024px) */}
      <div className="gss-cpanel-mobile-bar">
        <button
          type="button"
          className="gss-cpanel-menu-btn"
          aria-label="Toggle cPanel navigation"
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((o) => !o)}
        >
          ☰ Menu
        </button>
        <strong className="gss-cpanel-mobile-title">
          {navItems.find((n) => n.id === activeTab)?.label || 'Dhakal Admin'}
        </strong>
        <a
          href="https://crm.dhakaltradersandsuppliers.com.np"
          target="_blank"
          rel="noopener noreferrer"
          className="gss-cpanel-crm-mini"
        >
          CRM ↗
        </a>
      </div>

      {mobileNavOpen && (
        <div
          className="gss-cpanel-backdrop"
          aria-hidden="true"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Sidebar (desktop fixed rail / mobile & tablet slide-over drawer) */}
      <aside className={`gss-cpanel-side${mobileNavOpen ? ' is-open' : ''}`}>
        <div className="gss-cpanel-brand" onClick={() => navigateTo(AppRoutes.dhakal)} role="button" tabIndex={0}>
          <img src={dhakalLogo} alt="Dhakal Traders" />
          <div>
            <strong>Dhakal Admin</strong>
            <span>Store &amp; Website</span>
          </div>
          <button
            type="button"
            className="gss-cpanel-close-btn"
            aria-label="Close navigation"
            onClick={(e) => {
              e.stopPropagation();
              setMobileNavOpen(false);
            }}
          >
            ×
          </button>
        </div>

        <div className="gss-cp-search-wrap">
          <input
            type="search"
            className="gss-cp-nav-search"
            placeholder="⌕ Find tab..."
            aria-label="Filter cPanel navigation"
            value={navQuery}
            onChange={(e) => setNavQuery(e.target.value)}
          />
          {navQuery && (
            <button
              type="button"
              className="gss-cp-search-clear"
              aria-label="Clear search"
              onClick={() => setNavQuery('')}
            >
              ×
            </button>
          )}
        </div>

        <nav className="gss-cpanel-nav">
          {navGroups.map((group) => {
            const q = navQuery.trim().toLowerCase();
            const groupItems = navItems.filter(
              (item) =>
                item.group === group &&
                (!q || item.label.toLowerCase().includes(q) || group.toLowerCase().includes(q)),
            );
            if (groupItems.length === 0) return null;
            return (
              <div key={group} className="gss-cp-nav-group">
                <div className="gss-cp-group-label">{group}</div>
                {groupItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`gss-cpanel-tab${activeTab === item.id ? ' is-active' : ''}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="gss-cpanel-side-foot">
          <div className="gss-cpanel-user">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <strong>{avm.currentUser?.name || 'Admin'}</strong>
              <span className="gss-cp-role-badge">
                {(avm.currentUser?.role || 'staff').toUpperCase()}
              </span>
            </div>
            <span>{avm.currentUser?.email || ''}</span>
          </div>
          <button
            type="button"
            className="gss-btn gss-btn--outline gss-btn--sm"
            style={{ width: '100%', background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => navigateTo(AppRoutes.dhakal)}
          >
            🌐 View Website
          </button>
          {avm.currentUser?.role === 'admin' && typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname) && (
            <a
              href="http://localhost:5002/swagger"
              target="_blank"
              rel="noopener noreferrer"
              className="gss-btn gss-btn--outline gss-btn--sm"
              style={{ width: '100%', background: 'rgba(255,255,255,0.08)', color: '#bae6fd', borderColor: 'rgba(255,255,255,0.2)', textAlign: 'center' }}
            >
              ↗ Developer API Docs
            </a>
          )}
          <button
            type="button"
            className="gss-btn gss-btn--cyan gss-btn--sm"
            style={{ width: '100%' }}
            onClick={() => navigateTo(AppRoutes.dhakal)}
          >
            ← Live Storefront
          </button>
          <button
            type="button"
            className="gss-btn gss-btn--outline gss-btn--sm"
            style={{ width: '100%', background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => {
              avm.logout();
              navigateTo(AppRoutes.dhakal);
            }}
          >
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="gss-cpanel-main">
        <header className="gss-cpanel-top">
          <div>
            <h1>{navItems.find((n) => n.id === activeTab)?.label}</h1>
            <p>Dhakal Traders &amp; Suppliers — Changes publish live to your website and store.</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a
              href="https://crm.dhakaltradersandsuppliers.com.np"
              target="_blank"
              rel="noopener noreferrer"
              className="gss-btn gss-btn--cyan gss-btn--sm"
              title="Open WhatsApp CRM"
            >
              💬 Open CRM ↗
            </a>
            <button
              type="button"
              className="gss-btn gss-btn--outline gss-btn--sm"
              onClick={() => wvm.loadCpanelData()}
              disabled={wvm.cpanelLoading}
            >
              {wvm.cpanelLoading ? 'Syncing...' : '↻ Refresh'}
            </button>
            <button
              type="button"
              className="gss-btn gss-btn--navy gss-btn--sm"
              onClick={openAddProduct}
            >
              + Add Product
            </button>
          </div>
        </header>

        {toast && (
          <div className={`gss-alert ${toast.type === 'err' ? 'gss-alert--error' : 'gss-alert--success'}`}>
            {toast.text}
          </div>
        )}

        {wvm.cpanelError && (
          <div className="gss-alert gss-alert--error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <span><strong>Error:</strong> {wvm.cpanelError}</span>
            {(wvm.cpanelError.toLowerCase().includes('user not found') || wvm.cpanelError.includes('401') || wvm.cpanelError.toLowerCase().includes('not authorized')) && (
              <button
                type="button"
                className="gss-btn gss-btn--navy gss-btn--sm"
                onClick={() => {
                  avm.logout();
                  window.sessionStorage.setItem('post_login_route', AppRoutes.cpanel);
                  navigateTo(AppRoutes.login);
                }}
              >
                Sign In Again
              </button>
            )}
          </div>
        )}

        {/* 1. OVERVIEW */}
        {activeTab === 'overview' && sum && (
          <div className="gss-cpanel-section">
            {/* Executive Quick Actions Strip */}
            <div className="gss-cp-quick-grid">
              <button type="button" className="gss-cp-quick-tile" onClick={openAddProduct}>
                <span className="gss-cp-quick-ico">📦</span>
                <div><strong>Add Product</strong><small>Update live catalog</small></div>
              </button>
              <button type="button" className="gss-cp-quick-tile" onClick={() => setActiveTab('blog')}>
                <span className="gss-cp-quick-ico">📰</span>
                <div><strong>Manage Blog</strong><small>Edit photos &amp; text</small></div>
              </button>
              <button type="button" className="gss-cp-quick-tile" onClick={() => setActiveTab('orders')}>
                <span className="gss-cp-quick-ico">🔁</span>
                <div><strong>Buy / Sell Order</strong><small>Stock in &amp; out</small></div>
              </button>
              <button type="button" className="gss-cp-quick-tile" onClick={() => setActiveTab('inbox')}>
                <span className="gss-cp-quick-ico">💬</span>
                <div><strong>CRM Inbox</strong><small>{(wvm.crmConversations || []).length} conversations</small></div>
              </button>
              <button type="button" className="gss-cp-quick-tile" onClick={() => navigateTo('/blog')}>
                <span className="gss-cp-quick-ico">🌐</span>
                <div><strong>Open /blog ↗</strong><small>Live public portal</small></div>
              </button>
            </div>

            {(sum.lowStockCount > 0 || sum.outOfStockCount > 0) && (
              <div className="gss-cp-alert-banner">
                <div>
                  <strong>⚠ Stock Attention Needed:</strong>{' '}
                  {sum.lowStockCount} low-stock item(s) and {sum.outOfStockCount} out-of-stock item(s).
                </div>
                <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => setActiveTab('orders')}>
                  Restock Now →
                </button>
              </div>
            )}

            <div className="gss-kpi-grid">
              <div className="gss-kpi-card">
                <span>Total Products</span>
                <strong>{sum.totalProducts}</strong>
                <small>{sum.categoriesCount} categories</small>
              </div>
              <div className="gss-kpi-card">
                <span>Total Stock Units</span>
                <strong>{fmt(sum.totalUnits)}</strong>
                <small>{sum.lowStockCount} low / {sum.outOfStockCount} out</small>
              </div>
              <div className="gss-kpi-card">
                <span>Inventory Value</span>
                <strong>Rs. {fmt(sum.inventoryValue)}</strong>
                <small>Current stock value</small>
              </div>
              <div className="gss-kpi-card gss-kpi-card--cyan">
                <span>Total Sales (Out)</span>
                <strong>Rs. {fmt(sum.totalSales)}</strong>
                <small>{sum.saleCount} sale orders</small>
              </div>
              <div className="gss-kpi-card gss-kpi-card--navy">
                <span>Total Purchases (In)</span>
                <strong>Rs. {fmt(sum.totalPurchases)}</strong>
                <small>{sum.purchaseCount} purchase orders</small>
              </div>
              <div className="gss-kpi-card">
                <span>Partners</span>
                <strong>{sum.customersCount + sum.suppliersCount}</strong>
                <small>{sum.customersCount} customers · {sum.suppliersCount} suppliers</small>
              </div>
            </div>

            <div className="gss-cpanel-grid2">
              <div className="gss-cpanel-card">
                <h3>Low Stock Watchlist (≤ 50)</h3>
                {(sum.lowStockProducts || []).length === 0 ? (
                  <p className="gss-muted">All products are well-stocked!</p>
                ) : (
                  <table className="gss-table">
                    <thead>
                      <tr><th>Product</th><th>Stock</th><th>Price</th></tr>
                    </thead>
                    <tbody>
                      {(sum.lowStockProducts || []).map((p) => (
                        <tr key={p.id}>
                          <td><strong>{p.nameEn}</strong></td>
                          <td>
                            <span className={`gss-pill-tag ${p.stock === 0 ? 'is-red' : 'is-amber'}`}>
                              {p.stock} {p.unit}
                            </span>
                          </td>
                          <td>Rs. {fmt(p.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="gss-cpanel-card">
                <h3>Recent Orders</h3>
                {(sum.recentOrders || []).length === 0 ? (
                  <p className="gss-muted">No orders yet. Try buying from the storefront or Buy / Sell tab.</p>
                ) : (
                  <table className="gss-table">
                    <thead>
                      <tr><th>ID</th><th>Type</th><th>Status</th><th>Total</th></tr>
                    </thead>
                    <tbody>
                      {(sum.recentOrders || []).map((o) => (
                        <tr key={o.id}>
                          <td><strong>#ORD-{String(o.id).padStart(4, '0')}</strong></td>
                          <td><span className={`gss-pill-tag ${o.order_type === 'sale' ? 'is-blue' : 'is-green'}`}>{o.order_type}</span></td>
                          <td><span className={`gss-pill-tag ${o.status === 'completed' ? 'is-green' : o.status === 'partial' ? 'is-amber' : 'is-red'}`}>{o.status}</span></td>
                          <td>Rs. {fmt(o.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. PRODUCTS (INLINE DB EDIT + FULL CRUD) */}
        {activeTab === 'products' && (
          <div className="gss-cpanel-card">
            <div className="gss-card-head">
              <h3>Manage Products, Prices &amp; Stock Quantities</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="search"
                  className="gss-input"
                  style={{ width: 210, padding: '7px 12px' }}
                  placeholder="Search products..."
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                />
                <button
                  type="button"
                  className="gss-btn gss-btn--outline gss-btn--sm"
                  onClick={() =>
                    downloadCsv(
                      'dhakal-inventory-products.csv',
                      ['ID', 'Name (EN)', 'Name (NE)', 'Category', 'Price', 'Stock', 'Unit'],
                      filteredCpanelProducts.map((p) => [p.id, p.nameEn, p.nameNe, p.categoryName || p.category, p.price, p.stock, p.unit]),
                    )
                  }
                >
                  ↓ Export CSV
                </button>
                <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={openAddProduct}>
                  + New Product
                </button>
              </div>
            </div>
            <PaginatedSection items={filteredCpanelProducts} pageSize={15} resetKey={prodSearch} itemLabel="products">
              {(pageProducts) => (
                <div className="gss-table-wrap">
                  <table className="gss-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price (Rs.)</th>
                        <th>Stock Qty</th>
                        <th>Unit</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageProducts.length === 0 ? (
                        <tr><td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>No products match your search.</td></tr>
                      ) : pageProducts.map((p) => {
                    const edit = inlineEdits[p.id] || { price: p.price, stock: p.stock, unit: p.unit || 'kg' };
                    return (
                      <tr key={p.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img src={p.img} alt={p.nameEn} className="gss-cp-thumb" />
                            <div>
                              <strong>{p.nameEn}</strong>
                              <div className="gss-td-sub">{p.nameNe}</div>
                            </div>
                          </div>
                        </td>
                        <td><span className="gss-pill-tag is-blue">{p.categoryName || p.category}</span></td>
                        <td>
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            className="gss-cp-input"
                            value={edit.price}
                            onChange={(e) =>
                              setInlineEdits((prev) => ({
                                ...prev,
                                [p.id]: { ...edit, price: e.target.value },
                              }))
                            }
                          />
                        </td>
                        <td>
                          <div className="gss-cp-stock-edit">
                            <button type="button" onClick={() => adjustInlineStock(p.id, -10)}>−10</button>
                            <input
                              type="number"
                              min={0}
                              className="gss-cp-input gss-cp-input--sm"
                              value={edit.stock}
                              onChange={(e) =>
                                setInlineEdits((prev) => ({
                                  ...prev,
                                  [p.id]: { ...edit, stock: e.target.value },
                                }))
                              }
                            />
                            <button type="button" onClick={() => adjustInlineStock(p.id, 10)}>+10</button>
                          </div>
                        </td>
                        <td>
                          <input
                            type="text"
                            className="gss-cp-input gss-cp-input--xs"
                            value={edit.unit}
                            onChange={(e) =>
                              setInlineEdits((prev) => ({
                                ...prev,
                                [p.id]: { ...edit, unit: e.target.value },
                              }))
                            }
                          />
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="gss-btn gss-btn--outline gss-btn--sm"
                            style={{ marginRight: 6 }}
                            onClick={() => navigateTo(`/product/${p.id}`)}
                            title="Open full product detail page"
                          >
                            ↗ Page
                          </button>
                          <button
                            type="button"
                            className="gss-btn gss-btn--cyan gss-btn--sm"
                            style={{ marginRight: 6 }}
                            onClick={() => handleInlineSave(p.id)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="gss-btn gss-btn--outline gss-btn--sm"
                            style={{ marginRight: 6 }}
                            onClick={() => openEditProduct(p)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="gss-btn gss-btn--danger gss-btn--sm"
                            onClick={() => handleDeleteProduct(p.id, p.nameEn)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                    </tbody>
                  </table>
                </div>
              )}
            </PaginatedSection>
          </div>
        )}

        {/* 3. BUY / SELL ORDERS */}
        {activeTab === 'orders' && (
          <div className="gss-cpanel-section">
            <div className="gss-cpanel-card">
              <div className="gss-card-head">
                <h3>New Buy / Sell Transaction</h3>
                <div className="gss-segmented">
                  <button
                    type="button"
                    className={orderType === 'purchase' ? 'is-active' : ''}
                    onClick={() => { setOrderType('purchase'); setOrderPreview(null); setOrderFeedback(null); }}
                  >
                    + Purchase (Buy Stock In)
                  </button>
                  <button
                    type="button"
                    className={orderType === 'sale' ? 'is-active' : ''}
                    onClick={() => { setOrderType('sale'); setOrderPreview(null); setOrderFeedback(null); }}
                  >
                    − Sale (Sell Stock Out)
                  </button>
                </div>
              </div>

              <div className="gss-form-row" style={{ marginBottom: 14 }}>
                {orderType === 'purchase' ? (
                  <select
                    className="gss-input"
                    value={orderParty.supplier_id}
                    onChange={(e) => setOrderParty((p) => ({ ...p, supplier_id: e.target.value }))}
                  >
                    <option value="">Select Supplier (optional)</option>
                    {wvm.cpanelSuppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                ) : (
                  <>
                    <input
                      type="text"
                      className="gss-input"
                      placeholder="Customer Name"
                      value={orderParty.customer_name}
                      onChange={(e) => setOrderParty((p) => ({ ...p, customer_name: e.target.value }))}
                    />
                    <input
                      type="tel"
                      className="gss-input"
                      placeholder="Customer Phone"
                      value={orderParty.customer_phone}
                      onChange={(e) => setOrderParty((p) => ({ ...p, customer_phone: e.target.value }))}
                    />
                  </>
                )}
                <input
                  type="text"
                  className="gss-input"
                  placeholder="Reference / Notes"
                  value={orderParty.notes}
                  onChange={(e) => setOrderParty((p) => ({ ...p, notes: e.target.value }))}
                />
              </div>

              {orderLines.map((line, idx) => (
                <div key={idx} className="gss-order-line">
                  <select
                    className="gss-input"
                    value={line.product_id}
                    onChange={(e) => {
                      const prod = wvm.cpanelProducts.find((p) => p.id === Number(e.target.value));
                      setOrderLines((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, product_id: e.target.value, price: prod ? prod.price : '' } : row,
                        ),
                      );
                    }}
                  >
                    <option value="">Select product...</option>
                    {wvm.cpanelProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nameEn} (Stock: {p.stock} {p.unit} · Rs. {p.price})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    className="gss-input"
                    placeholder="Qty"
                    value={line.quantity}
                    onChange={(e) =>
                      setOrderLines((prev) => prev.map((row, i) => (i === idx ? { ...row, quantity: e.target.value } : row)))
                    }
                  />
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className="gss-input"
                    placeholder="Unit Price (Rs.)"
                    value={line.price}
                    onChange={(e) =>
                      setOrderLines((prev) => prev.map((row, i) => (i === idx ? { ...row, price: e.target.value } : row)))
                    }
                  />
                  <button
                    type="button"
                    className="gss-btn gss-btn--outline gss-btn--sm"
                    onClick={() => setOrderLines((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))}
                  >
                    ×
                  </button>
                </div>
              ))}

              <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="gss-btn gss-btn--outline gss-btn--sm"
                  onClick={() => setOrderLines((prev) => [...prev, { product_id: '', quantity: 10, price: '' }])}
                >
                  + Add Line Item
                </button>
                <button
                  type="button"
                  className="gss-btn gss-btn--navy gss-btn--sm"
                  onClick={handlePreviewOrder}
                >
                  Preview {orderType === 'purchase' ? 'Purchase' : 'Sale'} →
                </button>
              </div>

              {orderPreview && (
                <div className="gss-cp-preview">
                  <h4>Preview ({orderPreview.order_type.toUpperCase()}) — Total: Rs. {fmt(orderPreview.total)}</h4>
                  {orderPreview.stockErrors?.length > 0 && (
                    <div className="gss-alert gss-alert--warn">
                      {orderPreview.stockErrors.map((err, i) => (
                        <div key={i}>{err.nameEn || `#${err.product_id}`}: {err.reason} (Avail: {err.available}, Req: {err.requested})</div>
                      ))}
                    </div>
                  )}
                  <ul>
                    {orderPreview.items.map((it) => (
                      <li key={it.product_id}>
                        {it.nameEn} — {it.quantity} {it.unit} × Rs. {fmt(it.price)} = <strong>Rs. {fmt(it.line_total)}</strong>
                      </li>
                    ))}
                  </ul>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      className="gss-btn gss-btn--cyan gss-btn--sm"
                      disabled={orderPreview.items.length === 0}
                      onClick={handleExecuteOrder}
                    >
                      Confirm &amp; Execute Transaction ✓
                    </button>
                    <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setOrderPreview(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {orderFeedback && (
                <div className={`gss-alert ${orderFeedback.type === 'ok' ? 'gss-alert--success' : 'gss-alert--error'}`} style={{ marginTop: 14 }}>
                  <strong>{orderFeedback.type === 'ok' ? 'Success:' : 'Failed:'}</strong> {orderFeedback.message}
                  {orderFeedback.stockErrors?.length > 0 && (
                    <ul>
                      {orderFeedback.stockErrors.map((e, i) => (
                        <li key={i}>{e.nameEn || `#${e.product_id}`}: {e.reason}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="gss-cpanel-card">
              <div className="gss-card-head">
                <h3>Order History</h3>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    type="search"
                    className="gss-input"
                    style={{ width: 190, padding: '7px 12px' }}
                    placeholder="Search orders..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                  <div className="gss-segmented">
                    {['all', 'sale', 'purchase', 'failed'].map((f) => (
                      <button key={f} type="button" className={orderFilter === f ? 'is-active' : ''} onClick={() => setOrderFilter(f)}>
                        {f.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="gss-btn gss-btn--outline gss-btn--sm"
                    onClick={() =>
                      downloadCsv(
                        'dhakal-inventory-orders.csv',
                        ['Order ID', 'Date', 'Type', 'Status', 'Party', 'Items', 'Total', 'Notes'],
                        filteredOrders.map((o) => [
                          `ORD-${String(o.id).padStart(4, '0')}`,
                          o.date,
                          o.order_type,
                          o.status,
                          o.order_type === 'purchase' ? (o.supplier_name || '') : (o.customer_name || 'Guest'),
                          (o.items || []).map((it) => `${it.product_name} x${it.quantity}`).join('; '),
                          o.total,
                          o.notes || '',
                        ]),
                      )
                    }
                  >
                    ↓ CSV
                  </button>
                </div>
              </div>
              <PaginatedSection items={filteredOrders} pageSize={15} resetKey={`${orderFilter}|${orderSearch}`} itemLabel="orders">
                {(pageOrders) => (
                  <div className="gss-table-wrap">
                    <table className="gss-table">
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Date</th>
                          <th>Type</th>
                          <th>Status</th>
                          <th>Party</th>
                          <th>Items</th>
                          <th>Total</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageOrders.length === 0 ? (
                          <tr><td colSpan={8} style={{ textAlign: 'center', color: '#64748b' }}>No orders recorded yet.</td></tr>
                        ) : (
                          pageOrders.map((o) => (
                        <tr key={o.id}>
                          <td><strong>#ORD-{String(o.id).padStart(4, '0')}</strong></td>
                          <td>{new Date(o.date).toLocaleString()}</td>
                          <td><span className={`gss-pill-tag ${o.order_type === 'sale' ? 'is-blue' : 'is-green'}`}>{o.order_type}</span></td>
                          <td>
                            <select
                              className="gss-cp-input"
                              style={{ width: 108, padding: '4px 6px', fontSize: 12 }}
                              value={o.status}
                              onChange={(e) =>
                                wvm.updateOrder(o.id, { status: e.target.value })
                                  .then(() => showToast(`Order #${o.id} status updated`))
                                  .catch((err) => showToast(err.message, 'err'))
                              }
                            >
                              <option value="completed">completed</option>
                              <option value="partial">partial</option>
                              <option value="failed">failed</option>
                            </select>
                          </td>
                          <td>{o.order_type === 'purchase' ? (o.supplier_name || '—') : (o.customer_name || 'Guest')}</td>
                          <td>
                            {o.items?.length
                              ? o.items.map((it) => `${it.product_name} ×${it.quantity}`).join(', ')
                              : '—'}
                          </td>
                          <td><strong>Rs. {fmt(o.total)}</strong></td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                            <button
                              type="button"
                              className="gss-btn gss-btn--outline gss-btn--sm"
                              style={{ marginRight: 6 }}
                              onClick={() => setInvoiceOrder(o)}
                            >
                              🖨 Invoice
                            </button>
                            <button
                              type="button"
                              className="gss-btn gss-btn--danger gss-btn--sm"
                              title="Delete order and restore product stock"
                              onClick={() => {
                                const restore = o.status !== 'failed' && window.confirm('Restore product stock quantities before deleting this order?');
                                wvm.removeOrder(o.id, { restoreStock: restore }).then(() =>
                                  showToast(restore ? 'Order deleted & stock restored!' : 'Order deleted'),
                                );
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                      </tbody>
                    </table>
                  </div>
                )}
              </PaginatedSection>
            </div>
          </div>
        )}

        {/* Full CRM Flow Tabs (ported from D:\inventory_management-main\CRM / wacrm) */}
        {activeTab === 'pos' && <PosTab wvm={wvm} showToast={showToast} />}
        {activeTab === 'inbox' && <CrmInboxTab wvm={wvm} showToast={showToast} />}
        {activeTab === 'pipeline' && <CrmPipelineTab wvm={wvm} showToast={showToast} />}
        {activeTab === 'broadcasts' && <CrmBroadcastsTab wvm={wvm} showToast={showToast} />}
        {activeTab === 'automations' && <CrmAutomationsTab wvm={wvm} showToast={showToast} />}
        {activeTab === 'templates' && <CrmTemplatesTab showToast={showToast} />}
        {activeTab === 'flows' && <CrmFlowsTab showToast={showToast} />}
        {activeTab === 'ai' && <CrmAiTab showToast={showToast} />}
        {activeTab === 'wa_settings' && <CrmWaSettingsTab showToast={showToast} />}
        {activeTab === 'blog' && <BlogManagerTab showToast={showToast} navigateTo={navigateTo} />}
        {activeTab === 'crm_tools' && <CrmToolsTab wvm={wvm} showToast={showToast} />}
        {activeTab === 'alerts' && <CrmAlertsTab wvm={wvm} showToast={showToast} />}

        {/* 4. CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="gss-cpanel-grid2">
            <form className="gss-cpanel-card" onSubmit={handleSaveCategory}>
              <h3>{catForm.id ? 'Edit Category' : 'Add Category'}</h3>
              <div className="gss-form-stack">
                <input className="gss-input" placeholder="Slug (e.g. spices)" value={catForm.slug} onChange={(e) => setCatForm((f) => ({ ...f, slug: e.target.value }))} />
                <input className="gss-input" required placeholder="English Name *" value={catForm.name} onChange={(e) => setCatForm((f) => ({ ...f, name: e.target.value }))} />
                <input className="gss-input" placeholder="Nepali Name" value={catForm.nameNe} onChange={(e) => setCatForm((f) => ({ ...f, nameNe: e.target.value }))} />
                <textarea className="gss-input" rows={2} placeholder="Description" value={catForm.description} onChange={(e) => setCatForm((f) => ({ ...f, description: e.target.value }))} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">{catForm.id ? 'Update' : 'Add Category'}</button>
                  {catForm.id && (
                    <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setCatForm({ id: null, slug: '', name: '', nameNe: '', description: '' })}>Cancel</button>
                  )}
                </div>
              </div>
            </form>
            <div className="gss-cpanel-card">
              <div className="gss-card-head">
                <h3>Existing Categories</h3>
                <input type="search" className="gss-input" style={{ width: 170, padding: '6px 10px' }} placeholder="Search..." value={catSearch} onChange={(e) => setCatSearch(e.target.value)} />
              </div>
              <PaginatedSection items={filteredCategories} pageSize={15} resetKey={catSearch} itemLabel="categories" compact>
                {(pageCats) => (
                  <table className="gss-table">
                    <thead><tr><th>Name</th><th>Slug</th><th>Products</th><th></th></tr></thead>
                    <tbody>
                      {pageCats.length === 0 ? (
                        <tr><td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>No categories matched.</td></tr>
                      ) : pageCats.map((c) => (
                        <tr key={c.id}>
                          <td><strong>{c.name}</strong><div className="gss-td-sub">{c.nameNe}</div></td>
                          <td><code>{c.slug}</code></td>
                          <td>{c.product_count ?? 0}</td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" style={{ marginRight: 6 }} onClick={() => setCatForm({ id: c.id, slug: c.slug, name: c.name, nameNe: c.nameNe || '', description: c.description || '' })}>Edit</button>
                            <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => wvm.removeCategory(c.id).then(() => showToast('Category deleted')).catch((e) => showToast(e.message, 'err'))}>Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </PaginatedSection>
            </div>
          </div>
        )}

        {/* 5. SUPPLIERS */}
        {activeTab === 'suppliers' && (
          <div className="gss-cpanel-grid2">
            <form className="gss-cpanel-card" onSubmit={handleSaveSupplier}>
              <h3>{supForm.id ? 'Edit Supplier' : 'Add Supplier'}</h3>
              <div className="gss-form-stack">
                <input className="gss-input" required placeholder="Supplier Name *" value={supForm.name} onChange={(e) => setSupForm((f) => ({ ...f, name: e.target.value }))} />
                <input className="gss-input" placeholder="Phone" value={supForm.phone} onChange={(e) => setSupForm((f) => ({ ...f, phone: e.target.value }))} />
                <input className="gss-input" type="email" placeholder="Contact Email" value={supForm.contact_email} onChange={(e) => setSupForm((f) => ({ ...f, contact_email: e.target.value }))} />
                <input className="gss-input" placeholder="Address" value={supForm.address} onChange={(e) => setSupForm((f) => ({ ...f, address: e.target.value }))} />
                <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">{supForm.id ? 'Update' : 'Add Supplier'}</button>
              </div>
            </form>
            <div className="gss-cpanel-card">
              <div className="gss-card-head">
                <h3>Suppliers</h3>
                <input type="search" className="gss-input" style={{ width: 170, padding: '6px 10px' }} placeholder="Search..." value={supSearch} onChange={(e) => setSupSearch(e.target.value)} />
              </div>
              <PaginatedSection items={filteredSuppliers} pageSize={15} resetKey={supSearch} itemLabel="suppliers" compact>
                {(pageSups) => (
                  <table className="gss-table">
                    <thead><tr><th>Name</th><th>Phone</th><th>Address</th><th></th></tr></thead>
                    <tbody>
                      {pageSups.length === 0 ? (
                        <tr><td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>No suppliers matched.</td></tr>
                      ) : pageSups.map((s) => (
                        <tr key={s.id}>
                          <td><strong>{s.name}</strong><div className="gss-td-sub">{s.contact_email}</div></td>
                          <td>{s.phone}</td>
                          <td>{s.address}</td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" style={{ marginRight: 6 }} onClick={() => setSupForm(s)}>Edit</button>
                            <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => wvm.removeSupplier(s.id).then(() => showToast('Supplier deleted'))}>Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </PaginatedSection>
            </div>
          </div>
        )}

        {/* 6. CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="gss-cpanel-grid2">
            <form className="gss-cpanel-card" onSubmit={handleSaveCustomer}>
              <h3>{custForm.id ? 'Edit Customer' : 'Add Customer'}</h3>
              <div className="gss-form-stack">
                <input className="gss-input" required placeholder="Customer Name *" value={custForm.name} onChange={(e) => setCustForm((f) => ({ ...f, name: e.target.value }))} />
                <input className="gss-input" placeholder="Phone" value={custForm.phone} onChange={(e) => setCustForm((f) => ({ ...f, phone: e.target.value }))} />
                <input className="gss-input" type="email" placeholder="Email" value={custForm.email} onChange={(e) => setCustForm((f) => ({ ...f, email: e.target.value }))} />
                <input className="gss-input" placeholder="Address" value={custForm.address} onChange={(e) => setCustForm((f) => ({ ...f, address: e.target.value }))} />
                <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">{custForm.id ? 'Update' : 'Add Customer'}</button>
              </div>
            </form>
            <div className="gss-cpanel-card">
              <div className="gss-card-head">
                <h3>Customers</h3>
                <input type="search" className="gss-input" style={{ width: 170, padding: '6px 10px' }} placeholder="Search..." value={custSearch} onChange={(e) => setCustSearch(e.target.value)} />
              </div>
              <PaginatedSection items={filteredCustomers} pageSize={15} resetKey={custSearch} itemLabel="customers" compact>
                {(pageCusts) => (
                  <table className="gss-table">
                    <thead><tr><th>Name</th><th>Phone</th><th>Address</th><th></th></tr></thead>
                    <tbody>
                      {pageCusts.length === 0 ? (
                        <tr><td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>No customers matched.</td></tr>
                      ) : (
                        pageCusts.map((c) => (
                          <tr key={c.id}>
                            <td><strong>{c.name}</strong><div className="gss-td-sub">{c.email}</div></td>
                            <td>{c.phone}</td>
                            <td>{c.address}</td>
                            <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                              <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" style={{ marginRight: 6 }} onClick={() => setCustForm(c)}>Edit</button>
                              <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => wvm.removeCustomer(c.id).then(() => showToast('Customer deleted'))}>Delete</button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </PaginatedSection>
            </div>
          </div>
        )}

        {/* 7. WEBSITE MESSAGES & QUOTE INQUIRIES */}
        {activeTab === 'inquiries' && (
          <MessagesTab wvm={wvm} showToast={showToast} />
        )}

        {/* 7.5. SEO & AI AGENT DISCOVERY MANAGER */}
        {activeTab === 'seo' && (
          <SeoManagerTab showToast={showToast} />
        )}

        {/* 7B2. HOME & CORE SECTIONS (HERO, ABOUT, SERVICES, TIMUR SPECIALTY) */}
        {activeTab === 'home-sections' && (
          <HomeSectionsTab wvm={wvm} showToast={showToast} />
        )}

        {/* 7B3. ABOUT US PAGES (INTRODUCTION, HISTORY, MISSION & VISION) */}
        {activeTab === 'about-pages' && (
          <WebsitePagesTab mode="about" wvm={wvm} showToast={showToast} onOpenOwnerTab={() => setActiveTab('owner')} />
        )}

        {/* 7B4. FACILITIES PAGES (4 SUB-PAGES + DISPATCH SCHEDULE) */}
        {activeTab === 'facilities-pages' && (
          <WebsitePagesTab mode="facilities" wvm={wvm} showToast={showToast} />
        )}

        {/* 7B5. CAREERS PAGE */}
        {activeTab === 'careers-page' && (
          <WebsitePagesTab mode="careers" wvm={wvm} showToast={showToast} />
        )}

        {/* 7C. GALLERY, HUB & FAQ */}
        {activeTab === 'sections' && (
          <SiteSectionsTab wvm={wvm} showToast={showToast} initialTab="gallery" />
        )}

        {/* 7D. CONTACT & LOCATION */}
        {activeTab === 'contact-location' && (
          <SiteSectionsTab wvm={wvm} showToast={showToast} initialTab="location" />
        )}

        {/* 8. WEBSITE SETTINGS — BRANDING, LOGO & LIVE PREVIEW */}
        {activeTab === 'website' && (
          <WebsiteSettingsTab
            siteForm={siteForm}
            setSiteForm={setSiteForm}
            siteSettings={siteSettings}
            siteSaving={siteSaving}
            uploading={isUploading('logo')}
            uploadLogo={uploadLogo}
            onLogoUploaded={handleLogoUploaded}
            onReset={() => setSiteForm((f) => ({
              ...f,
              siteNameEn: siteSettings?.siteNameEn || '',
              siteNameNe: siteSettings?.siteNameNe || '',
              taglineEn: siteSettings?.taglineEn || '',
              taglineNe: siteSettings?.taglineNe || '',
              logoUrl: siteSettings?.logoUrl || '',
            }))}
            onSave={handleSaveSiteSettings}
            onOpenOwnerTab={() => setActiveTab('owner')}
            onOpenSeoTab={() => setActiveTab('seo')}
            isDirty={isWebsiteDirty}
          />
        )}

        {/* 9. PRODUCT UPLOAD — 2-COLUMN FORM + LIVE STOREFRONT PREVIEW */}
        {activeTab === 'product-upload' && (
          <ProductUploadTab
            productUpload={productUpload}
            setProductUpload={setProductUpload}
            categories={wvm.cpanelCategories}
            suppliers={wvm.cpanelSuppliers}
            uploading={isUploading('product')}
            saving={productUploading}
            uploadProductImage={uploadProductImage}
            onProductImageUploaded={handleProductImageUploaded}
            onReset={() => setProductUpload({ ...EMPTY_PRODUCT, imageFile: null, imagePreview: null })}
            onSubmit={handleSaveProductUpload}
            onOpenProductsTab={() => setActiveTab('products')}
          />
        )}

        {/* 10. OWNER PROFILE — LIVE DOSSIER, EDITABLE CONTACT, REORDERABLE LISTS & TEAM */}
        {activeTab === 'owner' && (
          <OwnerProfileTab
            siteSettings={siteSettings}
            siteForm={siteForm}
            setSiteForm={setSiteForm}
            ownerBio={ownerBio}
            setOwnerBio={setOwnerBio}
            ownerQuotes={ownerQuotes}
            setOwnerQuotes={setOwnerQuotes}
            ownerMission={ownerMission}
            setOwnerMission={setOwnerMission}
            ownerKpis={ownerKpis}
            setOwnerKpis={setOwnerKpis}
            team={wvm.team}
            isAdmin={avm.currentUser?.role === 'admin'}
            currentUserEmail={avm.currentUser?.email || ''}
            currentUserRole={avm.currentUser?.role || 'staff'}
            onSwitchAccount={() => authViewModel.logout()}
            siteSaving={siteSaving}
            uploading={isUploading('owner')}
            uploadOwnerImage={uploadOwnerImage}
            onOwnerImageUploaded={handleOwnerImageUploaded}
            onReset={handleLoadSiteSettings}
            onSave={handleSaveSiteSettings}
            onCreateTeamMember={(payload) => wvm.createTeamMember(payload)}
            onUpdateTeamMember={(id, payload) => wvm.updateTeamMember(id, payload)}
            onDeleteTeamMember={(id) => wvm.deleteTeamMember(id)}
            onReorderTeamMembers={(ids) => wvm.reorderTeamMembers(ids)}
            showToast={showToast}
            isDirty={isOwnerDirty}
          />
        )}
      </main>

      {/* Printable Invoice Modal */}
      {invoiceOrder && (
        <div className="dt-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setInvoiceOrder(null)}>
          <div className="dt-modal gss-checkout-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="dt-modal-close" onClick={() => setInvoiceOrder(null)}>×</button>
            <div className="gss-checkout-body">
              <span className="gss-eyebrow">Dhakal Traders &amp; Suppliers — Bagchaur, Salyan</span>
              <h3 className="gss-checkout-title">
                Invoice #ORD-{String(invoiceOrder.id).padStart(4, '0')}
              </h3>
              <div className="gss-checkout-buyer">
                <div><span>Type:</span> <strong style={{ textTransform: 'capitalize' }}>{invoiceOrder.order_type}</strong></div>
                <div><span>Status:</span> <strong style={{ textTransform: 'capitalize' }}>{invoiceOrder.status}</strong></div>
                <div><span>Party:</span> <strong>{invoiceOrder.order_type === 'purchase' ? (invoiceOrder.supplier_name || '—') : (invoiceOrder.customer_name || 'Guest')}</strong></div>
                <div><span>Date:</span> <strong>{new Date(invoiceOrder.date).toLocaleString()}</strong></div>
                {invoiceOrder.customer_phone && <div><span>Phone:</span> <strong>{invoiceOrder.customer_phone}</strong></div>}
                {invoiceOrder.notes && <div><span>Notes:</span> <strong>{invoiceOrder.notes}</strong></div>}
              </div>
              <table className="gss-invoice-table">
                <thead>
                  <tr><th>Item</th><th>Qty</th><th>Unit Price</th><th style={{ textAlign: 'right' }}>Total</th></tr>
                </thead>
                <tbody>
                  {(invoiceOrder.items || []).map((it, i) => (
                    <tr key={i}>
                      <td>{it.product_name}</td>
                      <td>{it.quantity} {it.unit}</td>
                      <td>Rs. {fmt(it.price)}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>Rs. {fmt(it.line_total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700 }}>Grand Total</td>
                    <td style={{ textAlign: 'right', fontSize: 18, fontWeight: 800, color: '#003371' }}>Rs. {fmt(invoiceOrder.total)}</td>
                  </tr>
                </tfoot>
              </table>
              <div className="gss-checkout-actions">
                <button type="button" className="gss-btn gss-btn--outline" onClick={() => setInvoiceOrder(null)}>Close</button>
                <button type="button" className="gss-btn gss-btn--navy" onClick={() => window.print()}>🖨 Print Invoice</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {productModal && (
        <div className="dt-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setProductModal(null)}>
          <div className="dt-modal gss-checkout-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="dt-modal-close" onClick={() => setProductModal(null)}>×</button>
            <form className="gss-checkout-body" onSubmit={handleSaveProductModal}>
              <h3 className="gss-checkout-title">{productModal.id ? 'Edit Product' : 'Add New Product'}</h3>
              <div className="gss-form-row">
                <label className="gss-field"><span>English Name *</span>
                  <input required className="gss-input" value={productModal.data.nameEn} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, nameEn: e.target.value } }))} />
                </label>
                <label className="gss-field"><span>Nepali Name</span>
                  <input className="gss-input" value={productModal.data.nameNe} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, nameNe: e.target.value } }))} />
                </label>
              </div>
              <div className="gss-form-row">
                <label className="gss-field"><span>Category *</span>
                  <select className="gss-input" value={productModal.data.category_id} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, category_id: e.target.value } }))}>
                    {wvm.cpanelCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
                <label className="gss-field"><span>Supplier</span>
                  <select className="gss-input" value={productModal.data.supplier_id} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, supplier_id: e.target.value } }))}>
                    <option value="">None</option>
                    {wvm.cpanelSuppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
              </div>
              <div className="gss-form-row" style={{ gridTemplateColumns: '1fr 1fr 0.7fr' }}>
                <label className="gss-field"><span>Price (Rs.) *</span>
                  <input required type="number" min={0} step="0.01" className="gss-input" value={productModal.data.price} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, price: e.target.value } }))} />
                </label>
                <label className="gss-field"><span>Stock Qty *</span>
                  <input required type="number" min={0} className="gss-input" value={productModal.data.stock} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, stock: e.target.value } }))} />
                </label>
                <label className="gss-field"><span>Unit</span>
                  <input className="gss-input" value={productModal.data.unit} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, unit: e.target.value } }))} />
                </label>
              </div>
              <label className="gss-field"><span>Image URL</span>
                <input className="gss-input" placeholder="https://..." value={productModal.data.img} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, img: e.target.value } }))} />
              </label>
              <label className="gss-field"><span>English Description</span>
                <textarea rows={2} className="gss-input" value={productModal.data.descEn} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, descEn: e.target.value } }))} />
              </label>
              <label className="gss-field"><span>Nepali Description</span>
                <textarea rows={2} className="gss-input" value={productModal.data.descNe} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, descNe: e.target.value } }))} />
              </label>

              <div className="gss-cp-spec-divider">Detailed Product Page Fields</div>
              <div className="gss-form-row" style={{ gridTemplateColumns: '1fr 0.7fr 1fr' }}>
                <label className="gss-field"><span>SKU Code</span>
                  <input className="gss-input" placeholder="DTS-TMR-002" value={productModal.data.sku} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, sku: e.target.value } }))} />
                </label>
                <label className="gss-field"><span>MRP (strikethrough)</span>
                  <input type="number" min={0} className="gss-input" value={productModal.data.mrp} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, mrp: e.target.value } }))} />
                </label>
                <label className="gss-field"><span>Origin</span>
                  <input className="gss-input" value={productModal.data.origin} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, origin: e.target.value } }))} />
                </label>
              </div>
              <div className="gss-form-row">
                <label className="gss-field"><span>Delivery Note</span>
                  <input className="gss-input" value={productModal.data.delivery_note} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, delivery_note: e.target.value } }))} />
                </label>
                <label className="gss-field"><span>Quality / Warranty Badge</span>
                  <input className="gss-input" value={productModal.data.warranty_badge} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, warranty_badge: e.target.value } }))} />
                </label>
              </div>
              <label className="gss-field"><span>Gallery Image URLs (one per line)</span>
                <textarea rows={2} className="gss-input" value={productModal.data.imagesText} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, imagesText: e.target.value } }))} />
              </label>
              <label className="gss-field"><span>Full Overview (English)</span>
                <textarea rows={3} className="gss-input" value={productModal.data.overviewEn} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, overviewEn: e.target.value } }))} />
              </label>
              <label className="gss-field"><span>Full Overview (Nepali)</span>
                <textarea rows={2} className="gss-input" value={productModal.data.overviewNe} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, overviewNe: e.target.value } }))} />
              </label>
              <label className="gss-field"><span>Specifications — e.g. [{"{"}"label":"Grade","value":"A"{"}"}]</span>
                <textarea rows={4} className="gss-input" style={{ fontFamily: 'monospace', fontSize: 12 }} value={productModal.data.specsText} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, specsText: e.target.value } }))} />
              </label>
              <label className="gss-field"><span>Highlights — e.g. [{"{"}"icon":"🌿","label":"Origin","value":"Salyan"{"}"}]</span>
                <textarea rows={3} className="gss-input" style={{ fontFamily: 'monospace', fontSize: 12 }} value={productModal.data.highlightsText} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, highlightsText: e.target.value } }))} />
              </label>
              <label className="gss-field"><span>Pack Sizes &amp; Variants — e.g. [{"{"}"label":"1 kg","price":1200,"stockNote":"Standard"{"}"}]</span>
                <textarea rows={3} className="gss-input" style={{ fontFamily: 'monospace', fontSize: 12 }} value={productModal.data.variantsText} onChange={(e) => setProductModal((m) => ({ ...m, data: { ...m.data, variantsText: e.target.value } }))} />
              </label>
              <div className="gss-checkout-actions">
                <button type="button" className="gss-btn gss-btn--outline" onClick={() => setProductModal(null)}>Cancel</button>
                <button type="submit" className="gss-btn gss-btn--navy" disabled={savingProduct}>
                  {savingProduct ? 'Saving...' : productModal.id ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
