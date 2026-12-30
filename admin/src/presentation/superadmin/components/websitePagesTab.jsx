import React, { useEffect, useState } from 'react';
import AppConstants from '../../../core/constants/appConstants.jsx';
import { PUBLIC_SITE_URL } from '../../routes/appRoutes.jsx';
import ImageUploader from './imageUploader.jsx';
import NepaliInput from './nepaliInput.jsx';

const moveItem = (arr, index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const next = [...arr];
  const [picked] = next.splice(index, 1);
  next.splice(target, 0, picked);
  return next;
};

async function pagesReq(path, options = {}) {
  const token = window.localStorage.getItem(AppConstants.tokenKey) || window.localStorage.getItem('token') || '';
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

const ABOUT_SUBTABS = [
  { id: 'introduction', label: 'परिचय (Introduction)', href: '/about-us/introduction' },
  { id: 'history', label: 'हाम्रो इतिहास (History)', href: '/about-us/history' },
  { id: 'missionVision', label: 'मिशन र दृष्टि (Mission & Vision)', href: '/about-us/mission-vision' },
];

const FACILITY_SUBTABS = [
  { id: 'daily-agricultural-supplies', label: 'दैनिक तथा कृषि सामग्री', href: '/facilities/daily-agricultural-supplies' },
  { id: 'herb-collection', label: 'जडीबुटी संकलन', href: '/facilities/herb-collection' },
  { id: 'timur-trade', label: 'टिमुर व्यापार', href: '/facilities/timur-trade' },
  { id: 'wholesale-transport', label: 'थोक तथा ढुवानी', href: '/facilities/wholesale-transport' },
];

export function WebsitePagesTab({ mode = 'about', wvm, showToast, onOpenOwnerTab }) {
  const [pages, setPages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [subTab, setSubTab] = useState(
    mode === 'facilities' ? 'daily-agricultural-supplies' : 'introduction',
  );

  useEffect(() => {
    setSubTab(mode === 'facilities' ? 'daily-agricultural-supplies' : 'introduction');
  }, [mode]);

  const loadPages = async () => {
    setLoading(true);
    try {
      const json = await pagesReq('/api/website/sections');
      setPages(json.data?.pages || {});
    } catch (err) {
      showToast(err.message || 'Could not load website pages', 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const savePages = async (nextPages, label = 'Page content') => {
    setSaving(true);
    try {
      const res = await pagesReq('/api/website/sections/pages', {
        method: 'PUT',
        body: JSON.stringify({ value: nextPages }),
      });
      setPages(res.data || nextPages);
      showToast(`${label} saved & live on the website!`, 'ok');
    } catch (err) {
      showToast(err.message || 'Failed to save page content', 'err');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !pages) {
    return (
      <div className="gss-cpanel-card">
        <p className="gss-muted" style={{ margin: 0 }}>Loading page content...</p>
      </div>
    );
  }

  // ── ABOUT US PAGES (Introduction · History · Mission & Vision) ───────────
  if (mode === 'about') {
    const activeMeta = ABOUT_SUBTABS.find((t) => t.id === subTab) || ABOUT_SUBTABS[0];
    const intro = pages.introduction || {};
    const hist = pages.history || {};
    const mv = pages.missionVision || {};

    const patchSection = (sectionKey, patch) => {
      setPages((prev) => ({
        ...prev,
        [sectionKey]: { ...(prev[sectionKey] || {}), ...patch },
      }));
    };

    return (
      <div className="adm-tab-shell">
        <div className="adm-editor-bar">
          <div>
            <h2>हाम्रो बारेमा (About Us Pages)</h2>
            <p>Edit Introduction, History, and Mission &amp; Vision — or jump straight to Proprietor &amp; Staff.</p>
          </div>
          <div className="adm-inline-actions">
            {onOpenOwnerTab && (
              <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={onOpenOwnerTab}>
                👤 प्रोप्राइटर र टोली →
              </button>
            )}
            <a href={`${PUBLIC_SITE_URL}${activeMeta.href}`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">
              View Live ↗
            </a>
            <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving} onClick={() => savePages(pages, activeMeta.label)}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          </div>
        </div>

        <div className="adm-subtabs" role="tablist">
          {ABOUT_SUBTABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={subTab === t.id} className={subTab === t.id ? 'is-active' : ''} onClick={() => setSubTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {subTab === 'introduction' && (
          <div className="adm-stack">
            <section className="gss-cpanel-card adm-card adm-stack" style={{ gap: 14 }}>
              <h3 style={{ margin: 0, color: '#003371' }}>परिचय (/about-us/introduction)</h3>
              <div className="adm-lang-grid">
                <label className="gss-field"><span>Hero Title (EN)</span><input className="gss-input" value={intro.heroTitleEn || ''} onChange={(e) => patchSection('introduction', { heroTitleEn: e.target.value })} /></label>
                <label className="gss-field"><span>शीर्षक (नेपाली)</span><NepaliInput value={intro.heroTitleNe || ''} onChange={(v) => patchSection('introduction', { heroTitleNe: v })} /></label>
                <label className="gss-field"><span>Hero Subtitle (EN)</span><input className="gss-input" value={intro.heroSubEn || ''} onChange={(e) => patchSection('introduction', { heroSubEn: e.target.value })} /></label>
                <label className="gss-field"><span>उपशीर्षक (नेपाली)</span><NepaliInput value={intro.heroSubNe || ''} onChange={(v) => patchSection('introduction', { heroSubNe: v })} /></label>
                <label className="gss-field"><span>Section Heading (EN)</span><input className="gss-input" value={intro.headingEn || ''} onChange={(e) => patchSection('introduction', { headingEn: e.target.value })} /></label>
                <label className="gss-field"><span>खण्ड शीर्षक (नेपाली)</span><NepaliInput value={intro.headingNe || ''} onChange={(v) => patchSection('introduction', { headingNe: v })} /></label>
                <label className="gss-field"><span>Lead Quote (EN)</span><textarea rows={2} className="gss-textarea" value={intro.leadEn || ''} onChange={(e) => patchSection('introduction', { leadEn: e.target.value })} /></label>
                <label className="gss-field"><span>मुख्य उद्धरण (नेपाली)</span><textarea rows={2} className="gss-textarea" value={intro.leadNe || ''} onChange={(e) => patchSection('introduction', { leadNe: e.target.value })} /></label>
                <label className="gss-field"><span>Paragraph 1 (EN)</span><textarea rows={3} className="gss-textarea" value={intro.p1En || ''} onChange={(e) => patchSection('introduction', { p1En: e.target.value })} /></label>
                <label className="gss-field"><span>अनुच्छेद १ (नेपाली)</span><textarea rows={3} className="gss-textarea" value={intro.p1Ne || ''} onChange={(e) => patchSection('introduction', { p1Ne: e.target.value })} /></label>
                <label className="gss-field"><span>Paragraph 2 (EN)</span><textarea rows={3} className="gss-textarea" value={intro.p2En || ''} onChange={(e) => patchSection('introduction', { p2En: e.target.value })} /></label>
                <label className="gss-field"><span>अनुच्छेद २ (नेपाली)</span><textarea rows={3} className="gss-textarea" value={intro.p2Ne || ''} onChange={(e) => patchSection('introduction', { p2Ne: e.target.value })} /></label>
              </div>
              <div className="adm-split-2">
                <div className="adm-section-thumb" style={{ margin: 0 }}>
                  {intro.img ? <img src={intro.img} alt="Introduction" /> : <span>No photo</span>}
                </div>
                <div className="adm-stack" style={{ gap: 10 }}>
                  <ImageUploader label="Upload Location Photo" value={intro.img} onUpload={(file) => wvm.uploadImage(file)} onUploaded={(url) => patchSection('introduction', { img: url })} />
                  <label className="gss-field"><span>Or Image URL</span><input className="gss-input" value={intro.img || ''} onChange={(e) => patchSection('introduction', { img: e.target.value })} /></label>
                </div>
              </div>
            </section>

            <section className="gss-cpanel-card adm-card">
              <div className="adm-card-head">
                <h3>Core Offering Cards ({(intro.cards || []).length})</h3>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => patchSection('introduction', { cards: [...(intro.cards || []), { icon: '🌿', href: '/shop', ne: '', en: '', subNe: '', subEn: '' }] })}>+ Add Card</button>
              </div>
              <div className="adm-cred-grid">
                {(intro.cards || []).map((c, i) => (
                  <div key={i} className="adm-repeat-card adm-stack" style={{ gap: 8 }}>
                    <div className="adm-repeat-head" style={{ marginBottom: 0 }}>
                      <span className="adm-index-badge">#{i + 1}</span>
                      <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => patchSection('introduction', { cards: intro.cards.filter((_, ix) => ix !== i) })}>Delete</button>
                    </div>
                    <div className="adm-kpi-row-grid" style={{ gridTemplateColumns: '64px 1fr' }}>
                      <input className="gss-input" value={c.icon || ''} onChange={(e) => patchSection('introduction', { cards: intro.cards.map((x, ix) => (ix === i ? { ...x, icon: e.target.value } : x)) })} />
                      <input className="gss-input" placeholder="/facilities/..." value={c.href || ''} onChange={(e) => patchSection('introduction', { cards: intro.cards.map((x, ix) => (ix === i ? { ...x, href: e.target.value } : x)) })} />
                    </div>
                    <input className="gss-input" placeholder="Title (EN)" value={c.en || ''} onChange={(e) => patchSection('introduction', { cards: intro.cards.map((x, ix) => (ix === i ? { ...x, en: e.target.value } : x)) })} />
                    <NepaliInput placeholder="शीर्षक (नेपाली)" value={c.ne || ''} onChange={(v) => patchSection('introduction', { cards: intro.cards.map((x, ix) => (ix === i ? { ...x, ne: v } : x)) })} />
                    <input className="gss-input" placeholder="Subtitle (EN)" value={c.subEn || ''} onChange={(e) => patchSection('introduction', { cards: intro.cards.map((x, ix) => (ix === i ? { ...x, subEn: e.target.value } : x)) })} />
                    <NepaliInput placeholder="उपशीर्षक (नेपाली)" value={c.subNe || ''} onChange={(v) => patchSection('introduction', { cards: intro.cards.map((x, ix) => (ix === i ? { ...x, subNe: v } : x)) })} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {subTab === 'history' && (
          <div className="adm-stack">
            <section className="gss-cpanel-card adm-card adm-stack" style={{ gap: 14 }}>
              <h3 style={{ margin: 0, color: '#003371' }}>हाम्रो इतिहास (/about-us/history)</h3>
              <div className="adm-lang-grid">
                <label className="gss-field"><span>Hero Title (EN)</span><input className="gss-input" value={hist.heroTitleEn || ''} onChange={(e) => patchSection('history', { heroTitleEn: e.target.value })} /></label>
                <label className="gss-field"><span>शीर्षक (नेपाली)</span><NepaliInput value={hist.heroTitleNe || ''} onChange={(v) => patchSection('history', { heroTitleNe: v })} /></label>
                <label className="gss-field"><span>Hero Subtitle (EN)</span><input className="gss-input" value={hist.heroSubEn || ''} onChange={(e) => patchSection('history', { heroSubEn: e.target.value })} /></label>
                <label className="gss-field"><span>उपशीर्षक (नेपाली)</span><NepaliInput value={hist.heroSubNe || ''} onChange={(v) => patchSection('history', { heroSubNe: v })} /></label>
                <label className="gss-field"><span>Badge Year (B.S.)</span><input className="gss-input" value={hist.badgeYear || '2062'} onChange={(e) => patchSection('history', { badgeYear: e.target.value })} /></label>
                <label className="gss-field"><span>Hub Photo URL</span><input className="gss-input" value={hist.img || ''} onChange={(e) => patchSection('history', { img: e.target.value })} /></label>
                <label className="gss-field"><span>Lead Quote (EN)</span><textarea rows={2} className="gss-textarea" value={hist.leadEn || ''} onChange={(e) => patchSection('history', { leadEn: e.target.value })} /></label>
                <label className="gss-field"><span>मुख्य वाक्य (नेपाली)</span><textarea rows={2} className="gss-textarea" value={hist.leadNe || ''} onChange={(e) => patchSection('history', { leadNe: e.target.value })} /></label>
              </div>
              <ImageUploader label="Upload History Photo" value={hist.img} onUpload={(file) => wvm.uploadImage(file)} onUploaded={(url) => patchSection('history', { img: url })} />
              <p className="gss-muted" style={{ margin: 0, fontSize: 12.5 }}>
                Note: History body paragraphs sync automatically from <strong>गृहपृष्ठ (Home) → About &amp; Heritage</strong>.
              </p>
            </section>

            <section className="gss-cpanel-card adm-card">
              <div className="adm-card-head">
                <h3>History Timeline Milestones ({(hist.timeline || []).length})</h3>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => patchSection('history', { timeline: [...(hist.timeline || []), { yearNe: '', yearEn: '', titleNe: '', titleEn: '', descNe: '', descEn: '' }] })}>+ Add Milestone</button>
              </div>
              <div className="adm-stack" style={{ gap: 10 }}>
                {(hist.timeline || []).map((m, i) => (
                  <div key={i} className="adm-repeat-card adm-stack" style={{ gap: 8 }}>
                    <div className="adm-repeat-head" style={{ marginBottom: 0 }}>
                      <span className="adm-index-badge">#{i + 1}</span>
                      <div className="adm-inline-actions">
                        <button type="button" className="adm-icon-btn" disabled={i === 0} onClick={() => patchSection('history', { timeline: moveItem(hist.timeline, i, -1) })}>↑</button>
                        <button type="button" className="adm-icon-btn" disabled={i === hist.timeline.length - 1} onClick={() => patchSection('history', { timeline: moveItem(hist.timeline, i, 1) })}>↓</button>
                        <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => patchSection('history', { timeline: hist.timeline.filter((_, ix) => ix !== i) })}>Delete</button>
                      </div>
                    </div>
                    <div className="adm-lang-grid">
                      <input className="gss-input" placeholder="Year EN (2005 A.D.)" value={m.yearEn || ''} onChange={(e) => patchSection('history', { timeline: hist.timeline.map((x, ix) => (ix === i ? { ...x, yearEn: e.target.value } : x)) })} />
                      <NepaliInput placeholder="वर्ष (वि.सं. २०६२)" value={m.yearNe || ''} onChange={(v) => patchSection('history', { timeline: hist.timeline.map((x, ix) => (ix === i ? { ...x, yearNe: v } : x)) })} />
                      <input className="gss-input" placeholder="Title (EN)" value={m.titleEn || ''} onChange={(e) => patchSection('history', { timeline: hist.timeline.map((x, ix) => (ix === i ? { ...x, titleEn: e.target.value } : x)) })} />
                      <NepaliInput placeholder="शीर्षक (नेपाली)" value={m.titleNe || ''} onChange={(v) => patchSection('history', { timeline: hist.timeline.map((x, ix) => (ix === i ? { ...x, titleNe: v } : x)) })} />
                      <textarea rows={2} className="gss-textarea" placeholder="Description (EN)" value={m.descEn || ''} onChange={(e) => patchSection('history', { timeline: hist.timeline.map((x, ix) => (ix === i ? { ...x, descEn: e.target.value } : x)) })} />
                      <textarea rows={2} className="gss-textarea" placeholder="विवरण (नेपाली)" value={m.descNe || ''} onChange={(e) => patchSection('history', { timeline: hist.timeline.map((x, ix) => (ix === i ? { ...x, descNe: e.target.value } : x)) })} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {subTab === 'missionVision' && (
          <div className="adm-stack">
            <section className="gss-cpanel-card adm-card adm-stack" style={{ gap: 14 }}>
              <h3 style={{ margin: 0, color: '#003371' }}>मिशन र दृष्टि (/about-us/mission-vision)</h3>
              <div className="adm-lang-grid">
                <label className="gss-field"><span>Hero Title (EN)</span><input className="gss-input" value={mv.heroTitleEn || ''} onChange={(e) => patchSection('missionVision', { heroTitleEn: e.target.value })} /></label>
                <label className="gss-field"><span>शीर्षक (नेपाली)</span><NepaliInput value={mv.heroTitleNe || ''} onChange={(v) => patchSection('missionVision', { heroTitleNe: v })} /></label>
                <label className="gss-field"><span>Lead Quote (EN)</span><textarea rows={2} className="gss-textarea" value={mv.leadEn || ''} onChange={(e) => patchSection('missionVision', { leadEn: e.target.value })} /></label>
                <label className="gss-field"><span>मुख्य उद्धरण (नेपाली)</span><textarea rows={2} className="gss-textarea" value={mv.leadNe || ''} onChange={(e) => patchSection('missionVision', { leadNe: e.target.value })} /></label>
              </div>
            </section>

            <section className="gss-cpanel-card adm-card">
              <h3 style={{ margin: '0 0 12px', color: '#003371' }}>Goal, Vision &amp; Mission Cards ({(mv.pillars || []).length})</h3>
              <div className="adm-cred-grid">
                {(mv.pillars || []).map((p, i) => (
                  <div key={i} className="adm-repeat-card adm-stack" style={{ gap: 8 }}>
                    <div className="adm-kpi-row-grid" style={{ gridTemplateColumns: '64px 1fr' }}>
                      <input className="gss-input" value={p.icon || ''} onChange={(e) => patchSection('missionVision', { pillars: mv.pillars.map((x, ix) => (ix === i ? { ...x, icon: e.target.value } : x)) })} />
                      <input className="gss-input" placeholder="Title (EN)" value={p.titleEn || ''} onChange={(e) => patchSection('missionVision', { pillars: mv.pillars.map((x, ix) => (ix === i ? { ...x, titleEn: e.target.value } : x)) })} />
                    </div>
                    <NepaliInput placeholder="शीर्षक (नेपाली)" value={p.titleNe || ''} onChange={(v) => patchSection('missionVision', { pillars: mv.pillars.map((x, ix) => (ix === i ? { ...x, titleNe: v } : x)) })} />
                    <textarea rows={2} className="gss-textarea" placeholder="Description (EN)" value={p.textEn || ''} onChange={(e) => patchSection('missionVision', { pillars: mv.pillars.map((x, ix) => (ix === i ? { ...x, textEn: e.target.value } : x)) })} />
                    <textarea rows={2} className="gss-textarea" placeholder="विवरण (नेपाली)" value={p.textNe || ''} onChange={(e) => patchSection('missionVision', { pillars: mv.pillars.map((x, ix) => (ix === i ? { ...x, textNe: e.target.value } : x)) })} />
                  </div>
                ))}
              </div>
            </section>

            <section className="gss-cpanel-card adm-card">
              <div className="adm-card-head">
                <h3>Core Values ({(mv.values || []).length})</h3>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => patchSection('missionVision', { values: [...(mv.values || []), { titleNe: '', titleEn: '', subNe: '', subEn: '' }] })}>+ Add Value</button>
              </div>
              <div className="adm-cred-grid">
                {(mv.values || []).map((v, i) => (
                  <div key={i} className="adm-repeat-card adm-stack" style={{ gap: 8 }}>
                    <div className="adm-repeat-head" style={{ marginBottom: 0 }}>
                      <span className="adm-index-badge">#{i + 1}</span>
                      <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => patchSection('missionVision', { values: mv.values.filter((_, ix) => ix !== i) })}>Delete</button>
                    </div>
                    <input className="gss-input" placeholder="Title (EN)" value={v.titleEn || ''} onChange={(e) => patchSection('missionVision', { values: mv.values.map((x, ix) => (ix === i ? { ...x, titleEn: e.target.value } : x)) })} />
                    <NepaliInput placeholder="शीर्षक (नेपाली)" value={v.titleNe || ''} onChange={(val) => patchSection('missionVision', { values: mv.values.map((x, ix) => (ix === i ? { ...x, titleNe: val } : x)) })} />
                    <input className="gss-input" placeholder="Subtitle (EN)" value={v.subEn || ''} onChange={(e) => patchSection('missionVision', { values: mv.values.map((x, ix) => (ix === i ? { ...x, subEn: e.target.value } : x)) })} />
                    <NepaliInput placeholder="उपशीर्षक (नेपाली)" value={v.subNe || ''} onChange={(val) => patchSection('missionVision', { values: mv.values.map((x, ix) => (ix === i ? { ...x, subNe: val } : x)) })} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  // ── FACILITIES (4 Sub-pages + Weekly Dispatch Table) ─────────────────────
  if (mode === 'facilities') {
    const activeMeta = FACILITY_SUBTABS.find((t) => t.id === subTab) || FACILITY_SUBTABS[0];
    const facMap = pages.facilities || {};
    const cur = facMap[subTab] || {};
    const patchFac = (patch) => {
      setPages((prev) => ({
        ...prev,
        facilities: {
          ...(prev.facilities || {}),
          [subTab]: { ...((prev.facilities || {})[subTab] || {}), ...patch },
        },
      }));
    };

    return (
      <div className="adm-tab-shell">
        <div className="adm-editor-bar">
          <div>
            <h2>सुविधाहरू (Facilities Pages)</h2>
            <p>Edit all 4 facility sub-pages and the Weekly Dispatch Schedule live.</p>
          </div>
          <div className="adm-inline-actions">
            <a href={`${PUBLIC_SITE_URL}${activeMeta.href}`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">
              View Live ↗
            </a>
            <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving} onClick={() => savePages(pages, activeMeta.label)}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          </div>
        </div>

        <div className="adm-subtabs" role="tablist">
          {FACILITY_SUBTABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={subTab === t.id} className={subTab === t.id ? 'is-active' : ''} onClick={() => setSubTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <section className="gss-cpanel-card adm-card adm-stack" style={{ gap: 14 }}>
          <h3 style={{ margin: 0, color: '#003371' }}>{activeMeta.label} ({activeMeta.href})</h3>
          <div className="adm-lang-grid">
            <label className="gss-field"><span>Page Title (EN)</span><input className="gss-input" value={cur.titleEn || ''} onChange={(e) => patchFac({ titleEn: e.target.value })} /></label>
            <label className="gss-field"><span>पृष्ठ शीर्षक (नेपाली)</span><NepaliInput value={cur.titleNe || ''} onChange={(v) => patchFac({ titleNe: v })} /></label>
            <label className="gss-field"><span>Description (EN)</span><textarea rows={3} className="gss-textarea" value={cur.subEn || ''} onChange={(e) => patchFac({ subEn: e.target.value })} /></label>
            <label className="gss-field"><span>विवरण (नेपाली)</span><textarea rows={3} className="gss-textarea" value={cur.subNe || ''} onChange={(e) => patchFac({ subNe: e.target.value })} /></label>
          </div>
          <div className="adm-split-2">
            <div className="adm-section-thumb" style={{ margin: 0 }}>
              {cur.img ? <img src={cur.img} alt={cur.titleEn || 'Facility'} /> : <span>No photo</span>}
            </div>
            <div className="adm-stack" style={{ gap: 10 }}>
              <ImageUploader label="Upload Facility Photo" value={cur.img} onUpload={(file) => wvm.uploadImage(file)} onUploaded={(url) => patchFac({ img: url })} />
              <label className="gss-field"><span>Or Image URL</span><input className="gss-input" value={cur.img || ''} onChange={(e) => patchFac({ img: e.target.value })} /></label>
            </div>
          </div>
        </section>

        {subTab === 'wholesale-transport' && (
          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <h3>Weekly Dispatch Schedule ({(cur.dispatchRows || []).length} Routes)</h3>
              <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => patchFac({ dispatchRows: [...(cur.dispatchRows || []), { dest: '', days: '', lead: '', min: '' }] })}>
                + Add Route
              </button>
            </div>
            <div className="adm-stack" style={{ gap: 8 }}>
              {(cur.dispatchRows || []).map((r, i) => (
                <div key={i} className="adm-repeat-card" style={{ padding: 10 }}>
                  <div className="adm-kpi-row-grid" style={{ gridTemplateColumns: '1.6fr 1.2fr 1fr 0.8fr auto' }}>
                    <input className="gss-input" placeholder="Destination" value={r.dest || ''} onChange={(e) => patchFac({ dispatchRows: cur.dispatchRows.map((x, ix) => (ix === i ? { ...x, dest: e.target.value } : x)) })} />
                    <input className="gss-input" placeholder="Dispatch Days" value={r.days || ''} onChange={(e) => patchFac({ dispatchRows: cur.dispatchRows.map((x, ix) => (ix === i ? { ...x, days: e.target.value } : x)) })} />
                    <input className="gss-input" placeholder="Lead Time" value={r.lead || ''} onChange={(e) => patchFac({ dispatchRows: cur.dispatchRows.map((x, ix) => (ix === i ? { ...x, lead: e.target.value } : x)) })} />
                    <input className="gss-input" placeholder="Min Load" value={r.min || ''} onChange={(e) => patchFac({ dispatchRows: cur.dispatchRows.map((x, ix) => (ix === i ? { ...x, min: e.target.value } : x)) })} />
                    <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => patchFac({ dispatchRows: cur.dispatchRows.filter((_, ix) => ix !== i) })}>×</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // ── CAREERS (/careers) ───────────────────────────────────────────────────
  const careers = pages.careers || {};
  const jobs = Array.isArray(careers.jobs) ? careers.jobs : [];
  const patchCareers = (patch) => {
    setPages((prev) => ({
      ...prev,
      careers: { ...(prev.careers || {}), ...patch },
    }));
  };

  return (
    <div className="adm-tab-shell">
      <div className="adm-editor-bar">
        <div>
          <h2>करियर (Careers Page)</h2>
          <p>Manage job openings shown live on <code>/careers</code>. Applications arrive inside Messages.</p>
        </div>
        <div className="adm-inline-actions">
          <a href={`${PUBLIC_SITE_URL}/careers`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">
            View Live ↗
          </a>
          <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => patchCareers({ jobs: [...jobs, { id: `j-${Date.now()}`, title: '', dept: '', type: 'Full-Time', location: 'Bagchaur–9, Salyan', desc: '', active: true }] })}>
            + Add Job Opening
          </button>
          <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving} onClick={() => savePages(pages, 'Careers page')}>
            {saving ? 'Saving...' : '💾 Save & Publish'}
          </button>
        </div>
      </div>

      <section className="gss-cpanel-card adm-card adm-stack" style={{ gap: 14 }}>
        <div className="adm-lang-grid">
          <label className="gss-field"><span>Hero Title (EN)</span><input className="gss-input" value={careers.heroTitleEn || ''} onChange={(e) => patchCareers({ heroTitleEn: e.target.value })} /></label>
          <label className="gss-field"><span>शीर्षक (नेपाली)</span><NepaliInput value={careers.heroTitleNe || ''} onChange={(v) => patchCareers({ heroTitleNe: v })} /></label>
          <label className="gss-field"><span>Hero Subtitle (EN)</span><input className="gss-input" value={careers.heroSubEn || ''} onChange={(e) => patchCareers({ heroSubEn: e.target.value })} /></label>
          <label className="gss-field"><span>उपशीर्षक (नेपाली)</span><NepaliInput value={careers.heroSubNe || ''} onChange={(v) => patchCareers({ heroSubNe: v })} /></label>
        </div>
      </section>

      <div className="adm-stack" style={{ gap: 12 }}>
        {jobs.map((job, i) => (
          <div key={job.id || i} className="gss-cpanel-card adm-card adm-stack" style={{ gap: 10 }}>
            <div className="adm-repeat-head" style={{ marginBottom: 0 }}>
              <div className="adm-inline-actions">
                <span className="adm-index-badge">#{i + 1}</span>
                <strong style={{ color: '#003371' }}>{job.title || 'New Job Opening'}</strong>
              </div>
              <div className="adm-inline-actions">
                <label className="adm-switch-label" style={{ fontSize: 12.5 }}>
                  <input type="checkbox" checked={job.active !== false} onChange={(e) => patchCareers({ jobs: jobs.map((x, ix) => (ix === i ? { ...x, active: e.target.checked } : x)) })} />
                  Published
                </label>
                <button type="button" className="adm-icon-btn" disabled={i === 0} onClick={() => patchCareers({ jobs: moveItem(jobs, i, -1) })}>↑</button>
                <button type="button" className="adm-icon-btn" disabled={i === jobs.length - 1} onClick={() => patchCareers({ jobs: moveItem(jobs, i, 1) })}>↓</button>
                <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => patchCareers({ jobs: jobs.filter((_, ix) => ix !== i) })}>Delete</button>
              </div>
            </div>
            <div className="adm-team-grid">
              <label className="gss-field"><span>Job Title</span><input className="gss-input" value={job.title || ''} onChange={(e) => patchCareers({ jobs: jobs.map((x, ix) => (ix === i ? { ...x, title: e.target.value } : x)) })} /></label>
              <label className="gss-field"><span>Department</span><input className="gss-input" value={job.dept || ''} onChange={(e) => patchCareers({ jobs: jobs.map((x, ix) => (ix === i ? { ...x, dept: e.target.value } : x)) })} /></label>
              <label className="gss-field"><span>Job Type</span><input className="gss-input" value={job.type || ''} onChange={(e) => patchCareers({ jobs: jobs.map((x, ix) => (ix === i ? { ...x, type: e.target.value } : x)) })} /></label>
              <label className="gss-field"><span>Location</span><input className="gss-input" value={job.location || ''} onChange={(e) => patchCareers({ jobs: jobs.map((x, ix) => (ix === i ? { ...x, location: e.target.value } : x)) })} /></label>
            </div>
            <label className="gss-field"><span>Description</span><textarea rows={2} className="gss-textarea" value={job.desc || ''} onChange={(e) => patchCareers({ jobs: jobs.map((x, ix) => (ix === i ? { ...x, desc: e.target.value } : x)) })} /></label>
          </div>
        ))}
      </div>
    </div>
  );
}
