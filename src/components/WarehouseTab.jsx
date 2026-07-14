import React, { useState } from 'react';
import { getStock, fmtNum, warehouseName } from '../utils.js';
import SearchBar from './SearchBar.jsx';

const selStyle = { padding: '9px 10px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 13, background: '#FCFBF8' };

export default function WarehouseTab({ data, onManageProducts, onAdjust, onConfigureProduct }) {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('Усі');
  const [warehouseId, setWarehouseId] = useState('Усі');

  const all = [
    ...(data.products['Зерно'] || []).map((p) => ({ p, cat: 'Зерно' })),
    ...(data.products['Добрива'] || []).map((p) => ({ p, cat: 'Добрива' }))
  ];

  const filtered = all.filter(({ p, cat }) => {
    if (category !== 'Усі' && cat !== category) return false;
    const cfg = data.warehouseConfig[p];
    if (warehouseId !== 'Усі' && (!cfg || cfg.warehouseId !== warehouseId)) return false;
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      const whName = cfg ? warehouseName(data, cfg.warehouseId) : '';
      if (!(p + ' ' + whName).toLowerCase().includes(needle)) return false;
    }
    return true;
  });

  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">Склад / Залишки<small>Поточні залишки за товарами, місця зберігання та ємність</small></div>
        <div className="panel-actions">
          <button className="btn btn-outline" onClick={onManageProducts}>+ Товар</button>
          <button className="btn btn-outline" onClick={onAdjust}>+ Коригування (інвентаризація)</button>
        </div>
      </div>
      <SearchBar
        value={q}
        onChange={setQ}
        placeholder="Пошук за товаром або складом..."
        filters={
          <>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={selStyle}>
              <option value="Усі">Уся категорія</option>
              <option value="Зерно">Зерно</option>
              <option value="Добрива">Добрива</option>
            </select>
            <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} style={selStyle}>
              <option value="Усі">Усі склади</option>
              {(data.warehouses || []).map((w) => (
                <option key={w.id} value={w.id}>{w.name}{w.address ? ', ' + w.address : ''}</option>
              ))}
            </select>
          </>
        }
      />
      {filtered.length === 0 ? (
        <div className="empty"><b>Нічого не знайдено</b>Спробуйте змінити пошук або фільтр.</div>
      ) : (
        <div className="silo-grid">
          {filtered.map(({ p, cat }) => {
            const stock = getStock(data, p);
            const cfg = data.warehouseConfig[p] || { warehouseId: null, capacity: Math.max(stock, 10) };
            const pct = Math.max(0, Math.min(100, Math.round((stock / cfg.capacity) * 100) || 0));
            return (
              <div className="silo-card" key={p}>
                <div className="silo-product">{p}</div>
                <div className="silo-cat">{cat}</div>
                <div className="silo-shape">
                  <div className="silo-pct">{pct}%</div>
                  <div className={'silo-fill ' + (cat === 'Зерно' ? 'grain' : 'fert')} style={{ height: pct + '%' }}></div>
                </div>
                <div className="silo-qty">{fmtNum(stock, 'т')}</div>
                <div className="silo-cap">з {fmtNum(cfg.capacity, 'т')} ємності</div>
                <div className="silo-loc">{cfg.warehouseId ? warehouseName(data, cfg.warehouseId) : 'Склад не призначено'}</div>
                <button className="btn btn-outline btn-sm silo-edit" onClick={() => onConfigureProduct(p)}>Налаштувати</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
