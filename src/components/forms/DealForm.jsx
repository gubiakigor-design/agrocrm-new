import React, { useState } from 'react';

export default function DealForm({ data, editing, presetCategory, onSave, onCancel }) {
  const [contragentId, setContragentId] = useState(editing ? editing.contragentId : (data.contragents[0]?.id || ''));
  const [direction, setDirection] = useState(editing ? editing.direction : 'Купівля');
  const [category, setCategory] = useState(editing ? editing.category : (presetCategory || 'Зерно'));
  const productList = data.products[category] || [];
  const [product, setProduct] = useState(editing ? editing.product : (productList[0] || ''));
  const [quantity, setQuantity] = useState(editing ? editing.quantity : '');
  const [price, setPrice] = useState(editing ? editing.price : '');
  const [date, setDate] = useState(editing ? editing.date : new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState(editing ? editing.status : 'Активна');

  function handleCategoryChange(newCat) {
    setCategory(newCat);
    const list = data.products[newCat] || [];
    setProduct(list[0] || '');
  }

  function submit() {
    if (!contragentId) { alert('Спершу додайте хоча б одного контрагента'); return; }
    const q = parseFloat(quantity);
    const p = parseFloat(price);
    if (!q || q <= 0 || !p || p <= 0) { alert('Вкажіть коректну кількість і ціну'); return; }
    onSave({ contragentId, direction, category, product, quantity: q, price: p, date, status });
  }

  return (
    <>
      <h3>{editing ? 'Редагувати угоду' : 'Нова угода'}</h3>
      <div className="modal-sub">Купівля або продаж зерна чи добрив по контрагенту.</div>

      <div className="field">
        <label>Контрагент</label>
        <select value={contragentId} onChange={(e) => setContragentId(e.target.value)}>
          {data.contragents.length === 0 && <option value="">— немає контрагентів —</option>}
          {data.contragents.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="field-row">
        <div className="field">
          <label>Тип операції</label>
          <select value={direction} onChange={(e) => setDirection(e.target.value)}>
            <option value="Купівля">Купівля</option>
            <option value="Продаж">Продаж</option>
          </select>
        </div>
        <div className="field">
          <label>Категорія</label>
          <select value={category} onChange={(e) => handleCategoryChange(e.target.value)}>
            <option value="Зерно">Зерно</option>
            <option value="Добрива">Добрива</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label>Товар</label>
        <select value={product} onChange={(e) => setProduct(e.target.value)}>
          {productList.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div className="field-row">
        <div className="field">
          <label>Кількість, т</label>
          <input type="number" min="0" step="0.1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </div>
        <div className="field">
          <label>Ціна за тонну, ₴</label>
          <input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label>Дата</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field">
          <label>Статус</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="Активна">Активна</option>
            <option value="Виконана">Виконана</option>
            <option value="Скасована">Скасована</option>
          </select>
        </div>
      </div>
      <div className="modal-actions">
        <button className="btn btn-outline" onClick={onCancel}>Скасувати</button>
        <button className="btn btn-amber" onClick={submit}>Зберегти</button>
      </div>
    </>
  );
}
