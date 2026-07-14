import React, { useState } from 'react';

export default function WarehouseConfigForm({ data, product, onSave, onCancel }) {
  const cfg = data.warehouseConfig[product] || { warehouseId: '', capacity: 100 };
  const [warehouseId, setWarehouseId] = useState(cfg.warehouseId || '');
  const [capacity, setCapacity] = useState(cfg.capacity || 100);

  function submit() {
    const cap = parseFloat(capacity) || 100;
    onSave(product, { warehouseId: warehouseId || null, capacity: cap });
  }

  return (
    <>
      <h3>Склад: {product}</h3>
      <div className="modal-sub">Оберіть склад зі списку (додати новий можна у вкладці «Налаштування») та вкажіть ємність.</div>
      <div className="field">
        <label>Склад / місце зберігання</label>
        <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
          <option value="">— не призначено —</option>
          {(data.warehouses || []).map((w) => (
            <option key={w.id} value={w.id}>{w.name}{w.address ? ', ' + w.address : ''}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Ємність, т</label>
        <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
      </div>
      <div className="modal-actions">
        <button className="btn btn-outline" onClick={onCancel}>Скасувати</button>
        <button className="btn btn-amber" onClick={submit}>Зберегти</button>
      </div>
    </>
  );
}
