import React, { useEffect, useState } from 'react';
import ownerPhoto from '../../assets/dipak-sharma.jpg';
import timurDriedDish from '../../assets/timur-dried-dish.jpg';
import AppConstants from '../../core/constants/appConstants.jsx';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import SiteHeader from '../widgets/layout/siteHeader.jsx';
import SiteFooter from '../widgets/layout/siteFooter.jsx';
import CartDrawer from '../widgets/cart/cartDrawer.jsx';
import CheckoutModal from '../widgets/cart/checkoutModal.jsx';
import '../../styles/app.css';

const COMMENTS_STORAGE_KEY = 'dt_blog_timur_comments_v1';

const DEFAULT_COMMENTS = [
  {
    id: 'c1',
    name: 'रमेश बोहरा (Ramesh Bohara)',
    village: 'Bagchaur, Salyan',
    text: 'हाम्रो गाउँमा असोजदेखि मंसिरसम्म टिमुर टिप्छौँ। राम्रोसँग छायाँमा सुकाएर ग्रेडिङ गर्दा व्यापारीले राम्रो मूल्य दिनुहुन्छ।',
    date: '2083 Mangsir',
  },
  {
    id: 'c2',
    name: 'Sita KC',
    village: 'Banphikot, Rukum West',
    text: 'This guide clearly explains why drying and grading matter so much. We started separating seeds and hulls this season.',
    date: '2083 Kartik',
  },
];

function setMetaTag(attr, key, content) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

const ALLOWED_TAGS = new Set([
  'P', 'BR', 'HR', 'H2', 'H3', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'SUP', 'SUB',
  'UL', 'OL', 'LI', 'BLOCKQUOTE', 'SPAN', 'DIV', 'FONT', 'A', 'IMG',
]);

const ALLOWED_STYLES = new Set([
  'text-align', 'color', 'background-color', 'font-size', 'font-family',
  'line-height', 'font-weight', 'font-style', 'text-decoration',
  'max-width', 'border-radius', 'display', 'margin', 'margin-left', 'padding-left',
]);

function sanitizeArticleHtml(rawHtml) {
  if (typeof document === 'undefined') return '';
  const tpl = document.createElement('template');
  tpl.innerHTML = String(rawHtml || '');

  const cleanNode = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === 1) {
        const tag = child.tagName.toUpperCase();
        if (!ALLOWED_TAGS.has(tag)) {
          child.replaceWith(...Array.from(child.childNodes));
          cleanNode(node);
          continue;
        }
        const safeStyles = [];
        for (const prop of Array.from(child.style)) {
          if (ALLOWED_STYLES.has(prop)) {
            safeStyles.push(`${prop}: ${child.style.getPropertyValue(prop)}`);
          }
        }
        const safeHref = tag === 'A' ? child.getAttribute('href') : null;
        const safeSrc = tag === 'IMG' ? child.getAttribute('src') : null;
        const safeAlt = tag === 'IMG' ? child.getAttribute('alt') : null;
        const safeColor = tag === 'FONT' ? child.getAttribute('color') : null;
        const safeFace = tag === 'FONT' ? child.getAttribute('face') : null;
        for (const attr of Array.from(child.attributes)) {
          child.removeAttribute(attr.name);
        }
        if (safeStyles.length) child.setAttribute('style', safeStyles.join('; '));
        if (safeColor && /^#[0-9a-fA-F]{3,8}$|^rgb\(/i.test(safeColor)) {
          child.setAttribute('color', safeColor);
        }
        if (safeFace) child.setAttribute('face', safeFace);
        if (safeHref && /^https?:\/\/|^\/|^mailto:|^tel:/i.test(safeHref)) {
          child.setAttribute('href', safeHref);
          child.setAttribute('rel', 'noopener noreferrer');
          if (safeHref.startsWith('http')) child.setAttribute('target', '_blank');
        }
        if (safeSrc && /^https?:\/\/|^\/uploads\/|^\/images\//i.test(safeSrc)) {
          child.setAttribute('src', safeSrc);
          if (safeAlt !== null) child.setAttribute('alt', safeAlt);
        } else if (tag === 'IMG') {
          child.remove();
          continue;
        }
        cleanNode(child);
      }
    }
  };

  cleanNode(tpl.content);
  return tpl.innerHTML;
};

