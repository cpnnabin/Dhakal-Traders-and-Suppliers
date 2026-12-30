import React from 'react';
import salyanHero from '../../../assets/salyan-hero.jpg';
import RichText from '../ui/richText.jsx';

const isVideoUrl = (url) => /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(String(url || '').trim());

/**
 * Dual-stage homepage intro:
 * 1. Top: Classic royal-navy → crimson animated gradient hero with gold EST pill,
 *    location badge, bold bilingual brand title, tagline, dual CTAs & white wave divider.
 * 2. Below: Clean, crystal-clear full-bleed Salyan showcase supporting either
 *    an uploaded photo OR background video (`hero.bgVideo` / `.mp4` URL).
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

  const estPill = pills[0]?.text || t('वि.सं. २०६२ देखि — दुई दशकको अनुभव', 'Since 2062 B.S. (2005 A.D.) — Two Decades of Trust');
  const locPill = pills[1]?.text || t('बागचौर · सल्यान · नेपाल', 'Bagchaur · Salyan · Nepal');

  const bgSrc = hero?.bgImage || salyanHero;
  const videoSrc = hero?.bgVideo || (isVideoUrl(bgSrc) ? bgSrc : '');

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

  const tagline = t(
    'विभिन्न दैनिक उपभोग्य सामानहरू पाइन्छन् साथै विभिन्न जडीबुटी खरिद बिक्री गरिन्छ। वि.सं. २०६२ देखि स्थानीय किसान र ग्राहकहरूको भरोसाको साथी।',
    'We offer daily consumer goods and trade in medicinal herbs including Salyani Timur, ginger, kiwi, citrus, and mountain produce. Trusted since 2062 B.S.',
  );

  return (
    <div className="gss-hero-wrap" id="top">
      {/* 1. Classic Navy → Crimson Animated Gradient Hero */}
      <section className="dt-blue-hero">
        <div className="dt-blue-hero__bg" aria-hidden="true" />
        <div className="dt-blue-hero__pattern" aria-hidden="true" />
        <div className="dt-blue-hero__glow" aria-hidden="true" />
        <div className="dt-blue-hero__circle dt-blue-hero__c1" aria-hidden="true" />
        <div className="dt-blue-hero__circle dt-blue-hero__c2" aria-hidden="true" />
        <div className="dt-blue-hero__circle dt-blue-hero__c3" aria-hidden="true" />
        <div className="dt-blue-hero__circle dt-blue-hero__c4" aria-hidden="true" />

        <div className="dt-blue-hero__inner">
          <div className="dt-blue-hero__est">✦ {estPill} ✦</div>
          <div className="dt-blue-hero__loc">✦ {locPill} ✦</div>

          <h1 className="dt-blue-hero__title">
            {lang === 'en' ? (
              <>
                Dhakal Traders
                <br />
                &amp; Suppliers
              </>
            ) : (
              <>
                ढकाल ट्रेडर्स
                <br />
                एण्ड सप्लायर्स
              </>
            )}
          </h1>

          <p className="dt-blue-hero__subtitle">
            {lang === 'en' ? 'ढकाल ट्रेडर्स एण्ड सप्लायर्स' : 'DHAKAL TRADERS & SUPPLIERS'}
          </p>

          <div className="dt-blue-hero__line" aria-hidden="true" />

          <p className="dt-blue-hero__tagline">{tagline}</p>

          <div className="dt-blue-hero__btns">
            <a href={hero?.primaryBtnHref || '#products'} className="dt-blue-hero__btn-primary">
              {primaryLabel}
            </a>
            <a href={hero?.secondaryBtnHref || '#contact'} className="dt-blue-hero__btn-outline">
              {secondaryLabel}
            </a>
          </div>
        </div>

        <svg
          className="dt-blue-hero__wave"
          viewBox="0 0 1440 96"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            fill="#ffffff"
            d="M0,48 C220,4 440,92 720,56 C1000,20 1220,86 1440,40 L1440,96 L0,96 Z"
          />
        </svg>
      </section>

      {/* Section Title 1: Bridge from Gradient Hero → Salyan Showcase */}
      <div className="dt-section-bridge">
        <div className="gss-container">
          <div className="gss-head gss-head--center" style={{ marginBottom: 0 }}>
            <span className="gss-eyebrow">
              {t('हाम्रो पहिचान · सल्यानको गर्व', 'Our Identity · Straight from Salyan')}
            </span>
            <h2 className="gss-h2">
              {t('सल्यानको विश्वसनीय कृषि र जडीबुटी केन्द्र', 'Salyan’s Trusted Agricultural & Herbal Hub')}
            </h2>
            <p className="gss-sub">
              {t(
                'वि.सं. २०६२ देखि पहाडी किसानका शुद्ध उत्पादन र राष्ट्रिय बजारलाई जोड्ने भरपर्दो सेतु।',
                'Connecting rural hill farmers directly with households and wholesale buyers across Nepal since 2062 B.S.',
              )}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Clean Full-Clarity Image / Video Showcase */}
      <section className="gss-hero gss-hero--secondary">
        {videoSrc ? (
          <video
            className="gss-hero-bg-img gss-hero-bg-video"
            src={videoSrc}
            poster={!isVideoUrl(bgSrc) ? bgSrc : salyanHero}
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <img
            src={bgSrc}
            alt={t('सल्यान जिल्लाका हरियाली पहाडहरू', 'Terraced green hills of Salyan, Nepal')}
            className="gss-hero-bg-img"
          />
        )}
        <div className="gss-hero-scrim" aria-hidden="true" />

        <div className="gss-container">
          <div className="gss-hero-inner">
            <RichText as="h2" className="gss-hero-title" text={heading} />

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
              <a href={hero?.primaryBtnHref || '#products'} className="gss-hero-cta-primary">
                {primaryLabel}
              </a>
              <a href={hero?.secondaryBtnHref || '#contact'} className="gss-hero-cta-secondary">
                {secondaryLabel}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
