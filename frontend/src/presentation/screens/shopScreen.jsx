import React, { useEffect, useMemo, useState } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import SiteHeader from '../widgets/layout/siteHeader.jsx';
import SiteFooter from '../widgets/layout/siteFooter.jsx';
import CartDrawer from '../widgets/cart/cartDrawer.jsx';
import CheckoutModal from '../widgets/cart/checkoutModal.jsx';
import '../../styles/app.css';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

/**
 * Completely redesigned, dedicated Storefront page (`/shop` & `/products`)
 * for "Quality Herbs, Produce & Daily Goods":
 *  - Compact GSS deep-navy search hero with live DB KPIs
 *  - Left sticky filter sidebar (categories, max price slider, toggles)
 *  - Right modern white grid/list catalog with sort, ratings, stock bars,
 *    MRP %OFF badges, qty steppers, Add to Cart, and direct `/product/:id` links
 */
export default function ShopScreen({
  websiteViewModel,
  authViewModel,
  navigateTo,
}) {
  const wvm = useViewModel(websiteViewModel);
  const avm = useViewModel(authViewModel);
  const t = (ne, en) => (wvm.lang === 'en' ? en : ne);

  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [qtys, setQtys] = useState({});
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    if (!wvm.websiteData) wvm.loadWebsiteData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const highestPrice = useMemo(() => {
    const max = Math.max(...wvm.products.map((p) => Number(p.price || 0)), 1500);
    return Math.ceil(max / 100) * 100;
  }, [wvm.products]);

  useEffect(() => {
    setMaxPrice(highestPrice);
  }, [highestPrice]);

  const catCounts = useMemo(() => {
    const map = { all: wvm.products.length };
    for (const p of wvm.products) map[p.category] = (map[p.category] || 0) + 1;
    return map;
  }, [wvm.products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const arr = wvm.products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (featuredOnly && !p.highlight) return false;
      if (Number(p.price || 0) > maxPrice) return false;
      if (!q) return true;
      return (
        (p.nameEn || '').toLowerCase().includes(q) ||
        (p.nameNe || '').includes(q) ||
        (p.descEn || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
      );
    });
    if (sortBy === 'price_asc') return arr.sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return arr.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating_desc') return arr.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sortBy === 'stock_desc') return arr.sort((a, b) => b.stock - a.stock);
    return arr.sort((a, b) => (b.highlight ? 1 : 0) - (a.highlight ? 1 : 0));
  }, [wvm.products, category, inStockOnly, featuredOnly, maxPrice, search, sortBy]);

  if (!wvm.siteInfo) {
    return (
      <div className="dt-app dt-loader-screen">
        <div className="dt-spinner" aria-hidden="true" />
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>Loading Storefront...</p>
      </div>
    );
  }

  const brand = wvm.siteInfo.brand;
  const inStockTotal = wvm.products.filter((p) => p.stock > 0).length;

  const getQty = (id) => qtys[id] ?? 1;
  const setQty = (id, v, max) =>
    setQtys((prev) => ({ ...prev, [id]: Math.max(1, Math.min(Math.max(1, max), Math.floor(Number(v) || 1))) }));

  const handleAdd = (p, qty) => {
    wvm.addToCart(p, qty);
    setAddedId(p.id);
    window.setTimeout(() => setAddedId(null), 1300);
  };

  const resetAll = () => {
    setCategory('all');
    setSearch('');
    setMaxPrice(highestPrice);
    setInStockOnly(false);
    setFeaturedOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="dt-app shop-page">
      <SiteHeader
        brand={brand}
        lang={wvm.lang}
        onChangeLang={(next) => wvm.setLanguage(next)}
        navigateTo={navigateTo}
        isLoggedIn={avm.isLoggedIn}
        cartCount={wvm.cartCount}
        onOpenCart={() => wvm.openCart()}
      />

      {/* Redesigned Storefront Search Hero */}
      <section className="shop-hero">
        <div className="gss-container">
          <div className="gss-page-bc">
            <button type="button" onClick={() => navigateTo('/')}>{t('गृहपृष्ठ', 'HOME')}</button>
            <span>›</span>
            <span>{t('अनलाइन स्टोर', 'SHOP')}</span>
          </div>

          <div className="shop-hero-grid">
            <div>
              <h1>{t('गुणस्तरीय जडीबुटी, कृषि र दैनिक सामग्री', 'Quality Herbs, Produce & Daily Goods')}</h1>
              <p>
                {t(
                  'सल्यानको प्रत्यक्ष स्रोत र ताजा डाटाबेस स्टक सहित छान्नुहोस् — कार्टमा थप्नुहोस्, पूर्वावलोकन गर्नुहोस् र तुरुन्तै अर्डर गर्नुहोस्।',
                  'Direct Salyan sourcing with live database stock, transparent pricing, pack variants, and instant invoice preview.',
                )}
              </p>

              <div className="shop-hero-search">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder={t('टिमुर, जडीबुटी, अदुवा, SKU खोज्नुहोस्...', 'Search Timur, herbs, ginger, SKU...')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search store"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>
                )}
              </div>
            </div>

            <div className="shop-hero-kpis">
              <div><strong>{inStockTotal}/{wvm.products.length}</strong><span>{t('उपलब्ध', 'In Stock')}</span></div>
              <div><strong>{wvm.categories.length || 4}</strong><span>{t('श्रेणी', 'Categories')}</span></div>
              <div><strong>100%</strong><span>{t('ग्रेडेड', 'Natural')}</span></div>
              <div><strong>24h</strong><span>{t('ढुवानी', 'Dispatch')}</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Store Layout */}
      <main className="shop-main">
        <div className="gss-container">
          <div className="shop-layout">
            {/* Left Sticky Filter Sidebar */}
            <aside className="shop-sidebar" aria-label="Store filters">
              <div className="shop-filter-head">
                <strong>{t('फिल्टरहरू', 'Filters')}</strong>
                <button type="button" onClick={resetAll}>{t('रिसेट', 'Reset All')}</button>
              </div>

              <div className="shop-filter-group">
                <h4>{t('श्रेणीहरू', 'Categories')}</h4>
                <button
                  type="button"
                  className={`shop-cat-btn${category === 'all' ? ' is-active' : ''}`}
                  onClick={() => setCategory('all')}
                >
                  <span>{t('सबै उत्पादन', 'All Products')}</span>
                  <small>{catCounts.all || 0}</small>
                </button>
                {wvm.categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`shop-cat-btn${category === c.slug ? ' is-active' : ''}`}
                    onClick={() => setCategory(c.slug)}
                  >
                    <span>{t(c.nameNe || c.name, c.name)}</span>
                    <small>{catCounts[c.slug] || 0}</small>
                  </button>
                ))}
              </div>

              <div className="shop-filter-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <h4 style={{ margin: 0 }}>{t('अधिकतम मूल्य', 'Max Price')}</h4>
                  <strong style={{ color: '#003371', fontSize: 13 }}>Rs. {fmt(maxPrice)}</strong>
                </div>
                <input
                  type="range"
                  min={50}
                  max={highestPrice}
                  step={50}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#003371' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#64748b' }}>
                  <span>Rs. 50</span>
                  <span>Rs. {fmt(highestPrice)}</span>
                </div>
              </div>

              <div className="shop-filter-group">
                <h4>{t('उपलब्धता', 'Availability')}</h4>
                <label className="shop-check">
                  <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
                  <span>{t('स्टकमा उपलब्ध मात्र', 'In Stock Only')}</span>
                </label>
                <label className="shop-check">
                  <input type="checkbox" checked={featuredOnly} onChange={(e) => setFeaturedOnly(e.target.checked)} />
                  <span>{t('प्रमुख / विशेष मात्र', 'Featured Picks Only')}</span>
                </label>
              </div>

              <div className="shop-help-card">
                <strong>{t('थोक अर्डर चाहिन्छ?', 'Need Bulk Wholesale?')}</strong>
                <p>{t('१०–१५ टन सम्म टिमुर र कृषि उत्पादनका लागि सिधै सम्पर्क गर्नुहोस्।', 'Call our Bagchaur hub for custom 10–15 tonne export rates.')}</p>
                <a href="tel:+9779857823400" className="gss-btn gss-btn--cyan gss-btn--sm" style={{ width: '100%' }}>
                  ☎ +977-9857823400
                </a>
              </div>
            </aside>

            {/* Right Product Catalog Area */}
            <section className="shop-content">
              <div className="shop-topbar">
                <div className="shop-result-count">
                  <strong>{filtered.length}</strong> {t('उत्पादनहरू भेटिए', 'products found')}
                  {category !== 'all' && <span className="shop-chip">{category} <button type="button" onClick={() => setCategory('all')}>×</button></span>}
                  {featuredOnly && <span className="shop-chip">Featured <button type="button" onClick={() => setFeaturedOnly(false)}>×</button></span>}
                  {inStockOnly && <span className="shop-chip">In Stock <button type="button" onClick={() => setInStockOnly(false)}>×</button></span>}
                </div>

                <div className="shop-topbar-right">
                  <select className="shop-sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort products">
                    <option value="featured">{t('प्रमुख पहिले', 'Sort: Featured')}</option>
                    <option value="price_asc">{t('मूल्य: कम → बढी', 'Price: Low to High')}</option>
                    <option value="price_desc">{t('मूल्य: बढी → कम', 'Price: High to Low')}</option>
                    <option value="rating_desc">{t('उच्च रेटिङ', 'Highest Rated')}</option>
                    <option value="stock_desc">{t('धेरै स्टक', 'Most Stock')}</option>
                  </select>

                  <div className="shop-view-toggle" role="group" aria-label="View mode">
                    <button type="button" className={viewMode === 'grid' ? 'is-active' : ''} onClick={() => setViewMode('grid')} title="Grid view">▦</button>
                    <button type="button" className={viewMode === 'list' ? 'is-active' : ''} onClick={() => setViewMode('list')} title="List view">☰</button>
                  </div>
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="shop-empty">
                  <div style={{ fontSize: 44, marginBottom: 10 }}>🌿</div>
                  <h3>{t('कुनै उत्पादन फेला परेन', 'No matching products')}</h3>
                  <p>{t('अन्य फिल्टर वा खोज शब्द प्रयास गर्नुहोस्।', 'Try clearing some filters or widening your price range.')}</p>
                  <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={resetAll}>{t('सबै देखाउनुहोस्', 'Show All Products')}</button>
                </div>
              ) : (
                <div className={viewMode === 'list' ? 'shop-list' : 'shop-grid'}>
                  {filtered.map((p) => {
                    const out = p.stock <= 0;
                    const low = p.stock > 0 && p.stock <= 50;
                    const pct = out ? 0 : Math.min(100, Math.max(12, Math.round((p.stock / 1000) * 100)));
                    const disc = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
                    const qty = getQty(p.id);
                    const justAdded = addedId === p.id;

                    return (
                      <article key={p.id} className={`shop-card${viewMode === 'list' ? ' is-list' : ''}`}>
                        <div className="shop-card-media" onClick={() => navigateTo(`/product/${p.id}`)}>
                          <img src={p.img} alt={p.nameEn} loading="lazy" />
                          {p.highlight && <span className="shop-badge-feat">★ {t('विशेष', 'Featured')}</span>}
                          {disc > 0 && <span className="shop-badge-off">-{disc}%</span>}
                        </div>

                        <div className="shop-card-body">
                          <div className="shop-card-meta">
                            <span className="shop-cat-tag">{t(p.categoryNameNe || p.category, p.categoryName || p.category)}</span>
                            <span className="shop-rating">★ {Number(p.rating || 4.8).toFixed(1)}</span>
                          </div>

                          <h3 onClick={() => navigateTo(`/product/${p.id}`)}>{t(p.nameNe, p.nameEn)}</h3>
                          <div className="shop-sku">SKU: {p.sku || `DTS-${p.id}`} · {p.origin}</div>
                          <p className="shop-desc">{t(p.descNe, p.descEn)}</p>

                          <div className="shop-stock-wrap">
                            <div className="shop-stock-label">
                              <span style={{ color: out ? '#dc2626' : low ? '#d97706' : '#16a34a' }}>
                                ● {out ? t('स्टक सकियो', 'Out of Stock') : low ? `Low: ${p.stock} ${p.unit}` : `${p.stock} ${p.unit} in stock`}
                              </span>
                              {p.variants?.length > 0 && <small>{p.variants.length} pack sizes</small>}
                            </div>
                            <div className="gss-stock-bar" style={{ margin: '4px 0 0' }}>
                              <div className="gss-stock-bar-fill" style={{ width: `${pct}%`, background: out ? '#dc2626' : low ? '#d97706' : '#16a34a' }} />
                            </div>
                          </div>

                          <div className="shop-price-row">
                            <div>
                              <strong>Rs. {fmt(p.price)}</strong>
                              <small> / {p.unit}</small>
                              {disc > 0 && <del>Rs. {fmt(p.mrp)}</del>}
                            </div>
                            {!out && (
                              <div className="gss-qty-box gss-qty-box--sm">
                                <button type="button" onClick={() => setQty(p.id, qty - 1, p.stock)}>−</button>
                                <input type="number" min={1} max={p.stock} value={qty} onChange={(e) => setQty(p.id, e.target.value, p.stock)} />
                                <button type="button" onClick={() => setQty(p.id, qty + 1, p.stock)}>+</button>
                              </div>
                            )}
                          </div>

                          <div className="shop-card-actions">
                            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => navigateTo(`/product/${p.id}`)}>
                              {t('विवरण', 'View Specs')}
                            </button>
                            <button
                              type="button"
                              className={`gss-btn ${justAdded ? 'gss-btn--cyan' : 'gss-btn--navy'} gss-btn--sm`}
                              style={{ flex: 1 }}
                              disabled={out}
                              onClick={() => handleAdd(p, qty)}
                            >
                              {out ? t('उपलब्ध छैन', 'Out of Stock') : justAdded ? '✓ Added!' : `🛒 Add · Rs. ${fmt(p.price * qty)}`}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <SiteFooter brand={brand} lang={wvm.lang} navigateTo={navigateTo} />
      <CartDrawer open={wvm.cartOpen} items={wvm.cartItems} total={wvm.cartTotal} customer={wvm.checkoutCustomer} lang={wvm.lang} onClose={() => wvm.closeCart()} onUpdateQty={(id, q) => wvm.updateCartQty(id, q)} onRemoveItem={(id) => wvm.removeFromCart(id)} onClearCart={() => wvm.clearCart()} onPreviewCheckout={(buyer) => wvm.openCheckoutPreview(buyer)} />
      <CheckoutModal open={wvm.checkoutOpen} step={wvm.checkoutStep} preview={wvm.checkoutPreview} customer={wvm.checkoutCustomer} result={wvm.checkoutResult} error={wvm.checkoutError} isPreviewing={wvm.isPreviewingCheckout} isCheckingOut={wvm.isCheckingOut} lang={wvm.lang} onConfirm={(buyer) => wvm.confirmCheckout(buyer)} onBackToCart={() => wvm.backToCart()} onClose={() => wvm.closeCheckout()} />
    </div>
  );
}
