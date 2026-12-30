import React, { useEffect, useMemo, useState } from 'react';
import Reveal from '../ui/reveal.jsx';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

/**
 * Elevated GSS-inspired Live Inventory Storefront:
 * - Live DB summary KPI strip
 * - Category filter pills with item counts, search input, and sort selector
 * - Rich product cards with featured ribbon, description preview, live dot stock
 *   indicator, stepper, dynamic button subtotal, and added micro-feedback
 * - Two-column Quick-View modal with stock bar & instant Add-to-Cart / Quote
 */
export default function ProductsSection({
  products,
  allProducts,
  categories = [],
  activeCategory,
  searchQuery = '',
  onSelectCategory,
  onSearchChange,
  selectedDetail,
  onOpenDetail,
  onCloseDetail,
  onAddToCart,
  onOrderProduct,
  onViewProductPage,
  lang,
}) {
  const t = (ne, en) => (lang === 'en' ? en : ne);
  const [cardQtys, setCardQtys] = useState({});
  const [addedId, setAddedId] = useState(null);
  const [sortBy, setSortBy] = useState('featured');
  const [modalQty, setModalQty] = useState(1);
  const [showAllProducts, setShowAllProducts] = useState(false);

  const sourceList = allProducts && allProducts.length > 0 ? allProducts : products;

  const categoryCounts = useMemo(() => {
    const map = { all: sourceList.length };
    for (const p of sourceList) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [sourceList]);

  const filterTabs = [
    { id: 'all', label: t('सबै उत्पादन', 'All Products'), count: categoryCounts.all || 0 },
    ...(categories.length > 0
      ? categories.map((c) => ({
          id: c.slug,
          label: t(c.nameNe || c.name, c.name),
          count: categoryCounts[c.slug] || 0,
        }))
      : [
          { id: 'herbs', label: t('जडीबुटी र मसला', 'Herbs & Spices'), count: categoryCounts.herbs || 0 },
          { id: 'agriculture', label: t('कृषि उत्पादन', 'Agriculture'), count: categoryCounts.agriculture || 0 },
          { id: 'grains', label: t('खाद्यान्न र गेडागुडी', 'Grains & Pulses'), count: categoryCounts.grains || 0 },
          { id: 'daily', label: t('दैनिक वस्तुहरू', 'Daily Goods'), count: categoryCounts.daily || 0 },
        ]),
  ];

  const sortedProducts = useMemo(() => {
    const arr = [...products];
    if (sortBy === 'price_asc') return arr.sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return arr.sort((a, b) => b.price - a.price);
    if (sortBy === 'stock_desc') return arr.sort((a, b) => b.stock - a.stock);
    return arr.sort((a, b) => (b.highlight ? 1 : 0) - (a.highlight ? 1 : 0));
  }, [products, sortBy]);

  const visibleProducts =
    activeCategory === 'all' && !searchQuery.trim() && !showAllProducts
      ? sortedProducts.slice(0, 6)
      : sortedProducts;
  const hiddenCount = sortedProducts.length - visibleProducts.length;

  const CURATED_IDS = [2, 3, 4, 5, 10, 11, 12, 13]; // 4x2 balanced grid: Timur, Aduwa, Bhango, Lasun | Kiwi, Kagati, Aalu, Suntala
  const curatedProducts = useMemo(() => {
    const byId = new Map(sourceList.map((p) => [Number(p.id), p]));
    const picked = CURATED_IDS.map((id) => byId.get(id)).filter(Boolean);
    return picked.length > 0 ? picked : sortedProducts.slice(0, 8);
  }, [sourceList, sortedProducts]);

  const inStockCount = useMemo(() => sourceList.filter((p) => p.stock > 0).length, [sourceList]);

  useEffect(() => {
    setModalQty(1);
    if (!selectedDetail) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseDetail();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedDetail, onCloseDetail]);

  const getQty = (id) => cardQtys[id] ?? 1;
  const setQty = (id, val, max) => {
    const clamped = Math.max(1, Math.min(Math.max(1, max), Math.floor(Number(val) || 1)));
    setCardQtys((prev) => ({ ...prev, [id]: clamped }));
  };

  const handleAdd = (product, qty) => {
    onAddToCart(product, qty);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1400);
  };

  const handleRequestQuote = (product) => {
    onCloseDetail();
    onOrderProduct(product);
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const stockInfo = (stock, unit) => {
    if (stock <= 0) return { cls: 'out', dot: '#dc2626', pct: 0, label: t('स्टक सकियो', 'Out of Stock') };
    if (stock <= 50) return { cls: 'low', dot: '#d97706', pct: Math.min(100, Math.max(12, stock)), label: t(`कम: ${stock} ${unit}`, `Low: ${stock} ${unit}`) };
    return { cls: 'in', dot: '#16a34a', pct: Math.min(100, Math.round((stock / 1000) * 100) || 40), label: t(`${stock} ${unit}`, `${stock} ${unit} in stock`) };
  };

  return (
    <section className="gss-section gss-section--navy gss-catalog-sec" id="products">
      <div className="gss-container">
        <Reveal>
          <div className="gss-head gss-head--center" style={{ marginBottom: 32 }}>
            <span className="gss-eyebrow gss-eyebrow--light">
              {t('लाइभ इन्भेन्टरी र स्टोर', 'Live Inventory Store')}
            </span>
            <h2 className="gss-h2 gss-h2--light">
              {t('हाम्रा उत्पादनहरू', 'Quality Herbs, Produce & Daily Goods')}
            </h2>
            <p className="gss-sub gss-sub--light">
              {t(
                'सल्यानको प्रत्यक्ष स्रोत र ताजा मूल्य सहित छान्नुहोस् — कार्टमा थप्नुहोस्, पूर्वावलोकन गर्नुहोस् र तुरुन्तै अर्डर गर्नुहोस्।',
                'Direct Salyan sourcing with live database stock and transparent pricing. Add to cart, preview your invoice, and confirm.',
              )}
            </p>
          </div>
        </Reveal>

        {/* Authentic 4×2 Product Grid */}
        <div className="gss-products-grid gss-products-grid--pro gss-products-grid--4col">
            {curatedProducts.map((product) => {
              const info = stockInfo(product.stock, product.unit || 'kg');
              const outOfStock = product.stock <= 0;
              const qty = getQty(product.id);
              const justAdded = addedId === product.id;

              return (
                <article key={product.id} className="gss-product-card gss-product-card--auth">
                  <div
                    className="gss-product-media gss-product-media--auth"
                    onClick={() => (onViewProductPage ? onViewProductPage(product) : onOpenDetail(product))}
                  >
                    <img
                      src={product.img || '/images/timur-showcase.jpg'}
                      alt={t(product.nameNe, product.nameEn)}
                      loading="lazy"
                    />
                    <span className="gss-auth-origin">
                      {t('सल्यान', 'Salyan')}
                    </span>
                    <span className={`gss-auth-stock is-${info.cls}`}>
                      <i style={{ background: info.dot }} />
                      {info.label}
                    </span>
                  </div>

                  <div className="gss-product-body gss-product-body--auth">
                    <span className="gss-auth-cat">
                      {t(product.categoryNameNe || product.category, product.categoryName || product.category)}
                    </span>
                    <h3
                      className="gss-auth-title"
                      onClick={() => (onViewProductPage ? onViewProductPage(product) : onOpenDetail(product))}
                    >
                      {t(product.nameNe, product.nameEn)}
                    </h3>
                    <span className="gss-auth-sub">
                      {t(product.subNe || product.nameEn, product.subEn || product.nameNe)}
                    </span>

                    <div className="gss-auth-footer">
                      <div className="gss-auth-price-row">
                        <span className="gss-auth-price">
                          Rs. {fmt(product.price)}
                          <small> / {product.unit || 'kg'}</small>
                        </span>
                        {!outOfStock && (
                          <div className="gss-auth-stepper">
                            <button type="button" aria-label="Decrease quantity" onClick={() => setQty(product.id, qty - 1, product.stock)}>−</button>
                            <span>{qty}</span>
                            <button type="button" aria-label="Increase quantity" onClick={() => setQty(product.id, qty + 1, product.stock)}>+</button>
                          </div>
                        )}
                      </div>

                      <div className="gss-auth-actions">
                        <button
                          type="button"
                          className={`gss-btn ${justAdded ? 'gss-btn--cyan' : 'gss-btn--navy'} gss-btn--sm gss-auth-add`}
                          disabled={outOfStock}
                          onClick={() => handleAdd(product, qty)}
                        >
                          {outOfStock
                            ? t('सकियो', 'Sold Out')
                            : justAdded
                              ? t('✓ थपियो', '✓ Added')
                              : t('+ कार्टमा थप्नुहोस्', '+ Add to Cart')}
                        </button>
                        <button
                          type="button"
                          className="gss-auth-detail-link"
                          aria-label={t('पूरा विवरण', 'View details')}
                          onClick={() => (onViewProductPage ? onViewProductPage(product) : onOpenDetail(product))}
                        >
                          {t('विवरण', 'Details')} →
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
        </div>

        {/* Full Store Page CTA */}
        <div className="gss-viewmore-wrap">
          <a
            href="/shop"
            className="gss-btn gss-btn--cyan gss-btn--pill"
            onClick={(e) => {
              e.preventDefault();
              window.history.pushState({}, '', '/shop');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
          >
            {t('पूरा अनलाइन स्टोर खोल्नुहोस् →', 'Open Full Store →')}
          </a>
        </div>
      </div>

      {/* Upgraded 2-Column Quick-View Product Modal */}
      {selectedDetail && (() => {
        const info = stockInfo(selectedDetail.stock, selectedDetail.unit || 'kg');
        return (
          <div className="dt-modal-backdrop" role="dialog" aria-modal="true" onClick={onCloseDetail}>
            <div className="dt-modal gss-qv-modal" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="dt-modal-close" aria-label="Close" onClick={onCloseDetail}>×</button>
              <div className="gss-qv-grid">
                <div className="gss-qv-media">
                  <img src={selectedDetail.img} alt={selectedDetail.nameEn} />
                  {selectedDetail.highlight && (
                    <span className="gss-featured-tag gss-qv-feat">★ {t('प्रमुख उत्पादन', 'Featured Pick')}</span>
                  )}
                </div>

                <div className="gss-qv-content">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
                    <span className="gss-eyebrow" style={{ marginBottom: 0 }}>
                      {t(selectedDetail.categoryNameNe || selectedDetail.category, selectedDetail.categoryName || selectedDetail.category)}
                    </span>
                    <span className={`gss-stock-chip gss-stock-chip--static is-${info.cls}`}>
                      <i style={{ background: info.dot }} />
                      {info.label}
                    </span>
                  </div>

                  <h3 className="gss-qv-title">{t(selectedDetail.nameNe, selectedDetail.nameEn)}</h3>
                  <div className="gss-qv-sub">{t(selectedDetail.subNe, selectedDetail.subEn)}</div>

                  <div className="gss-qv-price-box">
                    <div className="gss-product-price" style={{ fontSize: 28 }}>
                      Rs. {fmt(selectedDetail.price)}
                      <small> / {selectedDetail.unit || 'kg'}</small>
                    </div>
                    <div className="gss-stock-bar">
                      <div className="gss-stock-bar-fill" style={{ width: `${info.pct}%`, background: info.dot }} />
                    </div>
                    <span className="gss-td-sub">
                      {selectedDetail.supplierName
                        ? `${t('आपूर्तिकर्ता', 'Sourced by')}: ${selectedDetail.supplierName}`
                        : t('प्रत्यक्ष सल्यान संकलन केन्द्र', 'Direct Bagchaur, Salyan stock')}
                    </span>
                  </div>

                  <p className="gss-qv-desc">
                    {t(selectedDetail.descNe, selectedDetail.descEn) ||
                      t(
                        `${selectedDetail.nameNe} थोक तथा खुद्रा माग अनुसार गुणस्तरीय रूपमा उपलब्ध छ।`,
                        `${selectedDetail.nameEn} is available for both wholesale and retail orders directly from our Salyan stock.`,
                      )}
                  </p>

                  {selectedDetail.stock > 0 && (
                    <div className="gss-qv-qty-row">
                      <span>{t('परिमाण छान्नुहोस्', 'Select Quantity')}</span>
                      <div className="gss-qty-box">
                        <button type="button" onClick={() => setModalQty((q) => Math.max(1, q - 1))}>−</button>
                        <input
                          type="number"
                          min={1}
                          max={selectedDetail.stock}
                          value={modalQty}
                          onChange={(e) =>
                            setModalQty(Math.max(1, Math.min(selectedDetail.stock, Math.floor(Number(e.target.value) || 1))))
                          }
                        />
                        <button type="button" onClick={() => setModalQty((q) => Math.min(selectedDetail.stock, q + 1))}>+</button>
                      </div>
                      <strong>Rs. {fmt(selectedDetail.price * modalQty)}</strong>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 10, marginTop: 'auto', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="gss-btn gss-btn--navy"
                      style={{ flex: 1 }}
                      disabled={selectedDetail.stock <= 0}
                      onClick={() => {
                        handleAdd(selectedDetail, modalQty);
                        onCloseDetail();
                      }}
                    >
                      {selectedDetail.stock <= 0
                        ? t('स्टक सकियो', 'Out of Stock')
                        : `🛒 ${t('कार्टमा थप्नुहोस्', 'Add to Cart')} · Rs. ${fmt(selectedDetail.price * modalQty)}`}
                    </button>
                    <button
                      type="button"
                      className="gss-btn gss-btn--outline"
                      onClick={() => handleRequestQuote(selectedDetail)}
                    >
                      {t('थोक कोटेशन', 'Bulk Quote')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
