import React, { useEffect, useState } from 'react';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

/**
 * Slide-over Shopping Cart Drawer with live DB stock caps, quantity steppers,
 * optional buyer details, and Preview & Confirm checkout trigger.
 */
export default function CartDrawer({
  open,
  items,
  total,
  customer,
  lang,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onPreviewCheckout,
}) {
  const t = (ne, en) => (lang === 'en' ? en : ne);
  const [buyer, setBuyer] = useState({
    name: customer?.name || '',
    phone: customer?.phone || '',
    email: customer?.email || '',
    address: customer?.address || '',
    notes: customer?.notes || '',
  });
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleProceed = () => {
    if (items.length === 0) return;
    if (!buyer.name.trim() || !buyer.phone.trim()) {
      setValidationError(
        t('कृपया ग्राहकको नाम र फोन नम्बर भर्नुहोस्।', 'Please enter your name and phone number to preview the order.'),
      );
      return;
    }
    setValidationError('');
    onPreviewCheckout(buyer);
  };

  return (
    <div
      className="gss-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('सपिङ कार्ट', 'Shopping Cart')}
      onClick={onClose}
    >
      <div className="gss-drawer gss-cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="gss-drawer-head">
          <div>
            <strong>{t('तपाईंको कार्ट', 'Your Cart')}</strong>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              {items.reduce((s, i) => s + i.quantity, 0)} {t('वस्तुहरू', 'items selected')}
            </div>
          </div>
          <button
            type="button"
            className="gss-drawer-close"
            aria-label={t('बन्द गर्नुहोस्', 'Close cart')}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="gss-cart-body">
          {items.length === 0 ? (
            <div className="gss-cart-empty">
              <div style={{ fontSize: 44, marginBottom: 10 }}>🛒</div>
              <p style={{ margin: '0 0 6px', fontWeight: 700, color: '#003371' }}>
                {t('तपाईंको कार्ट खाली छ', 'Your cart is empty')}
              </p>
              <p style={{ margin: 0, fontSize: 13.5, color: '#64748b' }}>
                {t(
                  'उत्पादन सूचीबाट सामान छानेर कार्टमा थप्नुहोस्।',
                  'Add fresh herbs, grains, or daily goods from our catalog.',
                )}
              </p>
            </div>
          ) : (
            <>
              <div className="gss-cart-list">
                {items.map(({ product, quantity }) => {
                  const maxStock = Number(product.stock ?? 0);
                  const overStock = quantity > maxStock;
                  const unitPrice = Number(product.price ?? 0);
                  return (
                    <div key={product.id} className="gss-cart-item">
                      <img src={product.img} alt={product.nameEn} className="gss-cart-thumb" />
                      <div className="gss-cart-info">
                        <div className="gss-cart-title">
                          {t(product.nameNe, product.nameEn)}
                        </div>
                        <div className="gss-cart-meta">
                          Rs. {fmt(unitPrice)} / {product.unit || 'kg'} · {t('स्टक', 'Stock')}: {maxStock}
                        </div>
                        {overStock && (
                          <div className="gss-cart-warn">
                            {t(`उपलब्ध स्टक केवल ${maxStock} छ`, `Only ${maxStock} available in stock`)}
                          </div>
                        )}
                        <div className="gss-cart-controls">
                          <div className="gss-qty-box">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => onUpdateQty(product.id, quantity - 1)}
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min={1}
                              value={quantity}
                              onChange={(e) => onUpdateQty(product.id, Number(e.target.value))}
                              aria-label="Quantity"
                            />
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => onUpdateQty(product.id, quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                          <strong className="gss-cart-line-total">
                            Rs. {fmt(unitPrice * quantity)}
                          </strong>
                          <button
                            type="button"
                            className="gss-cart-remove"
                            aria-label="Remove item"
                            onClick={() => onRemoveItem(product.id)}
                            title={t('हटाउनुहोस्', 'Remove')}
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="gss-cart-customer">
                <div className="gss-cart-section-label">
                  {t('खरिदकर्ताको विवरण', 'Buyer Details')}
                </div>
                <input
                  type="text"
                  className="gss-input"
                  placeholder={t('पूरा नाम *', 'Full Name *')}
                  value={buyer.name}
                  onChange={(e) => setBuyer((b) => ({ ...b, name: e.target.value }))}
                />
                <input
                  type="tel"
                  className="gss-input"
                  placeholder={t('फोन नम्बर *', 'Phone Number *')}
                  value={buyer.phone}
                  onChange={(e) => setBuyer((b) => ({ ...b, phone: e.target.value }))}
                />
                <input
                  type="email"
                  className="gss-input"
                  placeholder={t('इमेल (ऐच्छिक)', 'Email (optional)')}
                  value={buyer.email}
                  onChange={(e) => setBuyer((b) => ({ ...b, email: e.target.value }))}
                />
                <input
                  type="text"
                  className="gss-input"
                  placeholder={t('डेलिभरी ठेगाना', 'Delivery Address')}
                  value={buyer.address}
                  onChange={(e) => setBuyer((b) => ({ ...b, address: e.target.value }))}
                />
                {validationError && <div className="gss-cart-error">{validationError}</div>}
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="gss-cart-footer">
            <div className="gss-cart-total-row">
              <span>{t('अनुमानित जम्मा रकम', 'Estimated Total')}</span>
              <strong>Rs. {fmt(total)}</strong>
            </div>
            <button
              type="button"
              className="gss-btn gss-btn--navy"
              style={{ width: '100%' }}
              onClick={handleProceed}
            >
              {t('पूर्वावलोकन र अर्डर पक्का गर्नुहोस् →', 'Preview & Confirm Buy →')}
            </button>
            <button
              type="button"
              className="gss-btn gss-btn--outline gss-btn--sm"
              style={{ width: '100%' }}
              onClick={onClearCart}
            >
              {t('कार्ट खाली गर्नुहोस्', 'Clear Cart')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
