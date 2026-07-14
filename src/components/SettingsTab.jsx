import React, { useState } from 'react';
import { getStock } from '../utils.js';

export default function SettingsTab({ data, onAddWarehouse, onDeleteWarehouse, onEditWarehouse }) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editAddress, setEditAddress] = useState('');

  const warehouses = data.warehouses || [];

  function productsUsingWarehouse(whId) {
    return Object.entries(data.warehouseConfig)
      .filter(([, cfg]) => cfg.warehouseId === whId)
      .map(([product]) => product);
  }

  function submitNew() {
    if (!name.trim()) { alert('Вкажіть назву складу'); return; }
    onAddWarehouse({ name: name.trim(), address: address.trim() });
    setName('');
    setAddress('');
  }

  function startEdit(w) {
    setEditingId(w.id);
    setEditName(w.name);
    setEditAddress(w.address || '');
  }
  function submitEdit(id) {
    if (!editName.trim()) { alert('Вкажіть назву складу'); return; }
    onEditWarehouse(id, { name: editName.trim(), address: editAddress.trim() });
    setEditingId(null);
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">Склади<small>Місця зберігання зерна та добрив — додавайте чи видаляйте склади й елеватори</small></div>
      </div>

      <div className="drawer-section" style={{ marginBottom: 18 }}>
        <h4>Новий склад</h4>
        <div className="field-row">
          <div className="field" style={{ marginBottom: 8 }}>
            <label>Назва складу / елеватора</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="напр. Елеватор №4" />
          </div>
          <div className="field" style={{ marginBottom: 8 }}>
            <label>Адреса / населений пункт</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="напр. Кременець" />
          </div>
        </div>
        <button className="btn btn-amber" style={{ width: '100%', justifyContent: 'center' }} onClick={submitNew}>+ Додати склад</button>
      </div>

      {warehouses.length === 0 ? (
        <div className="empty"><b>Складів ще немає</b>Додайте перший склад формою вище.</div>
      ) : (
        <table>
          <thead><tr><th>Назва</th><th>Адреса</th><th>Товари на цьому складі</th><th></th></tr></thead>
          <tbody>
            {warehouses.map((w) => {
              const products = productsUsingWarehouse(w.id);
              const isEditing = editingId === w.id;
              return (
                <tr key={w.id}>
                  {isEditing ? (
                    <>
                      <td><input value={editName} onChange={(e) => setEditName(e.target.value)} /></td>
                      <td><input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} /></td>
                      <td style={{ color: 'var(--ink-soft)', fontSize: 12.5 }}>{products.length ? products.join(', ') : '—'}</td>
                      <td>
                        <button className="btn btn-amber btn-sm" onClick={() => submitEdit(w.id)}>Зберегти</button>{' '}
                        <button className="btn btn-outline btn-sm" onClick={() => setEditingId(null)}>Скасувати</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td><b>{w.name}</b></td>
                      <td>{w.address || '—'}</td>
                      <td style={{ color: 'var(--ink-soft)', fontSize: 12.5 }}>{products.length ? products.join(', ') : '—'}</td>
                      <td>
                        <button className="btn btn-outline btn-sm" onClick={() => startEdit(w)}>Редагувати</button>{' '}
                        <button className="btn btn-danger btn-sm" onClick={() => onDeleteWarehouse(w.id)}>Видалити</button>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
