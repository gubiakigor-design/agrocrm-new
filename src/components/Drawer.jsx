import React, { useState } from 'react';
import { contragentBalance, dealAmount, fmtMoney, ensureUrl } from '../utils.js';

function tagForType(t) {
  if (t === 'Клієнт') return <span className="tag tag-client">Покупець</span>;
  if (t === 'Постачальник') return <span className="tag tag-supplier">Постачальник</span>;
  return <span className="tag tag-both">Покупець + Постачальник</span>;
}
function balanceNode(bal) {
  if (Math.abs(bal) < 1) return <span className="balance-zero">Розрахунок завершено</span>;
  if (bal > 0) return <span className="balance-pos">Винен нам {fmtMoney(bal)}</span>;
  return <span className="balance-neg">Винні {fmtMoney(-bal)}</span>;
}
function tagCallStatus(s) {
  if (s === 'Заплановано') return <span className="tag tag-planned">Заплановано</span>;
  if (s === 'Виконано') return <span className="tag tag-done">Виконано</span>;
  return <span className="tag tag-cancel">Скасовано</span>;
}

export default function Drawer({ data, contragentId, onClose, onAddPayment, onOpenCallForm }) {
  const c = data.contragents.find((x) => x.id === contragentId);
  const [payDir, setPayDir] = useState('Надходження');
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
  const [payComment, setPayComment] = useState('');

  if (!c) return null;

  const bal = contragentBalance(data, c.id);
  const deals = data.deals.filter((d) => d.contragentId === contragentId).sort((a, b) => b.date.localeCompare(a.date));
  const pays = data.payments.filter((p) => p.contragentId === contragentId).sort((a, b) => b.date.localeCompare(a.date));
  const calls = data.calls.filter((cl) => cl.contragentId === contragentId).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  function submitPayment() {
    const amount = parseFloat(payAmount);
    if (!amount || amount <= 0) { alert('Вкажіть суму платежу'); return; }
    onAddPayment(contragentId, { direction: payDir, amount, date: payDate, comment: payComment.trim() });
    setPayAmount('');
    setPayComment('');
  }

  return (
    <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="drawer">
        <div className="drawer-head">
          <h3 className="drawer-title">{c.name}</h3>
          <button className="drawer-close" onClick={onClose}>✕</button>
        </div>
        <div className="drawer-meta">
          {tagForType(c.type)} · {c.address || ''}
          {c.website && <> · <a className="website-link" href={ensureUrl(c.website)} target="_blank" rel="noreferrer">{c.website}</a></>}
        </div>

        <div className="drawer-section">
          <h4>Поточний баланс</h4>
          <div style={{ fontSize: 16 }}>{balanceNode(bal)}</div>
        </div>

        <div className="drawer-section">
          <h4>Працівники</h4>
          {(c.employees && c.employees.length ? c.employees : []).map((e, i) => (
            <div className="mini-row" key={i}>
              <span>{e.name || '—'}</span>
              <span className="num" style={{ fontFamily: 'var(--sans)' }}>{e.phone || ''}{e.email ? ' · ' + e.email : ''}</span>
            </div>
          ))}
          {(!c.employees || !c.employees.length) && <div className="mini-row"><span style={{ color: 'var(--ink-soft)' }}>Не вказано</span></div>}
        </div>

        <div className="drawer-section">
          <h4>Додати платіж</h4>
          <div className="field-row">
            <div className="field" style={{ marginBottom: 8 }}>
              <label>Напрямок</label>
              <select value={payDir} onChange={(e) => setPayDir(e.target.value)}>
                <option>Надходження</option>
                <option>Виплата</option>
              </select>
            </div>
            <div className="field" style={{ marginBottom: 8 }}>
              <label>Сума, ₴</label>
              <input type="number" min="0" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} placeholder="0" />
            </div>
          </div>
          <div className="field" style={{ marginBottom: 8 }}>
            <label>Дата</label>
            <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
          </div>
          <div className="field" style={{ marginBottom: 10 }}>
            <label>Коментар</label>
            <input value={payComment} onChange={(e) => setPayComment(e.target.value)} placeholder="напр. оплата за договором №..." />
          </div>
          <button className="btn btn-amber" style={{ width: '100%', justifyContent: 'center' }} onClick={submitPayment}>Зберегти платіж</button>
        </div>

        <div className="drawer-section">
          <h4>Заплановані та минулі дзвінки</h4>
          {calls.length === 0 && <div className="mini-row"><span style={{ color: 'var(--ink-soft)' }}>Дзвінків ще немає</span></div>}
          {calls.map((cl) => (
            <div className="mini-row" key={cl.id}>
              <span>{cl.date} {cl.time} · {cl.employee || '—'}{cl.topic ? ' — ' + cl.topic : ''}</span>
              <span>{tagCallStatus(cl.status)}</span>
            </div>
          ))}
          <button className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
            onClick={() => { onClose(); onOpenCallForm(contragentId); }}>+ Запланувати дзвінок</button>
        </div>

        <div className="drawer-section">
          <h4>Історія угод</h4>
          {deals.length === 0 && <div className="mini-row"><span style={{ color: 'var(--ink-soft)' }}>Угод ще немає</span></div>}
          {deals.map((d) => (
            <div className="mini-row" key={d.id}>
              <span>{d.date} · {d.direction} {d.product} ({d.quantity} т)</span>
              <span className="num">{fmtMoney(dealAmount(d))}</span>
            </div>
          ))}
        </div>
        <div className="drawer-section">
          <h4>Історія платежів</h4>
          {pays.length === 0 && <div className="mini-row"><span style={{ color: 'var(--ink-soft)' }}>Платежів ще немає</span></div>}
          {pays.map((p) => (
            <div className="mini-row" key={p.id}>
              <span>{p.date} · {p.direction}{p.comment ? ' — ' + p.comment : ''}</span>
              <span className="num">{p.direction === 'Надходження' ? '+' : '-'}{fmtMoney(p.amount).replace('-', '')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
