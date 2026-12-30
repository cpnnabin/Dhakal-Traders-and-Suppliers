import React, { useEffect, useState } from 'react';
import AppConstants from '../../../core/constants/appConstants.jsx';
import { PUBLIC_SITE_URL } from '../../routes/appRoutes.jsx';
import ImageUploader from './imageUploader.jsx';
import RichTextEditor from './richTextEditor.jsx';
import NepaliInput from './nepaliInput.jsx';

const SUBTABS = [
  { id: 'hero', label: 'Hero & Stats' },
  { id: 'about', label: 'About & Heritage' },
  { id: 'services', label: 'Trading Services' },
  { id: 'specialty', label: 'Timur Specialty' },
];

const moveItem = (arr, index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const next = [...arr];
  const [picked] = next.splice(index, 1);
  next.splice(target, 0, picked);
  return next;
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

export function HomeSectionsTab({ wvm, showToast }) {
  const [tab, setTab] = useState('hero');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [svcEditor, setSvcEditor] = useState(null); // Blog-style focused editor for Services

  const [hero, setHero] = useState({
    bgImage: '', titleEn: '', titleNe: '', pills: [], stats: [],
    primaryBtnEn: '', primaryBtnNe: '', primaryBtnHref: '#products',
    secondaryBtnEn: '', secondaryBtnNe: '', secondaryBtnHref: '#contact',
  });
  const [about, setAbout] = useState({
    eyebrowEn: '', eyebrowNe: '', headingEn: '', headingNe: '',
    photo1: '', photo2: '', registrationOfficeEn: '', registrationOfficeNe: '',
    registrationDateEn: '', registrationDateNe: '', paragraphs: [], cards: [],
  });
  const [services, setServices] = useState([]);
  const [specialty, setSpecialty] = useState({
    eyebrowEn: '', eyebrowNe: '', headingEn: '', headingNe: '',
    descEn: '', descNe: '', stats: [], cards: [],
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const json = await sectionsReq('/api/website/sections');
      const d = json.data || {};
      if (d.hero) setHero(d.hero);
      if (d.about) setAbout(d.about);
      if (Array.isArray(d.services)) setServices(d.services);
      if (d.specialty) setSpecialty(d.specialty);
    } catch (err) {
      showToast(err.message || 'Could not load homepage sections', 'err');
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
      await sectionsReq(`/api/website/sections/${key}`, {
        method: 'PUT',
        body: JSON.stringify({ value }),
      });
      if (key === 'services') setServices(value);
      showToast(`${label} saved & live on the website!`);
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to save section', 'err');
      return false;
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="gss-cpanel-card">
        <p className="gss-muted" style={{ margin: 0 }}>Loading homepage sections...</p>
      </div>
    );
  }

  // ── BLOG-STYLE FOCUSED SERVICE EDITOR ─────────────────────────────────────
  if (svcEditor) {
    const d = svcEditor.data;
    const setD = (patch) => setSvcEditor((ed) => ({ ...ed, data: { ...ed.data, ...patch } }));
    const handleSave = async (e) => {
      e.preventDefault();
      const next = svcEditor.isNew
        ? [...services, d]
        : services.map((x) => (x.id === d.id ? d : x));
      const ok = await persistKey('services', next, 'Service');
      if (ok) setSvcEditor(null);
    };
    return (
      <form className="adm-stack" onSubmit={handleSave}>
        <div className="adm-editor-bar">
          <div>
            <h2>{svcEditor.isNew ? 'Add New Trading Service' : `Edit Service: ${d.titleEn || d.titleNe}`}</h2>
            <p>Updates the 3-column service cards on the homepage immediately.</p>
          </div>
          <div className="adm-inline-actions">
            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setSvcEditor(null)}>← Cancel</button>
            <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          </div>
        </div>

        <div className="gss-cpanel-card adm-card adm-stack" style={{ gap: 14 }}>
          <div className="adm-kpi-row-grid">
            <label className="gss-field"><span>Icon / Emoji</span><input className="gss-input" value={d.icon || ''} onChange={(e) => setD({ icon: e.target.value })} /></label>
            <label className="gss-field"><span>Title (English) *</span><input required className="gss-input" value={d.titleEn || ''} onChange={(e) => setD({ titleEn: e.target.value })} /></label>
            <label className="gss-field"><span>शीर्षक (नेपाली)</span><NepaliInput value={d.titleNe || ''} onChange={(val) => setD({ titleNe: val })} /></label>
          </div>
          <div className="adm-lang-grid">
            <div className="gss-field">
              <span>Description (English — Font, Size, Bold, Color, Margin)</span>
              <RichTextEditor
                key={`svc-en-${d.id}`}
                value={d.descEn || ''}
                minHeight={160}
                placeholder="Write service description in English..."
                onChange={(html) => setD({ descEn: html })}
              />
            </div>
            <div className="gss-field">
              <span>विवरण (नेपाली — Font, Size, Bold, Color, Margin)</span>
              <RichTextEditor
                key={`svc-ne-${d.id}`}
                nepali
                value={d.descNe || ''}
                minHeight={160}
                placeholder="सेवाको विवरण नेपालीमा लेख्नुहोस्..."
                onChange={(html) => setD({ descNe: html })}
              />
            </div>
          </div>
          <label className="gss-field" style={{ maxWidth: 320 }}>
            <span>Click Link</span>
            <input className="gss-input" placeholder="#contact" value={d.href || ''} onChange={(e) => setD({ href: e.target.value })} />
          </label>
        </div>
      </form>
    );
  }

  return (
    <div className="adm-tab-shell">
      <div className="adm-editor-bar">
        <div>
          <h2>Home &amp; Core Sections</h2>
          <p>Live editing for Hero, About &amp; Heritage, Services, and Timur Specialty — updates the homepage immediately.</p>
        </div>
        <div className="adm-inline-actions">
          <a href={`${PUBLIC_SITE_URL}/`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">
            View Website ↗
          </a>
          {tab === 'hero' && (
            <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving} onClick={() => persistKey('hero', hero, 'Hero & Stats')}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          )}
          {tab === 'about' && (
            <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving} onClick={() => persistKey('about', about, 'About & Heritage')}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          )}
          {tab === 'services' && (
            <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => setSvcEditor({ isNew: true, data: { id: `s-${Date.now()}`, icon: '🌿', accent: '#1a7a4a', titleEn: '', titleNe: '', descEn: '', descNe: '', href: '#contact' } })}>
              + Add Service
            </button>
          )}
          {tab === 'specialty' && (
            <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving} onClick={() => persistKey('specialty', specialty, 'Timur Specialty')}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          )}
        </div>
      </div>

      {/* Sub-tab Switcher */}
      <div className="adm-subtabs" role="tablist" aria-label="Homepage sections">
        {SUBTABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'is-active' : ''} onClick={() => { setTab(t.id); setSvcEditor(null); }}>
            {t.label}
            {t.id === 'services' && <span className="adm-subtab-count">{services.length}</span>}
          </button>
        ))}
      </div>

      {/* 1. HERO & STATS */}
      {tab === 'hero' && (
        <div className="adm-stack">
          <div className="adm-hero-live-preview" style={{ backgroundImage: `linear-gradient(135deg, rgba(0,30,73,0.88), rgba(0,51,113,0.72)), url(${hero.bgImage || '/images/salyan-hero.jpg'})` }}>
            <div className="adm-preview-tag" style={{ color: '#bae6fd' }}>Live Hero Banner Preview</div>
            <h3>{(hero.titleEn || hero.titleNe || 'Hero Headline').replace(/<[^>]+>/g, ' ').trim()}</h3>
            <div className="adm-hero-preview-pills">
              {(hero.pills || []).slice(0, 3).map((p, i) => <span key={i}>{p.icon} {p.textEn || p.textNe}</span>)}
            </div>
            <div className="adm-hero-preview-stats">
              {(hero.stats || []).slice(0, 4).map((s, i) => (
                <div key={i}><strong>{s.value}</strong><span>{s.labelEn || s.labelNe}</span></div>
              ))}
            </div>
          </div>

          <section className="gss-cpanel-card adm-card adm-stack" style={{ gap: 16 }}>
            <div className="adm-split-2">
              <div className="adm-stack" style={{ gap: 10 }}>
                <div className="adm-section-thumb" style={{ margin: 0 }}>
                  {hero.bgImage ? <img src={hero.bgImage} alt="Hero background" /> : <span>No image</span>}
                </div>
                <ImageUploader label="Upload Hero Background" value={hero.bgImage} onUpload={(file) => wvm.uploadImage(file)} onUploaded={(url) => setHero((h) => ({ ...h, bgImage: url }))} />
                <label className="gss-field">
                  <span>Or Paste Background Image URL</span>
                  <input className="gss-input" placeholder="/images/... or https://..." value={hero.bgImage || ''} onChange={(e) => setHero((h) => ({ ...h, bgImage: e.target.value }))} />
                </label>
                <label className="gss-field">
                  <span>Optional Background Video URL (.mp4 / .webm)</span>
                  <input className="gss-input" placeholder="https://.../video.mp4 (autoplays muted)" value={hero.bgVideo || ''} onChange={(e) => setHero((h) => ({ ...h, bgVideo: e.target.value }))} />
                </label>
              </div>
              <div className="adm-lang-grid">
                <label className="gss-field"><span>Primary Button (EN)</span><input className="gss-input" value={hero.primaryBtnEn || ''} onChange={(e) => setHero((h) => ({ ...h, primaryBtnEn: e.target.value }))} /></label>
                <label className="gss-field"><span>प्राथमिक बटन (नेपाली)</span><NepaliInput value={hero.primaryBtnNe || ''} onChange={(val) => setHero((h) => ({ ...h, primaryBtnNe: val }))} /></label>
                <label className="gss-field"><span>Primary Button Link</span><input className="gss-input" placeholder="#products or /shop" value={hero.primaryBtnHref || ''} onChange={(e) => setHero((h) => ({ ...h, primaryBtnHref: e.target.value }))} /></label>
                <label className="gss-field"><span>Secondary Button Link</span><input className="gss-input" placeholder="#contact or /contact" value={hero.secondaryBtnHref || ''} onChange={(e) => setHero((h) => ({ ...h, secondaryBtnHref: e.target.value }))} /></label>
                <label className="gss-field"><span>Secondary Button (EN)</span><input className="gss-input" value={hero.secondaryBtnEn || ''} onChange={(e) => setHero((h) => ({ ...h, secondaryBtnEn: e.target.value }))} /></label>
                <label className="gss-field"><span>दोस्रो बटन (नेपाली)</span><NepaliInput value={hero.secondaryBtnNe || ''} onChange={(val) => setHero((h) => ({ ...h, secondaryBtnNe: val }))} /></label>
              </div>
            </div>

            <div className="adm-lang-grid">
              <div className="gss-field">
                <span>Main Heading (English — Size, Bold, Spacing, Margin, Color)</span>
                <RichTextEditor
                  key="hero-title-en"
                  value={hero.titleEn || ''}
                  minHeight={105}
                  placeholder="Write hero headline in English..."
                  onChange={(html) => setHero((h) => ({ ...h, titleEn: html }))}
                />
              </div>
              <div className="gss-field">
                <span>मुख्य शीर्षक (नेपाली — Size, Bold, Spacing, Margin, Color)</span>
                <RichTextEditor
                  key="hero-title-ne"
                  nepali
                  value={hero.titleNe || ''}
                  minHeight={105}
                  placeholder="मुख्य शीर्षक नेपालीमा लेख्नुहोस्..."
                  onChange={(html) => setHero((h) => ({ ...h, titleNe: html }))}
                />
              </div>
            </div>
          </section>

          <div className="adm-split-2">
            <section className="gss-cpanel-card adm-card">
              <div className="adm-card-head">
                <h3>Badge Pills ({(hero.pills || []).length})</h3>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setHero((h) => ({ ...h, pills: [...(h.pills || []), { icon: '✦', textEn: '', textNe: '' }] }))}>+ Add Pill</button>
              </div>
              <div className="adm-stack" style={{ gap: 8 }}>
                {(hero.pills || []).map((p, i) => (
                  <div key={i} className="adm-repeat-card" style={{ padding: 10 }}>
                    <div className="adm-kpi-row-grid" style={{ gridTemplateColumns: '64px 1fr 1fr auto' }}>
                      <input className="gss-input" value={p.icon || ''} onChange={(e) => setHero((h) => ({ ...h, pills: h.pills.map((x, ix) => (ix === i ? { ...x, icon: e.target.value } : x)) }))} />
                      <input className="gss-input" placeholder="English" value={p.textEn || ''} onChange={(e) => setHero((h) => ({ ...h, pills: h.pills.map((x, ix) => (ix === i ? { ...x, textEn: e.target.value } : x)) }))} />
                      <NepaliInput placeholder="नेपाली" value={p.textNe || ''} onChange={(val) => setHero((h) => ({ ...h, pills: h.pills.map((x, ix) => (ix === i ? { ...x, textNe: val } : x)) }))} />
                      <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => setHero((h) => ({ ...h, pills: h.pills.filter((_, ix) => ix !== i) }))}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="gss-cpanel-card adm-card">
              <div className="adm-card-head">
                <h3>Stats Bar ({(hero.stats || []).length})</h3>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setHero((h) => ({ ...h, stats: [...(h.stats || []), { value: '', labelEn: '', labelNe: '' }] }))}>+ Add Stat</button>
              </div>
              <div className="adm-stack" style={{ gap: 8 }}>
                {(hero.stats || []).map((s, i) => (
                  <div key={i} className="adm-repeat-card" style={{ padding: 10 }}>
                    <div className="adm-kpi-row-grid" style={{ gridTemplateColumns: '86px 1fr 1fr auto' }}>
                      <input className="gss-input" placeholder="20+" value={s.value || ''} onChange={(e) => setHero((h) => ({ ...h, stats: h.stats.map((x, ix) => (ix === i ? { ...x, value: e.target.value } : x)) }))} />
                      <input className="gss-input" placeholder="Label EN" value={s.labelEn || ''} onChange={(e) => setHero((h) => ({ ...h, stats: h.stats.map((x, ix) => (ix === i ? { ...x, labelEn: e.target.value } : x)) }))} />
                      <NepaliInput placeholder="लेबल NE" value={s.labelNe || ''} onChange={(val) => setHero((h) => ({ ...h, stats: h.stats.map((x, ix) => (ix === i ? { ...x, labelNe: val } : x)) }))} />
                      <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => setHero((h) => ({ ...h, stats: h.stats.filter((_, ix) => ix !== i) }))}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 2. ABOUT & HERITAGE */}
      {tab === 'about' && (
        <div className="adm-stack">
          <section className="gss-cpanel-card adm-card adm-stack" style={{ gap: 14 }}>
            <div className="adm-lang-grid">
              <label className="gss-field"><span>Eyebrow (EN)</span><input className="gss-input" value={about.eyebrowEn || ''} onChange={(e) => setAbout((a) => ({ ...a, eyebrowEn: e.target.value }))} /></label>
              <label className="gss-field"><span>सानो शीर्षक (NE)</span><NepaliInput value={about.eyebrowNe || ''} onChange={(val) => setAbout((a) => ({ ...a, eyebrowNe: val }))} /></label>
              <label className="gss-field"><span>Heading (EN)</span><input className="gss-input" value={about.headingEn || ''} onChange={(e) => setAbout((a) => ({ ...a, headingEn: e.target.value }))} /></label>
              <label className="gss-field"><span>शीर्षक (NE)</span><NepaliInput value={about.headingNe || ''} onChange={(val) => setAbout((a) => ({ ...a, headingNe: val }))} /></label>
              <label className="gss-field"><span>Registration Office (EN)</span><input className="gss-input" value={about.registrationOfficeEn || ''} onChange={(e) => setAbout((a) => ({ ...a, registrationOfficeEn: e.target.value }))} /></label>
              <label className="gss-field"><span>दर्ता कार्यालय (NE)</span><NepaliInput value={about.registrationOfficeNe || ''} onChange={(val) => setAbout((a) => ({ ...a, registrationOfficeNe: val }))} /></label>
              <label className="gss-field"><span>Registration Date (EN)</span><input className="gss-input" value={about.registrationDateEn || ''} onChange={(e) => setAbout((a) => ({ ...a, registrationDateEn: e.target.value }))} /></label>
              <label className="gss-field"><span>दर्ता मिति (NE)</span><NepaliInput value={about.registrationDateNe || ''} onChange={(val) => setAbout((a) => ({ ...a, registrationDateNe: val }))} /></label>
            </div>
            <div className="adm-split-2">
              <div className="adm-repeat-card" style={{ background: '#fff' }}>
                <div className="adm-section-thumb">{about.photo1 ? <img src={about.photo1} alt="Main" /> : <span>Photo 1</span>}</div>
                <ImageUploader label="Upload Main Photo" value={about.photo1} onUpload={(file) => wvm.uploadImage(file)} onUploaded={(url) => setAbout((a) => ({ ...a, photo1: url }))} />
              </div>
              <div className="adm-repeat-card" style={{ background: '#fff' }}>
                <div className="adm-section-thumb">{about.photo2 ? <img src={about.photo2} alt="Overlay" /> : <span>Photo 2</span>}</div>
                <ImageUploader label="Upload Overlay Photo" value={about.photo2} onUpload={(file) => wvm.uploadImage(file)} onUploaded={(url) => setAbout((a) => ({ ...a, photo2: url }))} />
              </div>
            </div>
          </section>

          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <h3>About Paragraphs ({(about.paragraphs || []).length})</h3>
              <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setAbout((a) => ({ ...a, paragraphs: [...(a.paragraphs || []), { en: '', ne: '' }] }))}>+ Add Paragraph</button>
            </div>
            <div className="adm-stack" style={{ gap: 10 }}>
              {(about.paragraphs || []).map((p, i) => (
                <div key={i} className="adm-repeat-card">
                  <div className="adm-repeat-head">
                    <span className="adm-index-badge">Paragraph #{i + 1}</span>
                    <div className="adm-inline-actions">
                      <button type="button" className="adm-icon-btn" disabled={i === 0} onClick={() => setAbout((a) => ({ ...a, paragraphs: moveItem(a.paragraphs, i, -1) }))}>↑</button>
                      <button type="button" className="adm-icon-btn" disabled={i === about.paragraphs.length - 1} onClick={() => setAbout((a) => ({ ...a, paragraphs: moveItem(a.paragraphs, i, 1) }))}>↓</button>
                      <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => setAbout((a) => ({ ...a, paragraphs: a.paragraphs.filter((_, ix) => ix !== i) }))}>Delete</button>
                    </div>
                  </div>
                  <div className="adm-lang-grid">
                    <div className="gss-field">
                      <span>English Paragraph (Rich Text)</span>
                      <RichTextEditor
                        key={`about-p-en-${i}`}
                        value={p.en || ''}
                        minHeight={140}
                        placeholder="Write English paragraph..."
                        onChange={(html) => setAbout((a) => ({ ...a, paragraphs: a.paragraphs.map((x, ix) => (ix === i ? { ...x, en: html } : x)) }))}
                      />
                    </div>
                    <div className="gss-field">
                      <span>नेपाली अनुच्छेद (Rich Text)</span>
                      <RichTextEditor
                        key={`about-p-ne-${i}`}
                        nepali
                        value={p.ne || ''}
                        minHeight={140}
                        placeholder="नेपाली अनुच्छेद लेख्नुहोस्..."
                        onChange={(html) => setAbout((a) => ({ ...a, paragraphs: a.paragraphs.map((x, ix) => (ix === i ? { ...x, ne: html } : x)) }))}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <h3>Heritage Highlights ({(about.cards || []).length})</h3>
              <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setAbout((a) => ({ ...a, cards: [...(a.cards || []), { icon: '✓', titleEn: '', titleNe: '', descEn: '', descNe: '' }] }))}>+ Add Highlight</button>
            </div>
            <div className="adm-cred-grid">
              {(about.cards || []).map((c, i) => (
                <div key={i} className="adm-repeat-card adm-stack" style={{ gap: 8 }}>
                  <div className="adm-repeat-head" style={{ marginBottom: 0 }}>
                    <span className="adm-index-badge">#{i + 1}</span>
                    <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => setAbout((a) => ({ ...a, cards: a.cards.filter((_, ix) => ix !== i) }))}>Delete</button>
                  </div>
                  <input className="gss-input" placeholder="Title (EN)" value={c.titleEn || ''} onChange={(e) => setAbout((a) => ({ ...a, cards: a.cards.map((x, ix) => (ix === i ? { ...x, titleEn: e.target.value } : x)) }))} />
                  <NepaliInput placeholder="शीर्षक (NE)" value={c.titleNe || ''} onChange={(val) => setAbout((a) => ({ ...a, cards: a.cards.map((x, ix) => (ix === i ? { ...x, titleNe: val } : x)) }))} />
                  <input className="gss-input" placeholder="Description (EN)" value={c.descEn || ''} onChange={(e) => setAbout((a) => ({ ...a, cards: a.cards.map((x, ix) => (ix === i ? { ...x, descEn: e.target.value } : x)) }))} />
                  <NepaliInput placeholder="विवरण (NE)" value={c.descNe || ''} onChange={(val) => setAbout((a) => ({ ...a, cards: a.cards.map((x, ix) => (ix === i ? { ...x, descNe: val } : x)) }))} />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 3. TRADING SERVICES — CLEAN BLOG-STYLE CARD GRID */}
      {tab === 'services' && (
        <div className="adm-cms-card-grid">
          {services.map((svc, i) => (
            <article key={svc.id || i} className="adm-cms-card">
              <div className="adm-cms-card-body">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 22 }}>{svc.icon}</span>
                  <span className="adm-index-badge">#{i + 1}</span>
                </div>
                <strong>{svc.titleEn || 'Untitled Service'}</strong>
                {svc.titleNe && <span className="adm-cms-card-ne">{svc.titleNe}</span>}
                <span className="adm-cms-card-sub">{String(svc.descEn || svc.descNe || '').replace(/<[^>]+>/g, ' ').trim()}</span>
              </div>
              <div className="adm-cms-card-foot">
                <div className="adm-inline-actions" style={{ gap: 4 }}>
                  <button type="button" className="adm-icon-btn" disabled={i === 0 || saving} onClick={() => persistKey('services', moveItem(services, i, -1), 'Service order')}>↑</button>
                  <button type="button" className="adm-icon-btn" disabled={i === services.length - 1 || saving} onClick={() => persistKey('services', moveItem(services, i, 1), 'Service order')}>↓</button>
                </div>
                <div className="adm-inline-actions" style={{ gap: 6 }}>
                  <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setSvcEditor({ isNew: false, data: { ...svc } })}>✎ Edit</button>
                  <button
                    type="button"
                    className="gss-btn gss-btn--danger gss-btn--sm"
                    disabled={saving}
                    onClick={() => {
                      if (!window.confirm(`Delete "${svc.titleEn || svc.titleNe}"?`)) return;
                      persistKey('services', services.filter((x) => x.id !== svc.id), 'Service deleted');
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

      {/* 4. SALYANI TIMUR SPECIALTY */}
      {tab === 'specialty' && (
        <div className="adm-stack">
          <section className="gss-cpanel-card adm-card">
            <div className="adm-lang-grid" style={{ marginBottom: 14 }}>
              <label className="gss-field"><span>Eyebrow (EN)</span><input className="gss-input" value={specialty.eyebrowEn || ''} onChange={(e) => setSpecialty((s) => ({ ...s, eyebrowEn: e.target.value }))} /></label>
              <label className="gss-field"><span>सानो शीर्षक (NE)</span><NepaliInput value={specialty.eyebrowNe || ''} onChange={(val) => setSpecialty((s) => ({ ...s, eyebrowNe: val }))} /></label>
              <label className="gss-field"><span>Heading (EN)</span><input className="gss-input" value={specialty.headingEn || ''} onChange={(e) => setSpecialty((s) => ({ ...s, headingEn: e.target.value }))} /></label>
              <label className="gss-field"><span>शीर्षक (NE)</span><NepaliInput value={specialty.headingNe || ''} onChange={(val) => setSpecialty((s) => ({ ...s, headingNe: val }))} /></label>
            </div>
            <div className="adm-lang-grid">
              <div className="gss-field">
                <span>Description (EN — Font, Size, Bold, Spacing, Margin, Color)</span>
                <RichTextEditor
                  key="spec-desc-en"
                  value={specialty.descEn || ''}
                  minHeight={150}
                  placeholder="Write Timur Specialty description in English..."
                  onChange={(html) => setSpecialty((s) => ({ ...s, descEn: html }))}
                />
              </div>
              <div className="gss-field">
                <span>विवरण (नेपाली — Font, Size, Bold, Spacing, Margin, Color)</span>
                <RichTextEditor
                  key="spec-desc-ne"
                  nepali
                  value={specialty.descNe || ''}
                  minHeight={150}
                  placeholder="टिमुर विशेषता विवरण नेपालीमा लेख्नुहोस्..."
                  onChange={(html) => setSpecialty((s) => ({ ...s, descNe: html }))}
                />
              </div>
            </div>
          </section>

          <section className="gss-cpanel-card adm-card">
            <h3 style={{ margin: '0 0 12px', color: '#003371' }}>Highlight Stats ({(specialty.stats || []).length})</h3>
            <div className="adm-stack" style={{ gap: 8 }}>
              {(specialty.stats || []).map((st, i) => (
                <div key={i} className="adm-repeat-card" style={{ padding: 10 }}>
                  <div className="adm-kpi-row-grid">
                    <input className="gss-input" placeholder="2062 B.S." value={st.value || ''} onChange={(e) => setSpecialty((s) => ({ ...s, stats: s.stats.map((x, ix) => (ix === i ? { ...x, value: e.target.value } : x)) }))} />
                    <input className="gss-input" placeholder="Label EN" value={st.labelEn || ''} onChange={(e) => setSpecialty((s) => ({ ...s, stats: s.stats.map((x, ix) => (ix === i ? { ...x, labelEn: e.target.value } : x)) }))} />
                    <NepaliInput placeholder="लेबल NE" value={st.labelNe || ''} onChange={(val) => setSpecialty((s) => ({ ...s, stats: s.stats.map((x, ix) => (ix === i ? { ...x, labelNe: val } : x)) }))} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="gss-cpanel-card adm-card">
            <h3 style={{ margin: '0 0 12px', color: '#003371' }}>Feature Glass Cards ({(specialty.cards || []).length})</h3>
            <div className="adm-cred-grid">
              {(specialty.cards || []).map((c, i) => (
                <div key={i} className="adm-repeat-card adm-stack" style={{ gap: 8 }}>
                  <div className="adm-kpi-row-grid" style={{ gridTemplateColumns: '64px 1fr 1fr' }}>
                    <input className="gss-input" value={c.icon || ''} onChange={(e) => setSpecialty((s) => ({ ...s, cards: s.cards.map((x, ix) => (ix === i ? { ...x, icon: e.target.value } : x)) }))} />
                    <input className="gss-input" placeholder="Title EN" value={c.titleEn || ''} onChange={(e) => setSpecialty((s) => ({ ...s, cards: s.cards.map((x, ix) => (ix === i ? { ...x, titleEn: e.target.value } : x)) }))} />
                    <NepaliInput placeholder="शीर्षक NE" value={c.titleNe || ''} onChange={(val) => setSpecialty((s) => ({ ...s, cards: s.cards.map((x, ix) => (ix === i ? { ...x, titleNe: val } : x)) }))} />
                  </div>
                  <textarea rows={2} className="gss-textarea" placeholder="Description EN" value={c.descEn || ''} onChange={(e) => setSpecialty((s) => ({ ...s, cards: s.cards.map((x, ix) => (ix === i ? { ...x, descEn: e.target.value } : x)) }))} />
                  <textarea rows={2} className="gss-textarea" placeholder="विवरण NE" value={c.descNe || ''} onChange={(e) => setSpecialty((s) => ({ ...s, cards: s.cards.map((x, ix) => (ix === i ? { ...x, descNe: e.target.value } : x)) }))} />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
