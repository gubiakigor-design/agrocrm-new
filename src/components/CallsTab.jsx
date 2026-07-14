import React, { useState } from 'react';
import { contragentName, nextCall, callDateTime, relativeLabel } from '../utils.js';
import SearchBar from './SearchBar.jsx';

function tagCallStatus(s) {
  if (s === 'Заплановано') return <span className="tag tag-planned">Заплановано</span>;
  if (s === 'Виконано') return <span className="tag tag-done">Виконано</span>;
  return <span className="tag tag-cancel">Скасовано</span>;
}

function NextCallPanel({ data, onMarkStatus, onExportIcs }) {
  const nc = nextCall(data);
  if (!nc) {
    return (
      <div className="empty">
        <b>Немає запланованих дзвінків</b>
        Додайте дзвінок кнопкою «+ Новий дзвінок» нижче — тут з’явиться нагадування про найближчий.
      </div>
    );
  }
  const dt = callDateTime(nc);
  const c = data.contragents.find((x) => x.id === nc.contragentId);
  return (
    <div className="next-call-card">
      <div className="next-call-time"><small>Коли</small>{relativeLabel(dt)}</div>
      <div className="next-call-info">
        <div className="who">{c ? c.name : '—'}{nc.employee ? ' · ' + nc.employee : ''}</div>
        <div className="meta">{nc.date} о {nc.time}{nc.topic ? ' — ' + nc.topic : ''}</div>
      </div>
      <div className="next-call-actions">
        <button className="btn btn-green btn-sm" onClick={() => onMarkStatus(nc.id, 'Виконано')}>✓ Подзвонив(ла)</button>
        <button className="btn btn-outline btn-sm" onClick={() => onExportIcs(nc.id)}>⇩ У календар</button>
        <button className="btn btn-danger btn-sm" onClick={() => onMarkStatus(nc.id, 'Скасовано')}>Скасувати</button>
      </div>
    </div>
  );
}

const selStyle = { padding: '9px 10px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 13, background: '#FCFBF8' };

export default function CallsTab({ data, onNewCall, onEdit, onDelete, onMarkStatus, onExportIcs, onExportAllIcs }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('Усі');
  const now = new Date();

  const filtered = data.calls.filter((cl) => {
    if (status !== 'Усі' && cl.status !== status) return false;
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      const haystack = (contragentName(data, cl.contragentId) + ' ' + (cl.employee || '') + ' ' + (cl.topic || '')).toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });
  const sorted = [...filtered].sort((a, b) => callDateTime(a) - callDateTime(b));

  return (
    <>
      <div className="panel">
        <div className="panel-head"><div className="panel-title">Наступний дзвінок<small>Нагадування про найближчий запланований дзвінок</small></div></div>
        <NextCallPanel data={data} onMarkStatus={onMarkStatus} onExportIcs={onExportIcs} />
      </div>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Усі дзвінки <span className="cnt">{data.calls.length ? '· ' + data.calls.length : ''}</span><small>Заплановані та завершені дзвінки контрагентам</small></div>
          <div className="panel-actions">
            <button className="btn btn-outline" onClick={onExportAllIcs}>⇩ Синхронізувати з календарем (.ics)</button>
            <button className="btn btn-amber" onClick={() => onNewCall(null)}>+ Новий дзвінок</button>
          </div>
        </div>
        <SearchBar
          value={q}
          onChange={setQ}
          placeholder="Пошук за контрагентом, працівником або темою..."
          filters={
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={selStyle}>
              <option value="Усі">Будь-який статус</option>
              <option value="Заплановано">Заплановано</option>
              <option value="Виконано">Виконано</option>
              <option value="Скасовано">Скасовано</option>
            </select>
          }
        />
        {sorted.length === 0 ? (
          <div className="empty"><b>Нічого не знайдено</b>Спробуйте змінити пошук або фільтр.</div>
        ) : (
          <table>
            <thead><tr><th>Дата / час</th><th>Контрагент</th><th>Працівник</th><th>Тема</th><th>Статус</th><th></th></tr></thead>
            <tbody>
              {sorted.map((cl) => {
                const dt = callDateTime(cl);
                const overdue = cl.status === 'Заплановано' && dt < now;
                return (
                  <tr key={cl.id}>
                    <td className={overdue ? 'call-overdue' : ''} style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{cl.date} {cl.time}</td>
                    <td>{contragentName(data, cl.contragentId)}</td>
                    <td>{cl.employee || '—'}</td>
                    <td>{cl.topic || '—'}</td>
                    <td>{tagCallStatus(cl.status)}</td>
                    <td>
                      {cl.status === 'Заплановано' && (
                        <button className="btn btn-green btn-sm" onClick={() => onMarkStatus(cl.id, 'Виконано')}>✓</button>
                      )}{' '}
                      <button className="btn btn-outline btn-sm" onClick={() => onExportIcs(cl.id)}>.ics</button>{' '}
                      <button className="btn btn-outline btn-sm" onClick={() => onEdit(cl.id)}>Редагувати</button>{' '}
                      <button className="btn btn-danger btn-sm" onClick={() => onDelete(cl.id)}>Видалити</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
