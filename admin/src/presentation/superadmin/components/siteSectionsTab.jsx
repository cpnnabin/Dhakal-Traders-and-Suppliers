import React, { useEffect, useState } from 'react';
import AppConstants from '../../../core/constants/appConstants.jsx';
import { PUBLIC_SITE_URL } from '../../routes/appRoutes.jsx';
import ImageUploader from './imageUploader.jsx';
import NepaliInput from './nepaliInput.jsx';

const HUB_ROUTE_SUGGESTIONS = [
  '/facilities/wholesale-transport',
  '/facilities/herb-collection',
  '/facilities/timur-trade',
  '/facilities/daily-agricultural-supplies',
  '/shop',
  '/about-us/history',
  '/about-us/mission-vision',
  '/chairman',
  '/about-us/staff',
  '/news-events',
  '/contact',
];

const SUBTABS = [
  { id: 'hubSlides', label: 'Inside Dhakal Hub' },
  { id: 'faqs', label: 'FAQs' },
  { id: 'gallery', label: 'Photos & Videos' },
  { id: 'location', label: 'Location & Map' },
];

const QUICK_IMAGES = [
  { label: 'Salyan Hills', url: '/images/salyan-hero.jpg' },
  { label: 'Hub Warehouse', url: '/images/hub-warehouse.jpg' },
  { label: 'Timur Dried', url: '/images/timur-showcase.jpg' },
  { label: 'Timur Branch', url: '/images/timur-fresh-branch.jpg' },
  { label: 'Ginger', url: '/images/product-aduwa.jpg' },
  { label: 'Hemp Seeds', url: '/images/product-bhango.jpg' },
  { label: 'Garlic', url: '/images/product-lasun.jpg' },
  { label: 'Kiwi', url: '/images/product-kiwi.jpg' },
];

const moveItem = (arr, index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const next = [...arr];
  const [picked] = next.splice(index, 1);
  next.splice(target, 0, picked);
  return next;
};

const toEmbedUrl = (raw) => {
  const url = String(raw || '').trim();
  if (!url) return '';
  if (url.includes('/embed/')) return url;
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
  const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;
  return url;
};

const ytThumb = (embedUrl) => {
  const m = String(embedUrl || '').match(/\/embed\/([a-zA-Z0-9_-]{6,})/);
  return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : '';
};

