const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { processAndStoreImage } = require('../utils/upload');
const { syncContactToWacrm } = require('../services/wacrmService');
const {
  getCategories, getCategoryById, createCategory, updateCategory, deleteCategory,
  getSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier,
  getInventoryCustomers, getInventoryCustomerById, createInventoryCustomer,
  updateInventoryCustomer, deleteInventoryCustomer,
  getInventoryProducts, getInventoryProductById, createInventoryProduct,
  updateInventoryProduct, deleteInventoryProduct,
  getProductReviews, addProductReview,
  getInventoryOrders, getInventoryOrderById, previewInventoryOrder,
  createInventoryOrder, updateInventoryOrder, deleteInventoryOrder,
  getInventorySummary,
  createNotification, logActivity,
  getProductImages, addProductImage, updateProductImage, deleteProductImage, setProductImagePrimary,
} = require('../models/store');

const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

// ─── Summary (cPanel Dashboard) ───────────────────────────────────────────────

const getSummary = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getInventorySummary() });
});

// ─── Categories (search & filter parity with Django CategoryViewSet) ──────────

const listCategories = asyncHandler(async (req, res) => {
  let rows = getCategories();
  const { search, name, slug } = req.query;
  if (name) rows = rows.filter((c) => c.name.toLowerCase() === String(name).toLowerCase());
  if (slug) rows = rows.filter((c) => c.slug.toLowerCase() === String(slug).toLowerCase());
  if (search) {
    const q = String(search).toLowerCase();
    rows = rows.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.nameNe || '').includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        (c.slug || '').toLowerCase().includes(q),
    );
  }
  res.json({ success: true, count: rows.length, data: rows });
});

const getCategory = asyncHandler(async (req, res, next) => {
  const item = getCategoryById(parseInt(req.params.id, 10));
  if (!item) return next(new AppError('Category not found', 404));
  res.json({ success: true, data: item });
});

const addCategory = asyncHandler(async (req, res) => {
  const { slug, name, nameNe = '', description = '' } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Category name is required' });
  }
  const item = createCategory({ slug, name, nameNe, description });
  res.status(201).json({ success: true, data: item });
});

const editCategory = asyncHandler(async (req, res, next) => {
  const item = updateCategory(parseInt(req.params.id, 10), req.body);
  if (!item) return next(new AppError('Category not found', 404));
  res.json({ success: true, data: item });
});

const removeCategory = asyncHandler(async (req, res, next) => {
  try {
    const ok = deleteCategory(parseInt(req.params.id, 10));
    if (!ok) return next(new AppError('Category not found', 404));
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    return next(new AppError(err.message, err.statusCode || 400));
  }
});

// ─── Suppliers (search & filter parity with Django SupplierViewSet) ───────────

const listSuppliers = asyncHandler(async (req, res) => {
  let rows = getSuppliers();
  const { search, name, contact_email } = req.query;
  if (name) rows = rows.filter((s) => s.name.toLowerCase() === String(name).toLowerCase());
  if (contact_email) {
    rows = rows.filter((s) => (s.contact_email || '').toLowerCase() === String(contact_email).toLowerCase());
  }
  if (search) {
    const q = String(search).toLowerCase();
    rows = rows.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.contact_email || '').toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q) ||
        (s.address || '').toLowerCase().includes(q),
    );
  }
  res.json({ success: true, count: rows.length, data: rows });
});

const getSupplier = asyncHandler(async (req, res, next) => {
  const item = getSupplierById(parseInt(req.params.id, 10));
  if (!item) return next(new AppError('Supplier not found', 404));
  res.json({ success: true, data: item });
});

const addSupplier = asyncHandler(async (req, res) => {
  const { name, contact_email = '', phone = '', address = '' } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Supplier name is required' });
  }
  const item = createSupplier({ name, contact_email, phone, address });
  res.status(201).json({ success: true, data: item });
});

const editSupplier = asyncHandler(async (req, res, next) => {
  const item = updateSupplier(parseInt(req.params.id, 10), req.body);
  if (!item) return next(new AppError('Supplier not found', 404));
  res.json({ success: true, data: item });
});

