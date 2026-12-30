import React, { useState } from 'react';
import salyanHero from '../../../assets/salyan-hero.jpg';
import timurShowcase from '../../../assets/timur-showcase.jpg';
import hubWarehouse from '../../../assets/hub-warehouse.jpg';

/**
 * GSS-inspired signature 3D fanned vertical photo card carousel
 * over a deep `#003371` photographic backdrop, showcasing
 * Dhakal Traders & Suppliers' own Bagchaur operations & facilities.
 */
export default function FannedCarouselSection({ lang, navigateTo, slides: propSlides }) {
  const t = (ne, en) => (lang === 'en' ? en : ne);

  const defaultSlides = [
    {
      title: t('बागचौर संकलन केन्द्र', 'COLLECTION HUB'),
      sub: t('सल्यानभरिका किसानबाट प्रत्यक्ष खरिद', 'Direct procurement from Salyan growers'),
      img: salyanHero,
      href: '/about-us/history',
    },
    {
      title: t('ढुवानी र लजिस्टिक', 'TRANSPORTATION'),
      sub: t('नेपालभरि भरपर्दो थोक ढुवानी', 'Scheduled dispatch across Nepal'),
      img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80',
      href: '/facilities/wholesale-transport',
    },
    {
      title: t('जडीबुटी ग्रेडिङ', 'HERB GRADING & HUB'),
      sub: t('चिस्यान जाँच र दोहोरो छनाइ', 'Moisture check & double winnowing'),
      img: hubWarehouse,
      href: '/facilities/herb-collection',
    },
    {
      title: t('सल्यानी टिमुर प्रशोधन', 'TIMUR PROCESSING & STORAGE'),
      sub: t('चिस्यान जाँच र ग्रेडिङ गरिएको शुद्ध टिमुर', 'Cleaned, graded & pure Salyani Timur'),
      img: timurShowcase,
      href: '/facilities/timur-trade',
    },
    {
      title: t('अर्गानिक कृषि भण्डारण', 'PRODUCE WAREHOUSE'),
      sub: t('अदुवा, लसुन, भाङ्गो र खाद्यान्न गोदाम', 'Clean ventilated agro storage'),
      img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=900&q=80',
      href: '/facilities/daily-agricultural-supplies',
    },
    {
      title: t('थोक तथा खुद्रा स्टोर', 'DAILY GOODS MART'),
      sub: t('उचित मूल्यमा दैनिक उपभोग्य सामग्री', 'Fresh household essentials & FMCG'),
      img: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=900&q=80',
      href: '/shop',
    },
    {
      title: t('किसान परामर्श सेवा', 'FARMER ADVISORY'),
      sub: t('उचित मूल्य र खेती मार्गदर्शन', 'On-site support & fair trade'),
      img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&q=80',
      href: '/about-us/mission-vision',
    },
  ];

  const slides = Array.isArray(propSlides) && propSlides.length > 0
    ? propSlides.map((s) => ({
        title: s.title || t(s.titleNe, s.titleEn),
        sub: s.sub || t(s.subNe, s.subEn),
        img: s.img || salyanHero,
        href: s.href || '/facilities/wholesale-transport',
      }))
    : defaultSlides;

  const [active, setActive] = useState(Math.min(3, Math.max(0, Math.floor(slides.length / 2)))); // Center card
  const total = slides.length;

  const getOffset = (idx) => {
    let diff = idx - active;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const step = (dir) => setActive((prev) => (prev + dir + total) % total);

  return (
    <section className="gss-fan-section" id="facilities" aria-label={t('हाम्रा सुविधा र सञ्चालन', 'Our Facilities & Operations')}>
      <div className="gss-fan-bg" aria-hidden="true" />
      <div className="gss-container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="gss-head gss-head--center" style={{ marginBottom: 28 }}>
          <span className="gss-eyebrow gss-eyebrow--light">
            {t('हाम्रा सुविधा र पूर्वाधार', 'Facilities & Operations')}
          </span>
          <h2 className="gss-h2 gss-h2--light">
            {t('सल्यानको आधुनिक संकलन र आपूर्ति केन्द्र', 'Inside Dhakal Traders Hub')}
          </h2>
          <p className="gss-sub gss-sub--light">
            {t(
              'संकलन, ग्रेडिङ, भण्डारण, थोक स्टोर र ढुवानी सेवाको झलक।',
              'A closer look at our collection hub, grading, storage, retail mart, and dispatch.',
            )}
          </p>
        </div>
      </div>

      <div className="gss-fan-stage">
        <button
          type="button"
          className="gss-fan-arrow gss-fan-arrow--prev"
          aria-label="Previous facility"
          onClick={() => step(-1)}
        >
          ‹
        </button>

        <div className="gss-fan-track">
          {slides.map((slide, idx) => {
            const offset = getOffset(idx);
            const abs = Math.abs(offset);
            if (abs > 3) return null;
            const isCenter = offset === 0;
            const scale = isCenter ? 1 : abs === 1 ? 0.87 : abs === 2 ? 0.74 : 0.62;
            const tx = offset * 178;
            const zIndex = 10 - abs;
            const opacity = isCenter ? 1 : abs === 1 ? 0.96 : abs === 2 ? 0.88 : 0.72;

            return (
              <div
                key={slide.id || `${slide.title}-${idx}`}
                className={`gss-fan-card${isCenter ? ' is-active' : ''}`}
                style={{
                  transform: `translateX(calc(-50% + ${tx}px)) translateY(-50%) scale(${scale})`,
                  zIndex,
                  opacity,
                }}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (isCenter && navigateTo) navigateTo(slide.href);
                  else setActive(idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (isCenter && navigateTo) navigateTo(slide.href);
                    else setActive(idx);
                  }
                }}
              >
                <img src={slide.img} alt={slide.title} loading="lazy" />
                <div className="gss-fan-scrim" aria-hidden="true" />
                <div className="gss-fan-label">
                  <strong>{slide.title}</strong>
                  {isCenter && <span>{slide.sub} →</span>}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="gss-fan-arrow gss-fan-arrow--next"
          aria-label="Next facility"
          onClick={() => step(1)}
        >
          ›
        </button>
      </div>

      <div className="gss-fan-dots">
        {slides.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Show ${s.title}`}
            className={i === active ? 'is-active' : ''}
            onClick={() => setActive(i)}
          />
        ))}
      </div>
    </section>
  );
}
