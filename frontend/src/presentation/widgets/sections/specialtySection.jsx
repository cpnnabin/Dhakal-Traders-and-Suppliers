import React from 'react';
import Reveal from '../ui/reveal.jsx';
import RichText from '../ui/richText.jsx';

/**
 * GSS Scholarships-inspired dark `#003371` Timur Trade band:
 * Left editorial copy + bright cyan button + 2x2 stats, Right 2x2 glass cards.
 */
export default function SpecialtySection({ lang, specialty, onOrderTimur, navigateTo }) {
  const t = (ne, en) => (lang === 'en' ? en : ne);

  const defaultCards = [
    {
      icon: '🌿',
      title: t('प्रत्यक्ष संकलन', 'Direct Collection'),
      desc: t(
        'सल्यानका किसान र संकलनकर्ताहरूबाट सीधा उच्च गुणस्तरीय टिमुर संकलन।',
        'Sourced directly from rural growers and collectors across Salyan.',
      ),
    },
    {
      icon: '🧪',
      title: t('ग्रेडिङ र सरसफाइ', 'Sorting & Grading'),
      desc: t(
        'परम्परागत सुकाउने र मानक ग्रेडिङमार्फत शुद्ध र सुगन्धित उत्पादन।',
        'Cleaned, sun-dried, and systematically graded for aroma and purity.',
      ),
    },
    {
      icon: '📦',
      title: t('थोक आपूर्ति', 'Bulk Supply'),
      desc: t(
        'माग अनुसार सुरक्षित प्याकेजिङ र थोक तथा खुद्रा आपूर्ति तयारी।',
        'Fulfilling wholesale and retail orders safely on schedule.',
      ),
    },
    {
      icon: '🚛',
      title: t('व्यवस्थित ढुवानी', 'Organized Dispatch'),
      desc: t(
        'राष्ट्रिय तथा अन्तर्राष्ट्रिय बजारसम्म समयमै भरपर्दो ढुवानी समन्वय।',
        'Coordinated road logistics to national hubs and export buyers.',
      ),
    },
  ];

  const glassCards = Array.isArray(specialty?.cards) && specialty.cards.length > 0
    ? specialty.cards.map((c) => ({
        icon: c.icon || '🌿',
        title: t(c.titleNe, c.titleEn),
        desc: t(c.descNe, c.descEn),
      }))
    : defaultCards;

  const stats = Array.isArray(specialty?.stats) && specialty.stats.length > 0
    ? specialty.stats.map((s) => ({ value: s.value, label: t(s.labelNe, s.labelEn) }))
    : [
        { value: '2062 B.S.', label: t('सञ्चालन सुरुवात', 'Trading Since') },
        { value: 'Direct', label: t('प्रत्यक्ष किसान संकलन', 'Farmer Sourcing') },
        { value: '100%', label: t('शुद्ध पहाडी स्रोत', 'Pure Hill Origin') },
        { value: 'Salyan', label: t('संकलन केन्द्र', 'Collection Hub') },
      ];

  const handleOrder = () => {
    onOrderTimur({
      id: 2,
      nameEn: 'Timur',
      nameNe: 'टिमुर',
      subEn: 'Herb / Spice',
      subNe: 'जडीबुटी / मसला',
    });
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="gss-section gss-section--navy" id="timur">
      <div className="gss-container">
        <Reveal>
          <div className="gss-head gss-head--center">
            <span className="gss-eyebrow gss-eyebrow--light">
              {t(specialty?.eyebrowNe || 'हाम्रो विशेषता', specialty?.eyebrowEn || 'Flagship Specialty')}
            </span>
            <h2 className="gss-h2 gss-h2--light">
              {t(specialty?.headingNe || 'सल्यानी टिमुर व्यापार', specialty?.headingEn || 'Salyani Timur Wholesale Trade')}
            </h2>
            <RichText
              as="div"
              className="gss-sub gss-sub--light"
              text={t(
                specialty?.descNe || 'Zanthoxylum armatum — नेपालको बहुमूल्य जडीबुटी। हामी स्थानीय किसानलाई उचित मूल्य दिलाउँदै थोक खरिद, प्रशोधन र ढुवानी सेवा प्रदान गर्छौं।',
                specialty?.descEn || 'Zanthoxylum armatum — prized for its bold aroma and medicinal value. We guarantee fair farm-gate pricing, grading, and dependable wholesale delivery.',
              )}
            />
          </div>
        </Reveal>

        <div className="gss-navy-split">
          <Reveal>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 24 }}>
              <button type="button" className="gss-btn gss-btn--cyan" onClick={handleOrder}>
                {t('टिमुर कोटेशन माग्नुहोस् →', 'Request Timur Quote →')}
              </button>
              <a
                href="/news-events/timur-guide"
                className="gss-btn gss-btn--white"
                onClick={(e) => {
                  if (navigateTo) {
                    e.preventDefault();
                    navigateTo('/news-events/timur-guide');
                  }
                }}
              >
                {t('टिमुर गाइड पढ्नुहोस्', 'Read Timur Guide')}
              </a>
            </div>

            <div className="gss-navy-stats">
              {stats.map((s, idx) => (
                <div key={`${s.value}-${idx}`}>
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delayMs={90}>
            <div className="gss-glass-grid">
              {glassCards.map((card) => (
                <article key={card.title} className="gss-glass-card">
                  <div className="gss-glass-icon" aria-hidden="true">
                    {card.icon}
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
