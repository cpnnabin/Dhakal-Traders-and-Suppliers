import React, { useEffect } from 'react';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

/**
 * Multi-step Checkout Modal:
 *   1. `preview` — Live DB stock/price verification & itemized invoice preview
 *   2. `success` — Clear order receipt with Order ID (and partial notice if any)
 *   3. `failed`  — Detailed failure reason & insufficient stock table + retry/adjust
 */
export default function CheckoutModal({
  open,
  step,
  preview,
  customer,
  result,
  error,
  isPreviewing,
  isCheckingOut,
  lang,
  onConfirm,
  onBackToCart,
  onClose,
}) {
  const t = (ne, en) => (lang === 'en' ? en : ne);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !isCheckingOut) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, isCheckingOut, onClose]);

  if (!open) return null;

  return (
    <div
      className="dt-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('अर्डर पूर्वावलोकन', 'Order Preview & Confirmation')}
      onClick={() => { if (!isCheckingOut) onClose(); }}
    >
      <div className="dt-modal gss-checkout-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="dt-modal-close"
          aria-label="Close"
          disabled={isCheckingOut}
          onClick={onClose}
        >
          ×
        </button>

        {/* STEP 1: PREVIEW & CONFIRM */}
        {step === 'preview' && (
          <div className="gss-checkout-body">
            <span className="gss-eyebrow">
              {t('चरण २ / २ — अर्डर पूर्वावलोकन', 'Step 2 / 2 — Order Preview')}
            </span>
            <h3 className="gss-checkout-title">
              {t('खरिद पक्का गर्नुहोस्', 'Confirm Your Purchase')}
            </h3>

            {isPreviewing ? (
              <div className="gss-checkout-loading">
                <div className="dt-spinner" style={{ borderTopColor: '#003371', borderColor: '#e2e8f0' }} />
                <p>{t('डाटाबेस स्टक र मूल्य जाँच गरिँदैछ...', 'Verifying live stock and prices with database...')}</p>
              </div>
            ) : error ? (
              <div className="gss-alert gss-alert--error">
                <strong>{t('जाँच असफल भयो', 'Verification Failed')}</strong>
                <p>{error}</p>
              </div>
            ) : preview ? (
              <>
                <div className="gss-checkout-buyer">
                  <div>
                    <span>{t('खरिदकर्ता', 'Buyer')}:</span> <strong>{customer?.name || 'Guest'}</strong>
                  </div>
                  <div>
                    <span>{t('फोन', 'Phone')}:</span> <strong>{customer?.phone || '—'}</strong>
                  </div>
                  {customer?.address && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span>{t('ठेगाना', 'Address')}:</span> <strong>{customer.address}</strong>
                    </div>
                  )}
                </div>

                {preview.stockErrors && preview.stockErrors.length > 0 && (
                  <div className="gss-alert gss-alert--warn">
                    <strong>{t('केही वस्तुमा स्टक अपुग छ', 'Stock Warning Detected')}</strong>
                    <ul>
                      {preview.stockErrors.map((err, i) => (
                        <li key={i}>
                          {err.nameEn || `Product #${err.product_id}`}: {err.reason}
                          {err.available != null ? ` (Available: ${err.available}, Requested: ${err.requested})` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {preview.items && preview.items.length > 0 && (
                  <div className="gss-table-wrap">
                    <table className="gss-invoice-table">
                      <thead>
                        <tr>
                          <th>{t('उत्पादन', 'Product')}</th>
                          <th>{t('परिमाण', 'Qty')}</th>
                          <th>{t('दर', 'Price')}</th>
                          <th style={{ textAlign: 'right' }}>{t('जम्मा', 'Total')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.items.map((item) => (
                          <tr key={item.product_id}>
                            <td>
                              <strong>{t(item.nameNe, item.nameEn)}</strong>
                              <div className="gss-td-sub">
                                {t('उपलब्ध स्टक', 'In stock')}: {item.available} {item.unit}
                              </div>
                            </td>
                            <td>{item.quantity} {item.unit}</td>
                            <td>Rs. {fmt(item.price)}</td>
                            <td style={{ textAlign: 'right', fontWeight: 700 }}>
                              Rs. {fmt(item.line_total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700 }}>
                            {t('कुल जम्मा रकम', 'Grand Total')}
                          </td>
                          <td style={{ textAlign: 'right', fontSize: 18, fontWeight: 800, color: '#003371' }}>
                            Rs. {fmt(preview.total)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}

                <div className="gss-payment-note">
                  <span>💵</span>
                  <span>
                    {t(
                      'भुक्तानी विधि: डेलिभरीमा नगद / बैंक ट्रान्सफर। अर्डर पक्का भएपछि डाटाबेसमा स्टक स्वतः घट्छ।',
                      'Payment: Cash on Delivery / Bank Transfer. Confirming will immediately deduct stock in the inventory DB.',
                    )}
                  </span>
                </div>
              </>
            ) : null}

            <div className="gss-checkout-actions">
              <button
                type="button"
                className="gss-btn gss-btn--outline"
                disabled={isCheckingOut}
                onClick={onBackToCart}
              >
                {t('← कार्टमा फर्कनुहोस्', '← Back to Cart')}
              </button>
              <button
                type="button"
                className="gss-btn gss-btn--navy"
                disabled={isPreviewing || isCheckingOut || !preview || preview.items.length === 0}
                onClick={() => onConfirm(customer)}
              >
                {isCheckingOut
                  ? t('प्रशोधन हुँदैछ...', 'Processing Order...')
                  : t('खरिद पक्का गर्नुहोस् ✓', 'Confirm & Buy Now ✓')}
              </button>
            </div>
          </div>
        )}

        {/* STEP 2A: SUCCESS */}
        {step === 'success' && result && (
          <div className="gss-checkout-body" style={{ textAlign: 'center' }}>
            <div className="gss-status-icon gss-status-icon--success">✓</div>
            <span className="gss-eyebrow" style={{ color: '#059669' }}>
              {result.status === 'partial'
                ? t('आंशिक रूपमा सफल', 'Partially Fulfilled')
                : t('खरिद सफल भयो', 'Purchase Successful')}
            </span>
            <h3 className="gss-checkout-title">
              {t(`अर्डर #ORD-${String(result.order?.id ?? 0).padStart(4, '0')}`, `Order #ORD-${String(result.order?.id ?? 0).padStart(4, '0')}`)}
            </h3>
            <p className="gss-checkout-msg">{result.message}</p>

            {result.stockErrors && result.stockErrors.length > 0 && (
              <div className="gss-alert gss-alert--warn" style={{ textAlign: 'left' }}>
                <strong>{t('अपुग स्टकका कारण छाडिएका वस्तुहरू:', 'Items skipped due to stock:')}</strong>
                <ul>
                  {result.stockErrors.map((err, i) => (
                    <li key={i}>
                      {err.nameEn || `#${err.product_id}`}: {err.reason} (Available: {err.available ?? 0}, Requested: {err.requested ?? 0})
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.order && (
              <div className="gss-receipt-box">
                <div className="gss-receipt-row">
                  <span>{t('मिति', 'Date')}</span>
                  <strong>{new Date(result.order.date).toLocaleString()}</strong>
                </div>
                <div className="gss-receipt-row">
                  <span>{t('खरिदकर्ता', 'Customer')}</span>
                  <strong>{result.order.customer_name || customer?.name || 'Guest'}</strong>
                </div>
                <div className="gss-receipt-row">
                  <span>{t('वस्तु संख्या', 'Items Fulfilled')}</span>
                  <strong>{result.order.items?.length ?? 0}</strong>
                </div>
                <div className="gss-receipt-row gss-receipt-row--total">
                  <span>{t('जम्मा रकम', 'Total Amount')}</span>
                  <strong>Rs. {fmt(result.order.total)}</strong>
                </div>
              </div>
            )}

            <button
              type="button"
              className="gss-btn gss-btn--navy"
              style={{ marginTop: 22, minWidth: 200 }}
              onClick={onClose}
            >
              {t('किनेमेल जारी राख्नुहोस्', 'Continue Shopping')}
            </button>
          </div>
        )}

        {/* STEP 2B: FAILED */}
        {step === 'failed' && (
          <div className="gss-checkout-body" style={{ textAlign: 'center' }}>
            <div className="gss-status-icon gss-status-icon--fail">!</div>
            <span className="gss-eyebrow" style={{ color: '#dc2626' }}>
              {t('खरिद असफल भयो', 'Purchase Failed')}
            </span>
            <h3 className="gss-checkout-title">
              {t('अर्डर पूरा हुन सकेन', 'Could Not Complete Order')}
            </h3>
            <p className="gss-checkout-msg">
              {result?.message || error || t('कृपया स्टक जाँच गरी पुनः प्रयास गर्नुहोस्।', 'Please review stock availability and try again.')}
            </p>

            {result?.stockErrors && result.stockErrors.length > 0 && (
              <div className="gss-alert gss-alert--error" style={{ textAlign: 'left' }}>
                <ul>
                  {result.stockErrors.map((err, i) => (
                    <li key={i}>
                      <strong>{err.nameEn || `Product #${err.product_id}`}:</strong> {err.reason}
                      {err.available != null ? ` — Available: ${err.available}, Requested: ${err.requested}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="gss-checkout-actions" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="gss-btn gss-btn--outline"
                onClick={onBackToCart}
              >
                {t('कार्ट सच्याउनुहोस्', 'Adjust Cart')}
              </button>
              <button
                type="button"
                className="gss-btn gss-btn--navy"
                onClick={() => onConfirm(customer)}
              >
                {t('पुनः प्रयास गर्नुहोस्', 'Retry Order')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
