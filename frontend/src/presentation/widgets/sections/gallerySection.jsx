import React, { useEffect, useState } from 'react';
import Reveal from '../ui/reveal.jsx';

/**
 * GSS-style dark `#003371` Media Gallery with photo lightbox and documentary cards.
 */
export default function GallerySection({ photos, videos, lang }) {
  const [tab, setTab] = useState('photo');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const t = (ne, en) => (lang === 'en' ? en : ne);

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, photos.length]);

  const toWatchUrl = (embedUrl) => embedUrl.replace('/embed/', '/watch?v=');

  return (
    <section className="gss-section gss-section--navy" id="gallery">
      <div className="gss-container">
        <Reveal>
          <div className="gss-head gss-head--center">
            <span className="gss-eyebrow gss-eyebrow--light">
              {t('हाम्रो सङ्ग्रह', 'Our Gallery')}
            </span>
            <h2 className="gss-h2 gss-h2--light">
              {t('फोटो तथा भिडियो ग्यालेरी', 'Photos & Field Documentaries')}
            </h2>
            <p className="gss-sub gss-sub--light">
              {t(
                'सल्यानका पहाडी उत्पादन, जडीबुटी संकलन र कृषि गतिविधिहरूको झलक।',
                'A glimpse into Salyan sourcing, medicinal herbs, and rural agriculture.',
              )}
            </p>
          </div>
        </Reveal>

        <div className="gss-filter-row" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'photo'}
            className={`gss-filter-pill${tab === 'photo' ? ' is-active' : ''}`}
            onClick={() => setTab('photo')}
          >
            {t('फोटो ग्यालेरी', 'Photo Gallery')} ({photos.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'video'}
            className={`gss-filter-pill${tab === 'video' ? ' is-active' : ''}`}
            onClick={() => setTab('video')}
          >
            {t('भिडियो ग्यालेरी', 'Video Gallery')} ({videos.length})
          </button>
        </div>

        {tab === 'photo' ? (
          <div className="gss-gallery-grid">
            {photos.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className="gss-gallery-card"
                onClick={() => setLightboxIdx(idx)}
              >
                <img
                  src={item.src}
                  alt={t(item.altNe, item.altEn)}
                  loading="lazy"
                />
                <span className="gss-gallery-scrim">
                  {t(item.altNe, item.altEn)}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="gss-gallery-grid">
            {videos.map((item) => (
              <article key={item.id} className="gss-video-card">
                <div className="gss-video-frame">
                  <iframe
                    src={item.src}
                    title={t(item.altNe, item.altEn)}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
                <div className="gss-video-meta">
                  <strong>{t(item.altNe, item.altEn)}</strong>
                  <a
                    href={toWatchUrl(item.src)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('युट्युबमा खोल्नुहोस् →', 'Watch on YouTube →')}
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {lightboxIdx !== null && photos[lightboxIdx] && (
        <div
          className="dt-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="dt-lightbox-nav dt-lightbox-nav--prev"
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
            }}
          >
            ‹
          </button>
          <div className="dt-lightbox-box" onClick={(e) => e.stopPropagation()}>
            <img
              src={photos[lightboxIdx].src}
              alt={t(photos[lightboxIdx].altNe, photos[lightboxIdx].altEn)}
            />
            <p style={{ marginTop: 14, fontSize: 15 }}>
              {t(photos[lightboxIdx].altNe, photos[lightboxIdx].altEn)}
            </p>
          </div>
          <button
            type="button"
            className="dt-lightbox-nav dt-lightbox-nav--next"
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
            }}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