async function sectionsReq(path, options = {}) {
  const token = window.localStorage.getItem(AppConstants.tokenKey);
  const res = await fetch(`${AppConstants.baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export function SiteSectionsTab({ wvm, showToast, initialTab = 'hubSlides' }) {
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    setTab(initialTab);
    setEditor(null);
  }, [initialTab]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [hubSlides, setHubSlides] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [location, setLocation] = useState({
    eyebrowNe: '', eyebrowEn: '', headingNe: '', headingEn: '',
    addressNe: '', addressEn: '', phones: [''], email: '',
    hoursNe: '', hoursEn: '', mapsUrl: '', mapsEmbedUrl: '', facebookUrl: '',
  });

  // Blog-style focused item editor: { kind: 'hub'|'faq'|'photo'|'video', isNew: bool, data }
  const [editor, setEditor] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const json = await sectionsReq('/api/website/sections');
      const d = json.data || {};
      setHubSlides(Array.isArray(d.hubSlides) ? d.hubSlides : []);
      setFaqs(Array.isArray(d.faqs) ? d.faqs : []);
      setGallery(Array.isArray(d.gallery) ? d.gallery : []);
      if (d.location) {
        setLocation({
          ...d.location,
          phones: Array.isArray(d.location.phones) && d.location.phones.length > 0 ? d.location.phones : [''],
        });
      }
    } catch (err) {
      showToast(err.message || 'Could not load site sections', 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistKey = async (key, value, label) => {
    setSaving(true);
    try {
      const normalized =
        key === 'gallery'
          ? value.map((item) => (item.type === 'video' ? { ...item, src: toEmbedUrl(item.src) } : item))
          : value;
      await sectionsReq(`/api/website/sections/${key}`, {
        method: 'PUT',
        body: JSON.stringify({ value: normalized }),
      });
      if (key === 'hubSlides') setHubSlides(normalized);
      if (key === 'faqs') setFaqs(normalized);
      if (key === 'gallery') setGallery(normalized);
      if (key === 'location') setLocation(normalized);
      showToast(`${label} saved & live on the website!`);
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to save section', 'err');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const photos = gallery.filter((g) => g.type === 'photo');
  const videos = gallery.filter((g) => g.type === 'video');

  const moveGalleryWithinType = async (type, id, delta) => {
    const subset = gallery.filter((g) => g.type === type);
    const others = gallery.filter((g) => g.type !== type);
    const idx = subset.findIndex((g) => g.id === id);
    const moved = moveItem(subset, idx, delta);
    const next = type === 'photo' ? [...moved, ...others] : [...others, ...moved];
    await persistKey('gallery', next, 'Gallery order');
  };

  const counts = { hubSlides: hubSlides.length, faqs: faqs.length, gallery: gallery.length };

  if (loading) {
    return (
      <div className="gss-cpanel-card">
        <p className="gss-muted" style={{ margin: 0 }}>Loading website sections...</p>
      </div>
    );
  }

  // ── BLOG-STYLE FOCUSED EDITOR: HUB SLIDE ──────────────────────────────────
  if (editor?.kind === 'hub') {
    const d = editor.data;
    const setD = (patch) => setEditor((ed) => ({ ...ed, data: { ...ed.data, ...patch } }));
    const handleSave = async (e) => {
      e.preventDefault();
      const next = editor.isNew
        ? [...hubSlides, d]
        : hubSlides.map((x) => (x.id === d.id ? d : x));
      const ok = await persistKey('hubSlides', next, 'Hub slide');
      if (ok) setEditor(null);
    };
    return (
      <form className="adm-stack" onSubmit={handleSave}>
        <div className="adm-editor-bar">
          <div>
            <h2>{editor.isNew ? 'Add New Hub Slide' : `Edit Slide: ${d.titleEn || d.titleNe || 'Untitled'}`}</h2>
            <p>Updates the 3D fanned carousel on the homepage &amp; Facilities page immediately.</p>
          </div>
          <div className="adm-inline-actions">
            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setEditor(null)}>← Cancel</button>
            <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          </div>
        </div>

        <div className="adm-split-2">
          <div className="gss-cpanel-card adm-card adm-stack" style={{ gap: 12 }}>
            <h3 style={{ margin: 0, color: '#003371' }}>Slide Photo</h3>
            <div className="adm-section-thumb" style={{ margin: 0 }}>
              {d.img ? <img src={d.img} alt={d.titleEn || 'Preview'} /> : <span>No image</span>}
            </div>
            <ImageUploader label="Upload New Photo" value={d.img} onUpload={(file) => wvm.uploadImage(file)} onUploaded={(url) => setD({ img: url })} />
            <label className="gss-field">
              <span>Or Paste Image URL</span>
              <input className="gss-input" value={d.img || ''} onChange={(e) => setD({ img: e.target.value })} placeholder="/images/... or https://..." />
            </label>
            <div className="adm-quick-imgs">
              <span className="adm-quick-imgs-label">Quick pick:</span>
              {QUICK_IMAGES.map((q) => (
                <button key={q.url} type="button" className={`adm-quick-img-chip ${d.img === q.url ? 'is-active' : ''}`} onClick={() => setD({ img: q.url })}>
                  <img src={q.url} alt={q.label} />
                  <span>{q.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="gss-cpanel-card adm-card adm-stack" style={{ gap: 12 }}>
            <h3 style={{ margin: 0, color: '#003371' }}>Slide Content</h3>
            <div className="adm-lang-grid">
              <label className="gss-field"><span>Title (English) *</span><input required className="gss-input" value={d.titleEn || ''} onChange={(e) => setD({ titleEn: e.target.value })} /></label>
              <label className="gss-field"><span>शीर्षक (नेपाली)</span><NepaliInput value={d.titleNe || ''} onChange={(val) => setD({ titleNe: val })} placeholder="स्लाइड शीर्षक..." /></label>
              <label className="gss-field"><span>Subtitle (English)</span><input className="gss-input" value={d.subEn || ''} onChange={(e) => setD({ subEn: e.target.value })} /></label>
              <label className="gss-field"><span>उपशीर्षक (नेपाली)</span><NepaliInput value={d.subNe || ''} onChange={(val) => setD({ subNe: val })} placeholder="उपशीर्षक..." /></label>
            </div>
            <label className="gss-field">
              <span>Click Route / Link</span>
              <input className="gss-input" list="hub-route-options" placeholder="/facilities/wholesale-transport" value={d.href || ''} onChange={(e) => setD({ href: e.target.value })} />
              <datalist id="hub-route-options">
                {HUB_ROUTE_SUGGESTIONS.map((r) => <option key={r} value={r} />)}
              </datalist>
            </label>
          </div>
        </div>
      </form>
    );
  }

  // ── BLOG-STYLE FOCUSED EDITOR: FAQ ────────────────────────────────────────
  if (editor?.kind === 'faq') {
    const d = editor.data;
    const setD = (patch) => setEditor((ed) => ({ ...ed, data: { ...ed.data, ...patch } }));
    const handleSave = async (e) => {
      e.preventDefault();
      const next = editor.isNew
        ? [...faqs, d]
        : faqs.map((x) => (x.id === d.id ? d : x));
      const ok = await persistKey('faqs', next, 'FAQ');
      if (ok) setEditor(null);
    };
    return (
      <form className="adm-stack" onSubmit={handleSave}>
        <div className="adm-editor-bar">
          <div>
            <h2>{editor.isNew ? 'Add New FAQ' : 'Edit FAQ Item'}</h2>
            <p>Displayed inside the homepage accordion in both English and Nepali.</p>
          </div>
          <div className="adm-inline-actions">
            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setEditor(null)}>← Cancel</button>
            <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          </div>
        </div>

        <div className="gss-cpanel-card adm-card adm-stack" style={{ gap: 14 }}>
          <div className="adm-lang-grid">
            <label className="gss-field"><span>Question (English) *</span><input required className="gss-input" value={d.qEn || ''} onChange={(e) => setD({ qEn: e.target.value })} /></label>
            <label className="gss-field"><span>प्रश्न (नेपाली)</span><NepaliInput value={d.qNe || ''} onChange={(val) => setD({ qNe: val })} placeholder="प्रश्न नेपालीमा लेख्नुहोस्..." /></label>
            <label className="gss-field"><span>Answer (English) *</span><textarea required rows={5} className="gss-textarea" value={d.aEn || ''} onChange={(e) => setD({ aEn: e.target.value })} /></label>
            <label className="gss-field"><span>उत्तर (नेपाली)</span><textarea rows={5} className="gss-textarea" value={d.aNe || ''} onChange={(e) => setD({ aNe: e.target.value })} /></label>
          </div>
        </div>
      </form>
    );
  }

  // ── BLOG-STYLE FOCUSED EDITOR: GALLERY PHOTO / VIDEO ──────────────────────
  if (editor?.kind === 'photo' || editor?.kind === 'video') {
    const isVideo = editor.kind === 'video';
    const d = editor.data;
    const setD = (patch) => setEditor((ed) => ({ ...ed, data: { ...ed.data, ...patch } }));
    const thumb = isVideo ? ytThumb(toEmbedUrl(d.src)) : d.src;
    const handleSave = async (e) => {
      e.preventDefault();
      const item = isVideo ? { ...d, type: 'video', src: toEmbedUrl(d.src) } : { ...d, type: 'photo' };
      const next = editor.isNew
        ? [...gallery, item]
        : gallery.map((x) => (x.id === d.id ? item : x));
      const ok = await persistKey('gallery', next, isVideo ? 'Video' : 'Photo');
      if (ok) setEditor(null);
    };
    return (
      <form className="adm-stack" onSubmit={handleSave}>
        <div className="adm-editor-bar">
          <div>
            <h2>{editor.isNew ? (isVideo ? 'Add YouTube Documentary' : 'Add Gallery Photo') : (isVideo ? 'Edit Video' : 'Edit Photo')}</h2>
            <p>Updates the 3×3 Photo &amp; Video Gallery on the homepage and Gallery page.</p>
          </div>
          <div className="adm-inline-actions">
            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setEditor(null)}>← Cancel</button>
            <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          </div>
        </div>

        <div className="adm-split-2">
          <div className="gss-cpanel-card adm-card adm-stack" style={{ gap: 12 }}>
            <h3 style={{ margin: 0, color: '#003371' }}>{isVideo ? 'Video Preview' : 'Photo Preview'}</h3>
            <div className="adm-section-thumb" style={{ margin: 0 }}>
              {thumb ? <img src={thumb} alt={d.altEn || 'Preview'} /> : <span>{isVideo ? 'Paste a YouTube link' : 'Upload or pick a photo'}</span>}
            </div>
            {!isVideo && (
              <ImageUploader label="Upload New Photo" value={d.src} onUpload={(file) => wvm.uploadImage(file)} onUploaded={(url) => setD({ src: url })} />
            )}
            <label className="gss-field">
              <span>{isVideo ? 'YouTube URL (watch / youtu.be / embed) *' : 'Image URL *'}</span>
              <input required className="gss-input" placeholder={isVideo ? 'https://www.youtube.com/watch?v=...' : '/images/... or https://...'} value={d.src || ''} onChange={(e) => setD({ src: e.target.value })} />
            </label>
            {!isVideo && (
              <div className="adm-quick-imgs">
                <span className="adm-quick-imgs-label">Quick pick:</span>
                {QUICK_IMAGES.map((q) => (
                  <button key={q.url} type="button" className={`adm-quick-img-chip ${d.src === q.url ? 'is-active' : ''}`} onClick={() => setD({ src: q.url })}>
                    <img src={q.url} alt={q.label} />
                    <span>{q.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="gss-cpanel-card adm-card adm-stack" style={{ gap: 12 }}>
            <h3 style={{ margin: 0, color: '#003371' }}>Captions / Titles</h3>
            <label className="gss-field"><span>{isVideo ? 'Title (English)' : 'Caption (English)'}</span><input className="gss-input" value={d.altEn || ''} onChange={(e) => setD({ altEn: e.target.value })} /></label>
            <label className="gss-field"><span>{isVideo ? 'शीर्षक (नेपाली)' : 'क्याप्सन (नेपाली)'}</span><NepaliInput value={d.altNe || ''} onChange={(val) => setD({ altNe: val })} placeholder="नेपालीमा लेख्नुहोस्..." /></label>
          </div>
        </div>
      </form>
    );
  }

  // ── CLEAN LIST VIEWS ──────────────────────────────────────────────────────
  return (
    <div className="adm-tab-shell">
      <div className="adm-editor-bar">
        <div>
          <h2>Hub, FAQ, Gallery &amp; Location</h2>
          <p>Click <strong>✎ Edit</strong> on any card for a clean focused editor, just like News &amp; Events.</p>
        </div>
        <div className="adm-inline-actions">
          <a href={`${PUBLIC_SITE_URL}/`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">
            View Website ↗
          </a>
          {tab === 'hubSlides' && (
            <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => setEditor({ kind: 'hub', isNew: true, data: { id: `h-${Date.now()}`, titleEn: '', titleNe: '', subEn: '', subNe: '', img: '/images/hub-warehouse.jpg', href: '/facilities/wholesale-transport' } })}>
              + Add Slide
            </button>
          )}
          {tab === 'faqs' && (
            <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => setEditor({ kind: 'faq', isNew: true, data: { id: `f-${Date.now()}`, qEn: '', qNe: '', aEn: '', aNe: '' } })}>
              + Add FAQ
            </button>
          )}
          {tab === 'gallery' && (
            <>
              <button type="button" className="gss-btn gss-btn--cyan gss-btn--sm" onClick={() => setEditor({ kind: 'video', isNew: true, data: { id: `v-${Date.now()}`, type: 'video', src: '', altEn: '', altNe: '' } })}>
                + Add Video
              </button>
              <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => setEditor({ kind: 'photo', isNew: true, data: { id: `g-${Date.now()}`, type: 'photo', src: '/images/salyan-hero.jpg', altEn: '', altNe: '' } })}>
                + Add Photo
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="adm-subtabs" role="tablist" aria-label="Editable website sections">
        {SUBTABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'is-active' : ''} onClick={() => { setTab(t.id); setEditor(null); }}>
            {t.label}
            {counts[t.id] !== undefined && <span className="adm-subtab-count">{counts[t.id]}</span>}
          </button>
        ))}
      </div>

      {/* 1. HUB SLIDES — CLEAN CARD GRID */}
      {tab === 'hubSlides' && (
        <div className="adm-cms-card-grid">
          {hubSlides.map((s, i) => (
            <article key={s.id || i} className="adm-cms-card">
              <div className="adm-cms-card-media">
                {s.img && <img src={s.img} alt={s.titleEn || 'Slide'} />}
                <span className="adm-cms-card-badge">Slide #{i + 1}</span>
              </div>
              <div className="adm-cms-card-body">
                <strong>{s.titleEn || 'Untitled'}</strong>
                {s.titleNe && <span className="adm-cms-card-ne">{s.titleNe}</span>}
                <span className="adm-cms-card-sub">{s.subEn || s.subNe || ''}</span>
              </div>
              <div className="adm-cms-card-foot">
                <div className="adm-inline-actions" style={{ gap: 4 }}>
                  <button type="button" className="adm-icon-btn" title="Move left" disabled={i === 0 || saving} onClick={() => persistKey('hubSlides', moveItem(hubSlides, i, -1), 'Slide order')}>↑</button>
                  <button type="button" className="adm-icon-btn" title="Move right" disabled={i === hubSlides.length - 1 || saving} onClick={() => persistKey('hubSlides', moveItem(hubSlides, i, 1), 'Slide order')}>↓</button>
                </div>
                <div className="adm-inline-actions" style={{ gap: 6 }}>
                  <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setEditor({ kind: 'hub', isNew: false, data: { ...s } })}>✎ Edit</button>
                  <button
                    type="button"
                    className="gss-btn gss-btn--danger gss-btn--sm"
                    disabled={hubSlides.length <= 1 || saving}
                    onClick={() => {
                      if (!window.confirm(`Delete slide "${s.titleEn || s.titleNe}"?`)) return;
                      persistKey('hubSlides', hubSlides.filter((x) => x.id !== s.id), 'Slide removed');
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 2. FAQS — CLEAN COMPACT LIST */}
      {tab === 'faqs' && (
        <div className="adm-stack" style={{ gap: 10 }}>
          {faqs.map((f, i) => (
            <div key={f.id || i} className="adm-editor-bar" style={{ alignItems: 'flex-start' }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <span className="adm-index-badge" style={{ marginBottom: 6 }}>FAQ #{i + 1}</span>
                <div style={{ fontWeight: 700, color: '#003371', fontSize: 15 }}>{f.qEn || f.qNe}</div>
                {f.qNe && f.qEn && <div style={{ fontSize: 13, color: '#0a4da2', fontWeight: 600, marginTop: 2 }}>{f.qNe}</div>}
                <p style={{ margin: '6px 0 0', fontSize: 13, color: '#475569', lineHeight: 1.45 }}>{f.aEn || f.aNe}</p>
              </div>
              <div className="adm-inline-actions">
                <button type="button" className="adm-icon-btn" disabled={i === 0 || saving} onClick={() => persistKey('faqs', moveItem(faqs, i, -1), 'FAQ order')}>↑</button>
                <button type="button" className="adm-icon-btn" disabled={i === faqs.length - 1 || saving} onClick={() => persistKey('faqs', moveItem(faqs, i, 1), 'FAQ order')}>↓</button>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setEditor({ kind: 'faq', isNew: false, data: { ...f } })}>✎ Edit</button>
                <button
                  type="button"
                  className="gss-btn gss-btn--danger gss-btn--sm"
                  disabled={faqs.length <= 1 || saving}
                  onClick={() => {
                    if (!window.confirm('Delete this FAQ?')) return;
                    persistKey('faqs', faqs.filter((x) => x.id !== f.id), 'FAQ removed');
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. PHOTOS & VIDEOS — CLEAN 3×3 CARD GRID */}
      {tab === 'gallery' && (
        <div className="adm-stack">
          <h3 style={{ margin: '4px 0 0', color: '#003371', fontFamily: 'var(--gss-serif)' }}>Photo Gallery ({photos.length})</h3>
          <div className="adm-cms-card-grid">
            {photos.map((p, i) => (
              <article key={p.id} className="adm-cms-card">
                <div className="adm-cms-card-media">
                  {p.src && <img src={p.src} alt={p.altEn || 'Photo'} />}
                  <span className="adm-cms-card-badge">Photo #{i + 1}</span>
                </div>
                <div className="adm-cms-card-body">
                  <strong>{p.altEn || 'Untitled Photo'}</strong>
                  {p.altNe && <span className="adm-cms-card-ne">{p.altNe}</span>}
                </div>
                <div className="adm-cms-card-foot">
                  <div className="adm-inline-actions" style={{ gap: 4 }}>
                    <button type="button" className="adm-icon-btn" disabled={i === 0 || saving} onClick={() => moveGalleryWithinType('photo', p.id, -1)}>↑</button>
                    <button type="button" className="adm-icon-btn" disabled={i === photos.length - 1 || saving} onClick={() => moveGalleryWithinType('photo', p.id, 1)}>↓</button>
                  </div>
                  <div className="adm-inline-actions" style={{ gap: 6 }}>
                    <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setEditor({ kind: 'photo', isNew: false, data: { ...p } })}>✎ Edit</button>
                    <button
                      type="button"
                      className="gss-btn gss-btn--danger gss-btn--sm"
                      disabled={saving}
                      onClick={() => {
                        if (!window.confirm('Delete this photo from the gallery?')) return;
                        persistKey('gallery', gallery.filter((x) => x.id !== p.id), 'Photo deleted');
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <h3 style={{ margin: '12px 0 0', color: '#003371', fontFamily: 'var(--gss-serif)' }}>Field Documentary Videos ({videos.length})</h3>
          <div className="adm-cms-card-grid">
            {videos.map((v, i) => {
              const thumb = ytThumb(toEmbedUrl(v.src));
              return (
                <article key={v.id} className="adm-cms-card">
                  <div className="adm-cms-card-media">
                    {thumb && <img src={thumb} alt={v.altEn || 'Video'} />}
                    <span className="adm-cms-card-badge">▶ Video #{i + 1}</span>
                  </div>
                  <div className="adm-cms-card-body">
                    <strong>{v.altEn || 'Untitled Video'}</strong>
                    {v.altNe && <span className="adm-cms-card-ne">{v.altNe}</span>}
                  </div>
                  <div className="adm-cms-card-foot">
                    <div className="adm-inline-actions" style={{ gap: 4 }}>
                      <button type="button" className="adm-icon-btn" disabled={i === 0 || saving} onClick={() => moveGalleryWithinType('video', v.id, -1)}>↑</button>
                      <button type="button" className="adm-icon-btn" disabled={i === videos.length - 1 || saving} onClick={() => moveGalleryWithinType('video', v.id, 1)}>↓</button>
                    </div>
                    <div className="adm-inline-actions" style={{ gap: 6 }}>
                      <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setEditor({ kind: 'video', isNew: false, data: { ...v } })}>✎ Edit</button>
                      <button
                        type="button"
                        className="gss-btn gss-btn--danger gss-btn--sm"
                        disabled={saving}
                        onClick={() => {
                          if (!window.confirm('Delete this video from the gallery?')) return;
                          persistKey('gallery', gallery.filter((x) => x.id !== v.id), 'Video deleted');
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. LOCATION & MAP */}
      {tab === 'location' && (
        <form
          className="adm-stack"
          onSubmit={(e) => {
            e.preventDefault();
            persistKey('location', location, 'Location & Map');
          }}
        >
          <div className="adm-split-2">
            <section className="gss-cpanel-card adm-card adm-stack" style={{ gap: 12 }}>
              <h3 style={{ margin: 0, color: '#003371' }}>Address, Hours &amp; Contact</h3>
              <div className="adm-lang-grid">
                <label className="gss-field"><span>Eyebrow (EN)</span><input className="gss-input" value={location.eyebrowEn || ''} onChange={(e) => setLocation((l) => ({ ...l, eyebrowEn: e.target.value }))} /></label>
                <label className="gss-field"><span>सानो शीर्षक (NE)</span><NepaliInput value={location.eyebrowNe || ''} onChange={(val) => setLocation((l) => ({ ...l, eyebrowNe: val }))} placeholder="हाम्रो स्थान" /></label>
                <label className="gss-field"><span>Heading (EN)</span><input className="gss-input" value={location.headingEn || ''} onChange={(e) => setLocation((l) => ({ ...l, headingEn: e.target.value }))} /></label>
                <label className="gss-field"><span>शीर्षक (NE)</span><NepaliInput value={location.headingNe || ''} onChange={(val) => setLocation((l) => ({ ...l, headingNe: val }))} placeholder="बागचौर, सल्यानमा भेट्नुहोस्" /></label>
                <label className="gss-field"><span>Address (EN)</span><input className="gss-input" value={location.addressEn || ''} onChange={(e) => setLocation((l) => ({ ...l, addressEn: e.target.value }))} /></label>
                <label className="gss-field"><span>ठेगाना (NE)</span><NepaliInput value={location.addressNe || ''} onChange={(val) => setLocation((l) => ({ ...l, addressNe: val }))} placeholder="बागचौर नगरपालिका–९, बथान, सल्यान" /></label>
                <label className="gss-field"><span>Opening Hours (EN)</span><input className="gss-input" value={location.hoursEn || ''} onChange={(e) => setLocation((l) => ({ ...l, hoursEn: e.target.value }))} /></label>
                <label className="gss-field"><span>खुल्ने समय (NE)</span><NepaliInput value={location.hoursNe || ''} onChange={(val) => setLocation((l) => ({ ...l, hoursNe: val }))} placeholder="आइतबार – शुक्रबार..." /></label>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#003371' }}>Phone Numbers</span>
                  <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setLocation((l) => ({ ...l, phones: [...(l.phones || []), ''] }))}>+ Add Phone</button>
                </div>
                <div className="adm-stack" style={{ gap: 8 }}>
                  {(location.phones || []).map((ph, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8 }}>
                      <input className="gss-input" value={ph} onChange={(e) => setLocation((l) => ({ ...l, phones: l.phones.map((x, ix) => (ix === i ? e.target.value : x)) }))} />
                      <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" disabled={(location.phones || []).length <= 1} onClick={() => setLocation((l) => ({ ...l, phones: l.phones.filter((_, ix) => ix !== i) }))}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>
              <label className="gss-field"><span>Public Email</span><input type="email" className="gss-input" value={location.email || ''} onChange={(e) => setLocation((l) => ({ ...l, email: e.target.value }))} /></label>
              <label className="gss-field"><span>Google Maps Link</span><input type="url" className="gss-input" value={location.mapsUrl || ''} onChange={(e) => setLocation((l) => ({ ...l, mapsUrl: e.target.value }))} /></label>
              <label className="gss-field"><span>Google Maps Embed URL</span><textarea rows={2} className="gss-textarea" value={location.mapsEmbedUrl || ''} onChange={(e) => setLocation((l) => ({ ...l, mapsEmbedUrl: e.target.value }))} /></label>
              <label className="gss-field"><span>Facebook Page URL</span><input type="url" className="gss-input" value={location.facebookUrl || ''} onChange={(e) => setLocation((l) => ({ ...l, facebookUrl: e.target.value }))} /></label>
            </section>

            <section className="gss-cpanel-card adm-card">
              <h3 style={{ margin: '0 0 12px', color: '#003371' }}>Live Map Preview</h3>
              <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid #e2e8f0', aspectRatio: '4 / 3', background: '#f1f5f9' }}>
                {location.mapsEmbedUrl && (
                  <iframe src={location.mapsEmbedUrl} title="Location map preview" style={{ width: '100%', height: '100%', border: 0 }} loading="lazy" />
                )}
              </div>
            </section>
          </div>
          <div className="adm-sticky-bar">
            <span className="gss-muted">Editing <strong>Location, Contact &amp; Map</strong></span>
            <div className="adm-inline-actions">
              <button type="button" className="gss-btn gss-btn--outline" disabled={saving} onClick={loadAll}>Reset</button>
              <button type="submit" className="gss-btn gss-btn--navy" disabled={saving}>{saving ? 'Saving...' : '💾 Save & Publish'}</button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