const removeSupplier = asyncHandler(async (req, res, next) => {
  const ok = deleteSupplier(parseInt(req.params.id, 10));
  if (!ok) return next(new AppError('Supplier not found', 404));
  res.json({ success: true, message: 'Supplier deleted' });
});

// ─── Customers (search & filter parity with Django CustomerViewSet) ───────────

const listCustomers = asyncHandler(async (req, res) => {
  let rows = getInventoryCustomers();
  const { search, name, email } = req.query;
  if (name) rows = rows.filter((c) => c.name.toLowerCase() === String(name).toLowerCase());
  if (email) rows = rows.filter((c) => (c.email || '').toLowerCase() === String(email).toLowerCase());
  if (search) {
    const q = String(search).toLowerCase();
    rows = rows.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.address || '').toLowerCase().includes(q),
    );
  }
  res.json({ success: true, count: rows.length, data: rows });
});

const getCustomer = asyncHandler(async (req, res, next) => {
  const item = getInventoryCustomerById(parseInt(req.params.id, 10));
  if (!item) return next(new AppError('Customer not found', 404));
  res.json({ success: true, data: item });
});

const addCustomer = asyncHandler(async (req, res) => {
  const { name, email = '', phone = '', address = '' } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Customer name is required' });
  }
  const item = createInventoryCustomer({ name, email, phone, address });
  res.status(201).json({ success: true, data: item });
});

const editCustomer = asyncHandler(async (req, res, next) => {
  const item = updateInventoryCustomer(parseInt(req.params.id, 10), req.body);
  if (!item) return next(new AppError('Customer not found', 404));
  res.json({ success: true, data: item });
});

const removeCustomer = asyncHandler(async (req, res, next) => {
  const ok = deleteInventoryCustomer(parseInt(req.params.id, 10));
  if (!ok) return next(new AppError('Customer not found', 404));
  res.json({ success: true, message: 'Customer deleted' });
});

// ─── Products (search & filter parity with Django ProductViewSet) ─────────────

const listProducts = asyncHandler(async (req, res) => {
  let products = getInventoryProducts();
  const { category_id, category, supplier_id, name, search, low_stock } = req.query;
  if (category_id) {
    products = products.filter((p) => p.category_id === parseInt(category_id, 10));
  }
  if (supplier_id) {
    products = products.filter((p) => p.supplier_id === parseInt(supplier_id, 10));
  }
  if (category && category !== 'all') {
    products = products.filter((p) => p.category === category);
  }
  if (name) {
    products = products.filter((p) => p.nameEn.toLowerCase().includes(String(name).toLowerCase()));
  }
  if (low_stock === 'true' || low_stock === '1') {
    products = products.filter((p) => p.stock <= 50);
  }
  if (search) {
    const q = String(search).toLowerCase();
    products = products.filter(
      (p) =>
        p.nameEn.toLowerCase().includes(q) ||
        (p.nameNe || '').includes(q) ||
        (p.descEn || '').toLowerCase().includes(q) ||
        (p.subEn || '').toLowerCase().includes(q),
    );
  }
  res.json({ success: true, count: products.length, data: products });
});

