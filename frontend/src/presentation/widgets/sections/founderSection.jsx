import React from 'react';
import ownerPhoto from '../../../assets/dipak-sharma.jpg';
import Reveal from '../ui/reveal.jsx';

/**
 * Clean, bright, GSS-aligned Editorial Chairman Message ("ice-break" split):
 * - Pure white card with generous breathing room on a soft slate-tinted band
 * - Left: Clean studio portrait framed with an offset cyan accent + floating nameplate
 * - Right: Newsreader headline, italic cyan-bar pull quote, 3 concise readable
 *   paragraphs, clean signature & direct Call / WhatsApp actions
 */
export default function FounderSection({ owner, lang, navigateTo }) {
  const t = (ne, en) => (lang === 'en' ? en : ne);
  const cleanPhone = String(owner.phone || '').replace(/\D/g, '').slice(-10);
  const primaryQuote = t(
    owner.quoteNe || 'व्यवसायको वास्तविक सफलता नाफामा मात्र होइन, ग्राहकको विश्वास र समाजको सम्मानमा निहित हुन्छ।',
    owner.quoteEn || 'The true success of business lies not only in profit, but in customer trust and social respect.',
  );
  const liveBio = Array.isArray(owner.biography) && owner.biography.length > 0
    ? owner.biography
    : [];

  return (
    <section className="gss-section gss-chair-sec" id="founder">
      <div className="gss-container">
        <Reveal>
          <div className="gss-head gss-head--center">
            <span className="gss-eyebrow">
              {t(`${owner.roleNe || 'प्रोप्राइटर'}को सन्देश`, `Message from ${owner.roleEn || 'Proprietor'}`)}
            </span>
            <h2 className="gss-h2">
              {t(
                'वि.सं. २०६२ देखि सल्यानको विश्वास र गुणस्तरको सेतु',
                'Two Decades of Trust, Quality & Farmer Partnership',
              )}
            </h2>
            <p className="gss-sub">
              {t(
                'इमान्दारिता, स्वच्छ तौल र किसानमैत्री मूल्यमा आधारित ढकाल ट्रेडर्सको नेतृत्व सन्देश।',
                'Reflections on honest weighing, fair farmer pricing, and two decades of dedicated service.',
              )}
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div className="gss-chair-card">
            {/* Left Clean Studio Portrait with Offset Cyan Accent */}
            <div className="gss-chair-media">
              <div className="gss-chair-offset" aria-hidden="true" />
              <div className="gss-chair-photo-frame">
                <img src={owner.imageUrl || ownerPhoto} alt={owner.nameEn} />
              </div>
              <div className="gss-chair-nameplate">
                <strong>{t(owner.nameNe, owner.nameEn)}</strong>
                <span>{t(owner.roleNe || 'प्रोप्राइटर', owner.roleEn || 'Proprietor')} · {t('वि.सं. २०६२', 'Est. 2062 B.S.')}</span>
              </div>
            </div>

            {/* Right Airy Editorial Letter */}
            <div className="gss-chair-body">
              <blockquote className="gss-chair-quote">
                {primaryQuote.startsWith('“') ? primaryQuote : `“${primaryQuote}”`}
              </blockquote>

              <div className="gss-chair-copy">
                {(owner.summaryNe || owner.summaryEn) && (
                  <p>{t(owner.summaryNe || owner.summaryEn, owner.summaryEn || owner.summaryNe)}</p>
                )}
                {liveBio.length > 0 ? (
                  liveBio.map((p, idx) => (
                    <p key={idx}>{t(p.ne || p.en, p.en || p.ne)}</p>
                  ))
                ) : (
                  <p>
                    {t(
                      'चाहे खुद्रा अर्डर होस् वा थोक टिमुर तथा जडीबुटी आपूर्ति, प्रत्येक लटमा उही गुणस्तर र समयमै ढुवानी सुनिश्चित गरिन्छ। अब लाइभ इन्भेन्टरी र अनलाइन अर्डर सेवाले सल्यानको उत्पादन नेपालभरि अझ सहज र पारदर्शी बनाएको छ।',
                      'Whether serving a household order or dispatching wholesale Timur and herb shipments, every lot meets the same strict quality standard. Today, our live digital inventory and transparent ordering bring Salyan’s finest goods straight to your doorstep.',
                    )}
                  </p>
                )}
              </div>

              <div className="gss-chair-footer">
                <div className="gss-chair-sign">
                  <div className="gss-chair-sig">{t(owner.nameNe, owner.nameEn)}</div>
                  <small>{t('ढकाल ट्रेडर्स एण्ड सप्लायर्स · बागचौर, सल्यान', 'Dhakal Traders & Suppliers · Bagchaur, Salyan')}</small>
                </div>

                <div className="gss-chair-actions">
                  {navigateTo && (
                    <a
                      href="/chairman"
                      className="gss-btn gss-btn--cyan gss-btn--sm"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('/chairman');
                      }}
                    >
                      {t('पूरा सन्देश र विवरण →', 'Read Full Message →')}
                    </a>
                  )}
                  <a href={`tel:${owner.phone}`} className="gss-btn gss-btn--navy gss-btn--sm">
                    ☎ {t('फोन गर्नुहोस्', 'Call Office')}
                  </a>
                  <a
                    href={`https://wa.me/977${cleanPhone}?text=${encodeURIComponent('Namaste Dipak ji, reaching out via Dhakal Traders & Suppliers website.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gss-btn gss-btn--outline gss-btn--sm"
                  >
                    💬 WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
