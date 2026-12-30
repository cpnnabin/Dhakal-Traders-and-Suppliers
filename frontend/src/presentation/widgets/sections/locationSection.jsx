import React from 'react';
import CopyButton from '../ui/copyButton.jsx';
import Reveal from '../ui/reveal.jsx';

/**
 * GSS Socials-inspired wide rounded elevated Location card with embedded map.
 */
export default function LocationSection({ brand, lang }) {
  const t = (ne, en) => (lang === 'en' ? en : ne);

  return (
    <section className="gss-section" id="location" style={{ paddingTop: 24 }}>
      <div className="gss-container">
        <Reveal>
          <div className="gss-head gss-head--center">
            <span className="gss-eyebrow">
              {t(brand.locationEyebrowNe || 'हाम्रो स्थान', brand.locationEyebrowEn || 'Visit Us')}
            </span>
            <h2 className="gss-h2">
              {t(brand.locationHeadingNe || 'बागचौर, सल्यानमा भेट्नुहोस्', brand.locationHeadingEn || 'Find Us in Bagchaur, Salyan')}
            </h2>
            <p className="gss-sub">
              {t(
                'प्रत्यक्ष भेटघाट, थोक खरिद तथा जडीबुटी संकलनका लागि हाम्रो मुख्य कार्यालय।',
                'Visit our main collection center and store in Bagchaur Municipality–9, Bathan, Salyan.',
              )}
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="gss-location-card">
            <div className="gss-map-frame">
              <iframe
                src={brand.mapsEmbedUrl}
                title="Dhakal Traders & Suppliers — Bagchaur, Salyan"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="gss-location-details">
              <div>
                <div className="gss-eyebrow" style={{ display: 'block', marginBottom: 4 }}>
                  {t('ठेगाना', 'Address')}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#003371' }}>
                  {t(brand.addressNe, brand.addressEn)}
                </div>
              </div>

              <div>
                <div className="gss-eyebrow" style={{ display: 'block', marginBottom: 6 }}>
                  {t('फोन नम्बरहरू', 'Phone Numbers')}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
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

              <div>
                <div className="gss-eyebrow" style={{ display: 'block', marginBottom: 6 }}>
                  {t('इमेल', 'Email')}
                </div>
                <CopyButton
                  value={brand.email}
                  label={brand.email}
                  copyLabel={t('कपी', 'Copy')}
                  copiedLabel={t('कपी भयो', 'Copied')}
                />
              </div>

              {(brand.hoursEn || brand.hoursNe) && (
                <div>
                  <div className="gss-eyebrow" style={{ display: 'block', marginBottom: 4 }}>
                    {t('खुल्ने समय', 'Opening Hours')}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#334155' }}>
                    {t(brand.hoursNe || brand.hoursEn, brand.hoursEn || brand.hoursNe)}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, paddingTop: 8, flexWrap: 'wrap' }}>
                <a
                  href={brand.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gss-btn gss-btn--navy gss-btn--sm"
                  style={{ flex: 1 }}
                >
                  {t('गुगल म्याप', 'Google Maps')}
                </a>
                <a
                  href={brand.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gss-btn gss-btn--outline gss-btn--sm"
                  style={{ flex: 1 }}
                >
                  Facebook
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