const exportProductsCsv = asyncHandler(async (req, res) => {
  const rows = getInventoryProducts();
  const header = ['ID', 'Name (EN)', 'Name (NE)', 'Category', 'Supplier', 'Price (Rs)', 'Stock', 'Unit', 'Updated At'].map(csvCell).join(',');
  const lines = rows.map((p) =>
    [p.id, p.nameEn, p.nameNe, p.categoryName || p.category, p.supplierName, p.price, p.stock, p.unit, p.updated_at]
      .map(csvCell)
      .join(','),
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="dhakal-inventory-products.csv"');
  res.send([header, ...lines].join('\n'));
});

const getProduct = asyncHandler(async (req, res, next) => {
  const item = getInventoryProductById(parseInt(req.params.id, 10));
  if (!item) return next(new AppError('Product not found', 404));
  res.json({ success: true, data: item });
});

const addProduct = asyncHandler(async (req, res) => {
  const {
    nameEn, name, nameNe = '', subEn = '', subNe = '',
    descEn = '', description = '', descNe = '',
    category_id, category, supplier_id = null, supplier = null,
    price, stock = 0, unit = 'kg', img = '', highlight = false, href = '#products',
  } = req.body;

  const resolvedName = nameEn || name;
  const resolvedCategoryId = category_id ?? category;
  const resolvedSupplierId = supplier_id ?? supplier;
  const resolvedDescEn = descEn || description;

  if (!resolvedName || !String(resolvedName).trim()) {
    return res.status(400).json({ success: false, message: 'Product name (nameEn or name) is required' });
  }
  if (!resolvedCategoryId) {
    return res.status(400).json({ success: false, message: 'category_id is required' });
  }

  const item = createInventoryProduct({
    nameEn: resolvedName,
    nameNe,
    subEn,
    subNe,
    descEn: resolvedDescEn,
    descNe,
    category_id: parseInt(resolvedCategoryId, 10),
    supplier_id: resolvedSupplierId ? parseInt(resolvedSupplierId, 10) : null,
    price: parseFloat(price),
    stock: parseInt(stock, 10),
    unit,
    img,
    highlight: Boolean(highlight),
    href,
  });
  res.status(201).json({ success: true, data: item });
});

const editProduct = asyncHandler(async (req, res, next) => {
  const updates = { ...req.body };
  if (updates.name !== undefined && updates.nameEn === undefined) updates.nameEn = updates.name;
  if (updates.description !== undefined && updates.descEn === undefined) updates.descEn = updates.description;
  if (updates.category !== undefined && updates.category_id === undefined) updates.category_id = updates.category;
  if (updates.supplier !== undefined && updates.supplier_id === undefined) updates.supplier_id = updates.supplier;

  if (updates.price !== undefined) {
    const p = parseFloat(updates.price);
    if (!Number.isFinite(p) || p < 0) {
      return res.status(400).json({ success: false, message: 'Price must be a non-negative number' });
    }
    updates.price = p;
  }
  if (updates.stock !== undefined) {
    const s = parseInt(updates.stock, 10);
    if (!Number.isFinite(s) || s < 0) {
      return res.status(400).json({ success: false, message: 'Stock must be a non-negative integer' });
    }
    updates.stock = s;
  }
  if (updates.category_id !== undefined) updates.category_id = parseInt(updates.category_id, 10);
  if (updates.supplier_id !== undefined) {
    updates.supplier_id = updates.supplier_id ? parseInt(updates.supplier_id, 10) : null;
  }

  const item = updateInventoryProduct(parseInt(req.params.id, 10), updates);
  if (!item) return next(new AppError('Product not found', 404));
  res.json({ success: true, data: item });
});

const removeProduct = asyncHandler(async (req, res, next) => {
  const ok = deleteInventoryProduct(parseInt(req.params.id, 10));
  if (!ok) return next(new AppError('Product not found', 404));
  res.json({ success: true, message: 'Product deleted' });
});

const listProductReviews = asyncHandler(async (req, res) => {
  const rows = getProductReviews(parseInt(req.params.id, 10));
  res.json({ success: true, count: rows.length, data: rows });
});

const createProductReview = asyncHandler(async (req, res, next) => {
  const productId = parseInt(req.params.id, 10);
  if (!getInventoryProductById(productId)) return next(new AppError('Product not found', 404));
  const { author_name, rating = 5, comment = '' } = req.body || {};
  if (!author_name || !String(author_name).trim()) {
    return res.status(400).json({ success: false, message: 'Your name is required' });
  }
  const review = addProductReview(productId, { author_name, rating, comment });
  res.status(201).json({ success: true, data: review });
});

// ─── Orders (Full CRUD + Preview + Atomic Buy/Sell + CSV Export) ─────────────

const listOrders = asyncHandler(async (req, res) => {
  let orders = getInventoryOrders();
  const { order_type, status, customer_id, supplier_id, search } = req.query;
  if (order_type && ['sale', 'purchase'].includes(order_type)) {
    orders = orders.filter((o) => o.order_type === order_type);
  }
  if (status && ['completed', 'partial', 'failed'].includes(status)) {
    orders = orders.filter((o) => o.status === status);
  }
  if (customer_id) {
    orders = orders.filter((o) => o.customer_id === parseInt(customer_id, 10));
  }
  if (supplier_id) {
    orders = orders.filter((o) => o.supplier_id === parseInt(supplier_id, 10));
  }
  if (search) {
    const q = String(search).toLowerCase();
    orders = orders.filter(
      (o) =>
        `#ord-${String(o.id).padStart(4, '0')}`.includes(q) ||
        String(o.id).includes(q) ||
        (o.order_type || '').toLowerCase().includes(q) ||
        (o.status || '').toLowerCase().includes(q) ||
        (o.customer_name || '').toLowerCase().includes(q) ||
        (o.customer_phone || '').toLowerCase().includes(q) ||
        (o.supplier_name || '').toLowerCase().includes(q) ||
        (o.notes || '').toLowerCase().includes(q) ||
        (o.items || []).some((it) => (it.product_name || '').toLowerCase().includes(q)),
    );
  }
  res.json({ success: true, count: orders.length, data: orders });
});

const exportOrdersCsv = asyncHandler(async (req, res) => {
  const rows = getInventoryOrders();
  const header = ['Order ID', 'Date', 'Type', 'Status', 'Party', 'Phone', 'Items', 'Total (Rs)', 'Notes'].map(csvCell).join(',');
  const lines = rows.map((o) => {
    const party = o.order_type === 'purchase' ? (o.supplier_name || '') : (o.customer_name || 'Guest');
    const items = (o.items || []).map((i) => `${i.product_name} x${i.quantity} @${i.price}`).join('; ');
    return [`ORD-${String(o.id).padStart(4, '0')}`, o.date, o.order_type, o.status, party, o.customer_phone || '', items, o.total, o.notes || '']
      .map(csvCell)
      .join(',');
  });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="dhakal-inventory-orders.csv"');
  res.send([header, ...lines].join('\n'));
});

const getOrder = asyncHandler(async (req, res, next) => {
  const item = getInventoryOrderById(parseInt(req.params.id, 10));
  if (!item) return next(new AppError('Order not found', 404));
  res.json({ success: true, data: item });
});

const previewOrder = asyncHandler(async (req, res) => {
  const { order_type = 'sale', items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty.' });
  }
  const preview = previewInventoryOrder({ order_type, items });
  res.json({ success: true, data: preview });
});

const placeOrder = asyncHandler(async (req, res) => {
  const {
    order_type = 'sale',
    customer_id = null,
    supplier_id = null,
    customerName = '',
    customerPhone = '',
    customerEmail = '',
    customerAddress = '',
    notes = '',
    items,
    allOrNothing = false,
  } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'items array is required' });
  }

  const { order, stockErrors, status } = createInventoryOrder({
    customer_id,
    supplier_id,
    customerName,
    customerPhone,
    customerEmail,
    customerAddress,
    notes,
    order_type,
    items,
    allOrNothing: Boolean(allOrNothing),
  });

  if (status === 'failed') {
    createNotification({
      kind: 'alert',
      title: `Failed ${order_type.toUpperCase()} Order`,
      message: `${stockErrors.length} item(s) could not be fulfilled.`,
    });
    return res.status(400).json({
      success: false,
      status: 'failed',
      message: 'Order could not be fulfilled due to insufficient stock or invalid items.',
      data: order,
      stockErrors,
    });
  }

  createNotification({
    kind: order_type === 'sale' ? 'sale' : 'purchase',
    title: `${order_type === 'sale' ? 'New Sale' : 'Stock Restocked'} #ORD-${String(order.id).padStart(4, '0')}`,
    message: `Rs. ${order.total} · ${order.customer_name || order.supplier_name || 'Guest'}`,
  });
  logActivity({
    entity_type: 'order',
    entity_id: order.id,
    kind: order_type,
    title: `${order_type === 'sale' ? 'Sale' : 'Purchase'} #ORD-${String(order.id).padStart(4, '0')} (${status})`,
    detail: `Rs. ${order.total} · ${(order.items || []).length} line item(s)`,
  });

  // Low-stock notification check
  for (const line of order.items || []) {
    const prod = getInventoryProductById(line.product_id);
    if (prod && prod.stock <= 50) {
      createNotification({
        kind: 'low_stock',
        title: `Low Stock: ${prod.nameEn}`,
        message: `Only ${prod.stock} ${prod.unit} remaining in DB.`,
      });
    }
  }

  // Forward new sale customer to external wacrm (non-blocking)
  if (order_type === 'sale' && (customerName || customerPhone || customerEmail)) {
    syncContactToWacrm({
      name: customerName || order.customer_name || 'Buyer',
      phone: customerPhone || order.customer_phone || '',
      email: customerEmail || order.customer_email || '',
      address: customerAddress || order.customer_address || '',
      source: 'website_order',
      notes: `Order #ORD-${String(order.id).padStart(4, '0')} · Rs. ${order.total}`,
    });
  }

  res.status(201).json({
    success: true,
    status,
    message:
      status === 'partial'
        ? 'Order placed with partial fulfillment. Some items had insufficient stock.'
        : order_type === 'purchase'
          ? 'Purchase order recorded and inventory stock increased.'
          : 'Order placed successfully! Thank you for buying from Dhakal Traders.',
    data: order,
    stockErrors,
  });
});

