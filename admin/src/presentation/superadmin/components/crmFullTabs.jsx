import React, { useEffect, useState } from 'react';

/**
 * CRM Flow Tabs:
 * - Shared Inbox (conversations, statuses, quick-reply templates, WhatsApp link)
 * - Broadcasts (tag-targeted campaigns)
 * - Automations (IF -> THEN rules with live ON/OFF toggle)
 */
export function CrmInboxTab({ wvm, showToast }) {
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [newThread, setNewThread] = useState({ show: false, contact_name: '', contact_phone: '', channel: 'whatsapp', body: '' });

  const activeConv = wvm.crmConversations.find((c) => c.id === selectedId) || wvm.crmConversations[0] || null;

  useEffect(() => {
    if (activeConv) {
      if (selectedId !== activeConv.id) setSelectedId(activeConv.id);
      wvm.getConversationMessages(activeConv.id).then(setMessages).catch(() => setMessages([]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConv?.id, wvm.crmConversations.length]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!activeConv || !replyText.trim()) return;
    const msgs = await wvm.sendConversationMessage(activeConv.id, { direction: 'outbound', body: replyText.trim() });
    setMessages(msgs);
    setReplyText('');
    showToast('Reply saved in thread!');
  };

  const handleCreateThread = async (e) => {
    e.preventDefault();
    const row = await wvm.createConversation(newThread);
    setNewThread({ show: false, contact_name: '', contact_phone: '', channel: 'whatsapp', body: '' });
    setSelectedId(row.id);
    showToast('Conversation started!');
  };

  return (
    <div className="gss-cpanel-card">
      <div className="gss-card-head">
        <div>
          <h3>Shared Inbox ({wvm.crmConversations.length})</h3>
          <p className="gss-muted" style={{ margin: '2px 0 0' }}>WhatsApp &amp; website customer threads with Quick Replies.</p>
        </div>
        <button type="button" className="gss-btn gss-btn--navy gss-btn--sm" onClick={() => setNewThread((s) => ({ ...s, show: !s.show }))}>
          {newThread.show ? 'Cancel' : '+ New Conversation'}
        </button>
      </div>

      {newThread.show && (
        <form onSubmit={handleCreateThread} className="gss-crm-form">
          <div className="gss-form-row" style={{ gridTemplateColumns: '1fr 1fr 140px' }}>
            <input className="gss-input" required placeholder="Contact Name *" value={newThread.contact_name} onChange={(e) => setNewThread((s) => ({ ...s, contact_name: e.target.value }))} />
            <input className="gss-input" placeholder="Phone / WhatsApp" value={newThread.contact_phone} onChange={(e) => setNewThread((s) => ({ ...s, contact_phone: e.target.value }))} />
            <select className="gss-input" value={newThread.channel} onChange={(e) => setNewThread((s) => ({ ...s, channel: e.target.value }))}>
              <option value="whatsapp">WhatsApp</option>
              <option value="website">Website</option>
              <option value="phone">Phone</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="gss-input" required placeholder="Opening message..." value={newThread.body} onChange={(e) => setNewThread((s) => ({ ...s, body: e.target.value }))} />
            <button type="submit" className="gss-btn gss-btn--cyan gss-btn--sm">Start</button>
          </div>
        </form>
      )}

      <div className="crm-inbox-grid">
        <div className="crm-inbox-list">
          {wvm.crmConversations.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`crm-conv-item${activeConv?.id === c.id ? ' is-active' : ''}`}
              onClick={() => setSelectedId(c.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <strong>{c.contact_name}</strong>
                <span className={`gss-pill-tag ${c.status === 'resolved' ? 'is-green' : c.status === 'pending' ? 'is-amber' : 'is-blue'}`}>{c.status}</span>
              </div>
              <small>{c.channel.toUpperCase()} · {c.contact_phone || 'No phone'}</small>
              <p>{c.last_message}</p>
            </button>
          ))}
        </div>

        <div className="crm-inbox-pane">
          {!activeConv ? (
            <p className="gss-muted" style={{ padding: 24 }}>Select a conversation to view messages.</p>
          ) : (
            <>
              <div className="crm-pane-head">
                <div>
                  <strong>{activeConv.contact_name}</strong>
                  <div className="gss-td-sub">{activeConv.channel.toUpperCase()} · {activeConv.contact_phone || '—'} · Assigned: {activeConv.assigned_to}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <select
                    className="gss-cp-input"
                    style={{ width: 112 }}
                    value={activeConv.status}
                    onChange={(e) => wvm.updateConversationStatus(activeConv.id, e.target.value).then(() => showToast('Status updated'))}
                  >
                    <option value="open">open</option>
                    <option value="pending">pending</option>
                    <option value="resolved">resolved</option>
                  </select>
                  {activeConv.contact_phone && (
                    <a
                      href={`https://wa.me/977${String(activeConv.contact_phone).replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(replyText || 'Namaste from Dhakal Traders & Suppliers!')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gss-btn gss-btn--cyan gss-btn--sm"
                    >
                      WhatsApp ↗
                    </a>
                  )}
                </div>
              </div>

              <div className="crm-messages-box">
                {messages.map((m) => (
                  <div key={m.id} className={`crm-bubble ${m.direction === 'outbound' ? 'is-out' : 'is-in'}`}>
                    <div>{m.body}</div>
                    <small>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                  </div>
                ))}
              </div>

              <div className="crm-qr-strip">
                {wvm.crmQuickReplies.slice(0, 4).map((qr) => (
                  <button key={qr.id} type="button" onClick={() => setReplyText(qr.body)}>
                    ⚡ {qr.title}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSend} className="crm-reply-bar">
                <input
                  className="gss-input"
                  placeholder="Type reply or pick a Quick Reply above..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
                <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">Send</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function CrmBroadcastsTab({ wvm, showToast }) {
  const [form, setForm] = useState({ title: '', tag_name: 'All Customers', message: '' });

  const handleSend = async (e) => {
    e.preventDefault();
    try {
      await wvm.createBroadcast(form);
      setForm({ title: '', tag_name: 'All Customers', message: '' });
      showToast('Broadcast campaign logged & queued!');
    } catch (err) {
      showToast(err.message || 'Broadcast failed', 'err');
    }
  };

  return (
    <div className="gss-cpanel-grid2">
      <form className="gss-cpanel-card" onSubmit={handleSend}>
        <h3>New Broadcast Campaign</h3>
        <p className="gss-muted" style={{ marginTop: 0 }}>Target buyers by CRM tag (e.g. Timur Buyer, Wholesale, Farmer).</p>
        <div className="gss-form-stack">
          <input className="gss-input" required placeholder="Campaign Title *" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <select className="gss-input" value={form.tag_name} onChange={(e) => setForm((f) => ({ ...f, tag_name: e.target.value }))}>
            <option value="All Customers">All Customers ({wvm.cpanelCustomers.length})</option>
            {wvm.crmTags.map((tag) => (
              <option key={tag.id} value={tag.name}>{tag.name} ({tag.customer_count ?? 0})</option>
            ))}
          </select>
          <textarea className="gss-input" rows={4} required placeholder="Broadcast message content..." value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
          <button type="submit" className="gss-btn gss-btn--navy">📣 Send Broadcast Campaign</button>
        </div>
      </form>

      <div className="gss-cpanel-card">
        <h3>Sent Broadcasts ({wvm.crmBroadcasts.length})</h3>
        <div className="gss-msg-list">
          {wvm.crmBroadcasts.map((b) => (
            <div key={b.id} className="gss-msg-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <strong>{b.title}</strong>
                <span className="gss-pill-tag is-green">{b.status}</span>
              </div>
              <div className="gss-td-sub">Target: {b.tag_name} · {b.recipient_count} recipients</div>
              <p style={{ margin: '6px 0 0', fontSize: 13.5 }}>{b.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CrmAutomationsTab({ wvm, showToast }) {
  const [form, setForm] = useState({ name: '', trigger_event: 'product.stock <= 50', action_type: 'create_notification' });

  const handleCreate = async (e) => {
    e.preventDefault();
    await wvm.createAutomation(form);
    setForm({ name: '', trigger_event: 'product.stock <= 50', action_type: 'create_notification' });
    showToast('Automation rule created!');
  };

  return (
    <div className="gss-cpanel-section">
      <div className="gss-cpanel-card">
        <h3>CRM &amp; Inventory Automations ({wvm.crmAutomations.length})</h3>
        <p className="gss-muted" style={{ marginTop: 0 }}>Automated IF → THEN workflow rules for faster customer replies and stock alerts.</p>
        <form onSubmit={handleCreate} className="gss-form-row" style={{ gridTemplateColumns: '1.2fr 1.2fr 1fr auto', marginBottom: 18 }}>
          <input className="gss-input" required placeholder="Rule Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <select className="gss-input" value={form.trigger_event} onChange={(e) => setForm((f) => ({ ...f, trigger_event: e.target.value }))}>
            <option value="product.stock <= 50">When stock ≤ 50</option>
            <option value="inquiry.created">When quote inquiry received</option>
            <option value="order.sale.completed">When sale order completed</option>
            <option value="deal.stage == won">When CRM deal won</option>
          </select>
          <select className="gss-input" value={form.action_type} onChange={(e) => setForm((f) => ({ ...f, action_type: e.target.value }))}>
            <option value="create_notification">Create Notification</option>
            <option value="create_deal">Create CRM Lead Deal</option>
            <option value="log_activity">Log Activity Event</option>
            <option value="prepare_template">Prepare WhatsApp Reply</option>
          </select>
          <button type="submit" className="gss-btn gss-btn--navy gss-btn--sm">+ Add Rule</button>
        </form>

        <div className="crm-auto-grid">
          {wvm.crmAutomations.map((rule) => (
            <div key={rule.id} className={`crm-auto-card${rule.active ? ' is-on' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong>{rule.name}</strong>
                <button
                  type="button"
                  className={`gss-pill-tag ${rule.active ? 'is-green' : 'is-red'}`}
                  style={{ border: 'none', cursor: 'pointer' }}
                  onClick={() => wvm.toggleAutomation(rule.id, !rule.active).then(() => showToast(`Rule ${!rule.active ? 'enabled' : 'paused'}`))}
                >
                  {rule.active ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="crm-auto-flow">
                <span>IF</span> <code>{rule.trigger_event}</code>
                <span>→</span> <code>{rule.action_type}</code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <small className="gss-muted">Executed {rule.runs_count ?? 0} times</small>
                <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => wvm.removeAutomation(rule.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
