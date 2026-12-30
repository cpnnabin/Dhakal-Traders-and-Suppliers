import React, { useEffect, useMemo, useState } from 'react';
import dhakalLogo from '../../assets/dhakal-logo.png';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import SiteHeader from '../widgets/layout/siteHeader.jsx';
import SiteFooter from '../widgets/layout/siteFooter.jsx';
import CartDrawer from '../widgets/cart/cartDrawer.jsx';
import CheckoutModal from '../widgets/cart/checkoutModal.jsx';
import AppRoutes from '../routes/appRoutes.jsx';
import '../../styles/app.css';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

/**
 * Full International-Standard Product Detail Page (`/product/:id`).
 * Modeled after modern e-commerce product pages:
 *  - Image 1: 3-col gallery + variants + highlights + trust & delivery buy box
 *  - Image 2: "More From {Category}" related products strip
 *  - Image 3: Tabbed Product Overview | Specification | Rating & Review (DB-backed)
 */
export default function ProductDetailScreen({
  productId,
  websiteViewModel,
  authViewModel,
  navigateTo,
}) {
  const wvm = useViewModel(websiteViewModel);
  const avm = useViewModel(authViewModel);

  const [imgIdx, setImgIdx] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);
  const [deliveryMode, setDeliveryMode] = useState('delivery'); // 'pickup' | 'delivery'
  const [qty, setQty] = useState(1);
  const [detailTab, setDetailTab] = useState('overview'); // 'overview' | 'specs' | 'reviews'
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ author_name: '', rating: 5, comment: '' });
  const [reviewMsg, setReviewMsg] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const t = (ne, en) => (wvm.lang === 'en' ? en : ne);

  useEffect(() => {
    if (!wvm.websiteData) {
      wvm.loadWebsiteData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setImgIdx(0);
    setVariantIdx(0);
    setQty(1);
    setDetailTab('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    wvm.getProductReviews(productId).then(setReviews).catch(() => setReviews([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const product = useMemo(
    () => wvm.products.find((p) => Number(p.id) === Number(productId)) || null,
    [wvm.products, productId],
  );

  // Default to the variant matching base DB price so MRP & %OFF show cleanly
  useEffect(() => {
    if (product?.variants?.length) {
      const matchIdx = product.variants.findIndex((v) => Number(v.price) === Number(product.price));
      setVariantIdx(matchIdx >= 0 ? matchIdx : 0);
    }
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = wvm.products.filter((p) => p.id !== product.id && p.category === product.category);
    const others = wvm.products.filter((p) => p.id !== product.id && p.category !== product.category);
    return [...sameCat, ...others].slice(0, 6);
  }, [wvm.products, product]);

  if (!wvm.siteInfo || (!product && wvm.isLoading)) {
    return (
      <div className="dt-app dt-loader-screen">
        <div className="dt-spinner" aria-hidden="true" />
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="dt-app dt-loader-screen">
        <h2 style={{ fontFamily: 'var(--gss-serif)', margin: 0 }}>Product not found</h2>
        <button type="button" className="gss-btn gss-btn--cyan" onClick={() => navigateTo(AppRoutes.dhakal)}>
          ← Back to Storefront
        </button>
      </div>
    );
  }

  const gallery = product.images?.length ? product.images : (product.img ? [product.img] : []);
  const variants = product.variants?.length ? product.variants : [];
  const activeVariant = variants[variantIdx] || null;
  const activePrice = activeVariant ? Number(activeVariant.price) : Number(product.price);
  const showMrp = product.mrp > activePrice && (!activeVariant || Number(activeVariant.price) === Number(product.price));
  const discountPct = showMrp
    ? Math.round(((product.mrp - activePrice) / product.mrp) * 100)
    : 0;
  const outOfStock = product.stock <= 0;

  const cartSnapshot = activeVariant
    ? { ...product.toJson(), nameEn: `${product.nameEn} (${activeVariant.label})`, price: activePrice }
    : product;

  const handleBuyNow = () => {
    wvm.addToCart(cartSnapshot, qty);
    wvm.openCheckoutPreview();
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.author_name.trim()) return;
    setSubmittingReview(true);
    setReviewMsg(null);
    try {
      await wvm.submitProductReview(product.id, reviewForm);
      const refreshed = await wvm.getProductReviews(product.id);
      setReviews(refreshed);
      setReviewForm({ author_name: '', rating: 5, comment: '' });
      setReviewMsg({ type: 'ok', text: t('धन्यवाद! तपाईंको समीक्षा सुरक्षित गरियो।', 'Thank you! Your review has been published.') });
    } catch (err) {
      setReviewMsg({ type: 'err', text: err.message || 'Could not submit review.' });
    } finally {
      setSubmittingReview(false);
    }
  };

  const overviewText = t(product.overviewNe || product.descNe, product.overviewEn || product.descEn);
  const overviewParas = String(overviewText || '').split(/\n\n+/).filter(Boolean);
  const waText = encodeURIComponent(`Namaste Dhakal Traders! I want to order/inquire about ${product.nameEn}${activeVariant ? ` (${activeVariant.label})` : ''} — Qty: ${qty}.`);

  return (
    <div className="dt-app pdp-page">
      <SiteHeader
        brand={wvm.siteInfo.brand}
        lang={wvm.lang}
        onChangeLang={(next) => wvm.setLanguage(next)}
        navigateTo={navigateTo}
        isLoggedIn={avm.isLoggedIn}
        cartCount={wvm.cartCount}
        onOpenCart={() => wvm.openCart()}
      />

      <main className="pdp-main">
        <div className="gss-container">
          {/* Breadcrumb */}
          <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={() => navigateTo(AppRoutes.dhakal)}>{t('गृहपृष्ठ', 'Home')}</button>
            <span>›</span>
            <button type="button" onClick={() => { navigateTo(AppRoutes.dhakal); setTimeout(() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }), 80); }}>
              {t('उत्पादनहरू', 'Products')}
            </button>
            <span>›</span>
            <span className="pdp-bc-cat">{t(product.categoryNameNe || product.category, product.categoryName || product.category)}</span>
            <span>›</span>
            <strong>{t(product.nameNe, product.nameEn)}</strong>
          </nav>

          {/* IMAGE 1: 3-Column Hero Buy Box */}
          <section className="pdp-hero-card">
            {/* LEFT: Gallery */}
            <div className="pdp-gallery">
              <div className="pdp-stage">
                <img src={gallery[imgIdx] || product.img} alt={product.nameEn} />
                {product.highlight && (
                  <span className="gss-featured-tag pdp-feat-pill">★ {t('प्रमुख', 'Featured')}</span>
                )}
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="pdp-arrow pdp-arrow--prev"
                      aria-label="Previous image"
                      onClick={() => setImgIdx((i) => (i > 0 ? i - 1 : gallery.length - 1))}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="pdp-arrow pdp-arrow--next"
                      aria-label="Next image"
                      onClick={() => setImgIdx((i) => (i < gallery.length - 1 ? i + 1 : 0))}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="pdp-thumbs">
                  {gallery.map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`pdp-thumb${i === imgIdx ? ' is-active' : ''}`}
                      onClick={() => setImgIdx(i)}
                    >
                      <img src={src} alt={`${product.nameEn} view ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}

              <div className="pdp-meta-strip">
                <span>SKU: <strong>{product.sku || `DTS-${product.id}`}</strong></span>
                <span>📍 {product.origin}</span>
              </div>
            </div>

            {/* CENTER: Title, Rating, Price, Variants, Highlights */}
            <div className="pdp-center">
              <div className="pdp-brand-row">
                <span className="pdp-cat-link">
                  {t(product.categoryNameNe || product.category, product.categoryName || product.category)}
                </span>
                <div className="pdp-rating-pill">
                  <span className="pdp-stars">{'★'.repeat(Math.round(product.rating || 5))}</span>
                  <strong>{Number(product.rating || 5).toFixed(1)}</strong>
                  <span>({reviews.length || product.review_count || 0})</span>
                </div>
              </div>

              <h1 className="pdp-title">{t(product.nameNe, product.nameEn)}</h1>
              <div className="pdp-subtitle">{t(product.subNe, product.subEn)}</div>

              <div className="pdp-price-block">
                <span className="pdp-price">Rs. {fmt(activePrice)}</span>
                <span className="pdp-unit">/ {activeVariant ? activeVariant.label : (product.unit || 'kg')}</span>
                {discountPct > 0 && (
                  <>
                    <del className="pdp-mrp">Rs. {fmt(product.mrp)}</del>
                    <span className="pdp-off">{discountPct}% OFF</span>
                  </>
                )}
              </div>

              <div className={`pdp-stock-line ${outOfStock ? 'is-out' : product.stock <= 50 ? 'is-low' : 'is-in'}`}>
                <span className="pdp-dot" />
                {outOfStock
                  ? t('स्टक सकियो', 'Currently Out of Stock')
                  : t(`उपलब्ध स्टक: ${product.stock} ${product.unit}`, `In Stock: ${product.stock} ${product.unit} ready to ship`)}
              </div>

              {variants.length > 0 && (
                <div className="pdp-variants">
                  <div className="pdp-label">{t('प्याक साइज / ग्रेड छान्नुहोस्', 'Pack Size / Grade')}</div>
                  <div className="pdp-variant-grid">
                    {variants.map((v, i) => (
                      <button
                        key={v.label}
                        type="button"
                        className={`pdp-variant-pill${i === variantIdx ? ' is-active' : ''}`}
                        onClick={() => setVariantIdx(i)}
                      >
                        <strong>{v.label}</strong>
                        <small>{v.stockNote || `Rs. ${fmt(v.price)}`}</small>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.highlights?.length > 0 && (
                <div className="pdp-highlights">
                  <div className="pdp-hl-head">
                    <h3>{t('प्रमुख विशेषताहरू', 'Highlights')}</h3>
                    <button
                      type="button"
                      className="pdp-jump-link"
                      onClick={() => {
                        setDetailTab('specs');
                        document.getElementById('pdp-tabs-anchor')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      {t('पूरा विवरण →', 'Read Full Specs →')}
                    </button>
                  </div>
                  <div className="pdp-hl-grid">
                    {product.highlights.map((h, i) => (
                      <div key={i} className="pdp-hl-item">
                        <span className="pdp-hl-ico" aria-hidden="true">{h.icon || '✦'}</span>
                        <div>
                          <small>{h.label}</small>
                          <strong>{h.value}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Trust Badge Card + Delivery + Buy Now */}
            <aside className="pdp-buybox">
              <div className="pdp-trust-card">
                <div className="pdp-seller-row">
                  <img src={dhakalLogo} alt="Dhakal Traders" />
                  <div>
                    <div className="pdp-seller-label">
                      {t('आपूर्तिकर्ता', 'Product by')} <strong>Dhakal Traders</strong>
                    </div>
                    <span className="pdp-seller-rating">{Number(product.rating || 5).toFixed(1)} ★</span>
                  </div>
                </div>

                <div className="pdp-trust-grid">
                  <span>✓ {t('शुद्ध उत्पादन', 'Genuine Salyani')}</span>
                  <span>🛡 {product.warranty_badge || t('ग्रेडेड गुणस्तर', 'Quality Graded')}</span>
                  <span>📦 {t('थोक उपलब्ध', 'Bulk Ready')}</span>
                  <span>💵 {t('COD उपलब्ध', 'COD Available')}</span>
                </div>
              </div>

              <div className="pdp-delivery">
                <div className="pdp-label">{t('डेलिभरी विकल्प', 'Delivery Option')}</div>
                <div className="pdp-delivery-grid">
                  <button
                    type="button"
                    className={`pdp-deliv-card${deliveryMode === 'pickup' ? ' is-active' : ''}`}
                    onClick={() => setDeliveryMode('pickup')}
                  >
                    <strong>🏪 {t('स्टोर पिकअप', 'Pickup')}</strong>
                    <small>{t('बागचौर, सल्यानमा आजै उपलब्ध', 'Available today at Bagchaur Hub')}</small>
                  </button>
                  <button
                    type="button"
                    className={`pdp-deliv-card${deliveryMode === 'delivery' ? ' is-active' : ''}`}
                    onClick={() => setDeliveryMode('delivery')}
                  >
                    <strong>🚚 {t('डेलिभरी', 'Fast Dispatch')}</strong>
                    <small>{product.delivery_note || t('नेपालभरि सुरक्षित ढुवानी', '24–48 hr Nepal-wide dispatch')}</small>
                  </button>
                </div>
              </div>

              {!outOfStock && (
                <div className="pdp-qty-row">
                  <span>{t('परिमाण', 'Quantity')}</span>
                  <div className="gss-qty-box">
                    <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                    <input
                      type="number"
                      min={1}
                      max={product.stock}
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Math.floor(Number(e.target.value) || 1))))}
                    />
                    <button type="button" onClick={() => setQty((q) => Math.min(product.stock, q + 1))}>+</button>
                  </div>
                </div>
              )}

              <div className="pdp-total-line">
                <span>{t('कुल रकम', 'Subtotal')}</span>
                <strong>Rs. {fmt(activePrice * qty)}</strong>
              </div>

              <button
                type="button"
                className="gss-btn gss-btn--navy pdp-cta"
                disabled={outOfStock}
                onClick={handleBuyNow}
              >
                {outOfStock ? t('स्टक सकियो', 'Out of Stock') : t('अहिले खरिद गर्नुहोस्', 'Buy Now')}
              </button>

              <button
                type="button"
                className="gss-btn gss-btn--cyan pdp-cta"
                disabled={outOfStock}
                onClick={() => wvm.addToCart(cartSnapshot, qty)}
              >
                🛒 {t('कार्टमा थप्नुहोस्', 'Add to Cart')}
              </button>

              <a
                href={`https://wa.me/9779857823400?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="gss-btn gss-btn--outline pdp-cta"
              >
                💬 {t('व्हाट्सएप अर्डर / सोधपुछ', 'WhatsApp Order / Quote')}
              </a>
            </aside>
          </section>

          {/* IMAGE 2: Related Products Strip ("More From {Category}") */}
          <section className="pdp-related">
            <div className="pdp-rel-head">
              <h2>{t(`थप ${product.categoryNameNe || product.categoryName} उत्पादनहरू`, `More From ${product.categoryName || 'Dhakal Traders'}`)}</h2>
              <button
                type="button"
                className="pdp-jump-link"
                onClick={() => {
                  navigateTo(AppRoutes.dhakal);
                  setTimeout(() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }), 80);
                }}
              >
                {t('सबै हेर्नुहोस् →', 'View all →')}
              </button>
            </div>

            <div className="pdp-rel-grid">
              {relatedProducts.map((rp) => (
                <article
                  key={rp.id}
                  className="pdp-rel-card"
                  onClick={() => navigateTo(`/product/${rp.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') navigateTo(`/product/${rp.id}`); }}
                >
                  <div className="pdp-rel-img">
                    <img src={rp.img} alt={rp.nameEn} loading="lazy" />
                    <span className="pdp-rel-rating">★ {Number(rp.rating || 4.8).toFixed(1)}</span>
                  </div>
                  <div className="pdp-rel-body">
                    <span className={`pdp-rel-stock ${rp.stock <= 50 ? 'is-low' : 'is-in'}`}>
                      {rp.stock <= 0 ? 'Out of Stock' : rp.stock <= 50 ? 'Limited Stock' : `${rp.stock} ${rp.unit} available`}
                    </span>
                    <h3>{t(rp.nameNe, rp.nameEn)}</h3>
                    <div className="pdp-rel-price">
                      <strong>Rs. {fmt(rp.price)}</strong>
                      {rp.mrp > rp.price && <del>Rs. {fmt(rp.mrp)}</del>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* IMAGE 3: Tabbed Full Overview | Specification | Rating & Review */}
          <section className="pdp-details-section" id="pdp-tabs-anchor">
            <div className="pdp-detail-tabs" role="tablist">
              {[
                { id: 'overview', label: t('उत्पादन विवरण', 'Product Overview') },
                { id: 'specs', label: t('स्पेसिफिकेशन', 'Specification') },
                { id: 'reviews', label: t(`समीक्षाहरू (${reviews.length})`, `Rating & Review (${reviews.length})`) },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={detailTab === tab.id}
                  className={`pdp-detail-tab${detailTab === tab.id ? ' is-active' : ''}`}
                  onClick={() => setDetailTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="pdp-detail-card">
              {detailTab === 'overview' && (
                <div className="pdp-overview">
                  <h2>{t('उत्पादन परिचय', 'Product Overview')}</h2>
                  <h3>{t(`${product.nameNe} — सल्यानको उत्कृष्ट गुणस्तर`, `${product.nameEn} — Wholesale & Retail Supply in Nepal`)}</h3>
                  {overviewParas.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                  {product.highlights?.length > 0 && (
                    <div className="pdp-overview-box">
                      <strong>{t('किन ढकाल ट्रेडर्स?', 'Why Source From Dhakal Traders?')}</strong>
                      <ul>
                        {product.highlights.map((h, i) => (
                          <li key={i}>{h.icon} <strong>{h.label}:</strong> {h.value}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {detailTab === 'specs' && (
                <div>
                  <h2>{t('प्राविधिक स्पेसिफिकेशन', 'Full Product Specification')}</h2>
                  <p className="gss-muted" style={{ marginBottom: 16 }}>
                    {t('सबै विवरण डाटाबेस (/cpanel) बाट प्रत्यक्ष रूपमा अद्यावधिक गर्न सकिन्छ।', 'All specifications below are stored in SQLite and editable directly from Inventory cPanel.')}
                  </p>
                  <table className="pdp-spec-table">
                    <tbody>
                      {(product.specs?.length > 0
                        ? product.specs
                        : [
                            { label: 'SKU', value: product.sku || `DTS-${product.id}` },
                            { label: 'Origin', value: product.origin },
                            { label: 'Category', value: product.categoryName || product.category },
                            { label: 'Unit', value: product.unit },
                            { label: 'Available Stock', value: `${product.stock} ${product.unit}` },
                          ]
                      ).map((row, idx) => (
                        <tr key={idx}>
                          <th>{row.label}</th>
                          <td>{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {detailTab === 'reviews' && (
                <div className="pdp-reviews-grid">
                  <div>
                    <h2>{t('ग्राहक समीक्षाहरू', 'Customer Reviews')}</h2>
                    <div className="pdp-rev-summary">
                      <strong>{Number(product.rating || 5).toFixed(1)}</strong>
                      <div>
                        <div className="pdp-stars" style={{ fontSize: 20 }}>★★★★★</div>
                        <span className="gss-muted">{reviews.length} verified reviews</span>
                      </div>
                    </div>
                    {reviews.length === 0 ? (
                      <p className="gss-muted">{t('पहिलो समीक्षा लेख्नुहोस्!', 'Be the first to review this product.')}</p>
                    ) : (
                      <div className="pdp-rev-list">
                        {reviews.map((rev) => (
                          <article key={rev.id} className="pdp-rev-item">
                            <div className="pdp-rev-top">
                              <strong>{rev.author_name}</strong>
                              <span className="pdp-stars">{'★'.repeat(rev.rating)}</span>
                            </div>
                            <p>{rev.comment}</p>
                            <small>{new Date(rev.created_at).toLocaleDateString()}</small>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>

                  <form className="pdp-rev-form" onSubmit={handleSubmitReview}>
                    <h3>{t('समीक्षा लेख्नुहोस्', 'Write a Review')}</h3>
                    {reviewMsg && (
                      <div className={`gss-alert ${reviewMsg.type === 'ok' ? 'gss-alert--success' : 'gss-alert--error'}`}>
                        {reviewMsg.text}
                      </div>
                    )}
                    <label className="gss-field">
                      <span>{t('तपाईंको नाम *', 'Your Name *')}</span>
                      <input
                        className="gss-input"
                        required
                        value={reviewForm.author_name}
                        onChange={(e) => setReviewForm((f) => ({ ...f, author_name: e.target.value }))}
                        placeholder="Full name"
                      />
                    </label>
                    <label className="gss-field">
                      <span>{t('रेटिङ', 'Rating')}</span>
                      <select
                        className="gss-input"
                        value={reviewForm.rating}
                        onChange={(e) => setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))}
                      >
                        <option value={5}>★★★★★ (5 — Excellent)</option>
                        <option value={4}>★★★★ (4 — Good)</option>
                        <option value={3}>★★★ (3 — Average)</option>
                        <option value={2}>★★ (2 — Fair)</option>
                        <option value={1}>★ (1 — Poor)</option>
                      </select>
                    </label>
                    <label className="gss-field">
                      <span>{t('अनुभव लेख्नुहोस्', 'Your Review')}</span>
                      <textarea
                        rows={4}
                        className="gss-input"
                        required
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                        placeholder="Share quality, packaging, aroma, and delivery experience..."
                      />
                    </label>
                    <button type="submit" className="gss-btn gss-btn--navy" disabled={submittingReview}>
                      {submittingReview ? 'Submitting...' : t('समीक्षा पठाउनुहोस्', 'Submit Review')}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter brand={wvm.siteInfo.brand} lang={wvm.lang} navigateTo={navigateTo} />

      <CartDrawer
        open={wvm.cartOpen}
        items={wvm.cartItems}
        total={wvm.cartTotal}
        customer={wvm.checkoutCustomer}
        lang={wvm.lang}
        onClose={() => wvm.closeCart()}
        onUpdateQty={(id, q) => wvm.updateCartQty(id, q)}
        onRemoveItem={(id) => wvm.removeFromCart(id)}
        onClearCart={() => wvm.clearCart()}
        onPreviewCheckout={(buyer) => wvm.openCheckoutPreview(buyer)}
      />

      <CheckoutModal
        open={wvm.checkoutOpen}
        step={wvm.checkoutStep}
        preview={wvm.checkoutPreview}
        customer={wvm.checkoutCustomer}
        result={wvm.checkoutResult}
        error={wvm.checkoutError}
        isPreviewing={wvm.isPreviewingCheckout}
        isCheckingOut={wvm.isCheckingOut}
        lang={wvm.lang}
        onConfirm={(buyer) => wvm.confirmCheckout(buyer)}
        onBackToCart={() => wvm.backToCart()}
        onClose={() => wvm.closeCheckout()}
      />
    </div>
  );
}
