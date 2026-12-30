import React, { useEffect, useState } from 'react';
import AppConstants from '../../../core/constants/appConstants.jsx';

const authHeaders = () => {
  const token = localStorage.getItem(AppConstants.tokenKey) || localStorage.getItem('token') || '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function crmFetch(path, opts = {}) {
  const res = await fetch(`${AppConstants.baseUrl}${path}`, {
    ...opts,
    headers: { ...authHeaders(), ...(opts.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

const badgeStyle = (status) => {
  if (status === 'approved' || status === 'active') return { background: '#dcfce7', color: '#166534' };
  if (status === 'rejected' || status === 'paused') return { background: '#fee2e2', color: '#991b1b' };
  return { background: '#fef3c7', color: '#92400e' };
};

const cardBox = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 20,
  boxShadow: '0 10px 26px -18px rgba(0,51,113,0.18)',
};

const inputCls = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  fontSize: 13.5,
  fontFamily: 'inherit',
};

// ══════════════════════════════════════════════════════════════════════════════
// 1. WHATSAPP MESSAGE TEMPLATES
// ══════════════════════════════════════════════════════════════════════════════
export function CrmTemplatesTab({ showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '', language: 'ne', category: 'UTILITY', status: 'pending',
    header_type: 'none', header_text: '', body_text: '', footer_text: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const r = await crmFetch('/api/crm/templates');
      setItems(r.data || []);
    } catch (e) {
      showToast('err', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await crmFetch('/api/crm/templates', { method: 'POST', body: JSON.stringify(form) });
      showToast('ok', 'Template saved');
      setForm({ name: '', language: 'ne', category: 'UTILITY', status: 'pending', header_type: 'none', header_text: '', body_text: '', footer_text: '' });
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const sync = async () => {
    try {
      const r = await crmFetch('/api/crm/templates/sync', { method: 'POST' });
      showToast('ok', r.message);
      setItems(r.data || []);
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const remove = async (id) => {
    try {
      await crmFetch(`/api/crm/templates/${id}`, { method: 'DELETE' });
      showToast('ok', 'Template deleted');
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ ...cardBox, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, color: '#003371', fontSize: 20 }}>WhatsApp Message Templates</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            Manage reusable WhatsApp message templates for orders, quotes, and customer updates.
          </p>
        </div>
        <button type="button" className="gss-btn gss-btn--cyan gss-btn--sm" onClick={sync}>↻ Sync Templates</button>
      </div>

      <form onSubmit={submit} style={{ ...cardBox, display: 'grid', gap: 12 }}>
        <strong style={{ color: '#003371' }}>+ Create Template</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
          <input style={inputCls} required placeholder="template_name (lowercase)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select style={inputCls} value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
            <option value="ne">Nepali (ne)</option>
            <option value="en">English (en)</option>
          </select>
          <select style={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="UTILITY">UTILITY</option>
            <option value="MARKETING">MARKETING</option>
            <option value="AUTHENTICATION">AUTHENTICATION</option>
          </select>
          <select style={inputCls} value={form.header_type} onChange={(e) => setForm({ ...form, header_type: e.target.value })}>
            <option value="none">No Header</option>
            <option value="text">Text Header</option>
            <option value="image">Image Header</option>
            <option value="video">Video Header</option>
            <option value="document">Document Header</option>
          </select>
        </div>
        <input style={inputCls} placeholder="Header text (optional)" value={form.header_text} onChange={(e) => setForm({ ...form, header_text: e.target.value })} />
        <textarea style={inputCls} required rows={3} placeholder="Body text — use {{1}}, {{2}} for variables..." value={form.body_text} onChange={(e) => setForm({ ...form, body_text: e.target.value })} />
        <div style={{ display: 'flex', gap: 10 }}>
          <input style={{ ...inputCls, flex: 1 }} placeholder="Footer text (optional)" value={form.footer_text} onChange={(e) => setForm({ ...form, footer_text: e.target.value })} />
          <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">Save Template</button>
        </div>
      </form>

      {loading ? <p>Loading templates...</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 16 }}>
          {items.map((tpl) => (
            <article key={tpl.id} style={cardBox}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <strong style={{ color: '#003371', fontSize: 14.5 }}>{tpl.name}</strong>
                <span style={{ ...badgeStyle(tpl.status), padding: '3px 9px', borderRadius: 999, fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>{tpl.status}</span>
              </div>
              <div style={{ fontSize: 11.5, color: '#64748b', marginBottom: 10 }}>
                {tpl.category} · {tpl.language.toUpperCase()} · Header: {tpl.header_type} · Quality: <strong>{tpl.quality_score}</strong>
              </div>
              <div style={{ background: '#e7f8ed', borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 1.5, color: '#1e293b', border: '1px solid #bbf7d0' }}>
                {tpl.header_text && <div style={{ fontWeight: 800, marginBottom: 4 }}>{tpl.header_text}</div>}
                <div>{tpl.body_text}</div>
                {tpl.footer_text && <div style={{ fontSize: 11, color: '#64748b', marginTop: 6 }}>{tpl.footer_text}</div>}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => remove(tpl.id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// 2. FLOWS & WAIT-STEP CRON QUEUE
// ══════════════════════════════════════════════════════════════════════════════
export function CrmFlowsTab({ showToast }) {
  const [flows, setFlows] = useState([]);
  const [queue, setQueue] = useState({ pending: 0, completed: 0 });
  const [form, setForm] = useState({ name: '', trigger_keyword: '', stepsRaw: 'Trigger: Keyword matched\nReply: Send quote\nWait: 10 minutes' });

  const load = async () => {
    try {
      const r = await crmFetch('/api/crm/flows');
      setFlows(r.data || []);
      setQueue(r.queue || { pending: 0, completed: 0 });
    } catch (e) {
      showToast('err', e.message);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    const steps = form.stepsRaw.split('\n').map((s) => s.trim()).filter(Boolean).map((line) => {
      const [type, ...rest] = line.split(':');
      return rest.length ? { type: type.trim().toLowerCase(), label: rest.join(':').trim() } : { type: 'step', label: line };
    });
    try {
      await crmFetch('/api/crm/flows', {
        method: 'POST',
        body: JSON.stringify({ name: form.name, trigger_keyword: form.trigger_keyword, status: 'active', steps }),
      });
      showToast('ok', 'Flow created');
      setForm({ name: '', trigger_keyword: '', stepsRaw: '' });
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const toggle = async (f) => {
    try {
      await crmFetch(`/api/crm/flows/${f.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: f.status === 'active' ? 'paused' : 'active' }),
      });
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const remove = async (id) => {
    try {
      await crmFetch(`/api/crm/flows/${id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ ...cardBox, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, color: '#003371', fontSize: 20 }}>Automated Message Flows</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            Build keyword-triggered replies and timed follow-up sequences for customer chats.
          </p>
          <details style={{ marginTop: 8, fontSize: 12, color: '#64748b' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Technical Setup Details</summary>
            <div style={{ marginTop: 6 }}>
              Scheduler endpoint: <code>GET /api/crm/automations/cron</code> with header <code>x-cron-secret: &lt;AUTOMATION_CRON_SECRET&gt;</code>
            </div>
          </details>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ padding: '8px 14px', borderRadius: 12, background: '#fef3c7', color: '#92400e', fontWeight: 700, fontSize: 13 }}>Pending: {queue.pending}</div>
          <div style={{ padding: '8px 14px', borderRadius: 12, background: '#dcfce7', color: '#166534', fontWeight: 700, fontSize: 13 }}>Completed: {queue.completed}</div>
        </div>
      </div>

      <form onSubmit={create} style={{ ...cardBox, display: 'grid', gap: 10 }}>
        <strong style={{ color: '#003371' }}>+ Create Flow</strong>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
          <input style={inputCls} required placeholder="Flow name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input style={inputCls} placeholder="Trigger keyword (e.g. timur)" value={form.trigger_keyword} onChange={(e) => setForm({ ...form, trigger_keyword: e.target.value })} />
        </div>
        <textarea style={inputCls} rows={3} placeholder="One step per line (e.g. Reply: Send quote)" value={form.stepsRaw} onChange={(e) => setForm({ ...form, stepsRaw: e.target.value })} />
        <div><button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">Save Flow</button></div>
      </form>

      <div style={{ display: 'grid', gap: 14 }}>
        {flows.map((f) => (
          <article key={f.id} style={cardBox}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <div>
                <strong style={{ color: '#003371', fontSize: 16 }}>{f.name}</strong>
                <div style={{ fontSize: 12, color: '#64748b' }}>Keyword: <code>{f.trigger_keyword || 'any'}</code> · Runs: {f.run_count}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ ...badgeStyle(f.status), padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>{f.status}</span>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => toggle(f)}>{f.status === 'active' ? 'Pause' : 'Activate'}</button>
                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => remove(f.id)}>Delete</button>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              {(f.steps || []).map((st, idx) => (
                <React.Fragment key={idx}>
                  <span style={{ padding: '6px 12px', borderRadius: 10, background: '#f1f5f9', border: '1px solid #cbd5e1', fontSize: 12.5, color: '#0f172a' }}>
                    <strong style={{ color: '#0284c7', textTransform: 'uppercase', marginRight: 5, fontSize: 10.5 }}>{st.type}</strong>
                    {st.label}
                  </span>
                  {idx < f.steps.length - 1 && <span style={{ color: '#00b4d8', fontWeight: 800 }}>→</span>}
                </React.Fragment>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// 3. AI ASSISTANT & KNOWLEDGE BASE (BYOK — AES-256-GCM encrypted key)
// ══════════════════════════════════════════════════════════════════════════════
export function CrmAiTab({ showToast }) {
  const [ai, setAi] = useState(null);
  const [docs, setDocs] = useState([]);
  const [keyInput, setKeyInput] = useState('');
  const [docForm, setDocForm] = useState({ title: '', category: 'products', content: '' });

  const load = async () => {
    try {
      const r = await crmFetch('/api/crm/ai');
      setAi(r.data);
      setDocs(r.knowledge || []);
    } catch (e) {
      showToast('err', e.message);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const r = await crmFetch('/api/crm/ai', {
        method: 'PUT',
        body: JSON.stringify({ ...ai, ...(keyInput ? { api_key: keyInput } : {}) }),
      });
      setAi(r.data);
      setKeyInput('');
      showToast('ok', 'AI Assistant settings saved (API key encrypted at rest)');
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const addDoc = async (e) => {
    e.preventDefault();
    try {
      await crmFetch('/api/crm/ai/knowledge', { method: 'POST', body: JSON.stringify(docForm) });
      setDocForm({ title: '', category: 'products', content: '' });
      showToast('ok', 'Knowledge doc added');
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const delDoc = async (id) => {
    try {
      await crmFetch(`/api/crm/ai/knowledge/${id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      showToast('err', err.message);
    }
  };

  if (!ai) return <p>Loading AI settings...</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <form onSubmit={save} style={{ ...cardBox, display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, color: '#003371', fontSize: 20 }}>AI Reply Assistant</h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>Connect your preferred AI provider to help draft customer replies. Keys are stored securely.</p>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#003371' }}>
            <input type="checkbox" checked={ai.enabled} onChange={(e) => setAi({ ...ai, enabled: e.target.checked })} />
            Enabled
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <select style={inputCls} value={ai.provider} onChange={(e) => setAi({ ...ai, provider: e.target.value })}>
            <option value="openai">OpenAI Compatible</option>
            <option value="gemini">Google Gemini</option>
            <option value="ollama">Self-Hosted Ollama / vLLM</option>
          </select>
          <input style={inputCls} placeholder="Model (e.g. gpt-4o-mini)" value={ai.model} onChange={(e) => setAi({ ...ai, model: e.target.value })} />
          <input style={inputCls} type="number" min={1} max={100} placeholder="Context limit" value={ai.context_limit} onChange={(e) => setAi({ ...ai, context_limit: Number(e.target.value) })} />
        </div>
        <input style={inputCls} placeholder="Provider Base URL" value={ai.base_url} onChange={(e) => setAi({ ...ai, base_url: e.target.value })} />
        <input style={inputCls} type="password" placeholder={ai.has_api_key ? `Saved key: ${ai.api_key_masked} (leave blank to keep)` : 'Paste provider API key'} value={keyInput} onChange={(e) => setKeyInput(e.target.value)} />
        <textarea style={inputCls} rows={3} placeholder="System prompt" value={ai.system_prompt} onChange={(e) => setAi({ ...ai, system_prompt: e.target.value })} />
        <div><button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">Save AI Settings</button></div>
      </form>

      <div style={{ ...cardBox, display: 'grid', gap: 14 }}>
        <h3 style={{ margin: 0, color: '#003371' }}>Knowledge Base Documents ({docs.length})</h3>
        <form onSubmit={addDoc} style={{ display: 'grid', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
            <input style={inputCls} required placeholder="Document title" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} />
            <select style={inputCls} value={docForm.category} onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}>
              <option value="products">Products</option>
              <option value="logistics">Logistics</option>
              <option value="policy">Policy</option>
              <option value="general">General</option>
            </select>
          </div>
          <textarea style={inputCls} required rows={2} placeholder="Reference facts for AI replies..." value={docForm.content} onChange={(e) => setDocForm({ ...docForm, content: e.target.value })} />
          <div><button type="submit" className="gss-btn gss-btn--cyan gss-btn--sm">+ Add Knowledge Doc</button></div>
        </form>
        <div style={{ display: 'grid', gap: 10 }}>
          {docs.map((d) => (
            <div key={d.id} style={{ padding: 12, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <strong style={{ color: '#003371' }}>{d.title}</strong> <span style={{ fontSize: 11, color: '#0284c7', fontWeight: 700, textTransform: 'uppercase' }}>· {d.category}</span>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#475569' }}>{d.content}</p>
              </div>
              <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => delDoc(d.id)}>Delete</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// 4. WHATSAPP CLOUD API & EXTERNAL `wacrm` BRIDGE SETTINGS
// ══════════════════════════════════════════════════════════════════════════════
export function CrmWaSettingsTab({ showToast }) {
  const [cfg, setCfg] = useState(null);
  const [wacrm, setWacrm] = useState(null);
  const [accessInput, setAccessInput] = useState('');
  const [verifyInput, setVerifyInput] = useState('');
  const [testResult, setTestResult] = useState(null);

  const load = async () => {
    try {
      const r = await crmFetch('/api/crm/whatsapp-config');
      setCfg(r.data);
      setWacrm(r.wacrm);
    } catch (e) {
      showToast('err', e.message);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const r = await crmFetch('/api/crm/whatsapp-config', {
        method: 'PUT',
        body: JSON.stringify({
          phone_number_id: cfg.phone_number_id,
          waba_id: cfg.waba_id,
          attachment_storage_enabled: cfg.attachment_storage_enabled,
          ...(accessInput ? { access_token: accessInput } : {}),
          ...(verifyInput ? { verify_token: verifyInput } : {}),
        }),
      });
      setCfg(r.data);
      setAccessInput('');
      setVerifyInput('');
      showToast('ok', 'WhatsApp settings saved securely');
    } catch (err) {
      showToast('err', err.message);
    }
  };

  const testSync = async () => {
    try {
      const r = await crmFetch('/api/crm/wacrm/test', { method: 'POST' });
      setTestResult(r);
      showToast(r.success ? 'ok' : 'err', r.message);
    } catch (err) {
      showToast('err', err.message);
    }
  };

  if (!cfg) return <p>Loading WhatsApp settings...</p>;

  const crmHref = wacrm?.url || wacrm?.defaultSuggestedUrl || 'https://crm.dhakaltradersandsuppliers.com.np';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* External CRM Sync Card */}
      <div style={{ ...cardBox, borderLeft: '4px solid #00b4d8', minWidth: 0, maxWidth: '100%', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ minWidth: 0, maxWidth: '100%' }}>
            <h2 style={{ margin: 0, color: '#003371', fontSize: 20 }}>WhatsApp CRM Sync</h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b', overflowWrap: 'anywhere' }}>
              Status: <strong>{wacrm?.syncActive ? 'Connected & Syncing' : 'Not Connected Yet'}</strong> · Automatically syncs new website inquiries and orders to your CRM.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={testSync}>⚡ Test Connection</button>
            <a href={crmHref} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--cyan gss-btn--sm">💬 Open CRM ↗</a>
          </div>
        </div>
        {testResult && (
          <div style={{ marginTop: 12, padding: 10, borderRadius: 10, fontSize: 13, background: testResult.success ? '#dcfce7' : '#fef3c7', color: testResult.success ? '#166534' : '#92400e' }}>
            {testResult.message}
          </div>
        )}
        <details style={{ marginTop: 12, fontSize: 12.5, color: '#64748b' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#475569' }}>Technical Setup Guide (for developers)</summary>
          <p style={{ margin: '8px 0 6px', overflowWrap: 'anywhere' }}>
            Target endpoint: <code>{crmHref}/api/v1/contacts</code>
          </p>
          <pre style={{ margin: 0, padding: 12, borderRadius: 10, background: '#0f172a', color: '#e2e8f0', fontSize: 12, overflowX: 'auto', maxWidth: '100%', boxSizing: 'border-box' }}>
{`# backend/.env
CRM_SYNC_ENABLED=true
CRM_BASE_URL=${crmHref}
CRM_API_KEY=<paste-crm-api-token>`}
          </pre>
        </details>
      </div>

      {/* WhatsApp Business API Settings */}
      <form onSubmit={save} style={{ ...cardBox, display: 'grid', gap: 12 }}>
        <h3 style={{ margin: 0, color: '#003371' }}>WhatsApp Business API Settings</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <input style={inputCls} placeholder="Phone Number ID" value={cfg.phone_number_id} onChange={(e) => setCfg({ ...cfg, phone_number_id: e.target.value })} />
          <input style={inputCls} placeholder="WhatsApp Business ID (WABA ID)" value={cfg.waba_id} onChange={(e) => setCfg({ ...cfg, waba_id: e.target.value })} />
        </div>
        <input style={inputCls} type="password" placeholder={cfg.has_access_token ? `Saved System User Token: ${cfg.access_token_masked}` : 'Paste System User Access Token'} value={accessInput} onChange={(e) => setAccessInput(e.target.value)} />
        <input style={inputCls} type="password" placeholder={cfg.has_verify_token ? `Saved Verify Token: ${cfg.verify_token_masked}` : 'Enter random Verify Token'} value={verifyInput} onChange={(e) => setVerifyInput(e.target.value)} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: '#334155' }}>
          <input type="checkbox" checked={cfg.attachment_storage_enabled} onChange={(e) => setCfg({ ...cfg, attachment_storage_enabled: e.target.checked })} />
          Keep copies of incoming WhatsApp photos &amp; files (recommended — WhatsApp removes media after ~30 days)
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 12 }}>
          <span style={{ ...badgeStyle(cfg.encryption_key_configured ? 'approved' : 'pending'), padding: '4px 10px', borderRadius: 999 }}>Encryption: {cfg.encryption_key_configured ? 'Ready' : 'Default Mode'}</span>
          <span style={{ ...badgeStyle(cfg.meta_app_secret_configured ? 'approved' : 'pending'), padding: '4px 10px', borderRadius: 999 }}>Webhook Security: {cfg.meta_app_secret_configured ? 'Active' : 'Not Set'}</span>
          <span style={{ ...badgeStyle(cfg.meta_app_id_configured ? 'approved' : 'pending'), padding: '4px 10px', borderRadius: 999 }}>Media Templates: {cfg.meta_app_id_configured ? 'Active' : 'Not Set'}</span>
          <span style={{ ...badgeStyle(cfg.automation_cron_configured ? 'approved' : 'pending'), padding: '4px 10px', borderRadius: 999 }}>Scheduled Tasks: {cfg.automation_cron_configured ? 'Active' : 'Not Set'}</span>
        </div>
        <div><button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">Save WhatsApp Settings</button></div>
      </form>
    </div>
  );
}
