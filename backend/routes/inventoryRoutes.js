const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { upload } = require('../utils/upload');
const {
  getSummary,
  listCategories, getCategory, addCategory, editCategory, removeCategory,
  listSuppliers, getSupplier, addSupplier, editSupplier, removeSupplier,
  listCustomers, getCustomer, addCustomer, editCustomer, removeCustomer,
  listProducts, exportProductsCsv, getProduct, addProduct, editProduct, removeProduct,
  listProductReviews, createProductReview,
  listOrders, exportOrdersCsv, getOrder, previewOrder, placeOrder, editOrder, removeOrder,
  listProductImages, createProductImage, patchProductImage, setProductImagePrimary, removeProductImage,
} = require('../controllers/inventoryController');

// Allow guest checkout for `sale` orders; require JWT for `purchase` (restock)
const protectPurchase = (req, res, next) => {
  if (req.body && req.body.order_type === 'purchase') {
    return protect(req, res, next);
  }
  return next();
};

// ── Dashboard Summary (protected — cPanel) ───────────────────────────────────
router.get('/summary', protect, getSummary);

// ── Categories (public read for dynamic filters, protected CRUD) ─────────────
router.get('/categories/public', listCategories);
router.get('/categories', protect, listCategories);
router.get('/categories/:id', protect, getCategory);
router.post('/categories', protect, addCategory);
router.patch('/categories/:id', protect, editCategory);
router.put('/categories/:id', protect, editCategory);
router.delete('/categories/:id', protect, removeCategory);

// ── Suppliers (protected) ─────────────────────────────────────────────────────
router.get('/suppliers', protect, listSuppliers);
router.get('/suppliers/:id', protect, getSupplier);
router.post('/suppliers', protect, addSupplier);
router.patch('/suppliers/:id', protect, editSupplier);
router.put('/suppliers/:id', protect, editSupplier);
router.delete('/suppliers/:id', protect, removeSupplier);

// ── Customers (protected) ─────────────────────────────────────────────────────
router.get('/customers', protect, listCustomers);
router.get('/customers/:id', protect, getCustomer);
router.post('/customers', protect, addCustomer);
router.patch('/customers/:id', protect, editCustomer);
router.put('/customers/:id', protect, editCustomer);
router.delete('/customers/:id', protect, removeCustomer);

// ── Products — public list/detail, protected CRUD + CSV export ───────────────
router.get('/products/export', protect, exportProductsCsv);
router.get('/products', listProducts);
router.get('/products/:id/reviews', listProductReviews);
router.post('/products/:id/reviews', createProductReview);
router.get('/products/:id', getProduct);
router.post('/products', protect, addProduct);
router.patch('/products/:id', protect, editProduct);
router.put('/products/:id', protect, editProduct);
router.delete('/products/:id', protect, removeProduct);

// ── Product images (protected) ─────────────────────────────────────────────────
router.get('/products/:id/images', protect, listProductImages);
router.post('/products/:id/images', protect, upload.single('file'), createProductImage);
router.patch('/products/:id/images/:imageId', protect, patchProductImage);
router.patch('/products/:id/images/:imageId/primary', protect, setProductImagePrimary);
router.delete('/products/:id/images/:imageId', protect, removeProductImage);

// ── Orders — public preview & guest sale, protected full CRUD + CSV export ───
router.get('/orders/export', protect, exportOrdersCsv);
router.post('/orders/preview', previewOrder);
router.post('/orders', protectPurchase, placeOrder);
router.get('/orders', protect, listOrders);
router.get('/orders/:id', protect, getOrder);
router.patch('/orders/:id', protect, editOrder);
router.put('/orders/:id', protect, editOrder);
router.delete('/orders/:id', protect, removeOrder);

module.exports = router;
