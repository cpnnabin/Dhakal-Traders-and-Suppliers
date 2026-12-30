import React from 'react';
import Reveal from '../ui/reveal.jsx';
import RichText from '../ui/richText.jsx';
import hubWarehouse from '../../../assets/hub-warehouse.jpg';
import timurShowcase from '../../../assets/timur-showcase.jpg';

/**
 * GSS-inspired About split: overlapping rounded photo cards on the left,
 * Newsreader serif H2 + circular sky checkmark list + solid navy CTA right.
 */
export default function AboutSection({ brand, about, paragraphs, cards, lang }) {
  const t = (ne, en) => (lang === 'en' ? en : ne);

  return (
    <section className="gss-section" id="about" style={{ paddingTop: 52 }}>
      <div className="gss-container">
        <Reveal>
          <div className="gss-head gss-head--center">
            <span className="gss-eyebrow">
              {t(about?.eyebrowNe || 'हाम्रो कथा', about?.eyebrowEn || 'Our Heritage')}
            </span>
            <h2 className="gss-h2">
              {t(about?.headingNe || 'ढकाल ट्रेडर्स एण्ड सप्लायर्स', about?.headingEn || 'About Dhakal Traders & Suppliers')}
            </h2>
            <p className="gss-sub">
              {t(
                'बागचौर नगरपालिका–९, बथान, सल्यानमा दर्ता भई वि.सं. २०६२ देखि किसान र उपभोक्ताको निरन्तर सेवामा।',
                'Registered in Bagchaur Municipality–9, Bathan, Salyan — serving farmers and families across Nepal since 2062 B.S.',
              )}
            </p>
          </div>
        </Reveal>

        <div className="gss-split">
          <Reveal>
            <div className="gss-photo-overlap">
              <img
                src={about?.photo1 || hubWarehouse}
                alt={t('बागचौर जडीबुटी संकलन र ग्रेडिङ केन्द्र', 'Bagchaur herbal trading hub')}
                loading="lazy"
              />
              <img
                src={about?.photo2 || timurShowcase}
                alt={t('सल्यानी टिमुर', 'Authentic Salyani Timur')}
                loading="lazy"
              />
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <RichText
              as="div"
              className="gss-sub"
              text={paragraphs[0] ? t(paragraphs[0].ne, paragraphs[0].en) : ''}
            />

            <ul className="gss-checklist">
              {cards.map((card, idx) => (
                <li key={idx}>
                  <span className="gss-check" aria-hidden="true">
                    ✓
                  </span>
                  <span>
                    <strong style={{ color: '#003371' }}>
                      {t(card.titleNe, card.titleEn)}:
                    </strong>{' '}
                    {t(card.descNe, card.descEn)}
                  </span>
                </li>
              ))}
              <li>
                <span className="gss-check" aria-hidden="true">
                  ✓
                </span>
                <span>
                  <strong style={{ color: '#003371' }}>
                    {t('आधिकारिक दर्ता', 'Verified Registration')}:
                  </strong>{' '}
                  {t(brand.registrationOfficeNe, brand.registrationOfficeEn)} (
                  {t(brand.registrationDateNe, brand.registrationDateEn)})
                </span>
              </li>
            </ul>

            <a href="#services" className="gss-btn gss-btn--navy" style={{ width: '100%' }}>
              {t('हाम्रा सेवाहरू हेर्नुहोस् →', 'Explore Our Services →')}
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
