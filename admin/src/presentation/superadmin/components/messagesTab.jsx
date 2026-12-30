import React, { useMemo, useState } from 'react';
import { PaginationBar, usePagination } from './paginationBar.jsx';

const SUBJECT_LABELS = {
  timur: 'Timur Trade',
  herbs: 'Medicinal Herbs',
  wholesale: 'Wholesale Order',
  daily: 'Daily Goods',
  inquiry: 'General Inquiry',
};

const CONTACT_STATUSES = [
  { id: 'pending', label: 'Pending', bg: '#fef3c7', fg: '#92400e' },
  { id: 'contacted', label: 'Contacted', bg: '#e0f2fe', fg: '#075985' },
  { id: 'resolved', label: 'Resolved', bg: '#dcfce7', fg: '#166534' },
];

const INQUIRY_STATUSES = [
  { id: 'pending', label: 'Pending', bg: '#fef3c7', fg: '#92400e' },
  { id: 'contacted', label: 'Contacted', bg: '#e0f2fe', fg: '#075985' },
  { id: 'converted', label: 'Converted', bg: '#dcfce7', fg: '#166534' },
  { id: 'closed', label: 'Closed', bg: '#e2e8f0', fg: '#475569' },
];

const statusMeta = (list, id) => list.find((s) => s.id === id) || list[0];

const fmtDate = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-NP', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

const waHref = (phone, text) => {
  const digits = String(phone || '').replace(/\D/g, '').slice(-10);
  if (!digits) return null;
  return `https://wa.me/977${digits}?text=${encodeURIComponent(text)}`;
};

