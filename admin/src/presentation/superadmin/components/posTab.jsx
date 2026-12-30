import React, { useEffect, useMemo, useState } from 'react';

const POS_KEY = 'dhakal_traders_pos_v1';
const fmt = (n) => Number(n || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const plusDaysISO = (days = 7) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const loadPos = () => {
  try {
    const raw = localStorage.getItem(POS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        sales: Array.isArray(p.sales) ? p.sales : [],
        credits: Array.isArray(p.credits) ? p.credits : [],
        returns: Array.isArray(p.returns) ? p.returns : [],
        costMap: p.costMap && typeof p.costMap === 'object' ? p.costMap : {},
      };
    }
  } catch { /* ignore */ }
  return { sales: [], credits: [], returns: [], costMap: {} };
};

export function PosTab({ wvm, showToast }) {
  const products = wvm.cpanelProducts || [];
  const [sub, setSub] = useState('sell'); // 'today' | 'sell' | 'credit' | 'return'
  const [data, setData] = useState(loadPos);
  const [prodQ, setProdQ] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [lowOnly, setLowOnly] = useState(false);

  // Quick sale state
  const [selectedId, setSelectedId] = useState('');
  const [variant, setVariant] = useState('');
  const [colour, setColour] = useState('');
  const [qty, setQty] = useState(1);
  const [buyCost, setBuyCost] = useState('');
  const [discMode, setDiscMode] = useState('rs');
  const [discount, setDiscount] = useState(0);
  const [payMethod, setPayMethod] = useState('cash');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [dueDate, setDueDate] = useState(plusDaysISO(7));
  const [paidNow, setPaidNow] = useState(0);
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);

  // Credit filter
  const [credFilter, setCredFilter] = useState('pending');

  // Return / Exchange
  const [retMode, setRetMode] = useState('return');
  const [oldProdId, setOldProdId] = useState('');
  const [oldQty, setOldQty] = useState(1);
  const [oldPrice, setOldPrice] = useState(0);
  const [newProdId, setNewProdId] = useState('');
  const [newQty, setNewQty] = useState(1);
  const [newPrice, setNewPrice] = useState(0);
  const [retNote, setRetNote] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(POS_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
  }, [data]);

  const categories = useMemo(() => {
    const s = new Set();
    products.forEach((p) => { if (p.categoryName || p.category) s.add(p.categoryName || p.category); });
    return ['all', ...s];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = prodQ.trim().toLowerCase();
    return products.filter((p) => {
      const cat = p.categoryName || p.category || '';
      if (catFilter !== 'all' && cat !== catFilter) return false;
      if (lowOnly && Number(p.stock || 0) > 2) return false;
      if (q && !`${p.nameEn} ${p.nameNe} ${cat} ${p.sku || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, prodQ, catFilter, lowOnly]);

  const selectedProduct = useMemo(
    () => products.find((p) => String(p.id) === String(selectedId)) || null,
    [products, selectedId],
  );

  useEffect(() => {
    if (!selectedProduct && products.length) {
      setSelectedId(String(products[0].id));
    }
  }, [products, selectedProduct]);

  useEffect(() => {
    if (selectedProduct) {
      setVariant(selectedProduct.unit || 'kg');
      const remembered = data.costMap[selectedProduct.id];
      setBuyCost(remembered !== undefined ? String(remembered) : String(Math.round(Number(selectedProduct.price || 0) * 0.8)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const subTotal = selectedProduct ? Number(selectedProduct.price || 0) * Math.max(1, Number(qty) || 1) : 0;
  const discRs = discMode === 'pct'
    ? Math.round((subTotal * Math.min(100, Math.max(0, Number(discount) || 0))) / 100)
    : Math.min(subTotal, Math.max(0, Number(discount) || 0));
  const total = Math.max(0, subTotal - discRs);
  const unitCost = Math.max(0, Number(buyCost) || 0);
  const profit = total - unitCost * Math.max(1, Number(qty) || 1);
  const advanceRs = payMethod === 'credit' ? Math.min(total, Math.max(0, Number(paidNow) || 0)) : total;
  const dueRs = Math.max(0, total - advanceRs);

  const handleCompleteSale = async () => {
    if (!selectedProduct) return showToast('Select a product first', 'err');
    const saleQty = Math.max(1, Math.floor(Number(qty) || 1));
    if (Number(selectedProduct.stock || 0) < saleQty) {
      return showToast(`Only ${selectedProduct.stock} ${selectedProduct.unit || 'unit'} in stock`, 'err');
    }
    if (payMethod === 'credit' && (!custName.trim() || !custPhone.trim() || !dueDate)) {
      return showToast('Enter customer name, phone, and pay date', 'err');
    }
    setBusy(true);
    try {
      const nextStock = Math.max(0, Number(selectedProduct.stock || 0) - saleQty);
      await wvm.saveProduct(selectedProduct.id, { stock: nextStock });
      const sale = {
        id: `s-${Date.now()}`,
        date: todayISO(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        productId: selectedProduct.id,
        productName: selectedProduct.nameEn || selectedProduct.nameNe,
        unit: variant || selectedProduct.unit || 'kg',
        colour: colour.trim() || 'Standard',
        qty: saleQty,
        unitPrice: Number(selectedProduct.price || 0),
        buyPrice: unitCost,
        discount: discRs,
        total,
        profit,
        payMethod,
        paidNow: advanceRs,
        due: dueRs,
        custName: custName.trim(),
        custPhone: custPhone.trim(),
      };
      const nextCredits = payMethod === 'credit' && dueRs > 0
        ? [{
            id: `c-${Date.now()}`,
            saleId: sale.id,
            name: custName.trim(),
            phone: custPhone.trim(),
            itemLabel: `${sale.productName} ×${saleQty}`,
            originalAmount: dueRs,
            amount: dueRs,
            paidAmount: 0,
            givenDate: todayISO(),
            dueDate,
            paid: false,
            paidDate: '',
          }, ...data.credits]
        : data.credits;

      setData((prev) => ({
        ...prev,
        sales: [sale, ...prev.sales],
        credits: nextCredits,
        costMap: { ...prev.costMap, [selectedProduct.id]: unitCost },
      }));

      setReceipt(sale);
      setQty(1);
      setDiscount(0);
      setPaidNow(0);
      setCustName('');
      setCustPhone('');
      setPayMethod('cash');
      showToast(`Sold ${saleQty}× ${sale.productName} · Rs. ${fmt(total)} (Stock updated: ${nextStock})`);
    } catch (e) {
      showToast(e.message || 'Could not complete sale', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleUndoSale = async (sale) => {
    if (!window.confirm(`Undo sale "${sale.productName} ×${sale.qty}" and restore stock?`)) return;
    const prod = products.find((p) => p.id === sale.productId);
    if (prod) {
      await wvm.saveProduct(prod.id, { stock: Number(prod.stock || 0) + Number(sale.qty || 0) });
    }
    setData((prev) => ({
      ...prev,
      sales: prev.sales.filter((s) => s.id !== sale.id),
      credits: prev.credits.filter((c) => c.saleId !== sale.id),
    }));
    showToast('Sale undone & stock restored');
  };

  const markCreditPaid = (id) => {
    setData((prev) => ({
      ...prev,
      credits: prev.credits.map((c) =>
        c.id === id ? { ...c, paidAmount: (c.paidAmount || 0) + c.amount, amount: 0, paid: true, paidDate: todayISO() } : c,
      ),
    }));
    showToast('Marked as paid');
  };

  const partialPay = (c) => {
    const raw = window.prompt(`Amount received from ${c.name} (Due: Rs. ${fmt(c.amount)}):`, String(c.amount));
    if (raw === null) return;
    const n = Math.min(c.amount, Math.max(0, Number(raw) || 0));
    if (n <= 0) return;
    setData((prev) => ({
      ...prev,
      credits: prev.credits.map((x) => {
        if (x.id !== c.id) return x;
        const left = Math.max(0, x.amount - n);
        return { ...x, paidAmount: (x.paidAmount || 0) + n, amount: left, paid: left === 0, paidDate: left === 0 ? todayISO() : '' };
      }),
    }));
    showToast(`Recorded Rs. ${fmt(n)}`);
  };

  const handleReturnSubmit = async () => {
    const oldP = products.find((p) => String(p.id) === String(oldProdId));
    if (!oldP) return showToast('Pick the returned item', 'err');
    const oq = Math.max(1, Math.floor(Number(oldQty) || 1));
    const oVal = oq * Math.max(0, Number(oldPrice) || 0);
    const oCost = Number(data.costMap[oldP.id] ?? Math.round(Number(oldP.price || 0) * 0.8));
    const oProfitLost = oVal - oCost * oq;

    let newP = null;
    let nq = 0;
    let nVal = 0;
    let nProfitAdded = 0;

    if (retMode === 'exchange') {
      newP = products.find((p) => String(p.id) === String(newProdId));
      if (!newP) return showToast('Pick the new item for exchange', 'err');
      nq = Math.max(1, Math.floor(Number(newQty) || 1));
      if (newP.id !== oldP.id && Number(newP.stock || 0) < nq) {
        return showToast(`Only ${newP.stock} of ${newP.nameEn} in stock`, 'err');
      }
      nVal = nq * Math.max(0, Number(newPrice) || 0);
      const nCost = Number(data.costMap[newP.id] ?? Math.round(Number(newP.price || 0) * 0.8));
      nProfitAdded = nVal - nCost * nq;
    }

    setBusy(true);
    try {
      await wvm.saveProduct(oldP.id, { stock: Number(oldP.stock || 0) + oq });
      if (newP && newP.id !== oldP.id) {
        await wvm.saveProduct(newP.id, { stock: Math.max(0, Number(newP.stock || 0) - nq) });
      }
      const entry = {
        id: `r-${Date.now()}`,
        date: todayISO(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: retMode,
        oldName: oldP.nameEn || oldP.nameNe,
        oldQty: oq,
        oldVal: oVal,
        newName: newP ? (newP.nameEn || newP.nameNe) : '',
        newQty: nq,
        newVal: nVal,
        diff: nVal - oVal,
        profitDelta: nProfitAdded - oProfitLost,
        note: retNote.trim(),
      };
      setData((prev) => ({ ...prev, returns: [entry, ...prev.returns] }));
      setRetNote('');
      showToast(retMode === 'exchange' ? 'Exchange recorded & DB stock updated' : 'Return recorded & stock restored');
    } catch (e) {
      showToast(e.message || 'Failed to update stock', 'err');
    } finally {
      setBusy(false);
    }
  };

  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify({ app: 'DhakalTradersPOS', exportedAt: new Date().toISOString(), ...data }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dhakal-traders-pos-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded');
  };

  const restoreBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!Array.isArray(parsed.sales) || !Array.isArray(parsed.credits)) throw new Error('Invalid');
        setData({
          sales: parsed.sales,
          credits: parsed.credits,
          returns: Array.isArray(parsed.returns) ? parsed.returns : [],
          costMap: parsed.costMap || {},
        });
        showToast('POS backup restored');
      } catch {
        showToast('Invalid backup file', 'err');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Today's metrics
  const today = todayISO();
  const salesToday = data.sales.filter((s) => s.date === today);
  const returnsToday = data.returns.filter((r) => r.date === today);
  const todaySales = Math.max(0, salesToday.reduce((s, x) => s + x.total, 0) + returnsToday.reduce((s, x) => s + x.diff, 0));
  const todayProfit = salesToday.reduce((s, x) => s + x.profit, 0) + returnsToday.reduce((s, x) => s + Number(x.profitDelta || 0), 0);
  const todayCash = salesToday.filter((x) => x.payMethod === 'cash').reduce((s, x) => s + x.total, 0)
    + salesToday.filter((x) => x.payMethod === 'credit').reduce((s, x) => s + Number(x.paidNow || 0), 0);
  const todayQr = salesToday.filter((x) => x.payMethod === 'qr').reduce((s, x) => s + x.total, 0);
  const todayCredit = salesToday.filter((x) => x.payMethod === 'credit').reduce((s, x) => s + Number(x.due ?? x.total), 0);
  const lowItems = products.filter((p) => Number(p.stock || 0) <= 2);
  const unpaidCredits = data.credits.filter((c) => !c.paid);
  const bestSeller = useMemo(() => {
    const map = {};
    salesToday.forEach((s) => {
      map[s.productName] = map[s.productName] || { name: s.productName, qty: 0, rev: 0 };
      map[s.productName].qty += s.qty;
      map[s.productName].rev += s.total;
    });
    return Object.values(map).sort((a, b) => b.qty - a.qty)[0] || null;
  }, [salesToday]);

  const receiptText = receipt
    ? [
        'Dhakal Traders & Suppliers',
        'Bathan, Bagchaur-9, Salyan · +977-9857823400',
        `Date: ${receipt.date} ${receipt.time}`,
        `Item: ${receipt.productName} ×${receipt.qty} (${receipt.unit})`,
        receipt.discount ? `Discount: -Rs. ${fmt(receipt.discount)}` : '',
        `Total: Rs. ${fmt(receipt.total)}`,
        `Payment: ${receipt.payMethod.toUpperCase()}${receipt.due > 0 ? ` (Due: Rs. ${fmt(receipt.due)})` : ''}`,
        receipt.custName ? `Customer: ${receipt.custName} (${receipt.custPhone})` : '',
      ].filter(Boolean).join('\n')
    : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Bar */}
      <div className="adm-editor-bar">
        <div>
          <h2>Quick POS, Udharo (Credit) &amp; Returns</h2>
          <p>Dhakal Traders live DB stock · Cash / QR / Credit · Discounts (Rs. or %) · Backup &amp; Restore</p>
        </div>
        <div className="adm-inline-actions">
          <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={downloadBackup}>⬇ Backup JSON</button>
          <label className="gss-btn gss-btn--outline gss-btn--sm" style={{ cursor: 'pointer', margin: 0 }}>
            ⬆ Restore
            <input type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={restoreBackup} />
          </label>
        </div>
      </div>

      {/* KPI Row */}
      <div className="gss-kpi-grid">
        <div className="gss-kpi-card gss-kpi-card--cyan">
          <span>Today&apos;s Sales</span>
          <strong>Rs. {fmt(todaySales)}</strong>
          <small>Cash Rs. {fmt(todayCash)} · QR Rs. {fmt(todayQr)}</small>
        </div>
        <div className="gss-kpi-card">
          <span>Today&apos;s Profit</span>
          <strong>Rs. {fmt(todayProfit)}</strong>
          <small>Adjusted for returns</small>
        </div>
        <div className="gss-kpi-card">
          <span>Credit Given Today</span>
          <strong>Rs. {fmt(todayCredit)}</strong>
          <small>{unpaidCredits.length} unpaid total</small>
        </div>
        <div className="gss-kpi-card" style={{ borderTop: lowItems.length ? '3px solid #dc2626' : undefined }}>
          <span>Low Stock (≤ 2)</span>
          <strong style={{ color: lowItems.length ? '#dc2626' : '#15803d' }}>{lowItems.length} item(s)</strong>
          <small>{bestSeller ? `Top: ${bestSeller.name} (×${bestSeller.qty})` : 'No sales yet today'}</small>
        </div>
      </div>

      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          ['sell', '⚡ Quick Sale'],
          ['today', `📊 Today's Summary (${salesToday.length + returnsToday.length})`],
          ['credit', `📒 Credit / Udharo (${unpaidCredits.length})`],
          ['return', `🔄 Exchange / Return (${data.returns.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`gss-btn gss-btn--sm ${sub === id ? 'gss-btn--navy' : 'gss-btn--outline'}`}
            onClick={() => setSub(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. QUICK SALE */}
      {sub === 'sell' && (
        <div className="gss-cpanel-grid2">
          <div className="gss-cpanel-card">
            <div className="gss-card-head">
              <h3>Pick Product (Live Stock)</h3>
              <button
                type="button"
                className={`gss-btn gss-btn--sm ${lowOnly ? 'gss-btn--navy' : 'gss-btn--outline'}`}
                style={lowOnly ? { background: '#dc2626', borderColor: '#dc2626' } : undefined}
                onClick={() => setLowOnly((v) => !v)}
              >
                ⚠ Low ≤ 2 ({lowItems.length})
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <input className="gss-input" style={{ flex: 1, minWidth: 160 }} placeholder="Search name or SKU..." value={prodQ} onChange={(e) => setProdQ(e.target.value)} />
              <select className="gss-input" style={{ width: 170 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                {categories.map((c) => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 10, maxHeight: 480, overflowY: 'auto' }}>
              {filteredProducts.map((p) => {
                const isLow = Number(p.stock || 0) <= 2;
                const active = String(p.id) === String(selectedId);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(String(p.id))}
                    style={{
                      textAlign: 'left',
                      background: isLow ? '#fff5f5' : '#fff',
                      border: `2px solid ${active ? '#003371' : isLow ? '#ef4444' : '#e2e8f0'}`,
                      borderRadius: 12,
                      padding: 10,
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <img src={p.img} alt={p.nameEn} style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'block', fontSize: 13.5, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.nameEn}</strong>
                        <span style={{ fontSize: 12, color: '#003371', fontWeight: 700 }}>Rs. {fmt(p.price)}</span>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: isLow ? '#dc2626' : '#15803d' }}>
                          {isLow ? `LOW: ${p.stock} ${p.unit || 'kg'}` : `${p.stock} ${p.unit || 'kg'} left`}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="gss-cpanel-card">
            <h3>Sale Details</h3>
            {selectedProduct ? (
              <div className="gss-form-stack">
                <div style={{ padding: 10, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <strong>{selectedProduct.nameEn}</strong>
                  <div className="gss-td-sub">Sell: Rs. {fmt(selectedProduct.price)} / {selectedProduct.unit || 'kg'} · Stock: {selectedProduct.stock}</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <label className="gss-td-sub">Size / Unit
                    <input className="gss-input" value={variant} onChange={(e) => setVariant(e.target.value)} />
                  </label>
                  <label className="gss-td-sub">Colour / Grade
                    <input className="gss-input" placeholder="Grade A / Standard" value={colour} onChange={(e) => setColour(e.target.value)} />
                  </label>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <label className="gss-td-sub">Quantity
                    <input type="number" min={1} max={Math.max(1, selectedProduct.stock)} className="gss-input" value={qty} onChange={(e) => setQty(e.target.value)} />
                  </label>
                  <label className="gss-td-sub">Buying Cost / unit (Rs.)
                    <input type="number" min={0} className="gss-input" value={buyCost} onChange={(e) => setBuyCost(e.target.value)} />
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                  <label className="gss-td-sub" style={{ flex: 1 }}>Discount ({discMode === 'pct' ? '%' : 'Rs.'})
                    <input type="number" min={0} className="gss-input" value={discount} onChange={(e) => setDiscount(e.target.value)} />
                  </label>
                  <button type="button" className={`gss-btn gss-btn--sm ${discMode === 'rs' ? 'gss-btn--navy' : 'gss-btn--outline'}`} onClick={() => setDiscMode('rs')}>Rs.</button>
                  <button type="button" className={`gss-btn gss-btn--sm ${discMode === 'pct' ? 'gss-btn--navy' : 'gss-btn--outline'}`} onClick={() => setDiscMode('pct')}>%</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {[['cash', '💵 Cash'], ['qr', '📱 QR'], ['credit', '📒 Credit']].map(([m, label]) => (
                    <button key={m} type="button" className={`gss-btn gss-btn--sm ${payMethod === m ? 'gss-btn--navy' : 'gss-btn--outline'}`} onClick={() => setPayMethod(m)}>
                      {label}
                    </button>
                  ))}
                </div>
                {payMethod === 'credit' && (
                  <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 12, padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <input className="gss-input" placeholder="Customer Name *" value={custName} onChange={(e) => setCustName(e.target.value)} />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input className="gss-input" placeholder="Phone *" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} />
                      <input type="date" className="gss-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                    </div>
                    <input type="number" min={0} className="gss-input" placeholder="Paid Now / Advance (Rs.)" value={paidNow} onChange={(e) => setPaidNow(e.target.value)} />
                  </div>
                )}
                <div style={{ background: '#003371', color: '#fff', borderRadius: 12, padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>Subtotal</span><span>Rs. {fmt(subTotal)}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>Discount</span><span>- Rs. {fmt(discRs)}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>Est. Profit</span><span>Rs. {fmt(profit)}</span></div>
                  {payMethod === 'credit' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#fde68a', fontWeight: 700 }}><span>Remaining Udharo</span><span>Rs. {fmt(dueRs)}</span></div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 800, marginTop: 6, paddingTop: 6, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                    <span>TOTAL</span><span>Rs. {fmt(total)}</span>
                  </div>
                </div>
                <button type="button" className="gss-btn gss-btn--cyan" disabled={busy || Number(selectedProduct.stock || 0) < Number(qty || 1)} onClick={handleCompleteSale}>
                  {busy ? 'Saving...' : '✓ Complete Sale & Reduce Stock'}
                </button>
                {receipt && (
                  <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 12, padding: 12, fontSize: 13 }}>
                    <pre style={{ margin: '0 0 8px', whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{receiptText}</pre>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => { navigator.clipboard?.writeText(receiptText); showToast('Bill copied'); }}>📋 Copy Bill</button>
                      <a
                        className="gss-btn gss-btn--navy gss-btn--sm"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={receipt.custPhone ? `https://wa.me/977${receipt.custPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(receiptText)}` : `https://wa.me/?text=${encodeURIComponent(receiptText)}`}
                      >
                        💬 WhatsApp Bill
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ) : <p className="gss-muted">Select a product on the left.</p>}
          </div>
        </div>
      )}

      {/* 2. TODAY'S SUMMARY */}
      {sub === 'today' && (
        <div className="gss-cpanel-card">
          <h3>Today&apos;s Transactions ({today})</h3>
          {salesToday.length === 0 && returnsToday.length === 0 ? (
            <p className="gss-muted">No sales recorded today yet.</p>
          ) : (
            <div className="gss-table-wrap">
              <table className="gss-table">
                <thead>
                  <tr><th>Time</th><th>Item</th><th>Pay</th><th>Total</th><th>Profit</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {salesToday.map((s) => (
                    <tr key={s.id}>
                      <td>{s.time}</td>
                      <td><strong>{s.productName} ×{s.qty}</strong><div className="gss-td-sub">{s.unit} / {s.colour}</div></td>
                      <td><span className={`gss-pill-tag ${s.payMethod === 'credit' ? 'is-amber' : 'is-green'}`}>{s.payMethod}</span></td>
                      <td>Rs. {fmt(s.total)}</td>
                      <td>Rs. {fmt(s.profit)}</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => { setOldProdId(String(s.productId)); setOldQty(s.qty); setOldPrice(Math.round(s.total / Math.max(1, s.qty))); setSub('return'); }}>↩ Return</button>
                        <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" style={{ color: '#dc2626' }} onClick={() => handleUndoSale(s)}>Undo</button>
                      </td>
                    </tr>
                  ))}
                  {returnsToday.map((r) => (
                    <tr key={r.id}>
                      <td>{r.time}</td>
                      <td><strong>[{r.mode.toUpperCase()}] {r.oldName} ×{r.oldQty}</strong>{r.newName ? <div className="gss-td-sub">⇄ {r.newName} ×{r.newQty}</div> : null}</td>
                      <td>—</td>
                      <td style={{ color: r.diff >= 0 ? '#15803d' : '#dc2626', fontWeight: 700 }}>{r.diff >= 0 ? '+' : ''}Rs. {fmt(r.diff)}</td>
                      <td>{r.profitDelta >= 0 ? '+' : ''}Rs. {fmt(r.profitDelta)}</td>
                      <td>{r.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. CREDIT / UDHARO */}
      {sub === 'credit' && (
        <div className="gss-cpanel-card">
          <div className="gss-card-head">
            <h3>Customer Credit (Udharo) Ledger</h3>
            <div style={{ display: 'flex', gap: 6 }}>
              {['pending', 'paid', 'all'].map((f) => (
                <button key={f} type="button" className={`gss-btn gss-btn--sm ${credFilter === f ? 'gss-btn--navy' : 'gss-btn--outline'}`} onClick={() => setCredFilter(f)}>
                  {f === 'pending' ? 'Unpaid' : f === 'paid' ? 'Paid' : 'All'}
                </button>
              ))}
            </div>
          </div>
          {data.credits.filter((c) => credFilter === 'all' || (credFilter === 'paid' ? c.paid : !c.paid)).length === 0 ? (
            <p className="gss-muted">No credit entries here.</p>
          ) : (
            <div className="gss-table-wrap">
              <table className="gss-table">
                <thead>
                  <tr><th>Customer</th><th>Item</th><th>Due Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {data.credits
                    .filter((c) => credFilter === 'all' || (credFilter === 'paid' ? c.paid : !c.paid))
                    .map((c) => {
                      const over = !c.paid && c.dueDate && c.dueDate < today;
                      const digits = String(c.phone || '').replace(/\D/g, '').slice(-10);
                      return (
                        <tr key={c.id} style={over ? { background: '#fff5f5' } : undefined}>
                          <td><strong>{c.name}</strong><div className="gss-td-sub">{c.phone}</div></td>
                          <td>{c.itemLabel}</td>
                          <td style={{ color: over ? '#dc2626' : undefined, fontWeight: over ? 700 : 400 }}>{c.dueDate}{over ? ' (OVERDUE)' : ''}</td>
                          <td><strong>Rs. {fmt(c.paid ? (c.paidAmount || c.originalAmount) : c.amount)}</strong></td>
                          <td><span className={`gss-pill-tag ${c.paid ? 'is-green' : over ? 'is-red' : 'is-amber'}`}>{c.paid ? 'PAID' : 'DUE'}</span></td>
                          <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <a href={`tel:${c.phone}`} className="gss-btn gss-btn--outline gss-btn--sm">📞 Call</a>
                            {!c.paid && (
                              <>
                                <a href={`https://wa.me/977${digits}?text=${encodeURIComponent(`Namaste ${c.name} ji, gentle reminder from Dhakal Traders & Suppliers: Rs. ${fmt(c.amount)} is due for ${c.itemLabel} (pay by ${c.dueDate}).`)}`} target="_blank" rel="noopener noreferrer" className="gss-btn gss-btn--outline gss-btn--sm">💬 Remind</a>
                                <button type="button" className="gss-btn gss-btn--outline gss-btn--sm" onClick={() => partialPay(c)}>Partial</button>
                                <button type="button" className="gss-btn gss-btn--cyan gss-btn--sm" onClick={() => markCreditPaid(c.id)}>✓ Mark Paid</button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 4. EXCHANGE / RETURN */}
      {sub === 'return' && (
        <div className="gss-cpanel-grid2">
          <div className="gss-cpanel-card">
            <h3>Process Exchange or Return</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <button type="button" className={`gss-btn gss-btn--sm ${retMode === 'return' ? 'gss-btn--navy' : 'gss-btn--outline'}`} onClick={() => setRetMode('return')}>↩ Return (Refund)</button>
              <button type="button" className={`gss-btn gss-btn--sm ${retMode === 'exchange' ? 'gss-btn--navy' : 'gss-btn--outline'}`} onClick={() => setRetMode('exchange')}>⇄ Exchange</button>
            </div>
            <div className="gss-form-stack">
              <label className="gss-td-sub">Old Item (returned back to stock)
                <select className="gss-input" value={oldProdId} onChange={(e) => { setOldProdId(e.target.value); const p = products.find((x) => String(x.id) === e.target.value); if (p) setOldPrice(p.price); }}>
                  <option value="">Select item...</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.nameEn} ({p.stock} left · Rs. {p.price})</option>)}
                </select>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <label className="gss-td-sub">Qty <input type="number" min={1} className="gss-input" value={oldQty} onChange={(e) => setOldQty(e.target.value)} /></label>
                <label className="gss-td-sub">Unit Price (Rs.) <input type="number" min={0} className="gss-input" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} /></label>
              </div>
              {retMode === 'exchange' && (
                <>
                  <label className="gss-td-sub">New Item (taken by customer)
                    <select className="gss-input" value={newProdId} onChange={(e) => { setNewProdId(e.target.value); const p = products.find((x) => String(x.id) === e.target.value); if (p) setNewPrice(p.price); }}>
                      <option value="">Select new item...</option>
                      {products.map((p) => <option key={p.id} value={p.id}>{p.nameEn} ({p.stock} left · Rs. {p.price})</option>)}
                    </select>
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <label className="gss-td-sub">New Qty <input type="number" min={1} className="gss-input" value={newQty} onChange={(e) => setNewQty(e.target.value)} /></label>
                    <label className="gss-td-sub">New Unit Price (Rs.) <input type="number" min={0} className="gss-input" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} /></label>
                  </div>
                </>
              )}
              <input className="gss-input" placeholder="Reason / note (optional)" value={retNote} onChange={(e) => setRetNote(e.target.value)} />
              {(() => {
                const oV = Math.max(1, Number(oldQty) || 1) * Math.max(0, Number(oldPrice) || 0);
                const nV = retMode === 'exchange' ? Math.max(1, Number(newQty) || 1) * Math.max(0, Number(newPrice) || 0) : 0;
                const d = nV - oV;
                return (
                  <div style={{ background: '#003371', color: '#fff', borderRadius: 12, padding: 14, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 17 }}>
                    <span>{retMode === 'return' ? 'REFUND TO CUSTOMER' : d > 0 ? 'CUSTOMER PAYS EXTRA' : d < 0 ? 'REFUND DIFFERENCE' : 'EVEN EXCHANGE'}</span>
                    <span>Rs. {fmt(Math.abs(retMode === 'return' ? oV : d))}</span>
                  </div>
                );
              })()}
              <button type="button" className="gss-btn gss-btn--cyan" disabled={busy} onClick={handleReturnSubmit}>
                {busy ? 'Updating DB...' : '✓ Confirm & Update DB Stock'}
              </button>
            </div>
          </div>

          <div className="gss-cpanel-card">
            <h3>Return &amp; Exchange History</h3>
            {data.returns.length === 0 ? <p className="gss-muted">No returns or exchanges yet.</p> : data.returns.map((r) => (
              <div key={r.id} style={{ padding: 10, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <span className={`gss-pill-tag ${r.mode === 'exchange' ? 'is-blue' : 'is-amber'}`}>{r.mode}</span>{' '}
                  <strong>{r.oldName} ×{r.oldQty}</strong>
                  {r.newName && <div className="gss-td-sub">⇄ {r.newName} ×{r.newQty}</div>}
                  {r.note && <div className="gss-td-sub">{r.note}</div>}
                </div>
                <strong style={{ color: r.diff >= 0 ? '#15803d' : '#dc2626' }}>{r.diff >= 0 ? '+' : ''}Rs. {fmt(r.diff)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
