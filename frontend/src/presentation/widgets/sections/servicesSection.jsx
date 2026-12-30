import React from 'react';
import Reveal from '../ui/reveal.jsx';
import RichText from '../ui/richText.jsx';

/**
 * GSS-style crisp white Services section with Newsreader serif heading
 * and 3-column minimal bordered cards with cyan link arrows.
 */
export default function ServicesSection({ services, lang }) {
  const t = (ne, en) => (lang === 'en' ? en : ne);

  return (
    <section className="gss-section" id="services">
      <div className="gss-container">
        <Reveal>
          <div className="gss-head gss-head--center">
            <span className="gss-eyebrow">{t('हामीले प्रदान गर्ने', 'What We Provide')}</span>
            <h2 className="gss-h2">{t('हाम्रा प्रमुख सेवाहरू', 'Our Trading Services')}</h2>
            <p className="gss-sub">
              {t(
                'संकलन, प्रशोधन, थोक आपूर्ति र ढुवानी — किसान र व्यापारी दुवैका लागि विश्वासिलो सेवा।',
                'Comprehensive sourcing, processing, wholesale supply, and logistics built on transparency.',
              )}
            </p>
          </div>
        </Reveal>

        <div className="gss-services-grid">
          {services.map((svc, idx) => (
            <Reveal key={svc.id} delayMs={idx * 45}>
              <article className="gss-service-card" style={{ height: '100%' }}>
                <div className="gss-service-icon" aria-hidden="true">
                  {svc.icon}
                </div>
                <h3>{t(svc.titleNe, svc.titleEn)}</h3>
                <RichText as="div" text={t(svc.descNe, svc.descEn)} />
                <a href={svc.href || '#contact'} className="gss-link-cyan">
                  {t('थप जानकारी →', 'Read More →')}
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
