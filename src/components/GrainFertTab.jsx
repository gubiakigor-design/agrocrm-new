import React, { useState } from 'react';
import DealsTable from './DealsTable.jsx';
import SearchBar from './SearchBar.jsx';
import { dealAmount, fmtMoney, fmtNum, contragentName } from '../utils.js';

function Summary({ list, unit }) {
  const buy = list.filter((d) => d.direction === 'Купівля' && d.status !== 'Скасована');
  const sell = list.filter((d) => d.direction === 'Продаж' && d.status !== 'Скасована');
  const buyVol = buy.reduce((s, d) => s + Number(d.quantity), 0);
  const sellVol = sell.reduce((s, d) => s + Number(d.quantity), 0);
  const buyAmt = buy.reduce((s, d) => s + dealAmount(d), 0);
  const sellAmt = sell.reduce((s, d) => s + dealAmount(d), 0);
  const margin = sellAmt - buyAmt;
  return (
    <div className="summary-row">
      <div className="summary-card"><div className="lab">Закуплено</div><div className="val">{fmtNum(buyVol, unit)}</div></div>
      <div className="summary-card"><div className="lab">Продано</div><div className="val">{fmtNum(sellVol, unit)}</div></div>
      <div className="summary-card"><div className="lab">Сума закупівель</div><div className="val">{fmtMoney(buyAmt)}</div></div>
      <div className="summary-card">
        <div className="lab">Маржа (продаж − закупівля)</div>
        <div className="val" style={{ color: margin >= 0 ? 'var(--ok)' : 'var(--brick)' }}>{fmtMoney(margin)}</div>
      </div>
    </div>
  );
}

const selStyle = { padding: '9px 10px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 13, background: '#FCFBF8' };

export default function GrainFertTab({ data, category, onNewDeal, onEdit, onDelete, onManageProducts }) {
  const [q, setQ] = useState('');
  const [product, setProduct] = useState('Усі');
  const [direction, setDirection] = useState('Усі');
  const [status, setStatus] = useState('Усі');

  const baseList = data.deals.filter((d) => d.category === category);
  const productOptions = data.products[category] || [];

  const filtered = baseList.filter((d) => {
    if (product !== 'Усі' && d.product !== product) return false;
    if (direction !== 'Усі' && d.direction !== direction) return false;
    if (status !== 'Усі' && d.status !== status) return false;
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      const haystack = (contragentName(data, d.contragentId) + ' ' + d.product).toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });

  const isGrain = category === 'Зерно';
  return (
    <>
      <Summary list={baseList} unit="т" />
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">{category}<small>{isGrain ? 'Закупівля та продаж зернових культур' : 'Закупівля та продаж мінеральних добрив'}</small></div>
          <div className="panel-actions">
            <button className="btn btn-outline" onClick={onManageProducts}>+ Товар</button>
            <button className={isGrain ? 'btn btn-amber' : 'btn btn-green'} onClick={() => onNewDeal(category)}>+ Нова операція</button>
          </div>
        </div>
        <SearchBar
          value={q}
          onChange={setQ}
          placeholder="Пошук за контрагентом або товаром..."
          filters={
            <>
              <select value={product} onChange={(e) => setProduct(e.target.value)} style={selStyle}>
                <option value="Усі">Усі товари</option>
                {productOptions.map((p) => <option key={p} value={p}>{p}</option>)}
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
        <DealsTable list={filtered} data={data} showCategory={false} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </>
  );
}
