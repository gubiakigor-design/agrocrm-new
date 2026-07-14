import React, { useState } from 'react';
import { contragentBalance, fmtMoney, ensureUrl } from '../utils.js';
import SearchBar from './SearchBar.jsx';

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
function EmployeesCell({ c }) {
  const list = c.employees && c.employees.length ? c.employees : [];
  if (!list.length) return <div className="contact-line" style={{ color: 'var(--ink-soft)' }}>Не вказано</div>;
  return list.map((e, i) => (
    <div className="contact-line" key={i}>
      <span className="cname">{e.name || '—'}</span>
      {e.phone ? <> · <span className="cphone">{e.phone}</span></> : null}
      {e.email ? <> · <span className="cphone">{e.email}</span></> : null}
    </div>
  ));
}

function matchesQuery(c, q) {
  if (!q) return true;
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    c.name, c.edrpou, c.website, c.address,
    ...(c.employees || []).flatMap((e) => [e.name, e.phone, e.email])
  ].filter(Boolean).join(' ').toLowerCase();
  return haystack.includes(needle);
}

function ContragentRow({ c, data, onOpenDetail, onEdit, onDelete }) {
  const bal = contragentBalance(data, c.id);
  return (
    <tr className="row-click" onClick={() => onOpenDetail(c.id)}>
      <td>
        <b>{c.name}</b>
        {c.website && (
          <>
            <br />
            <a className="website-link" href={ensureUrl(c.website)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
              {c.website}
            </a>
          </>
        )}
        <br />
        <span style={{ color: 'var(--ink-soft)', fontSize: 12 }}>{c.edrpou ? 'ЄДРПОУ ' + c.edrpou : ''}</span>
        <br />
        {tagForType(c.type)}
      </td>
      <td><EmployeesCell c={c} /></td>
      <td className="num">{balanceNode(bal)}</td>
      <td onClick={(e) => e.stopPropagation()}>
        <button className="btn btn-outline btn-sm" onClick={() => onEdit(c.id)}>Редагувати</button>{' '}
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(c.id)}>Видалити</button>
      </td>
    </tr>
  );
}

function ContragentTable({ list, data, onOpenDetail, onEdit, onDelete, emptyText }) {
  if (list.length === 0) {
    return <div className="empty"><b>{emptyText || 'Тут поки порожньо'}</b>Спробуйте змінити пошук або додайте контрагента кнопкою вище.</div>;
  }
  return (
    <table>
      <thead>
        <tr><th>Назва</th><th>Працівники (ПІБ · телефон · email)</th><th style={{ textAlign: 'right' }}>Баланс</th><th></th></tr>
      </thead>
      <tbody>
        {list.map((c) => (
          <ContragentRow key={c.id} c={c} data={data} onOpenDetail={onOpenDetail} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </tbody>
    </table>
  );
}

export default function ContragentsTab({ data, onNewContragent, onOpenDetail, onEdit, onDelete }) {
  const [q, setQ] = useState('');
  const filtered = data.contragents.filter((c) => matchesQuery(c, q));
  const buyers = filtered.filter((c) => c.type === 'Клієнт' || c.type === 'Обидва');
  const suppliers = filtered.filter((c) => c.type === 'Постачальник' || c.type === 'Обидва');

  return (
    <>
      <div className="panel">
        <SearchBar value={q} onChange={setQ} placeholder="Пошук за назвою, ЄДРПОУ, працівником, телефоном, email, сайтом..." />
      </div>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">
            Покупці <span className="cnt">{buyers.length ? '· ' + buyers.length : ''}</span>
            <small>Контрагенти, яким ми продаємо зерно та добрива</small>
          </div>
          <button className="btn btn-amber" onClick={() => onNewContragent('Клієнт')}>+ Новий покупець</button>
        </div>
        <ContragentTable list={buyers} data={data} onOpenDetail={onOpenDetail} onEdit={onEdit} onDelete={onDelete} />
      </div>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">
            Постачальники <span className="cnt">{suppliers.length ? '· ' + suppliers.length : ''}</span>
            <small>Контрагенти, у яких ми купуємо зерно та добрива</small>
          </div>
          <button className="btn btn-green" onClick={() => onNewContragent('Постачальник')}>+ Новий постачальник</button>
        </div>
        <ContragentTable list={suppliers} data={data} onOpenDetail={onOpenDetail} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </>
  );
}
