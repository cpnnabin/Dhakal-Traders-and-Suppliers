import React from 'react';
import salyanHero from '../../../assets/salyan-hero.jpg';
import RichText from '../ui/richText.jsx';

/**
 * GSS-inspired full-width Hero with scenic background photo, dark navy scrim,
 * Newsreader serif H1, 3 translucent glass pill badges, dual CTAs, and an
 * overlapping 4-column white Stats Bar straddling the bottom edge.
 */
export default function HeroSection({ brand, hero, lang }) {
  const t = (ne, en) => (lang === 'en' ? en : ne);

  const pills = Array.isArray(hero?.pills) && hero.pills.length > 0
    ? hero.pills.map((p) => ({ icon: p.icon || '✦', text: t(p.textNe, p.textEn) }))
    : [
        { icon: '✦', text: t(brand.establishedNe, brand.establishedEn) },
        { icon: '📍', text: t(brand.locationBadgeNe, brand.locationBadgeEn) },
        { icon: '🌿', text: t('शुद्ध सल्यानी टिमुर तथा जडीबुटी संकलन', 'Direct Sourcing of Salyani Timur & Medicinal Herbs') },
      ];

  const stats = Array.isArray(hero?.stats) && hero.stats.length > 0
    ? hero.stats.map((s) => ({ value: s.value, label: t(s.labelNe, s.labelEn) }))
    : [
        { value: '2062 B.S.', label: t('स्थापना वर्ष (वि.सं.)', 'Established') },
        { value: '20+', label: t('वर्षको अनुभव', 'Years of Trust') },
        { value: 'Direct', label: t('प्रत्यक्ष किसान संकलन', 'Farmer Sourcing') },
        { value: '100%', label: t('प्राकृतिक र स्थानीय स्रोत', 'Local & Natural') },
      ];

  const bgSrc = hero?.bgImage || salyanHero;
  const heading = t(
    hero?.titleNe || 'सल्यानबाट राष्ट्रिय बजारसम्म विश्वसनीय व्यापार',
    hero?.titleEn || 'Trusted Herbal & Agricultural Trading from Salyan',
  );
  const primaryLabel = t(
    hero?.primaryBtnNe || 'उत्पादन सूची हेर्नुहोस् →',
    hero?.primaryBtnEn || 'Explore Products →',
  );
  const secondaryLabel = t(
    hero?.secondaryBtnNe || 'कोटेशन प्राप्त गर्नुहोस्',
    hero?.secondaryBtnEn || 'Request a Quote',
  );

  return (
    <div className="gss-hero-wrap" id="top">
      <section className="gss-hero">
        <img
          src={bgSrc}
          alt="Salyan hills"
          className="gss-hero-bg-img"
        />
        <div className="gss-hero-scrim" aria-hidden="true" />

        <div className="gss-container">
          <div className="gss-hero-inner">
            <RichText as="h1" className="gss-hero-title" text={heading} />

            <div className="gss-hero-badges">
              {pills.map((pill, idx) => (
                <div key={`${pill.text}-${idx}`} className="gss-hero-pill">
                  <span className="gss-hero-pill-icon" aria-hidden="true">
                    {pill.icon}
                  </span>
                  <span>{pill.text}</span>
                </div>
              ))}
            </div>

            <div className="gss-hero-btns">
              <a href={hero?.primaryBtnHref || '#products'} className="gss-btn gss-btn--navy">
                {primaryLabel}
              </a>
              <a href={hero?.secondaryBtnHref || '#contact'} className="gss-btn gss-btn--white">
                {secondaryLabel}
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="gss-stats-bridge">
        <div className="gss-container">
          <div className="gss-stats-card">
            {stats.map((stat) => (
              <div key={stat.label} className="gss-stat-cell">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
