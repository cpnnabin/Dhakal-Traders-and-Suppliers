import React, { useMemo, useState } from 'react';
import ImageUploader from './imageUploader.jsx';

const UNIT_PRESETS = ['kg', 'g', 'quintal', 'pack', 'liter', 'piece', 'crate', 'box', 'bag', 'dozen'];

const QUICK_IMAGES = [
  { label: 'Timur', url: '/images/timur-showcase.jpg' },
  { label: 'Ginger (Aduwa)', url: '/images/product-aduwa.jpg' },
  { label: 'Hemp Seeds', url: '/images/product-bhango.jpg' },
  { label: 'Garlic (Lasun)', url: '/images/product-lasun.jpg' },
  { label: 'Kiwi', url: '/images/product-kiwi.jpg' },
  { label: 'Lemon (Kagati)', url: '/images/product-kagati.jpg' },
  { label: 'Potato (Aalu)', url: '/images/product-aalu.jpg' },
  { label: 'Orange (Suntala)', url: '/images/product-suntala.jpg' },
];

const fmtPrice = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

export function ProductUploadTab({
  productUpload,
  setProductUpload,
  categories,
  suppliers,
  uploading,
  saving,
  uploadProductImage,
  onProductImageUploaded,
  onReset,
  onSubmit,
  onOpenProductsTab,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const selectedCategory = useMemo(
    () => categories.find((c) => Number(c.id) === Number(productUpload.category_id)),
    [categories, productUpload.category_id],
  );

  const previewImg = productUpload.imagePreview || productUpload.img || '';
  const priceNum = Number(productUpload.price) || 0;
  const mrpNum = Number(productUpload.mrp) || 0;
  const stockNum = Math.floor(Number(productUpload.stock) || 0);
  const discountPct = mrpNum > priceNum && priceNum > 0
    ? Math.round(((mrpNum - priceNum) / mrpNum) * 100)
    : 0;
  const inStock = stockNum > 0;

  return (
    <form className="adm-tab-shell" onSubmit={onSubmit}>
      {/* Page Title */}
      <div className="adm-page-intro">
        <div>
          <h2 className="adm-page-title">Product Upload</h2>
          <p className="adm-page-sub">
            Add a new farm product with photo, live pricing, stock, and bilingual details — preview exactly how it looks on the store.
          </p>
        </div>
        <div className="adm-page-intro-actions">
          <button
            type="button"
            className="gss-btn gss-btn--outline gss-btn--sm"
            onClick={onOpenProductsTab}
          >
            Manage Existing Products →
          </button>
        </div>
      </div>

      {/* 2-Column Split: Form Left | Live Store Card Preview Right */}
      <div className="adm-upload-layout">
        <div className="adm-stack">
          {/* Step 1: Photo & Product Identity */}
          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <div>
                <h3>1. Product Photo &amp; Identity</h3>
                <p className="gss-muted">Upload a clear square/landscape photo or pick a ready Salyan farm image.</p>
              </div>
            </div>

            <ImageUploader
              label="Upload Product Photo"
              value={previewImg}
              onUpload={uploadProductImage}
              onUploaded={onProductImageUploaded}
              uploading={uploading}
            />

            <label className="gss-field adm-mt-12">
              <span>Or paste image URL</span>
              <input
                type="text"
                className="gss-input"
                placeholder="/images/product-kiwi.jpg or https://..."
                value={productUpload.img}
                onChange={(e) =>
                  setProductUpload((p) => ({
                    ...p,
                    img: e.target.value,
                    imagePreview: e.target.value || null,
                  }))
                }
              />
            </label>

            <div className="adm-quick-imgs adm-mt-10">
              <span className="adm-quick-imgs-label">Quick library:</span>
              {QUICK_IMAGES.map((q) => (
                <button
                  key={q.url}
                  type="button"
                  className={`adm-quick-img-chip ${productUpload.img === q.url ? 'is-active' : ''}`}
                  onClick={() =>
                    setProductUpload((p) => ({ ...p, img: q.url, imagePreview: q.url }))
                  }
                >
                  <img src={q.url} alt={q.label} />
                  <span>{q.label}</span>
                </button>
              ))}
            </div>

            <div className="adm-lang-grid adm-mt-16">
              <label className="gss-field">
                <span>Product Name (English) *</span>
                <input
                  required
                  type="text"
                  className="gss-input"
                  placeholder="e.g. Organic Salyani Kiwi"
                  value={productUpload.nameEn}
                  onChange={(e) => setProductUpload((p) => ({ ...p, nameEn: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>उत्पादनको नाम (नेपाली)</span>
                <input
                  type="text"
                  className="gss-input"
                  placeholder="जस्तै: सल्यानी अर्ग्यानिक किवी"
                  value={productUpload.nameNe}
                  onChange={(e) => setProductUpload((p) => ({ ...p, nameNe: e.target.value }))}
                />
              </label>

              <label className="gss-field">
                <span>Subtitle / Variety (EN)</span>
                <input
                  type="text"
                  className="gss-input"
                  placeholder="e.g. Fresh Orchard Harvest"
                  value={productUpload.subEn}
                  onChange={(e) => setProductUpload((p) => ({ ...p, subEn: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>उपशीर्षक / जात (नेपाली)</span>
                <input
                  type="text"
                  className="gss-input"
                  placeholder="जस्तै: ताजा बगैँचा उत्पादन"
                  value={productUpload.subNe}
                  onChange={(e) => setProductUpload((p) => ({ ...p, subNe: e.target.value }))}
                />
              </label>

              <label className="gss-field">
                <span>Category *</span>
                <select
                  required
                  className="gss-input"
                  value={productUpload.category_id}
                  onChange={(e) => setProductUpload((p) => ({ ...p, category_id: e.target.value }))}
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label className="gss-field">
                <span>Supplier</span>
                <select
                  className="gss-input"
                  value={productUpload.supplier_id}
                  onChange={(e) => setProductUpload((p) => ({ ...p, supplier_id: e.target.value }))}
                >
                  <option value="">None / Direct Farm</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* Step 2: Pricing & Inventory */}
          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <div>
                <h3>2. Pricing &amp; Stock</h3>
                <p className="gss-muted">Set live selling price, optional strikethrough MRP, opening stock, and unit.</p>
              </div>
              {discountPct > 0 && (
                <span className="adm-discount-badge">{discountPct}% OFF vs MRP</span>
              )}
            </div>

            <div className="adm-price-grid">
              <label className="gss-field">
                <span>Selling Price (Rs.) *</span>
                <input
                  required
                  type="number"
                  min={0}
                  step="0.01"
                  className="gss-input"
                  placeholder="250"
                  value={productUpload.price}
                  onChange={(e) => setProductUpload((p) => ({ ...p, price: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>MRP (optional)</span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className="gss-input"
                  placeholder="300"
                  value={productUpload.mrp}
                  onChange={(e) => setProductUpload((p) => ({ ...p, mrp: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>Opening Stock *</span>
                <input
                  required
                  type="number"
                  min={0}
                  className="gss-input"
                  placeholder="100"
                  value={productUpload.stock}
                  onChange={(e) => setProductUpload((p) => ({ ...p, stock: e.target.value }))}
                />
              </label>
            </div>

            <div className="adm-lang-grid adm-mt-12">
              <label className="gss-field">
                <span>Unit</span>
                <input
                  type="text"
                  list="adm-unit-presets"
                  className="gss-input"
                  placeholder="kg"
                  value={productUpload.unit}
                  onChange={(e) => setProductUpload((p) => ({ ...p, unit: e.target.value }))}
                />
                <datalist id="adm-unit-presets">
                  {UNIT_PRESETS.map((u) => <option key={u} value={u} />)}
                </datalist>
              </label>
              <label className="gss-field">
                <span>SKU Code (optional)</span>
                <input
                  type="text"
                  className="gss-input"
                  placeholder="e.g. DTS-KWI-010"
                  value={productUpload.sku}
                  onChange={(e) => setProductUpload((p) => ({ ...p, sku: e.target.value }))}
                />
              </label>
            </div>
          </section>

          {/* Step 3: Origin & Descriptions */}
          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <div>
                <h3>3. Origin &amp; Descriptions</h3>
                <p className="gss-muted">Short summary shown on the storefront card and product detail page.</p>
              </div>
            </div>

            <label className="gss-field">
              <span>Origin / Growing Location</span>
              <input
                type="text"
                className="gss-input"
                placeholder="Bagchaur, Salyan, Nepal"
                value={productUpload.origin}
                onChange={(e) => setProductUpload((p) => ({ ...p, origin: e.target.value }))}
              />
            </label>

            <div className="adm-lang-grid adm-mt-12">
              <label className="gss-field">
                <span>Short Description (EN)</span>
                <textarea
                  rows={3}
                  className="gss-textarea"
                  placeholder="Freshly harvested from Salyan hills..."
                  value={productUpload.descEn}
                  onChange={(e) => setProductUpload((p) => ({ ...p, descEn: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>छोटो विवरण (नेपाली)</span>
                <textarea
                  rows={3}
                  className="gss-textarea"
                  placeholder="सल्यानको पहाडी भेगबाट ताजा संकलित..."
                  value={productUpload.descNe}
                  onChange={(e) => setProductUpload((p) => ({ ...p, descNe: e.target.value }))}
                />
              </label>
            </div>

            {/* Featured Toggle */}
            <label className="adm-feature-toggle adm-mt-12">
              <input
                type="checkbox"
                checked={Boolean(productUpload.highlight)}
                onChange={(e) => setProductUpload((p) => ({ ...p, highlight: e.target.checked }))}
              />
              <div>
                <strong>★ Feature this product on the homepage</strong>
                <span>Highlighted products appear with a cyan Featured badge at the top of the storefront grid.</span>
              </div>
            </label>

            {/* Optional Advanced Product Details */}
            <div className="adm-mt-14">
              <button
                type="button"
                className="adm-collapse-btn"
                onClick={() => setShowAdvanced((v) => !v)}
              >
                <span>{showAdvanced ? '▾' : '▸'} Optional Detailed Page Fields (Overview, Delivery, Quality Badge)</span>
              </button>

              {showAdvanced && (
                <div className="adm-stack adm-mt-12">
                  <div className="adm-lang-grid">
                    <label className="gss-field">
                      <span>Full Overview (English)</span>
                      <textarea
                        rows={3}
                        className="gss-textarea"
                        value={productUpload.overviewEn}
                        onChange={(e) => setProductUpload((p) => ({ ...p, overviewEn: e.target.value }))}
                      />
                    </label>
                    <label className="gss-field">
                      <span>विस्तृत परिचय (नेपाली)</span>
                      <textarea
                        rows={3}
                        className="gss-textarea"
                        value={productUpload.overviewNe}
                        onChange={(e) => setProductUpload((p) => ({ ...p, overviewNe: e.target.value }))}
                      />
                    </label>
                  </div>
                  <div className="adm-lang-grid">
                    <label className="gss-field">
                      <span>Delivery Note</span>
                      <input
                        type="text"
                        className="gss-input"
                        placeholder="Nepal-wide dispatch via Bagchaur hub"
                        value={productUpload.delivery_note}
                        onChange={(e) => setProductUpload((p) => ({ ...p, delivery_note: e.target.value }))}
                      />
                    </label>
                    <label className="gss-field">
                      <span>Quality / Warranty Badge</span>
                      <input
                        type="text"
                        className="gss-input"
                        placeholder="100% Farm-Graded & Natural"
                        value={productUpload.warranty_badge}
                        onChange={(e) => setProductUpload((p) => ({ ...p, warranty_badge: e.target.value }))}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Sticky Column: Live Storefront Card Preview */}
        <aside className="adm-upload-preview-col">
          <div className="adm-preview-sticky">
            <div className="adm-preview-label">Live Storefront Card Preview</div>
            <div className="adm-store-card">
              <div className="adm-store-card-media">
                {previewImg ? (
                  <img src={previewImg} alt={productUpload.nameEn || 'Preview'} />
                ) : (
                  <div className="adm-store-card-empty">
                    <span>No Photo Yet</span>
                    <small>Upload or pick from quick library</small>
                  </div>
                )}
                <span className="adm-store-badge-cat">
                  {selectedCategory?.name || 'Category'}
                </span>
                {productUpload.highlight && (
                  <span className="adm-store-badge-feat">★ Featured</span>
                )}
                <span className={`adm-store-badge-stock ${inStock ? 'is-in' : 'is-out'}`}>
                  {inStock
                    ? `${stockNum} ${productUpload.unit || 'kg'} in stock`
                    : 'Out of stock'}
                </span>
              </div>
              <div className="adm-store-card-body">
                <h4>{productUpload.nameEn || 'Product Name'}</h4>
                <div className="adm-store-card-sub">
                  {productUpload.subEn || productUpload.nameNe || 'Fresh Salyan Produce'}
                </div>
                <p>
                  {productUpload.descEn ||
                    'Your product description will appear cleanly here for buyers browsing the online store.'}
                </p>
                <div className="adm-store-card-price">
                  <strong>Rs. {fmtPrice(priceNum)}</strong>
                  <span>/ {productUpload.unit || 'kg'}</span>
                  {mrpNum > priceNum && (
                    <del>Rs. {fmtPrice(mrpNum)}</del>
                  )}
                </div>
                <div className="adm-store-card-btns">
                  <span className="adm-store-btn-out">View Details</span>
                  <span className="adm-store-btn-buy">🛒 Add · Rs. {fmtPrice(priceNum)}</span>
                </div>
              </div>
            </div>

            <div className="adm-preview-checklist">
              <div className={previewImg ? 'is-done' : ''}>
                {previewImg ? '✓' : '○'} Product photo attached
              </div>
              <div className={productUpload.nameEn?.trim() ? 'is-done' : ''}>
                {productUpload.nameEn?.trim() ? '✓' : '○'} English name entered
              </div>
              <div className={priceNum > 0 ? 'is-done' : ''}>
                {priceNum > 0 ? '✓' : '○'} Selling price set (Rs. {fmtPrice(priceNum)})
              </div>
              <div className={stockNum > 0 ? 'is-done' : ''}>
                {stockNum > 0 ? '✓' : '○'} Opening stock ready ({stockNum} {productUpload.unit || 'kg'})
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="adm-sticky-bar">
        <div className="adm-sticky-bar-status">
          <span className="gss-muted">
            Saving publishes this item immediately to the storefront &amp; live inventory.
          </span>
        </div>
        <div className="adm-inline-actions">
          <button
            type="button"
            className="gss-btn gss-btn--outline"
            disabled={saving}
            onClick={onReset}
          >
            Reset Form
          </button>
          <button
            type="submit"
            className="gss-btn gss-btn--navy"
            disabled={saving}
          >
            {saving ? 'Uploading & Saving...' : 'Save & Publish Product'}
          </button>
        </div>
      </div>
    </form>
  );
}
