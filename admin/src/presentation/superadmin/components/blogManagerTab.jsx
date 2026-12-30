import React, { useEffect, useState } from 'react';
import AppConstants from '../../../core/constants/appConstants.jsx';
import { PUBLIC_SITE_URL } from '../../routes/appRoutes.jsx';
import RichTextEditor from './richTextEditor.jsx';
import NepaliInput from './nepaliInput.jsx';

const EMPTY_FORM = {
  id: null,
  slug: '',
  cat: 'harvest',
  featured: false,
  studioBg: false,
  published: true,
  sortOrder: 10,
  date: '',
  readTimeNe: '३ मिनेट पढाइ',
  readTimeEn: '3 min read',
  tagNe: '',
  tagEn: '',
  titleNe: '',
  titleEn: '',
  excerptNe: '',
  excerptEn: '',
  captionNe: '',
  captionEn: '',
  img: '/images/timur-fresh-branch.jpg',
  gallery: [],
  bodyNe: '',
  bodyEn: '',
};

const authToken = () =>
  localStorage.getItem(AppConstants.tokenKey) || localStorage.getItem('token') || '';

async function blogReq(path, opts = {}) {
  const res = await fetch(`${AppConstants.baseUrl}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken() ? { Authorization: `Bearer ${authToken()}` } : {}),
      ...(opts.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

async function uploadImageFile(file) {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch(`${AppConstants.baseUrl}/api/website/upload-image`, {
    method: 'POST',
    headers: authToken() ? { Authorization: `Bearer ${authToken()}` } : {},
    body: fd,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Upload failed (${res.status})`);
  const url = String(data.url || '');
  const idx = url.indexOf('/uploads/');
  return idx >= 0 ? url.slice(idx) : url;
}

const card = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 20,
  boxShadow: '0 10px 26px -18px rgba(0,51,113,0.18)',
};

const input = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  fontSize: 13.5,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
};

