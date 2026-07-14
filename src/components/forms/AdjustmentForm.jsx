import React, { useState } from 'react';

export default function AdjustmentForm({ data, onSave, onCancel }) {
  const allProducts = [...(data.products['Зерно'] || []), ...(data.products['Добрива'] || [])];
  const [product, setProduct] = useState(allProducts[0] || '');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');

  function submit() {
    const amt = parseFloat(amount);
    if (!amt) { alert("Вкажіть величину коригування"); return; }
    onSave({ product, amount: amt, reason: reason.trim() });
  }

  return (
    <>
      <h3>Коригування залишків</h3>
      <div className="modal-sub">Для інвентаризації: додайте або відніміть тонни вручну.</div>
      <div className="field">
        <label>Товар</label>
        <select value={product} onChange={(e) => setProduct(e.target.value)}>
          {allProducts.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div className="field">
        <label>Коригування, т (може бути від'ємним)</label>
        <input type="number" step="0.1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="напр. -2.5 або 5" />
      </div>
      <div className="field">
        <label>Причина</label>
        <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="напр. пересортиця, усушка..." />
      </div>
      <div className="modal-actions">
        <button className="btn btn-outline" onClick={onCancel}>Скасувати</button>
        <button className="btn btn-amber" onClick={submit}>Зберегти</button>
      </div>
    </>
  );
}