const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export function MessagesTab({ wvm, showToast }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'contacts' | 'inquiries'

  const contacts = wvm.cpanelContacts || [];
  const inquiries = wvm.cpanelInquiries || [];

  const q = query.trim().toLowerCase();

  const filteredContacts = useMemo(() => {
    if (viewMode === 'inquiries') return [];
    return contacts.filter((m) => {
      const s = m.status || 'pending';
      if (statusFilter === 'pending' && s !== 'pending') return false;
      if (statusFilter === 'contacted' && s !== 'contacted') return false;
      if (statusFilter === 'done' && s !== 'resolved') return false;
      if (!q) return true;
      return (
        (m.name || '').toLowerCase().includes(q) ||
        (m.phone || '').toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q) ||
        (m.subject || '').toLowerCase().includes(q) ||
        (m.message || '').toLowerCase().includes(q)
      );
    });
  }, [contacts, viewMode, statusFilter, q]);

  const filteredInquiries = useMemo(() => {
    if (viewMode === 'contacts') return [];
    return inquiries.filter((inq) => {
      const s = inq.status || 'pending';
      if (statusFilter === 'pending' && s !== 'pending') return false;
      if (statusFilter === 'contacted' && s !== 'contacted') return false;
      if (statusFilter === 'done' && s !== 'converted' && s !== 'closed') return false;
      if (!q) return true;
      return (
        (inq.productName || '').toLowerCase().includes(q) ||
        (inq.customerName || '').toLowerCase().includes(q) ||
        (inq.customerPhone || '').toLowerCase().includes(q) ||
        (inq.customerEmail || '').toLowerCase().includes(q) ||
        (inq.address || '').toLowerCase().includes(q) ||
        (inq.note || '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, viewMode, statusFilter, q]);

  const contactPager = usePagination(filteredContacts, 15, `${viewMode}|${statusFilter}|${q}`);
  const inquiryPager = usePagination(filteredInquiries, 15, `${viewMode}|${statusFilter}|${q}`);

  const pendingTotal =
    contacts.filter((c) => (c.status || 'pending') === 'pending').length +
    inquiries.filter((i) => (i.status || 'pending') === 'pending').length;
  const convertedCount = inquiries.filter((i) => i.status === 'converted').length;

  const handleSaveCustomer = async ({ name, phone, email, address }) => {
    try {
      await wvm.saveCustomer(null, { name, phone: phone || '', email: email || '', address: address || '' });
      showToast(`"${name}" added to Customers!`);
    } catch (err) {
      showToast(err.message || 'Could not save customer', 'err');
    }
  };

  const handleCreateDeal = async (inq) => {
    try {
      await wvm.saveDeal(null, {
        title: `${inq.productName} × ${inq.qty} — ${inq.customerName}`,
        customer_name: inq.customerName,
        customer_phone: inq.customerPhone,
        quantity: Number(inq.qty) || 1,
        stage: 'quoted',
        source: 'website',
        notes: [inq.address, inq.note].filter(Boolean).join(' · '),
      });
      await wvm.updateInquiryStatus(inq.id, 'converted');
      showToast(`Quote #INQ-${String(inq.id).padStart(4, '0')} moved to Sales Pipeline!`);
    } catch (err) {
      showToast(err.message || 'Could not create deal', 'err');
    }
  };

  const exportCsv = () => {
    const header = ['Type', 'Ref', 'Date', 'Status', 'Name', 'Phone', 'Email', 'Subject / Product', 'Qty', 'Message / Note', 'Address'];
    const rows = [
      ...contacts.map((m) => [
        'Contact', `#MSG-${String(m.id).padStart(4, '0')}`, m.createdAt, m.status || 'pending',
        m.name, m.phone, m.email, SUBJECT_LABELS[m.subject] || m.subject, '', m.message, '',
      ]),
      ...inquiries.map((inq) => [
        'Quote', `#INQ-${String(inq.id).padStart(4, '0')}`, inq.createdAt, inq.status || 'pending',
        inq.customerName, inq.customerPhone, inq.customerEmail, inq.productName, inq.qty, inq.note, inq.address,
      ]),
    ];
    const csv = [header, ...rows].map((r) => r.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dhakal-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Inquiries exported to CSV!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* KPI Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        <div className="gss-kpi-card">
          <span>Total Received</span>
          <strong>{contacts.length + inquiries.length}</strong>
          <small>Messages &amp; quote requests</small>
        </div>
        <div className="gss-kpi-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <span>Pending Reply</span>
          <strong>{pendingTotal}</strong>
          <small>Needs follow-up</small>
        </div>
        <div className="gss-kpi-card gss-kpi-card--cyan">
          <span>Product Quotes</span>
          <strong>{inquiries.length}</strong>
          <small>Direct wholesale inquiries</small>
        </div>
        <div className="gss-kpi-card gss-kpi-card--navy">
          <span>Converted Deals</span>
          <strong>{convertedCount}</strong>
          <small>Moved to pipeline</small>
        </div>
      </div>

      {/* Toolbar: Search, Type & Status Filters + CSV Export */}
      <div className="gss-cpanel-card" style={{ padding: '14px 16px', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', flex: 1, minWidth: 220 }}>
          <input
            type="search"
            className="gss-input"
            style={{ maxWidth: 260, padding: '8px 12px', fontSize: 13.5 }}
            placeholder="Search name, phone, product..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="gss-cp-input"
            style={{ width: 'auto', minWidth: 140, padding: '8px 10px' }}
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
          >
            <option value="all">All Types ({contacts.length + inquiries.length})</option>
            <option value="contacts">Contact Messages ({contacts.length})</option>
            <option value="inquiries">Quote Inquiries ({inquiries.length})</option>
          </select>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All' },
              { id: 'pending', label: 'Pending' },
              { id: 'contacted', label: 'Contacted' },
              { id: 'done', label: 'Converted / Resolved' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className={`gss-btn gss-btn--sm ${statusFilter === p.id ? 'gss-btn--navy' : 'gss-btn--outline'}`}
                onClick={() => setStatusFilter(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={exportCsv}>
          ↓ Export CSV
        </button>
      </div>

      {/* Lists */}
      <div className={viewMode === 'all' ? 'gss-cpanel-grid2' : ''} style={{ alignItems: 'start' }}>
        {viewMode !== 'inquiries' && (
          <div className="gss-cpanel-card">
            <div className="gss-card-head" style={{ marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>Contact Messages ({filteredContacts.length})</h3>
            </div>
            {filteredContacts.length === 0 ? (
              <p className="gss-muted" style={{ margin: 0 }}>
                No contact messages match your filter. New submissions from <strong>सोधपुछ तथा कोटेशन</strong> appear here automatically.
              </p>
            ) : (
              <>
              <div className="gss-msg-list">
                {contactPager.pageItems.map((m) => {
                  const sMeta = statusMeta(CONTACT_STATUSES, m.status || 'pending');
                  const wa = waHref(m.phone, `Namaste ${m.name}, thank you for contacting Dhakal Traders & Suppliers regarding "${SUBJECT_LABELS[m.subject] || m.subject}".`);
                  return (
                    <div key={m.id} className="gss-msg-item" style={{ padding: 14, borderLeft: `4px solid ${sMeta.fg}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '2px 7px', borderRadius: 6 }}>
                              #MSG-{String(m.id).padStart(4, '0')}
                            </span>
                            <strong style={{ color: '#003371', fontSize: 15 }}>{m.name}</strong>
                            <span style={{ fontSize: 11.5, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: sMeta.bg, color: sMeta.fg }}>
                              {sMeta.label}
                            </span>
                          </div>
                          <div className="gss-td-sub" style={{ marginTop: 4 }}>
                            {SUBJECT_LABELS[m.subject] || m.subject || 'General Inquiry'}
                            {m.createdAt ? ` · ${fmtDate(m.createdAt)}` : ''}
                          </div>
                        </div>
                        <select
                          className="gss-cp-input"
                          style={{ width: 120, padding: '5px 8px', fontSize: 12.5 }}
                          aria-label={`Status for message ${m.id}`}
                          value={m.status || 'pending'}
                          onChange={(e) => {
                            const val = e.target.value;
                            wvm.updateContactStatus(m.id, val)
                              .then(() => showToast(`Message #MSG-${String(m.id).padStart(4, '0')} marked ${val}`))
                              .catch((err) => showToast(err.message || 'Update failed', 'err'));
                          }}
                        >
                          {CONTACT_STATUSES.map((s) => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8, fontSize: 13, color: '#334155' }}>
                        {m.phone && <span>📞 <strong>{m.phone}</strong></span>}
                        {m.email && <span>✉ {m.email}</span>}
                      </div>

                      <p style={{ margin: '10px 0', fontSize: 13.5, lineHeight: 1.55, color: '#1e293b', background: '#f8fafc', padding: '10px 12px', borderRadius: 10 }}>
                        {m.message}
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                        {wa && (
                          <a href={wa} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--cyan gss-btn--sm">
                            WhatsApp
                          </a>
                        )}
                        {m.phone && (
                          <a href={`tel:${m.phone}`} className="gss-btn gss-btn--outline gss-btn--sm">
                            Call
                          </a>
                        )}
                        {m.email && (
                          <a href={`mailto:${m.email}`} className="gss-btn gss-btn--outline gss-btn--sm">
                            Email
                          </a>
                        )}
                        <button
                          type="button"
                          className="gss-btn gss-btn--outline gss-btn--sm"
                          onClick={() => handleSaveCustomer({ name: m.name, phone: m.phone, email: m.email })}
                        >
                          + Save Customer
                        </button>
                        <button
                          type="button"
                          className="gss-btn gss-btn--danger gss-btn--sm"
                          style={{ marginLeft: 'auto' }}
                          onClick={() => {
                            if (!window.confirm(`Delete message from "${m.name}"?`)) return;
                            wvm.removeContact(m.id)
                              .then(() => showToast('Message deleted'))
                              .catch((err) => showToast(err.message || 'Delete failed', 'err'));
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <PaginationBar pagination={contactPager} itemLabel="messages" compact />
              </>
            )}
          </div>
        )}

        {viewMode !== 'contacts' && (
          <div className="gss-cpanel-card">
            <div className="gss-card-head" style={{ marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>Product Quote Inquiries ({filteredInquiries.length})</h3>
            </div>
            {filteredInquiries.length === 0 ? (
              <p className="gss-muted" style={{ margin: 0 }}>
                No product quote inquiries match your filter.
              </p>
            ) : (
              <>
              <div className="gss-msg-list">
                {inquiryPager.pageItems.map((inq) => {
                  const sMeta = statusMeta(INQUIRY_STATUSES, inq.status || 'pending');
                  const wa = waHref(inq.customerPhone, `Namaste ${inq.customerName}, regarding your quote request #INQ-${String(inq.id).padStart(4, '0')} for ${inq.productName} (${inq.qty} units) from Dhakal Traders & Suppliers.`);
                  return (
                    <div key={inq.id} className="gss-msg-item" style={{ padding: 14, borderLeft: `4px solid ${sMeta.fg}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '2px 7px', borderRadius: 6 }}>
                              #INQ-{String(inq.id).padStart(4, '0')}
                            </span>
                            <strong style={{ color: '#003371', fontSize: 15 }}>
                              {inq.productName} × {inq.qty}
                            </strong>
                            <span style={{ fontSize: 11.5, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: sMeta.bg, color: sMeta.fg }}>
                              {sMeta.label}
                            </span>
                          </div>
                          <div className="gss-td-sub" style={{ marginTop: 4 }}>
                            {inq.customerName}
                            {inq.createdAt ? ` · ${fmtDate(inq.createdAt)}` : ''}
                          </div>
                        </div>
                        <select
                          className="gss-cp-input"
                          style={{ width: 120, padding: '5px 8px', fontSize: 12.5 }}
                          aria-label={`Status for inquiry ${inq.id}`}
                          value={inq.status || 'pending'}
                          onChange={(e) => {
                            const val = e.target.value;
                            wvm.updateInquiryStatus(inq.id, val)
                              .then(() => showToast(`Quote #INQ-${String(inq.id).padStart(4, '0')} marked ${val}`))
                              .catch((err) => showToast(err.message || 'Update failed', 'err'));
                          }}
                        >
                          {INQUIRY_STATUSES.map((s) => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8, fontSize: 13, color: '#334155' }}>
                        {inq.customerPhone && <span>📞 <strong>{inq.customerPhone}</strong></span>}
                        {inq.customerEmail && <span>✉ {inq.customerEmail}</span>}
                        {inq.address && <span>📍 {inq.address}</span>}
                      </div>

                      {inq.note && (
                        <p style={{ margin: '10px 0', fontSize: 13.5, lineHeight: 1.55, color: '#1e293b', background: '#f8fafc', padding: '10px 12px', borderRadius: 10 }}>
                          {inq.note}
                        </p>
                      )}

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                        {wa && (
                          <a href={wa} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--cyan gss-btn--sm">
                            WhatsApp
                          </a>
                        )}
                        {inq.customerPhone && (
                          <a href={`tel:${inq.customerPhone}`} className="gss-btn gss-btn--outline gss-btn--sm">
                            Call
                          </a>
                        )}
                        <button
                          type="button"
                          className="gss-btn gss-btn--outline gss-btn--sm"
                          onClick={() => handleSaveCustomer({ name: inq.customerName, phone: inq.customerPhone, email: inq.customerEmail, address: inq.address })}
                        >
                          + Save Customer
                        </button>
                        {inq.status !== 'converted' && (
                          <button
                            type="button"
                            className="gss-btn gss-btn--navy gss-btn--sm"
                            onClick={() => handleCreateDeal(inq)}
                          >
                            → Add to Pipeline
                          </button>
                        )}
                        <button
                          type="button"
                          className="gss-btn gss-btn--danger gss-btn--sm"
                          style={{ marginLeft: 'auto' }}
                          onClick={() => {
                            if (!window.confirm(`Delete quote inquiry from "${inq.customerName}"?`)) return;
                            wvm.removeInquiry(inq.id)
                              .then(() => showToast('Quote inquiry deleted'))
                              .catch((err) => showToast(err.message || 'Delete failed', 'err'));
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <PaginationBar pagination={inquiryPager} itemLabel="inquiries" compact />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