/**
 * Renders rich HTML (from cPanel RichTextEditor) safely, OR falls back to
 * legacy blank-line paragraphs & `## ` subheadings.
 */
function ArticleBodyProse({ text }) {
  const raw = String(text || '');
  if (/<(p|div|h[1-6]|ul|ol|li|strong|em|u|span|blockquote|br|font)\b/i.test(raw)) {
    return (
      <div
        className="np-rich-body"
        dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(raw) }}
      />
    );
  }
  const blocks = raw
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, i) => {
    if (block.startsWith('## ')) {
      return <h2 key={i}>{block.slice(3).trim()}</h2>;
    }
    return (
      <p key={i} className={i === 0 ? 'np-drop-lead' : undefined}>
        {block}
      </p>
    );
  });
}

export default function BlogScreen({ slug, websiteViewModel, authViewModel, navigateTo }) {
  const wvm = useViewModel(websiteViewModel);
  const avm = useViewModel(authViewModel);
  const t = (ne, en) => (wvm.lang === 'en' ? en : ne);

  const [articles, setArticles] = useState([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [filter, setFilter] = useState('all');
  const [copiedLink, setCopiedLink] = useState(false);
  const [comments, setComments] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(COMMENTS_STORAGE_KEY) || 'null');
      return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_COMMENTS;
    } catch {
      return DEFAULT_COMMENTS;
    }
  });
  const [form, setForm] = useState({ name: '', village: '', text: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!wvm.websiteData) wvm.loadWebsiteData();
    let alive = true;
    setLoadingArticles(true);
    fetch(`${AppConstants.baseUrl}/api/blog`)
      .then((r) => r.json())
      .then((data) => {
        if (alive && Array.isArray(data.data)) setArticles(data.data);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoadingArticles(false);
      });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const activeArticle = slug ? articles.find((a) => a.slug === slug) || null : null;

  // Update Open Graph + Twitter Card tags dynamically whenever article/language changes
  useEffect(() => {
    const origin = window.location.origin;
    const title = activeArticle
      ? `${t(activeArticle.titleNe, activeArticle.titleEn || activeArticle.titleNe)} | Dhakal Traders`
      : `${t('समाचार र कार्यक्रम', 'News & Events')} | Dhakal Traders & Suppliers`;
    const desc = activeArticle
      ? t(activeArticle.excerptNe, activeArticle.excerptEn || activeArticle.excerptNe)
      : t(
          'टिमुर गाइड, किवी खेती रिपोर्ट, किसान कार्यशाला, ढुवानी तालिका र थोक मूल्य बुलेटिनहरू एकै ठाउँमा।',
          'Timur field guides, kiwi orchard reports, workshops, cargo schedules, and wholesale rate bulletins.',
        );
    const rawImg = activeArticle?.img || '/images/timur-fresh-branch.jpg';
    const imgUrl = /^https?:\/\//i.test(rawImg) ? rawImg : `${origin}${rawImg}`;
    const pageUrl = `${origin}${activeArticle ? `/blog/${activeArticle.slug}` : '/blog'}`;

    document.title = title;
    setMetaTag('name', 'description', desc);
    setMetaTag('property', 'og:type', activeArticle ? 'article' : 'website');
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', desc);
    setMetaTag('property', 'og:image', imgUrl);
    setMetaTag('property', 'og:url', pageUrl);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', desc);
    setMetaTag('name', 'twitter:image', imgUrl);
  }, [activeArticle, wvm.lang]);

  if (!wvm.siteInfo || (loadingArticles && articles.length === 0)) {
    return (
      <div className="dt-app dt-loader-screen">
        <div className="dt-spinner" aria-hidden="true" />
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>Loading News &amp; Events...</p>
      </div>
    );
  }

  const brand = wvm.siteInfo.brand;
  const categories = [
    { id: 'all', label: t('मुख्य पृष्ठ', 'All') },
    { id: 'harvest', label: t('टिमुर / किवी / संकलन', 'Harvest') },
    { id: 'events', label: t('कार्यक्रम', 'Events') },
    { id: 'notices', label: t('ढुवानी र मूल्य', 'Notices') },
  ];

  const leadArticle = articles[0] || null;
  const latestFeed = articles.slice(1, 5);
  const filteredArticles =
    filter === 'all' ? articles : articles.filter((a) => a.cat === filter);

  const shareTargetUrl = activeArticle
    ? `${window.location.origin}/share/blog/${activeArticle.slug}`
    : `${window.location.origin}/share/blog`;
  const shareText = activeArticle
    ? t(activeArticle.titleNe, activeArticle.titleEn || activeArticle.titleNe)
    : t('ढकाल ट्रेडर्स एण्ड सप्लायर्स — समाचार र कार्यक्रम', 'Dhakal Traders & Suppliers — News & Events');

  const copyArticleLink = () => {
    const cleanUrl = `${window.location.origin}${activeArticle ? `/news-events/${activeArticle.slug}` : '/news-events'}`;
    navigator.clipboard?.writeText(cleanUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const openArticle = (articleSlug) => navigateTo(`/news-events/${articleSlug}`);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.text.trim()) return;
    setSubmitting(true);
    setStatus('');
    const newEntry = {
      id: `c-${Date.now()}`,
      name: form.name.trim(),
      village: form.village.trim() || t('सल्यान / नेपाल', 'Nepal'),
      text: form.text.trim(),
      date: t('भर्खरै', 'Just now'),
    };
    const next = [newEntry, ...comments];
    setComments(next);
    try { localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    await wvm.submitContact({
      name: form.name.trim(),
      email: 'blog-comment@dhakaltradersandsuppliers.com.np',
      phone: form.village.trim() || 'Reader',
      subject: `Blog Comment: ${activeArticle?.titleEn || 'Blog'}`,
      message: `${form.text.trim()} (Location: ${form.village.trim() || 'N/A'})`,
    });
    setForm({ name: '', village: '', text: '' });
    setStatus('sent');
    setSubmitting(false);
  };

  return (
    <div className="dt-app np-page">
      <SiteHeader
        brand={brand}
        lang={wvm.lang}
        onChangeLang={(next) => wvm.setLanguage(next)}
        navigateTo={navigateTo}
        isLoggedIn={avm.isLoggedIn}
        cartCount={wvm.cartCount}
        onOpenCart={() => wvm.openCart()}
      />

      <main className="np-main" style={{ background: '#f8fafc' }}>
        {/* Clean Nepal Press–style White Category Sub-Navigation Bar */}
        <div className="np-catbar">
          <div className="gss-container np-catbar-inner">
            <div className="np-cat-brand" onClick={() => navigateTo('/news-events')} role="button" tabIndex={0}>
              <span className="np-cat-dot" aria-hidden="true" />
              <strong>{t('समाचार र कार्यक्रम', 'NEWS & EVENTS')}</strong>
            </div>
            <div className="np-cat-tabs" role="tablist" aria-label="News & Events categories">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={!activeArticle && filter === c.id ? 'is-active' : ''}
                  onClick={() => {
                    setFilter(c.id);
                    if (activeArticle) navigateTo('/news-events');
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
            {avm.isLoggedIn && (
              <a
                href={`${AppConstants.adminUrl}/?tab=blog`}
                target="_blank"
                rel="noopener noreferrer"
                className="gss-btn gss-btn--cyan gss-btn--sm"
                style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}
              >
                ✎ {t('सम्पादन (Admin)', 'Edit News ↗')}
              </a>
            )}
          </div>
        </div>

        {/* Breaking / Latest Ticker Bar */}
        {!activeArticle && leadArticle && (
          <div className="np-ticker-wrap">
            <div className="gss-container np-ticker">
              <span className="np-ticker-label">{t('ताजा', 'LATEST')}</span>
              <button type="button" className="np-ticker-link" onClick={() => openArticle(leadArticle.slug)}>
                {t(leadArticle.titleNe, leadArticle.titleEn || leadArticle.titleNe)}
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            1. NEPAL PRESS–STYLE LISTING PORTAL (`/blog`)
           ══════════════════════════════════════════════════════════════════ */}
        {!activeArticle && (
          <div className="gss-container np-container">
            {filter === 'all' && leadArticle && (
              <section className="np-lead-grid">
                <article className="np-lead-card" onClick={() => openArticle(leadArticle.slug)}>
                  <div className="np-lead-meta">
                    <span className="np-tag">{t(leadArticle.tagNe, leadArticle.tagEn || leadArticle.tagNe)}</span>
                    <span>{leadArticle.date}</span>
                    <span>· {t(leadArticle.readTimeNe, leadArticle.readTimeEn)}</span>
                  </div>
                  <h1 className="np-lead-title">{t(leadArticle.titleNe, leadArticle.titleEn || leadArticle.titleNe)}</h1>
                  <div className="np-lead-photo">
                    <img src={leadArticle.img} alt={t(leadArticle.titleNe, leadArticle.titleEn)} />
                  </div>
                  <p className="np-lead-excerpt">{t(leadArticle.excerptNe, leadArticle.excerptEn || leadArticle.excerptNe)}</p>
                  <div className="np-lead-author">
                    <img src={ownerPhoto} alt="Dipak Sharma" />
                    <span><strong>{t('दिपक शर्मा', 'Dipak Sharma')}</strong> · {t('बागचौर, सल्यान', 'Bagchaur, Salyan')}</span>
                  </div>
                </article>

                <aside className="np-latest-panel">
                  <div className="np-sec-bar">
                    <h2>{t('ताजा अपडेट', 'Latest Updates')}</h2>
                  </div>
                  <div className="np-latest-list">
                    {latestFeed.map((item) => (
                      <article key={item.slug} className="np-latest-item" onClick={() => openArticle(item.slug)}>
                        <div className="np-latest-copy">
                          <span className="np-latest-tag">{t(item.tagNe, item.tagEn || item.tagNe)}</span>
                          <h3>{t(item.titleNe, item.titleEn || item.titleNe)}</h3>
                          <small>{item.date}</small>
                        </div>
                        <div className={`np-latest-thumb${item.studioBg ? ' is-studio' : ''}`}>
                          <img src={item.img} alt={t(item.titleNe, item.titleEn)} />
                        </div>
                      </article>
                    ))}
                  </div>
                </aside>
              </section>
            )}

            <section className="np-body-grid">
              <div className="np-feed-col">
                <div className="np-sec-bar">
                  <h2>
                    {filter === 'all'
                      ? t('सबै समाचार र लेखहरू', 'All Articles & Field Guides')
                      : categories.find((c) => c.id === filter)?.label}
                  </h2>
                  <span className="np-sec-count">{filteredArticles.length}</span>
                </div>

                <div className="np-feed-list">
                  {filteredArticles.map((item) => (
                    <article key={item.slug} className="np-row-card" onClick={() => openArticle(item.slug)}>
                      <div className={`np-row-thumb${item.studioBg ? ' is-studio' : ''}`}>
                        <img src={item.img} alt={t(item.titleNe, item.titleEn)} />
                      </div>
                      <div className="np-row-body">
                        <div className="np-row-meta">
                          <span className="np-tag np-tag--subtle">{t(item.tagNe, item.tagEn || item.tagNe)}</span>
                          <span>{item.date}</span>
                          <span>· {t(item.readTimeNe, item.readTimeEn)}</span>
                        </div>
                        <h3>{t(item.titleNe, item.titleEn || item.titleNe)}</h3>
                        <p>{t(item.excerptNe, item.excerptEn || item.excerptNe)}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <aside className="np-rail">
                <div className="np-rail-card">
                  <div className="np-sec-bar">
                    <h2>{t('लोकप्रिय', 'Popular Reads')}</h2>
                  </div>
                  <ol className="np-popular-list">
                    {articles.map((item, idx) => (
                      <li key={item.slug} onClick={() => openArticle(item.slug)}>
                        <span className="np-pop-num">{String(idx + 1).padStart(2, '0')}</span>
                        <div>
                          <strong>{t(item.titleNe, item.titleEn || item.titleNe)}</strong>
                          <small>{item.date}</small>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="np-rail-card np-timur-card">
                  <div className="np-timur-thumb">
                    <img src={timurDriedDish} alt="Dried Salyani Timur" />
                  </div>
                  <span className="np-tag">{t('लाइभ स्टक', 'LIVE STOCK')}</span>
                  <h3>{t('शुद्ध सल्यानी टिमुर', 'Pure Salyani Timur')}</h3>
                  <p>{t('चिस्यान जाँच र दोहोरो निफन गरिएको ग्रेड–ए टिमुर सीधा बागचौरबाट।', 'Double-winnowed Grade-A Timur shipped directly from Bagchaur, Salyan.')}</p>
                  <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" style={{ width: '100%' }} onClick={() => navigateTo('/product/2')}>
                    {t('मूल्य र विवरण हेर्नुहोस् →', 'View Specs & Price →')}
                  </button>
                </div>
              </aside>
            </section>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            2. CLEAN NEPAL PRESS ARTICLE VIEW (`/blog/:slug`) + SHARE BAR
           ══════════════════════════════════════════════════════════════════ */}
        {activeArticle && (
          <div className="gss-container np-container np-article-shell">
            <div className="np-body-grid">
              <article className="np-article-sheet">
                <div className="np-article-bc">
                  <button type="button" onClick={() => navigateTo('/news-events')}>← {t('सबै समाचार र कार्यक्रम', 'All News & Events')}</button>
                  <span>/</span>
                  <span className="np-tag">{t(activeArticle.tagNe, activeArticle.tagEn || activeArticle.tagNe)}</span>
                </div>

                <h1 className="np-article-title">{t(activeArticle.titleNe, activeArticle.titleEn || activeArticle.titleNe)}</h1>
                <p className="np-article-subtitle">{t(activeArticle.excerptNe, activeArticle.excerptEn || activeArticle.excerptNe)}</p>

                <div className="np-byline-bar">
                  <div className="np-lead-author">
                    <img src={ownerPhoto} alt="Dipak Sharma" />
                    <div>
                      <strong>{t('दिपक शर्मा', 'Dipak Sharma')}</strong>
                      <span>{activeArticle.date} · {t(activeArticle.readTimeNe, activeArticle.readTimeEn)}</span>
                    </div>
                  </div>

                  <div className="np-share-bar" aria-label="Share this article">
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareTargetUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="np-share-btn np-share--fb"
                      title="Share on Facebook"
                    >
                      f
                    </a>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`${shareText} — ${shareTargetUrl}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="np-share-btn np-share--wa"
                      title="Share on WhatsApp"
                    >
                      WA
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareTargetUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="np-share-btn np-share--x"
                      title="Share on X"
                    >
                      𝕏
                    </a>
                    <button type="button" className="np-share-copy" onClick={copyArticleLink}>
                      {copiedLink ? `✓ ${t('कपी भयो', 'Copied')}` : `🔗 ${t('लिंक कपी', 'Copy Link')}`}
                    </button>
                  </div>
                </div>

                <figure className={`np-article-figure${activeArticle.studioBg ? ' is-studio' : ''}`}>
                  <img src={activeArticle.img} alt={t(activeArticle.titleNe, activeArticle.titleEn)} />
                  {(activeArticle.captionNe || activeArticle.captionEn) && (
                    <figcaption>{t(activeArticle.captionNe, activeArticle.captionEn || activeArticle.captionNe)}</figcaption>
                  )}
                </figure>

                <div className="np-prose">
                  <ArticleBodyProse text={t(activeArticle.bodyNe, activeArticle.bodyEn || activeArticle.bodyNe)} />

                  {/* Extra gallery images uploaded/added from cPanel */}
                  {Array.isArray(activeArticle.gallery) && activeArticle.gallery.length > 0 && (
                    <div className="blog-compare-grid" style={{ margin: '26px 0' }}>
                      {activeArticle.gallery.map((g, idx) => (
                        <figure key={idx} className="blog-fig-card">
                          <div className="blog-fig-media">
                            <img src={g.url} alt={t(g.captionNe, g.captionEn || g.captionNe)} />
                          </div>
                          {(g.captionNe || g.captionEn) && (
                            <figcaption>
                              <strong>{t(g.captionNe, g.captionEn || g.captionNe)}</strong>
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  )}
                </div>

                <section id="comments" className="blog-section blog-comments-sec" style={{ marginTop: 34 }}>
                  <div className="blog-comment-prompt">
                    <h3>{t('तपाईंको अनुभव वा विचार कमेन्टमा लेख्नुहोस्।', 'Share your experience or thoughts in the comments.')}</h3>
                  </div>
                  <form className="blog-comment-form" onSubmit={handleCommentSubmit}>
                    <div className="blog-form-row">
                      <input type="text" required placeholder={t('तपाईंको नाम *', 'Your Name *')} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                      <input type="text" placeholder={t('गाउँ / जिल्ला', 'Village / District')} value={form.village} onChange={(e) => setForm((f) => ({ ...f, village: e.target.value }))} />
                    </div>
                    <textarea rows={3} required placeholder={t('आफ्नो अनुभव लेख्नुहोस्...', 'Share your experience...')} value={form.text} onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))} />
                    <div className="blog-form-actions">
                      <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm" disabled={submitting}>
                        {submitting ? t('पठाउँदै...', 'Posting...') : t('कमेन्ट पोस्ट गर्नुहोस् →', 'Post Comment →')}
                      </button>
                      {status === 'sent' && <span className="blog-ok-msg">✓ {t('धन्यवाद! तपाईंको अनुभव थपियो।', 'Thank you! Your experience has been posted.')}</span>}
                    </div>
                  </form>
                  <div className="blog-comment-list">
                    {comments.map((c) => (
                      <article key={c.id} className="blog-comment-item">
                        <div className="blog-comment-head"><strong>{c.name}</strong><span>{c.village} · {c.date}</span></div>
                        <p>{c.text}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </article>

              <aside className="np-rail np-rail--sticky">
                <div className="np-rail-card">
                  <div className="np-sec-bar">
                    <h2>{t('अन्य लेखहरू', 'More Articles')}</h2>
                  </div>
                  <ol className="np-popular-list">
                    {articles.filter((a) => a.slug !== activeArticle.slug).map((other, idx) => (
                      <li key={other.slug} onClick={() => openArticle(other.slug)}>
                        <span className="np-pop-num">{String(idx + 1).padStart(2, '0')}</span>
                        <div>
                          <strong>{t(other.titleNe, other.titleEn || other.titleNe)}</strong>
                          <small>{other.date}</small>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="np-rail-card np-timur-card">
                  <div className="np-timur-thumb">
                    <img src={timurDriedDish} alt="Dried Salyani Timur" />
                  </div>
                  <span className="np-tag">{t('लाइभ स्टक', 'LIVE STOCK')}</span>
                  <h3>{t('शुद्ध सल्यानी टिमुर', 'Pure Salyani Timur')}</h3>
                  <p>{t('चिस्यान जाँच र दोहोरो निफन गरिएको ग्रेड–ए टिमुर सीधा बागचौरबाट।', 'Double-winnowed Grade-A Timur shipped directly from Bagchaur, Salyan.')}</p>
                  <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" style={{ width: '100%' }} onClick={() => navigateTo('/product/2')}>
                    {t('मूल्य र विवरण हेर्नुहोस् →', 'View Specs & Price →')}
                  </button>
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>

      <SiteFooter brand={brand} lang={wvm.lang} navigateTo={navigateTo} />
      <CartDrawer websiteViewModel={wvm} />
      <CheckoutModal websiteViewModel={wvm} />
    </div>
  );
}