const editOrder = asyncHandler(async (req, res, next) => {
  const item = updateInventoryOrder(parseInt(req.params.id, 10), req.body);
  if (!item) return next(new AppError('Order not found', 404));
  res.json({ success: true, data: item });
});

const removeOrder = asyncHandler(async (req, res, next) => {
  const restoreStock = req.query.restoreStock === 'true' || req.query.restoreStock === '1';
  const ok = deleteInventoryOrder(parseInt(req.params.id, 10), { restoreStock });
  if (!ok) return next(new AppError('Order not found', 404));
  res.json({
    success: true,
    message: restoreStock ? 'Order deleted and stock restored' : 'Order deleted',
  });
});

// ─── Product Images ───────────────────────────────────────────────────────────
const listProductImages = asyncHandler(async (req, res, next) => {
  const product = getInventoryProductById(parseInt(req.params.id, 10));
  if (!product) return next(new AppError('Product not found', 404));
  const images = getProductImages(parseInt(req.params.id, 10));
  res.json({ success: true, count: images.length, data: images });
});

const createProductImage = asyncHandler(async (req, res, next) => {
  const product = getInventoryProductById(parseInt(req.params.id, 10));
  if (!product) return next(new AppError('Product not found', 404));
  if (!req.file || !req.file.buffer) {
    return next(new AppError('No image file uploaded', 400));
  }
  try {
    const media = await processAndStoreImage(req.file.buffer, req.file.originalname, req.user ? req.user.id : null);
    const { sortOrder, isPrimary } = req.body || {};
    const image = addProductImage(product.id, media.id, sortOrder, isPrimary);
    res.status(201).json({ success: true, data: image });
  } catch (err) {
    return next(new AppError(err.message || 'Image upload failed', 400));
  }
});

