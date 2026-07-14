import React, { useState } from 'react';
import DealsTable from './DealsTable.jsx';
import SearchBar from './SearchBar.jsx';
import { contragentName } from '../utils.js';

export default function DealsTab({ data, onNewDeal, onEdit, onDelete }) {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('Усі');
  const [direction, setDirection] = useState('Усі');
  const [status, setStatus] = useState('Усі');

  const filtered = data.deals.filter((d) => {
    if (category !== 'Усі' && d.category !== category) return false;
    if (direction !== 'Усі' && d.direction !== direction) return false;
    if (status !== 'Усі' && d.status !== status) return false;
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      const haystack = (contragentName(data, d.contragentId) + ' ' + d.product).toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });

  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">Угоди та договори<small>Усі операції купівлі-продажу зерна та добрив</small></div>
        <button className="btn btn-amber" onClick={() => onNewDeal(null)}>+ Нова угода</button>
      </div>
      <SearchBar
        value={q}
        onChange={setQ}
        placeholder="Пошук за контрагентом або товаром..."
        filters={
          <>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={selStyle}>
              <option value="Усі">Уся категорія</option>
              <option value="Зерно">Зерно</option>
              <option value="Добрива">Добрива</option>
            </select>
            <select value={direction} onChange={(e) => setDirection(e.target.value)} style={selStyle}>
              <option value="Усі">Купівля / Продаж</option>
              <option value="Купівля">Купівля</option>
              <option value="Продаж">Продаж</option>
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={selStyle}>
              <option value="Усі">Будь-який статус</option>
              <option value="Активна">Активна</option>
              <option value="Виконана">Виконана</option>
              <option value="Скасована">Скасована</option>
            </select>
          </>
        }
      />
      <DealsTable list={filtered} data={data} showCategory onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}

const selStyle = { padding: '9px 10px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 13, background: '#FCFBF8' };
