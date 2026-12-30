import React, { useState } from 'react';
import Reveal from '../ui/reveal.jsx';

/**
 * GSS-inspired FAQ Accordion pill stack (`rounded-2xl` soft slate cards
 * with bold Newsreader serif questions and smooth chevron indicators).
 */
export default function FaqSection({ lang, faqs: propFaqs }) {
  const [openIndex, setOpenIndex] = useState(0);
  const t = (ne, en) => (lang === 'en' ? en : ne);

  const defaultFaqs = [
    {
      qNe: 'के तपाईंहरू थोक मात्रामा टिमुर आपूर्ति गर्नुहुन्छ?',
      qEn: 'Do you supply Salyani Timur in wholesale quantities?',
      aNe: 'हो, हामी शुद्ध, सुकाइएको र ग्रेडिङ गरिएको सल्यानी टिमुर माग अनुसार थोक तथा खुद्रा मात्रामा आपूर्ति र ढुवानी गर्छौं।',
      aEn: 'Yes. We supply cleaned, dried, and graded Salyani Timur in wholesale and retail quantities with coordinated transport across Nepal.',
    },
    {
      qNe: 'उत्पादन कोटेशन वा अर्डर कसरी गर्ने?',
      qEn: 'How can I request a quote or place an order?',
      aNe: 'कुनै पनि उत्पादन कार्डमा "Order / Quote" थिच्नुहोस् वा सिधै सम्पर्क फारम / फोन नम्बर (+977-9857823400) मार्फत सम्पर्क गर्नुहोस्।',
      aEn: 'Click "Order / Quote" on any product card to pre-fill the inquiry form, or call us directly at +977-9857823400.',
    },
    {
      qNe: 'के स्थानीय किसानहरूले आफ्ना जडीबुटी बिक्री गर्न सक्छन्?',
      qEn: 'Can local farmers sell herbs and produce directly to you?',
      aNe: 'अवश्य! हामी सल्यान र आसपासका किसानहरूबाट टिमुर, अदुवा, भाङ्गो, लसुन र सिमी लगायत उत्पादन उचित मूल्यमा प्रत्यक्ष खरिद गर्छौं।',
      aEn: 'Yes. We buy Timur, ginger, hemp seeds, garlic, beans, and medicinal herbs directly from local farmers at fair market prices.',
    },
    {
      qNe: 'ढकाल ट्रेडर्स एण्ड सप्लायर्स कहाँ अवस्थित छ?',
      qEn: 'Where is Dhakal Traders & Suppliers located?',
      aNe: 'हाम्रो मुख्य कार्यालय तथा संकलन केन्द्र बागचौर नगरपालिका–९, बथान, सल्यान, नेपालमा अवस्थित छ।',
      aEn: 'Our main trading hub is located at Bagchaur Municipality–9, Bathan, Salyan District, Karnali Province, Nepal.',
    },
  ];

  const faqs = Array.isArray(propFaqs) && propFaqs.length > 0 ? propFaqs : defaultFaqs;

  return (
    <section className="gss-section" id="faq">
      <div className="gss-container">
        <Reveal>
          <div className="gss-head gss-head--center">
            <span className="gss-eyebrow">{t('सामान्य प्रश्नहरू', 'Common Questions')}</span>
            <h2 className="gss-h2">
              {t('धेरै सोधिने प्रश्नहरू', 'Frequently Asked Questions')}
            </h2>
            <p className="gss-sub">
              {t(
                'थोक अर्डर, ढुवानी, किसान संकलन र हाम्रो सेवाबारे प्रमुख जानकारी।',
                'Quick answers about wholesale orders, dispatch, farmer sourcing, and our hub.',
              )}
            </p>
          </div>
        </Reveal>

        <div className="gss-faq-list">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.id || item.qEn || idx}
                className={`gss-faq-item${isOpen ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="gss-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                >
                  <span>{t(item.qNe, item.qEn)}</span>
                  <span className="gss-faq-chevron" aria-hidden="true">
                    ▾
                  </span>
                </button>
                {isOpen && (
                  <div className="gss-faq-answer">{t(item.aNe, item.aEn)}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