const patchProductImage = asyncHandler(async (req, res, next) => {
  const image = updateProductImage(parseInt(req.params.imageId, 10), req.body || {});
  if (!image) return next(new AppError('Product image not found', 404));
  res.json({ success: true, data: image });
});

const setProductImagePrimaryCtrl = asyncHandler(async (req, res, next) => {
  const image = setProductImagePrimary(parseInt(req.params.imageId, 10));
  if (!image) return next(new AppError('Product image not found', 404));
  res.json({ success: true, data: image });
});

const removeProductImage = asyncHandler(async (req, res, next) => {
  const ok = deleteProductImage(parseInt(req.params.imageId, 10));
  if (!ok) return next(new AppError('Product image not found', 404));
  res.json({ success: true, message: 'Product image deleted' });
});

module.exports = {
  getSummary,
  listCategories, getCategory, addCategory, editCategory, removeCategory,
  listSuppliers, getSupplier, addSupplier, editSupplier, removeSupplier,
  listCustomers, getCustomer, addCustomer, editCustomer, removeCustomer,
  listProducts, exportProductsCsv, getProduct, addProduct, editProduct, removeProduct,
  listProductReviews, createProductReview,
  listOrders, exportOrdersCsv, getOrder, previewOrder, placeOrder, editOrder, removeOrder,
  listProductImages, createProductImage, patchProductImage, setProductImagePrimary, removeProductImage,
};