const label = {
  display: 'block',
  fontSize: 11.5,
  fontWeight: 700,
  color: '#475569',
  marginBottom: 4,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

export function BlogManagerTab({ showToast, navigateTo }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingExtra, setUploadingExtra] = useState(false);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newGalleryCapNe, setNewGalleryCapNe] = useState('');
  const [newGalleryCapEn, setNewGalleryCapEn] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const r = await blogReq('/api/blog?all=1');
      setArticles(r.data || []);
    } catch (e) {
      showToast('err', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openEdit = (a) => {
    setForm({
      id: a.id,
      slug: a.slug,
      cat: a.cat,
      featured: Boolean(a.featured),
      studioBg: Boolean(a.studioBg),
      published: a.published !== false,
      sortOrder: Number(a.sortOrder || 0),
      date: a.date || '',
      readTimeNe: a.readTimeNe || '३ मिनेट पढाइ',
      readTimeEn: a.readTimeEn || '3 min read',
      tagNe: a.tagNe || '',
      tagEn: a.tagEn || '',
      titleNe: a.titleNe || '',
      titleEn: a.titleEn || '',
      excerptNe: a.excerptNe || '',
      excerptEn: a.excerptEn || '',
      captionNe: a.captionNe || '',
      captionEn: a.captionEn || '',
      img: a.img || '',
      gallery: Array.isArray(a.gallery) ? a.gallery : [],
      bodyNe: a.bodyNe || '',
      bodyEn: a.bodyEn || '',
    });
  };

  const quickPatch = async (id, patch, msg) => {
    try {
      await blogReq(`/api/blog/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
      if (msg) showToast('ok', msg);
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const copyShareUrl = (slug) => {
    const shareUrl = `${PUBLIC_SITE_URL}/news-events/${slug}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    showToast(`Copied live link: ${shareUrl}`, 'ok');
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadImageFile(file);
      setForm((f) => ({ ...f, img: url }));
      showToast('ok', 'Cover image uploaded!');
    } catch (err) {
      showToast('err', err.message);
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleExtraUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingExtra(true);
    try {
      const url = await uploadImageFile(file);
      setForm((f) => ({
        ...f,
        gallery: [...(f.gallery || []), { url, captionNe: newGalleryCapNe, captionEn: newGalleryCapEn }],
      }));
      setNewGalleryCapNe('');
      setNewGalleryCapEn('');
      showToast('ok', 'Extra article photo added!');
    } catch (err) {
      showToast('err', err.message);
    } finally {
      setUploadingExtra(false);
      e.target.value = '';
    }
  };

  const addGalleryByUrl = () => {
    if (!newGalleryUrl.trim()) return;
    setForm((f) => ({
      ...f,
      gallery: [...(f.gallery || []), { url: newGalleryUrl.trim(), captionNe: newGalleryCapNe, captionEn: newGalleryCapEn }],
    }));
    setNewGalleryUrl('');
    setNewGalleryCapNe('');
    setNewGalleryCapEn('');
  };

  const removeGalleryItem = (idx) => {
    setForm((f) => ({ ...f, gallery: (f.gallery || []).filter((_, i) => i !== idx) }));
  };

  const saveArticle = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (form.id) {
        await blogReq(`/api/blog/${form.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('News & Event article updated — live on the website!', 'ok');
      } else {
        await blogReq('/api/blog', { method: 'POST', body: JSON.stringify(payload) });
        showToast('New article published to News & Events!', 'ok');
      }
      setForm(null);
      load();
    } catch (err) {
      showToast('err', err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeArticle = async (a) => {
    if (!window.confirm(`Delete "${a.titleEn || a.titleNe}"?`)) return;
    try {
      await blogReq(`/api/blog/${a.id}`, { method: 'DELETE' });
      showToast('ok', 'Article deleted');
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const filtered = articles.filter((a) => {
    if (catFilter !== 'all' && a.cat !== catFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (a.titleNe || '').toLowerCase().includes(q) ||
      (a.titleEn || '').toLowerCase().includes(q) ||
      (a.slug || '').toLowerCase().includes(q)
    );
  });

  // ── Editor Form ───────────────────────────────────────────────────────────
  if (form) {
    return (
      <form onSubmit={saveArticle} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="adm-editor-bar">
          <div>
            <h2>{form.id ? 'Edit News & Event Article' : 'Create News & Event Article'}</h2>
            <p>
              Updates <code>/news-events</code>, <code>/news-events/{form.slug || 'new'}</code>, and Facebook/WhatsApp share cards immediately.
            </p>
          </div>
          <div className="adm-inline-actions">
            {form.slug && (
              <a
                href={`${PUBLIC_SITE_URL}/news-events/${form.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="gss-btn gss-btn--outline gss-btn--sm"
              >
                Live Page ↗
              </a>
            )}
            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => setForm(null)}>
              ← Cancel
            </button>
            <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm" disabled={saving}>
              {saving ? 'Saving...' : '💾 Save & Publish'}
            </button>
          </div>
        </div>

        {/* Cover Photo + Live Social Share Card Preview */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
          <div style={{ ...card, display: 'grid', gap: 12 }}>
            <h3 style={{ margin: 0, color: '#003371', fontSize: 16 }}>Cover Photo</h3>
            <div>
              <span style={label}>Upload from Computer / Phone</span>
              <label className="gss-btn gss-btn--cyan gss-btn--sm" style={{ cursor: 'pointer', display: 'inline-flex' }}>
                {uploadingCover ? 'Uploading...' : '📷 Upload New Photo'}
                <input type="file" accept="image/*" hidden onChange={handleCoverUpload} disabled={uploadingCover} />
              </label>
            </div>
            <div>
              <span style={label}>Or Paste Image URL</span>
              <input style={input} value={form.img} onChange={(e) => setForm({ ...form, img: e.target.value })} placeholder="https://... or /images/..." />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <span style={label}>Caption (NE)</span>
                <NepaliInput value={form.captionNe} onChange={(val) => setForm({ ...form, captionNe: val })} placeholder="फोटो क्याप्सन..." />
              </div>
              <div>
                <span style={label}>Caption (EN)</span>
                <input style={input} value={form.captionEn} onChange={(e) => setForm({ ...form, captionEn: e.target.value })} />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <input type="checkbox" checked={form.studioBg} onChange={(e) => setForm({ ...form, studioBg: e.target.checked })} />
              Studio white cutout background
            </label>
          </div>

          {/* Live Link-Share Card Preview */}
          <div style={{ ...card, background: '#f8fafc' }}>
            <span style={{ ...label, marginBottom: 10 }}>Live Facebook / WhatsApp Share Preview</span>
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
              <div style={{ aspectRatio: '16 / 9', background: '#0f172a', overflow: 'hidden' }}>
                {form.img && (
                  <img src={form.img} alt="Share preview" style={{ width: '100%', height: '100%', objectFit: form.studioBg ? 'contain' : 'cover', display: 'block' }} />
                )}
              </div>
              <div style={{ padding: '10px 14px', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  dhakaltradersandsuppliers.com.np
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0f172a', margin: '3px 0' }}>
                  {form.titleNe || form.titleEn || 'Article Headline'}
                </div>
                <div style={{ fontSize: 12, color: '#475569', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {form.excerptNe || form.excerptEn || 'Short preview description appears here when shared.'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Metadata & Headlines */}
        <div style={{ ...card, display: 'grid', gap: 12 }}>
          <h3 style={{ margin: 0, color: '#003371', fontSize: 16 }}>Headlines &amp; Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            <div>
              <span style={label}>Slug (URL)</span>
              <input style={input} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="bathan-kiwi-farming" />
            </div>
            <div>
              <span style={label}>Category</span>
              <select style={input} value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })}>
                <option value="harvest">Harvest / Crop</option>
                <option value="events">Events</option>
                <option value="notices">Notices</option>
              </select>
            </div>
            <div>
              <span style={label}>Order #</span>
              <input style={input} type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            </div>
            <div>
              <span style={label}>Date Label</span>
              <input style={input} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} placeholder="Dec 29, 2026" />
            </div>
            <div>
              <span style={label}>Tag (NE)</span>
              <NepaliInput value={form.tagNe} onChange={(val) => setForm({ ...form, tagNe: val })} placeholder="विशेष लेख..." />
            </div>
            <div>
              <span style={label}>Tag (EN)</span>
              <input style={input} value={form.tagEn} onChange={(e) => setForm({ ...form, tagEn: e.target.value })} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
            <div>
              <span style={label}>Title (Nepali) *</span>
              <NepaliInput required value={form.titleNe} onChange={(val) => setForm({ ...form, titleNe: val })} placeholder="समाचार शीर्षक नेपालीमा लेख्नुहोस्..." />
            </div>
            <div>
              <span style={label}>Title (English)</span>
              <input style={input} value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
            <div>
              <span style={label}>Short Excerpt (NE)</span>
              <textarea style={input} rows={2} value={form.excerptNe} onChange={(e) => setForm({ ...form, excerptNe: e.target.value })} />
            </div>
            <div>
              <span style={label}>Short Excerpt (EN)</span>
              <textarea style={input} rows={2} value={form.excerptEn} onChange={(e) => setForm({ ...form, excerptEn: e.target.value })} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 700, color: '#003371' }}>
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
              ★ Featured Lead Story on /news-events
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5 }}>
              <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
              Published (visible publicly)
            </label>
          </div>
        </div>

        {/* Full Article Text (Rich Text: Alignment, Size, Color, Lists) */}
        <div style={{ ...card, display: 'grid', gap: 16 }}>
          <h3 style={{ margin: 0, color: '#003371', fontSize: 16 }}>
            Full Article Text <span style={{ fontSize: 12, fontWeight: 500, color: '#64748b' }}>(Use toolbar for Alignment, Size, Color, Bold, Italic &amp; Headings)</span>
          </h3>
          <div>
            <span style={label}>Body (Nepali)</span>
            <RichTextEditor
              key={`ne-${form.id || 'new'}`}
              nepali
              value={form.bodyNe}
              onChange={(html) => setForm((f) => ({ ...f, bodyNe: html }))}
              minHeight={260}
              placeholder="नेपाली लेख यहाँ लेख्नुहोस्..."
            />
          </div>
          <div>
            <span style={label}>Body (English)</span>
            <RichTextEditor
              key={`en-${form.id || 'new'}`}
              value={form.bodyEn}
              onChange={(html) => setForm((f) => ({ ...f, bodyEn: html }))}
              minHeight={200}
              placeholder="Write English article content here..."
            />
          </div>
        </div>

        {/* Extra Photos Inside Article */}
        <div style={{ ...card, display: 'grid', gap: 12 }}>
          <h3 style={{ margin: 0, color: '#003371', fontSize: 16 }}>
            Extra Photos Inside Article ({(form.gallery || []).length})
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, alignItems: 'end' }}>
            <div>
              <span style={label}>Photo URL</span>
              <input style={input} value={newGalleryUrl} onChange={(e) => setNewGalleryUrl(e.target.value)} placeholder="https://... or /images/..." />
            </div>
            <div>
              <span style={label}>Caption (NE)</span>
              <input style={input} value={newGalleryCapNe} onChange={(e) => setNewGalleryCapNe(e.target.value)} />
            </div>
            <div>
              <span style={label}>Caption (EN)</span>
              <input style={input} value={newGalleryCapEn} onChange={(e) => setNewGalleryCapEn(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={addGalleryByUrl}>+ Add URL</button>
              <label className="gss-btn gss-btn--cyan gss-btn--sm" style={{ cursor: 'pointer' }}>
                {uploadingExtra ? 'Uploading...' : '📷 Upload'}
                <input type="file" accept="image/*" hidden onChange={handleExtraUpload} disabled={uploadingExtra} />
              </label>
            </div>
          </div>

          {(form.gallery || []).length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              {form.gallery.map((g, idx) => (
                <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden', background: '#f8fafc' }}>
                  <img src={g.url} alt={g.captionEn || g.captionNe || ''} style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', display: 'block' }} />
                  <div style={{ padding: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <small style={{ color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.captionNe || g.captionEn || 'Photo'}</small>
                    <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => removeGalleryItem(idx)}>×</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="gss-btn gss-btn--outline" onClick={() => setForm(null)}>Cancel</button>
          <button type="submit" className="gss-btn gss-btn--navy" disabled={saving}>
            {saving ? 'Saving...' : '💾 Save & Publish Article'}
          </button>
        </div>
      </form>
    );
  }

  // ── Enhanced Article List View ────────────────────────────────────────────
  const liveCount = articles.filter((a) => a.published).length;
  const draftCount = articles.length - liveCount;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="adm-editor-bar">
        <div>
          <h2>News &amp; Events ({articles.length})</h2>
          <p>
            {liveCount} Live · {draftCount} Draft — publish news, reorder stories, toggle Featured Lead, or share <code>/news-events</code> links directly.
          </p>
        </div>
        <div className="adm-inline-actions">
          <a
            href={`${PUBLIC_SITE_URL}/news-events`}
            target="_blank"
            rel="noopener noreferrer"
            className="gss-btn gss-btn--outline gss-btn--sm"
          >
            View Live ↗
          </a>
          <button
            type="button"
            className="gss-btn gss-btn--navy gss-btn--sm"
            onClick={() =>
              setForm({
                ...EMPTY_FORM,
                sortOrder: articles.length + 1,
                date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              })
            }
          >
            + New Article
          </button>
        </div>
      </div>

      {/* Search + Category Filter Bar */}
      <div style={{ ...card, padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          style={{ ...input, flex: '1 1 220px' }}
          placeholder="Search articles by title or slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['all', 'harvest', 'events', 'notices'].map((c) => (
            <button
              key={c}
              type="button"
              className={`gss-btn gss-btn--sm ${catFilter === c ? 'gss-btn--navy' : 'gss-btn--outline'}`}
              onClick={() => setCatFilter(c)}
              style={{ textTransform: 'capitalize' }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p>Loading articles...</p>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {filtered.map((a) => (
            <div key={a.id} style={{ ...card, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', borderLeft: a.featured ? '4px solid #f59e0b' : '1px solid #e2e8f0' }}>
              <img
                src={a.img}
                alt={a.titleEn || a.titleNe}
                style={{ width: 132, aspectRatio: '16/10', objectFit: a.studioBg ? 'contain' : 'cover', borderRadius: 10, background: '#f1f5f9', flexShrink: 0 }}
              />
              <div style={{ flex: 1, minWidth: 210 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 4 }}>
                  {a.featured && <span style={{ padding: '2px 8px', borderRadius: 999, background: '#fef3c7', color: '#92400e', fontSize: 10.5, fontWeight: 800 }}>★ LEAD</span>}
                  <span style={{ padding: '2px 8px', borderRadius: 999, background: a.published ? '#dcfce7' : '#fee2e2', color: a.published ? '#166534' : '#991b1b', fontSize: 10.5, fontWeight: 800 }}>
                    {a.published ? 'LIVE' : 'DRAFT'}
                  </span>
                  <span style={{ padding: '2px 8px', borderRadius: 999, background: '#e0f2fe', color: '#003371', fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase' }}>{a.cat}</span>
                  <span style={{ fontSize: 12, color: '#64748b' }}>#{a.sortOrder} · {a.date} · {(a.gallery || []).length} extra photo(s)</span>
                </div>
                <strong style={{ display: 'block', color: '#0f172a', fontSize: 15.5 }}>{a.titleNe || a.titleEn}</strong>
                <small style={{ color: '#64748b' }}>/news-events/{a.slug}</small>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {!a.featured && (
                  <button
                    type="button"
                    className="gss-btn gss-btn--outline gss-btn--sm"
                    title="Promote to Top Lead Story on /news-events"
                    onClick={() => quickPatch(a.id, { featured: true, sortOrder: 1 }, 'Set as Lead Story!')}
                  >
                    ★ Lead
                  </button>
                )}
                <button
                  type="button"
                  className="gss-btn gss-btn--outline gss-btn--sm"
                  title="Move up"
                  onClick={() => quickPatch(a.id, { sortOrder: Math.max(1, (a.sortOrder || 1) - 1) })}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="gss-btn gss-btn--outline gss-btn--sm"
                  title="Move down"
                  onClick={() => quickPatch(a.id, { sortOrder: (a.sortOrder || 1) + 1 })}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="gss-btn gss-btn--outline gss-btn--sm"
                  onClick={() => quickPatch(a.id, { published: !a.published }, a.published ? 'Moved to Draft' : 'Published Live')}
                >
                  {a.published ? 'Hide' : 'Publish'}
                </button>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" title="Copy public share link" onClick={() => copyShareUrl(a.slug)}>🔗</button>
                <a href={`${PUBLIC_SITE_URL}/news-events/${a.slug}`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">↗ View</a>
                <button type="button" className="gss-btn gss-btn--cyan gss-btn--sm" onClick={() => openEdit(a)}>✎ Edit</button>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => removeArticle(a)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
