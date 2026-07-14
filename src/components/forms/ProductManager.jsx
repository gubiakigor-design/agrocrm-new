import React, { useState } from 'react';

export default function ProductManager({ data, onAdd, onRemove, onClose }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Зерно');

  function submit() {
    if (!name.trim()) { alert('Вкажіть назву товару'); return; }
    onAdd(category, name.trim());
    setName('');
  }

  function listFor(cat) {
    const items = data.products[cat] || [];
    if (!items.length) return <div className="mini-row"><span style={{ color: 'var(--ink-soft)' }}>Немає товарів</span></div>;
    return items.map((p) => (
      <div className="mini-row" key={p}>
        <span>{p}</span>
        <button className="btn btn-danger btn-xs" onClick={() => onRemove(cat, p)}>Видалити</button>
      </div>
    ));
  }

  return (
    <>
      <h3>Товари</h3>
      <div className="modal-sub">Додайте новий товар (культуру чи вид добрива) — він одразу з’явиться у формах угод і на складі.</div>
      <div className="field-row">
        <div className="field">
          <label>Назва товару</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="напр. Гречка" />
        </div>
        <div className="field">
          <label>Категорія</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Зерно">Зерно</option>
            <option value="Добрива">Добрива</option>
          </select>
        </div>
      </div>
      <button className="btn btn-amber" style={{ width: '100%', justifyContent: 'center', marginBottom: 18 }} onClick={submit}>+ Додати товар</button>
      <div className="drawer-section" style={{ marginBottom: 10 }}><h4>Зерно</h4>{listFor('Зерно')}</div>
      <div className="drawer-section"><h4>Добрива</h4>{listFor('Добрива')}</div>
      <div className="modal-actions"><button className="btn btn-outline" onClick={onClose}>Закрити</button></div>
    </>
  );
}
