import React, { useMemo, useState } from 'react';
import { PaginationBar, usePagination } from './paginationBar.jsx';

const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

const STAGES = [
  { id: 'lead', label: 'Lead', color: '#64748b' },
  { id: 'quoted', label: 'Quoted', color: '#0284c7' },
  { id: 'negotiation', label: 'Negotiation', color: '#d97706' },
  { id: 'won', label: 'Won', color: '#16a34a' },
  { id: 'lost', label: 'Lost', color: '#dc2626' },
];

export function CrmPipelineTab({ wvm, showToast }) {
  const [form, setForm] = useState({
    title: '',
    customer_name: '',
    customer_phone: '',
    product_id: '',
    quantity: 10,
    value: '',
    stage: 'lead',
    source: 'whatsapp',
    notes: '',
  });
  const [showForm, setShowForm] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const prod = wvm.cpanelProducts.find((p) => p.id === Number(form.product_id));
      const computedValue =
        form.value !== '' ? Number(form.value) : prod ? prod.price * Number(form.quantity || 1) : 0;
      await wvm.saveDeal(null, { ...form, value: computedValue });
      setForm({ title: '', customer_name: '', customer_phone: '', product_id: '', quantity: 10, value: '', stage: 'lead', source: 'whatsapp', notes: '' });
      setShowForm(false);
      showToast('Deal added to CRM pipeline!');
    } catch (err) {
      showToast(err.message || 'Failed to add deal', 'err');
    }
  };

  const handleConvert = async (deal) => {
    try {
      const res = await wvm.convertDealToOrder(deal.id);
      if (res.success) showToast(res.message || 'Deal converted to Sale Order!');
      else showToast(res.message || 'Conversion failed', 'err');
    } catch (err) {
      showToast(err.message || 'Insufficient stock or missing product', 'err');
    }
  };

  const openVal = wvm.crmOverview?.openPipelineValue ?? 0;
  const wonVal = wvm.crmOverview?.wonValue ?? 0;

  return (
    <div className="gss-cpanel-section">
      <div className="gss-cpanel-card">
        <div className="gss-card-head">
          <div>
            <h3>Sales Pipeline (Kanban) — Open: Rs. {fmt(openVal)} · Won: Rs. {fmt(wonVal)}</h3>
            <p className="gss-muted" style={{ margin: '2px 0 0' }}>
              Track wholesale leads from first inquiry to confirmed sale order.
            </p>
          </div>
          <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => setShowForm((s) => !s)}>
            {showForm ? 'Close Form' : '+ New Deal'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="gss-crm-form">
            <div className="gss-form-row">
              <input className="gss-input" required placeholder="Deal Title *" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              <input className="gss-input" placeholder="Customer Name" value={form.customer_name} onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))} />
              <input className="gss-input" placeholder="Phone / WhatsApp" value={form.customer_phone} onChange={(e) => setForm((f) => ({ ...f, customer_phone: e.target.value }))} />
            </div>
            <div className="gss-form-row" style={{ gridTemplateColumns: '1.5fr 0.7fr 0.8fr 0.8fr 0.8fr' }}>
              <select className="gss-input" value={form.product_id} onChange={(e) => setForm((f) => ({ ...f, product_id: e.target.value }))}>
                <option value="">Link Product (for 1-click order)</option>
                {wvm.cpanelProducts.map((p) => (
                  <option key={p.id} value={p.id}>{p.nameEn} (Rs. {p.price} · Stock: {p.stock})</option>
                ))}
              </select>
              <input className="gss-input" type="number" min={1} placeholder="Qty" value={form.quantity} onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))} />
              <input className="gss-input" type="number" min={0} placeholder="Value (auto)" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} />
              <select className="gss-input" value={form.stage} onChange={(e) => setForm((f) => ({ ...f, stage: e.target.value }))}>
                {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <select className="gss-input" value={form.source} onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}>
                <option value="whatsapp">WhatsApp</option>
                <option value="website">Website</option>
                <option value="phone">Phone</option>
                <option value="walk_in">Walk-in</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="gss-input" placeholder="Notes..." value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
              <button type="submit" className="gss-btn gss-btn--cyan gss-btn--sm">Create Deal</button>
            </div>
          </form>
        )}

        <div className="gss-kanban">
          {STAGES.map((stage) => {
            const deals = wvm.crmDeals.filter((d) => d.stage === stage.id);
            const stageTotal = deals.reduce((s, d) => s + Number(d.value || 0), 0);
            return (
              <div key={stage.id} className="gss-kanban-col">
                <div className="gss-kanban-head" style={{ borderTopColor: stage.color }}>
                  <strong>{stage.label} ({deals.length})</strong>
                  <span>Rs. {fmt(stageTotal)}</span>
                </div>
                <div className="gss-kanban-list">
                  {deals.map((deal) => (
                    <div key={deal.id} className="gss-deal-card">
                      <div className="gss-deal-title">{deal.title}</div>
                      <div className="gss-deal-meta">
                        {deal.customer_name || 'Guest'} · {deal.source}
                      </div>
                      {deal.product_name && (
                        <div className="gss-deal-prod">
                          📦 {deal.product_name} × {deal.quantity} {deal.product_unit}
                        </div>
                      )}
                      <div className="gss-deal-val">Rs. {fmt(deal.value)}</div>

                      <select
                        className="gss-cp-input"
                        style={{ width: '100%', marginTop: 8, padding: '5px 8px', fontSize: 12 }}
                        value={deal.stage}
                        onChange={(e) =>
                          wvm.saveDeal(deal.id, { stage: e.target.value }).then(() => showToast(`Moved to ${e.target.value}`))
                        }
                      >
                        {STAGES.map((s) => <option key={s.id} value={s.id}>Stage: {s.label}</option>)}
                      </select>

                      <div className="gss-deal-actions">
                        {deal.customer_phone && (
                          <a
                            href={`https://wa.me/977${String(deal.customer_phone).replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Namaste ${deal.customer_name || ''}, following up on ${deal.title} from Dhakal Traders & Suppliers.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="gss-btn gss-btn--outline gss-btn--sm"
                            style={{ flex: 1, padding: '5px 6px', fontSize: 11.5 }}
                          >
                            WhatsApp
                          </a>
                        )}
                        {!deal.order_id && deal.product_id && (
                          <button
                            type="button"
                            className="gss-btn gss-btn--cyan gss-btn--sm"
                            style={{ flex: 1.2, padding: '5px 6px', fontSize: 11.5 }}
                            onClick={() => handleConvert(deal)}
                          >
                            → Sale Order
                          </button>
                        )}
                        <button
                          type="button"
                          className="gss-btn gss-btn--danger gss-btn--sm"
                          style={{ padding: '5px 8px', fontSize: 11.5 }}
                          onClick={() => wvm.removeDeal(deal.id).then(() => showToast('Deal deleted'))}
                        >
                          ×
                        </button>
                      </div>
                      {deal.order_id && (
                        <div className="gss-deal-linked">✓ Linked Order #ORD-{String(deal.order_id).padStart(4, '0')}</div>
                      )}
                    </div>
                  ))}
                  {deals.length === 0 && <div className="gss-kanban-empty">No deals</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function CrmToolsTab({ wvm, showToast }) {
  const [tagForm, setTagForm] = useState({ name: '', color: '#00b4d8' });
  const [qrForm, setQrForm] = useState({ title: '', category: 'sales', body: '' });
  const [whForm, setWhForm] = useState({ url: '', events: 'order.created,deal.won,stock.low' });

  return (
    <div className="gss-cpanel-section">
      <div className="gss-cpanel-grid2">
        <div className="gss-cpanel-card">
          <h3>Customer Tags ({wvm.crmTags.length})</h3>
          <form
            className="gss-form-row"
            style={{ gridTemplateColumns: '1fr 60px auto', marginBottom: 14 }}
            onSubmit={async (e) => {
              e.preventDefault();
              await wvm.saveTag(tagForm);
              setTagForm({ name: '', color: '#00b4d8' });
              showToast('Tag created!');
            }}
          >
            <input className="gss-input" required placeholder="Tag name (e.g. Export Buyer)" value={tagForm.name} onChange={(e) => setTagForm((f) => ({ ...f, name: e.target.value }))} />
            <input className="gss-input" type="color" style={{ padding: 4, height: 40 }} value={tagForm.color} onChange={(e) => setTagForm((f) => ({ ...f, color: e.target.value }))} />
            <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">Add</button>
          </form>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {wvm.crmTags.map((tag) => (
              <span key={tag.id} className="gss-crm-tag" style={{ background: tag.color }}>
                {tag.name} ({tag.customer_count ?? 0})
                <button type="button" onClick={() => wvm.removeTag(tag.id).then(() => showToast('Tag deleted'))}>×</button>
              </span>
            ))}
          </div>
        </div>

        <div className="gss-cpanel-card">
          <h3>Connected Alerts ({wvm.crmWebhooks.length})</h3>
          <form
            className="gss-form-stack"
            style={{ marginBottom: 14 }}
            onSubmit={async (e) => {
              e.preventDefault();
              await wvm.saveWebhook(whForm);
              setWhForm({ url: '', events: 'order.created,deal.won,stock.low' });
              showToast('Webhook registered!');
            }}
          >
            <input className="gss-input" required type="url" placeholder="https://example.com/webhook" value={whForm.url} onChange={(e) => setWhForm((f) => ({ ...f, url: e.target.value }))} />
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="gss-input" placeholder="Events" value={whForm.events} onChange={(e) => setWhForm((f) => ({ ...f, events: e.target.value }))} />
              <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">Save</button>
            </div>
          </form>
          {wvm.crmWebhooks.length === 0 ? (
            <p className="gss-muted">No webhooks registered yet.</p>
          ) : (
            wvm.crmWebhooks.map((w) => (
              <div key={w.id} className="gss-msg-item" style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <code style={{ fontSize: 12, wordBreak: 'break-all' }}>{w.url}</code>
                  <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => wvm.removeWebhook(w.id)}>Delete</button>
                </div>
                <div className="gss-td-sub">Events: {w.events}</div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="gss-cpanel-card">
        <h3>WhatsApp &amp; Follow-up Quick Replies ({wvm.crmQuickReplies.length})</h3>
        <form
          className="gss-form-row"
          style={{ gridTemplateColumns: '1fr 140px 2fr auto', marginBottom: 16 }}
          onSubmit={async (e) => {
            e.preventDefault();
            await wvm.saveQuickReply(qrForm);
            setQrForm({ title: '', category: 'sales', body: '' });
            showToast('Quick reply saved!');
          }}
        >
          <input className="gss-input" required placeholder="Title" value={qrForm.title} onChange={(e) => setQrForm((f) => ({ ...f, title: e.target.value }))} />
          <select className="gss-input" value={qrForm.category} onChange={(e) => setQrForm((f) => ({ ...f, category: e.target.value }))}>
            <option value="sales">Sales</option>
            <option value="orders">Orders</option>
            <option value="inventory">Inventory</option>
            <option value="billing">Billing</option>
            <option value="logistics">Logistics</option>
          </select>
          <input className="gss-input" required placeholder="Message template text..." value={qrForm.body} onChange={(e) => setQrForm((f) => ({ ...f, body: e.target.value }))} />
          <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">Add</button>
        </form>
        <div className="gss-qr-grid">
          {wvm.crmQuickReplies.map((qr) => (
            <div key={qr.id} className="gss-msg-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong>{qr.title}</strong>
                <span className="gss-pill-tag is-blue">{qr.category}</span>
              </div>
              <p style={{ margin: '0 0 10px', fontSize: 13.5, color: '#334155' }}>{qr.body}</p>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="gss-btn gss-btn--cyan gss-btn--sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(qr.body);
                    showToast('Template copied!');
                  }}
                >
                  Copy Text
                </button>
                <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => wvm.removeQuickReply(qr.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CrmAlertsTab({ wvm, showToast }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'unread' | 'low_stock' | 'order' | 'system'
  const [search, setSearch] = useState('');

  const allNotifications = wvm.crmNotifications || [];
  const allActivities = wvm.crmOverview?.recentActivities ?? [];

  const q = search.trim().toLowerCase();

  const filteredNotifications = useMemo(
    () =>
      allNotifications.filter((n) => {
        if (filter === 'unread' && n.is_read) return false;
        if (filter === 'low_stock' && n.kind !== 'low_stock' && n.kind !== 'alert') return false;
        if (filter === 'order' && !String(n.kind || '').includes('order') && !String(n.title || '').toLowerCase().includes('order')) return false;
        if (filter === 'system' && n.kind !== 'system' && n.kind !== 'info') return false;
        if (!q) return true;
        return (
          String(n.title || '').toLowerCase().includes(q) ||
          String(n.message || '').toLowerCase().includes(q) ||
          String(n.kind || '').toLowerCase().includes(q)
        );
      }),
    [allNotifications, filter, q],
  );

  const filteredActivities = useMemo(
    () =>
      allActivities.filter((a) => {
        if (!q) return true;
        return (
          String(a.title || '').toLowerCase().includes(q) ||
          String(a.detail || '').toLowerCase().includes(q)
        );
      }),
    [allActivities, q],
  );

  const notifPager = usePagination(filteredNotifications, 15, `${filter}|${q}`);
  const actPager = usePagination(filteredActivities, 15, q);

  const urgentCount = allNotifications.filter(
    (n) => n.kind === 'low_stock' || n.kind === 'alert',
  ).length;

  return (
    <div className="adm-stack">
      {/* KPI Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        <div className="gss-kpi-card">
          <span>Total Alerts</span>
          <strong>{allNotifications.length}</strong>
          <small>Showing 15 per page</small>
        </div>
        <div className="gss-kpi-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <span>Unread</span>
          <strong>{wvm.crmUnreadCount}</strong>
          <small>Waiting for review</small>
        </div>
        <div className="gss-kpi-card" style={{ borderLeft: '4px solid #dc2626' }}>
          <span>Low Stock / Urgent</span>
          <strong>{urgentCount}</strong>
          <small>Inventory warnings</small>
        </div>
        <div className="gss-kpi-card gss-kpi-card--cyan">
          <span>Activity Events</span>
          <strong>{allActivities.length}</strong>
          <small>Store &amp; CRM timeline</small>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="gss-cpanel-card" style={{ padding: '14px 18px' }}>
        <div className="adm-alert-filters">
          <div className="adm-alert-pills">
            {[
              { id: 'all', label: `All (${allNotifications.length})` },
              { id: 'unread', label: `Unread (${wvm.crmUnreadCount})` },
              { id: 'low_stock', label: `Low Stock (${urgentCount})` },
              { id: 'order', label: 'Orders' },
              { id: 'system', label: 'System' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className={`gss-btn gss-btn--sm ${filter === p.id ? 'gss-btn--navy' : 'gss-btn--outline'}`}
                onClick={() => setFilter(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="adm-inline-actions">
            <input
              type="search"
              className="gss-input"
              style={{ width: 220, padding: '7px 11px', fontSize: 13 }}
              placeholder="Search alerts or activity..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              type="button"
              className="gss-btn gss-btn--outline gss-btn--sm"
              disabled={wvm.crmUnreadCount === 0}
              onClick={() => wvm.markAllNotificationsRead().then(() => showToast('All alerts marked read!'))}
            >
              ✓ Mark All Read
            </button>
          </div>
        </div>
      </div>

      {/* Paginated Notifications + Activity Timeline */}
      <div className="gss-cpanel-grid2" style={{ alignItems: 'start' }}>
        <div className="gss-cpanel-card">
          <div className="gss-card-head">
            <h3 style={{ margin: 0 }}>Alerts &amp; Notifications ({filteredNotifications.length})</h3>
            <span className="gss-muted" style={{ fontSize: 12.5 }}>
              Page {notifPager.page} of {notifPager.totalPages}
            </span>
          </div>
          {filteredNotifications.length === 0 ? (
            <div className="adm-alert-empty">
              <strong>All caught up</strong>
              <span>No alerts match your current filter. New low-stock warnings, orders, and system notices appear here automatically.</span>
            </div>
          ) : (
            <>
              <div className="gss-msg-list">
                {notifPager.pageItems.map((n) => (
                  <div key={n.id} className={`gss-msg-item${!n.is_read ? ' is-unread' : ''}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ color: '#003371' }}>
                        {!n.is_read && <span style={{ color: '#00b4d8', marginRight: 5 }}>●</span>}
                        {n.title}
                      </strong>
                      <span className={`gss-pill-tag ${n.kind === 'low_stock' || n.kind === 'alert' ? 'is-amber' : 'is-blue'}`}>
                        {n.kind || 'info'}
                      </span>
                    </div>
                    <p style={{ margin: '5px 0 4px', fontSize: 13.5, color: '#334155' }}>{n.message}</p>
                    <div className="gss-td-sub">{new Date(n.created_at).toLocaleString()}</div>
                  </div>
                ))}
              </div>
              <PaginationBar pagination={notifPager} itemLabel="alerts" />
            </>
          )}
        </div>

        <div className="gss-cpanel-card">
          <div className="gss-card-head">
            <h3 style={{ margin: 0 }}>Activity Timeline ({filteredActivities.length})</h3>
            <span className="gss-muted" style={{ fontSize: 12.5 }}>
              Page {actPager.page} of {actPager.totalPages}
            </span>
          </div>
          {filteredActivities.length === 0 ? (
            <div className="adm-alert-empty">
              <strong>No activity logged yet</strong>
              <span>Product edits, orders, quotes, and customer actions will show in this timeline.</span>
            </div>
          ) : (
            <>
              <div className="gss-timeline">
                {actPager.pageItems.map((a) => (
                  <div key={a.id} className="gss-timeline-item">
                    <span className="gss-timeline-dot" />
                    <div>
                      <strong>{a.title}</strong>
                      <div className="gss-td-sub">{a.detail} · {new Date(a.created_at).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
              <PaginationBar pagination={actPager} itemLabel="events" compact />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
