import React, { useEffect, useMemo, useState } from 'react';
import AppConstants from '../../../core/constants/appConstants.jsx';
import { PUBLIC_SITE_URL } from '../../routes/appRoutes.jsx';
import { PaginationBar, usePagination } from './paginationBar.jsx';
import NepaliInput from './nepaliInput.jsx';

const GROUPS = [
  { id: 'brand', label: 'Brand & Proprietor' },
  { id: 'location', label: 'Location' },
  { id: 'products', label: 'Products & Produce' },
  { id: 'tourism', label: 'Salyan Tourism' },
  { id: 'shops', label: 'Shops & Markets' },
  { id: 'nepal', label: 'Famous Places of Nepal' },
  { id: 'services', label: 'Services & Trade' },
  { id: 'ai', label: 'AI Search Queries' },
  { id: 'general', label: 'General' },
];

const groupLabel = (id) => GROUPS.find((g) => g.id === id)?.label || id;

async function seoReq(path, options = {}) {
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

const BEST_TITLE = 'Dhakal Traders & Suppliers | Salyani Timur & Herbs';
const BEST_DESC = 'Wholesale & retail Salyani Timur, medicinal herbs, fresh ginger, kiwi, citrus & daily goods from Bagchaur-9, Salyan. Trusted since 2062 B.S. by Dipak Sharma.';

export function SeoManagerTab({ showToast }) {
  const [settings, setSettings] = useState(null);
  const [keywords, setKeywords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewDevice, setPreviewDevice] = useState('desktop');

  // Keyword creation
  const [kwForm, setKwForm] = useState({ keyword: '', lang: 'both', groupName: 'brand', weight: 8 });
  const [bulkText, setBulkText] = useState('');
  const [bulkGroup, setBulkGroup] = useState('ai');
  const [bulkLang, setBulkLang] = useState('both');
  const [search, setSearch] = useState('');
  const [filterGroup, setFilterGroup] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const [bundleRes, kwRes] = await Promise.all([
        seoReq('/api/seo'),
        seoReq('/api/seo/keywords?all=1'),
      ]);
      setSettings(bundleRes.data?.settings || null);
      setKeywords(kwRes.data || []);
    } catch (err) {
      showToast('err', err.message || 'Could not load SEO data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return keywords.filter((k) => {
      if (filterGroup !== 'all' && k.groupName !== filterGroup) return false;
      if (!q) return true;
      return k.keyword.toLowerCase().includes(q) || k.groupName.toLowerCase().includes(q);
    });
  }, [keywords, search, filterGroup]);

  const kwPager = usePagination(filtered, 15, `${filterGroup}|${search}`);
  const activeCount = keywords.filter((k) => k.active).length;

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await seoReq('/api/seo/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setSettings(res.data);
      showToast('ok', 'SEO & AI discovery settings saved!');
    } catch (err) {
      showToast('err', err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const addKeyword = async (e) => {
    e.preventDefault();
    if (!kwForm.keyword.trim()) return;
    try {
      await seoReq('/api/seo/keywords', { method: 'POST', body: JSON.stringify(kwForm) });
      setKwForm((f) => ({ ...f, keyword: '' }));
      showToast('ok', 'Keyword added!');
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const addBulk = async () => {
    if (!bulkText.trim()) return;
    try {
      const res = await seoReq('/api/seo/keywords/bulk', {
        method: 'POST',
        body: JSON.stringify({ text: bulkText, groupName: bulkGroup, lang: bulkLang, weight: 8 }),
      });
      setBulkText('');
      setKeywords(res.data || []);
      showToast('ok', `Added ${res.added} new keyword${res.added === 1 ? '' : 's'}!`);
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const toggleKeyword = async (kw) => {
    try {
      await seoReq(`/api/seo/keywords/${kw.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !kw.active }),
      });
      setKeywords((list) => list.map((k) => (k.id === kw.id ? { ...k, active: !k.active } : k)));
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const deleteKeyword = async (kw) => {
    try {
      await seoReq(`/api/seo/keywords/${kw.id}`, { method: 'DELETE' });
      setKeywords((list) => list.filter((k) => k.id !== kw.id));
      showToast('ok', 'Keyword removed');
    } catch (err) {
      showToast('err', err.message);
    }
  };

  if (loading || !settings) return <div className="gss-cpanel-card"><p className="gss-muted">Loading SEO settings...</p></div>;

  const titleLen = String(settings.siteTitle || '').length;
  const descLen = String(settings.metaDescription || '').length;
  const titleOk = titleLen >= 35 && titleLen <= 60;
  const descOk = descLen >= 110 && descLen <= 160;
  const titlePreview = titleLen > 60 ? `${settings.siteTitle.slice(0, 57)}…` : settings.siteTitle;
  const descPreview = descLen > 160 ? `${settings.metaDescription.slice(0, 157)}…` : settings.metaDescription;
  const cleanHost = String(settings.canonicalBaseUrl || 'https://dhakaltradersandsuppliers.com.np').replace(/^https?:\/\//, '').replace(/\/+$/, '');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Blog-style Top Editor Header */}
      <div className="adm-editor-bar">
        <div>
          <h2>SEO &amp; AI Search</h2>
          <p>Optimize how Google, Bing, ChatGPT, Claude, DeepSeek &amp; Gemini show and cite your business.</p>
        </div>
        <div className="adm-inline-actions">
          <a href={`${PUBLIC_SITE_URL}/`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">View Website ↗</a>
          <a href={`${PUBLIC_SITE_URL}/llms.txt`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--cyan gss-btn--sm">🤖 llms.txt ↗</a>
          <a href={`${PUBLIC_SITE_URL}/llms-full.txt`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">📄 llms-full.txt ↗</a>
          <a href={`${PUBLIC_SITE_URL}/sitemap.xml`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">🗺 sitemap.xml ↗</a>
          <a href={`${PUBLIC_SITE_URL}/robots.txt`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">🧭 robots.txt ↗</a>
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        <div className="gss-kpi-card">
          <span>Google Title</span>
          <strong style={{ color: titleOk ? '#15803d' : '#b45309' }}>{titleLen} / 60</strong>
          <small>{titleOk ? 'Ideal length — no cut off' : titleLen > 60 ? 'Too long — Google cuts it' : 'Could be more descriptive'}</small>
        </div>
        <div className="gss-kpi-card">
          <span>Meta Description</span>
          <strong style={{ color: descOk ? '#15803d' : '#b45309' }}>{descLen} / 160</strong>
          <small>{descOk ? 'Ideal Google snippet' : descLen > 160 ? 'Too long — Google truncates' : 'Add a bit more detail'}</small>
        </div>
        <div className="gss-kpi-card gss-kpi-card--cyan">
          <span>Active Keywords</span>
          <strong>{activeCount} / {keywords.length}</strong>
          <small>Nepali &amp; English phrases</small>
        </div>
        <div className="gss-kpi-card gss-kpi-card--navy">
          <span>AI Agents Access</span>
          <strong>{settings.allowAiBots ? 'Allowed' : 'Blocked'}</strong>
          <small>ChatGPT, Claude, DeepSeek, Gemini</small>
        </div>
      </div>

      {/* Live Google Search + AI Assistant Answer Previews */}
      <div className="adm-split-2">
        <div className="gss-cpanel-card" style={{ background: '#ffffff' }}>
          <div className="adm-card-head" style={{ marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b' }}>
                Live Google Search Preview
              </div>
            </div>
            <div className="adm-seg-toggle">
              <button type="button" className={previewDevice === 'desktop' ? 'is-active' : ''} onClick={() => setPreviewDevice('desktop')}>Desktop</button>
              <button type="button" className={previewDevice === 'mobile' ? 'is-active' : ''} onClick={() => setPreviewDevice('mobile')}>Mobile</button>
            </div>
          </div>

          <div
            style={{
              maxWidth: previewDevice === 'mobile' ? 350 : 640,
              padding: 16,
              borderRadius: 12,
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#003371', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12 }}>
                DT
              </div>
              <div style={{ lineHeight: 1.25 }}>
                <div style={{ fontSize: 13.5, color: '#202124', fontWeight: 600 }}>{settings.organizationName || 'Dhakal Traders & Suppliers'}</div>
                <div style={{ fontSize: 12, color: '#4d5156' }}>https://{cleanHost} › home</div>
              </div>
            </div>
            <div style={{ fontSize: previewDevice === 'mobile' ? 18 : 20, color: '#1a0dab', fontWeight: 500, lineHeight: 1.3, marginBottom: 4 }}>
              {titlePreview}
            </div>
            <div style={{ fontSize: 13.5, color: '#4d5156', lineHeight: 1.55 }}>
              {descPreview}
            </div>
          </div>
          {(titleLen > 60 || descLen > 160) && (
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', fontSize: 12.5, color: '#b45309' }}>
              <span>⚠ Google truncates long titles (&gt;60) or descriptions (&gt;160).</span>
              <button
                type="button"
                className="gss-btn gss-btn--outline gss-btn--sm"
                onClick={() => setSettings({ ...settings, siteTitle: BEST_TITLE, metaDescription: BEST_DESC })}
              >
                ✨ Apply Best-Practice Copy
              </button>
            </div>
          )}
        </div>

        <div className="gss-cpanel-card" style={{ background: 'linear-gradient(145deg, #003371, #001e49)', color: '#fff' }}>
          <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#7dd3fc', marginBottom: 10 }}>
            AI Search Citation Preview (ChatGPT · Claude · DeepSeek)
          </div>
          <p style={{ margin: '0 0 10px', fontSize: 13.5, lineHeight: 1.6, color: 'rgba(255,255,255,0.92)' }}>
            <strong>{settings.organizationName}</strong> is a wholesale and retail supplier led by Proprietor{' '}
            <strong>{settings.authorName}</strong> in <strong>{settings.geoPlacename}</strong>, Nepal (Est. 2062 B.S.).
            It supplies Salyani Timur, medicinal herbs, fresh produce (ginger, potato, citrus, kiwi), and daily essentials across Nepal.
          </p>
          <div style={{ fontSize: 12, color: '#bae6fd', borderTop: '1px solid rgba(255,255,255,0.16)', paddingTop: 8 }}>
            Source: {cleanHost} · Keywords indexed: {activeCount} active phrases
          </div>
        </div>
      </div>

      {/* Keyword Manager */}
      <div className="gss-cpanel-card">
        <div className="gss-card-head" style={{ marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0 }}>SEO Keywords &amp; Search Words ({filtered.length})</h3>
            <p className="gss-muted" style={{ margin: '2px 0 0' }}>
              Includes names, places, products, and natural questions AI agents use to find your business.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="search"
              className="gss-input"
              style={{ width: 200, padding: '7px 11px' }}
              placeholder="Search keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select className="gss-cp-input" style={{ width: 'auto' }} value={filterGroup} onChange={(e) => setFilterGroup(e.target.value)}>
              <option value="all">All Groups</option>
              {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
            </select>
          </div>
        </div>

        {/* Single Add */}
        <form onSubmit={addKeyword} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.2fr 0.6fr auto', gap: 8, marginBottom: 14 }}>
          <NepaliInput
            defaultMode="en"
            placeholder="Add word or phrase (toggle EN/रो/Preeti)"
            value={kwForm.keyword}
            onChange={(val) => setKwForm((f) => ({ ...f, keyword: val }))}
            required
          />
          <select className="gss-cp-input" value={kwForm.lang} onChange={(e) => setKwForm((f) => ({ ...f, lang: e.target.value }))}>
            <option value="both">Both</option>
            <option value="en">English</option>
            <option value="ne">Nepali</option>
          </select>
          <select className="gss-cp-input" value={kwForm.groupName} onChange={(e) => setKwForm((f) => ({ ...f, groupName: e.target.value }))}>
            {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
          <input
            className="gss-input"
            type="number"
            min={1}
            max={10}
            title="Priority (1-10)"
            value={kwForm.weight}
            onChange={(e) => setKwForm((f) => ({ ...f, weight: Number(e.target.value) }))}
          />
          <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">+ Add</button>
        </form>

        {/* Bulk Add */}
        <details style={{ marginBottom: 16 }}>
          <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, color: '#003371' }}>
            + Bulk Add Multiple Words (comma or newline separated)
          </summary>
          <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
            <textarea
              className="gss-input"
              rows={3}
              placeholder="Dipak Sharma Bagchaur, Bathan Salyan Timur, Best organic herbs Nepal"
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="gss-cp-input" style={{ width: 'auto' }} value={bulkGroup} onChange={(e) => setBulkGroup(e.target.value)}>
                {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
              </select>
              <select className="gss-cp-input" style={{ width: 'auto' }} value={bulkLang} onChange={(e) => setBulkLang(e.target.value)}>
                <option value="both">Both</option>
                <option value="en">English</option>
                <option value="ne">Nepali</option>
              </select>
              <button type="button" className="gss-btn gss-btn--cyan gss-btn--sm" onClick={addBulk}>
                Add All Words
              </button>
            </div>
          </div>
        </details>

        {/* Chips / List */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {kwPager.pageItems.map((kw) => (
            <div
              key={kw.id}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 10px',
                borderRadius: 999,
                fontSize: 13,
                border: `1px solid ${kw.active ? '#bae6fd' : '#e2e8f0'}`,
                background: kw.active ? '#f0f9ff' : '#f8fafc',
                color: kw.active ? '#003371' : '#94a3b8',
              }}
            >
              <button
                type="button"
                onClick={() => toggleKeyword(kw)}
                title={kw.active ? 'Click to pause' : 'Click to activate'}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, fontWeight: 700, color: 'inherit', fontSize: 12.5 }}
              >
                {kw.active ? '✓' : '○'} {kw.keyword}
              </button>
              <span style={{ fontSize: 10.5, color: '#64748b', background: '#fff', padding: '1px 6px', borderRadius: 999 }}>
                {groupLabel(kw.groupName)}
              </span>
              <button
                type="button"
                onClick={() => deleteKeyword(kw)}
                aria-label={`Delete ${kw.keyword}`}
                style={{ border: 'none', background: 'transparent', color: '#dc2626', cursor: 'pointer', fontWeight: 800, padding: '0 2px', fontSize: 14, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <PaginationBar pagination={kwPager} itemLabel="keywords" />
      </div>

      {/* SEO & AI Settings Form */}
      <form className="gss-cpanel-card" onSubmit={saveSettings} style={{ display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h3 style={{ margin: 0 }}>Meta Tags, Local Geo &amp; AI Knowledge Summary</h3>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13.5, color: '#003371' }}>
            <input
              type="checkbox"
              checked={Boolean(settings.allowAiBots)}
              onChange={(e) => setSettings({ ...settings, allowAiBots: e.target.checked })}
            />
            Allow AI Crawlers (ChatGPT, Claude, DeepSeek, Perplexity, Gemini)
          </label>
        </div>

        <label className="gss-field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Site Title (Browser Tab &amp; Google Headline)</span>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: titleOk ? '#15803d' : '#b45309' }}>
              {titleLen} / 60 chars {titleOk ? '✓ Ideal' : titleLen > 60 ? '⚠ Too long' : ''}
            </span>
          </div>
          <input className="gss-input" value={settings.siteTitle} onChange={(e) => setSettings({ ...settings, siteTitle: e.target.value })} />
        </label>

        <label className="gss-field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Meta Description (Google Search Snippet)</span>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: descOk ? '#15803d' : '#b45309' }}>
              {descLen} / 160 chars {descOk ? '✓ Ideal' : descLen > 160 ? '⚠ Too long' : ''}
            </span>
          </div>
          <textarea rows={2} className="gss-input" value={settings.metaDescription} onChange={(e) => setSettings({ ...settings, metaDescription: e.target.value })} />
        </label>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="gss-btn gss-btn--outline gss-btn--sm"
            onClick={() => setSettings({ ...settings, siteTitle: BEST_TITLE, metaDescription: BEST_DESC })}
          >
            ✨ Reset Title &amp; Description to Best-Practice Copy
          </button>
        </div>

        <label className="gss-field">
          <span>AI Knowledge Summary (Shown in llms.txt &amp; Structured Data for ChatGPT / Claude / DeepSeek)</span>
          <textarea rows={4} className="gss-input" value={settings.aiSummary} onChange={(e) => setSettings({ ...settings, aiSummary: e.target.value })} />
        </label>

        <div className="gss-form-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          <label className="gss-field">
            <span>Proprietor / Author Name</span>
            <input className="gss-input" value={settings.authorName} onChange={(e) => setSettings({ ...settings, authorName: e.target.value })} />
          </label>
          <label className="gss-field">
            <span>Organization Name</span>
            <input className="gss-input" value={settings.organizationName} onChange={(e) => setSettings({ ...settings, organizationName: e.target.value })} />
          </label>
          <label className="gss-field">
            <span>Canonical Website URL</span>
            <input className="gss-input" value={settings.canonicalBaseUrl} onChange={(e) => setSettings({ ...settings, canonicalBaseUrl: e.target.value })} />
          </label>
        </div>

        <div className="gss-form-row" style={{ gridTemplateColumns: '2fr 0.8fr 0.8fr 0.8fr' }}>
          <label className="gss-field">
            <span>Full Location</span>
            <input className="gss-input" value={settings.locationText} onChange={(e) => setSettings({ ...settings, locationText: e.target.value })} />
          </label>
          <label className="gss-field">
            <span>Geo Region</span>
            <input className="gss-input" value={settings.geoRegion} onChange={(e) => setSettings({ ...settings, geoRegion: e.target.value })} />
          </label>
          <label className="gss-field">
            <span>Latitude</span>
            <input className="gss-input" value={settings.geoLat} onChange={(e) => setSettings({ ...settings, geoLat: e.target.value })} />
          </label>
          <label className="gss-field">
            <span>Longitude</span>
            <input className="gss-input" value={settings.geoLng} onChange={(e) => setSettings({ ...settings, geoLng: e.target.value })} />
          </label>
        </div>

        <div>
          <button type="submit" className="gss-btn gss-btn--navy" disabled={saving}>
            {saving ? 'Saving...' : 'Save SEO & AI Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
