import React, { useState } from 'react';
import CopyButton from '../ui/copyButton.jsx';
import Reveal from '../ui/reveal.jsx';

/**
 * Clean soft-surface Contact & Quote Request form wired to the Express API.
 */
export default function ContactSection({
  brand,
  lang,
  orderProduct,
  isSubmitting,
  submitError,
  submitSuccess,
  onSubmitContact,
  onSubmitInquiry,
  onClearOrderProduct,
  onClearStatus,
}) {
  const t = (ne, en) => (lang === 'en' ? en : ne);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    qty: 1,
  });

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', subject: '', message: '', qty: 1 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (orderProduct) {
      const ok = await onSubmitInquiry({
        productName: orderProduct.nameEn,
        qty: Math.max(1, parseInt(form.qty, 10) || 1),
        customerName: form.name.trim(),
        customerPhone: form.phone.trim(),
        customerEmail: form.email.trim(),
        address: form.message.trim(),
        note: form.subject.trim(),
      });
      if (ok) resetForm();
      return;
    }

    const ok = await onSubmitContact({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });
    if (ok) resetForm();
  };

  return (
    <section className="gss-section gss-section--soft" id="contact">
      <div className="gss-container">
        <Reveal>
          <div className="gss-head gss-head--center">
            <span className="gss-eyebrow">{t('सम्पर्क गर्नुहोस्', 'Get in Touch')}</span>
            <h2 className="gss-h2">{t('सोधपुछ तथा कोटेशन', 'Send an Inquiry')}</h2>
            <p className="gss-sub">
              {t(
                'थोक अर्डर, टिमुर खरिद बिक्री वा सामान्य जानकारीका लागि सन्देश पठाउनुहोस्।',
                'Reach out for wholesale pricing, seasonal Timur lots, or general trade support.',
              )}
            </p>
          </div>
        </Reveal>

        <div className="gss-contact-grid">
          <Reveal>
            <div className="gss-founder-meta" style={{ padding: 20, gap: 14 }}>
              <div className="gss-founder-meta-row">
                <small>{t('प्रोप्राइटर', 'Proprietor')}</small>
                <strong style={{ color: '#003371' }}>
                  {t('दिपक शर्मा', 'Dipak Sharma')}
                </strong>
              </div>
              <div className="gss-founder-meta-row">
                <small>{t('दर्ता विवरण', 'Registration')}</small>
                <strong style={{ color: '#003371' }}>
                  {t(brand.registrationDateNe, brand.registrationDateEn)} ·{' '}
                  {t(brand.registrationOfficeNe, brand.registrationOfficeEn)}
                </strong>
              </div>
              <div className="gss-founder-meta-row">
                <small>{t('सीधा सम्पर्क', 'Direct Phone')}</small>
                {brand.phones.map((phone) => (
                  <CopyButton
                    key={phone}
                    value={phone}
                    label={phone}
                    copyLabel={t('कपी', 'Copy')}
                    copiedLabel={t('कपी भयो', 'Copied')}
                  />
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <div className="gss-contact-card" id="contact-form">
              {orderProduct && (
                <div className="gss-order-banner">
                  <span>
                    {t('कोटेशन अनुरोध:', 'Quote request for:')}{' '}
                    <strong>{t(orderProduct.nameNe, orderProduct.nameEn)}</strong>
                  </span>
                  <button
                    type="button"
                    className="gss-btn gss-btn--outline gss-btn--sm"
                    onClick={onClearOrderProduct}
                  >
                    {t('सामान्य सम्पर्क', 'General Form')}
                  </button>
                </div>
              )}

              {submitSuccess && (
                <div className="gss-alert gss-alert--success" role="status">
                  <strong>
                    {submitSuccess === 'inquiry'
                      ? t('कोटेशन अनुरोध सुरक्षित गरियो!', 'Quote request saved!')
                      : t('सोधपुछ सन्देश सुरक्षित गरियो!', 'Inquiry saved successfully!')}
                  </strong>{' '}
                  {t('हाम्रो टिमले चाँडै फोन वा व्हाट्सएपमा सम्पर्क गर्नेछ।', 'Our team has received it and will contact you shortly.')}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      onClearStatus();
                      onClearOrderProduct();
                    }}
                    style={{
                      marginLeft: 8,
                      border: 'none',
                      background: 'transparent',
                      color: 'inherit',
                      textDecoration: 'underline',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {t('बन्द गर्नुहोस्', 'Dismiss')}
                  </button>
                </div>
              )}

              {submitError && (
                <div className="gss-alert gss-alert--error" role="alert">
                  {submitError}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="gss-form-row">
                  <div className="gss-field">
                    <label htmlFor="gss-name">{t('पूरा नाम', 'Full Name')}</label>
                    <input
                      id="gss-name"
                      type="text"
                      className="gss-input"
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder={t('तपाईंको नाम', 'Your name')}
                      required
                    />
                  </div>
                  <div className="gss-field">
                    <label htmlFor="gss-phone">{t('फोन नम्बर', 'Phone Number')} *</label>
                    <input
                      id="gss-phone"
                      type="tel"
                      className="gss-input"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+977-98XXXXXXXX"
                      required
                    />
                  </div>
                </div>

                <div className="gss-form-row">
                  <div className="gss-field">
                    <label htmlFor="gss-email">
                      {t('इमेल ठेगाना', 'Email Address')} ({t('वैकल्पिक', 'optional')})
                    </label>
                    <input
                      id="gss-email"
                      type="email"
                      className="gss-input"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>

                  {orderProduct ? (
                    <div className="gss-field">
                      <label htmlFor="gss-qty">{t('परिमाण', 'Quantity')}</label>
                      <input
                        id="gss-qty"
                        type="number"
                        min="1"
                        className="gss-input"
                        value={form.qty}
                        onChange={(e) => updateField('qty', e.target.value)}
                        required
                      />
                    </div>
                  ) : (
                    <div className="gss-field">
                      <label htmlFor="gss-subject">{t('विषय', 'Subject')}</label>
                      <select
                        id="gss-subject"
                        className="gss-select"
                        value={form.subject}
                        onChange={(e) => updateField('subject', e.target.value)}
                        required
                      >
                        <option value="">{t('विषय छान्नुहोस्', 'Select subject')}</option>
                        <option value="timur">{t('टिमुर व्यापार', 'Timur Trade')}</option>
                        <option value="herbs">{t('जडीबुटी', 'Medicinal Herbs')}</option>
                        <option value="wholesale">{t('थोक अर्डर', 'Wholesale Order')}</option>
                        <option value="daily">{t('दैनिक सामान', 'Daily Goods')}</option>
                        <option value="inquiry">{t('सामान्य जानकारी', 'General Inquiry')}</option>
                      </select>
                    </div>
                  )}
                </div>

                {orderProduct && (
                  <div className="gss-field">
                    <label htmlFor="gss-note">{t('थप नोट (वैकल्पिक)', 'Note (optional)')}</label>
                    <input
                      id="gss-note"
                      type="text"
                      className="gss-input"
                      value={form.subject}
                      onChange={(e) => updateField('subject', e.target.value)}
                      placeholder={t('ग्रेड, प्याकेजिङ वा समय', 'Preferred grade, packaging, or timeline')}
                    />
                  </div>
                )}

                <div className="gss-field">
                  <label htmlFor="gss-message">
                    {orderProduct
                      ? t('डेलिभरी ठेगाना / विवरण', 'Delivery Address / Details')
                      : t('सन्देश', 'Message')}
                  </label>
                  <textarea
                    id="gss-message"
                    className="gss-textarea"
                    value={form.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    placeholder={
                      orderProduct
                        ? t('ठेगाना वा अर्डर विवरण लेख्नुहोस्...', 'Enter delivery address or order notes...')
                        : t('तपाईंको सन्देश लेख्नुहोस्...', 'How can we help you?')
                    }
                    required={!orderProduct}
                  />
                </div>

                <button
                  type="submit"
                  className="gss-btn gss-btn--navy"
                  style={{ width: '100%' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? t('पठाउँदै...', 'Submitting...')
                    : orderProduct
                      ? t('कोटेशन अनुरोध पठाउनुहोस् →', 'Submit Quote Request →')
                      : t('सन्देश पठाउनुहोस् →', 'Send Message →')}
                </button>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
