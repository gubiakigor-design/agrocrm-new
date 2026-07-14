import React, { useState } from 'react';

function emptyEmployee() { return { name: '', phone: '', email: '' }; }

export default function ContragentForm({ editing, presetType, onSave, onCancel }) {
  const [name, setName] = useState(editing ? editing.name : '');
  const [type, setType] = useState(editing ? editing.type : (presetType || 'Клієнт'));
  const [edrpou, setEdrpou] = useState(editing ? editing.edrpou || '' : '');
  const [website, setWebsite] = useState(editing ? editing.website || '' : '');
  const [address, setAddress] = useState(editing ? editing.address || '' : '');
  const [employees, setEmployees] = useState(
    editing && editing.employees && editing.employees.length ? editing.employees.map((e) => ({ ...e })) : [emptyEmployee(), emptyEmployee()]
  );

  function updateEmployee(i, field, value) {
    setEmployees((prev) => prev.map((e, idx) => (idx === i ? { ...e, [field]: value } : e)));
  }
  function addEmployee() {
    setEmployees((prev) => [...prev, emptyEmployee()]);
  }
  function removeEmployee(i) {
    setEmployees((prev) => prev.filter((_, idx) => idx !== i));
  }

  function submit() {
    if (!name.trim()) { alert('Вкажіть назву компанії'); return; }
    const cleanEmployees = employees
      .map((e) => ({ name: e.name.trim(), phone: e.phone.trim(), email: e.email.trim() }))
      .filter((e) => e.name || e.phone || e.email);
    onSave({
      name: name.trim(),
      type,
      edrpou: edrpou.trim(),
      website: website.trim(),
      address: address.trim(),
      employees: cleanEmployees
    });
  }

  return (
    <>
      <h3>{editing ? 'Редагувати контрагента' : 'Новий контрагент'}</h3>
      <div className="modal-sub">Дані покупця чи постачальника для угод і розрахунків.</div>

      <div className="field">
        <label>Назва компанії / ФГ</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder='напр. ТОВ «Агросвіт»' />
      </div>
      <div className="field-row">
        <div className="field">
          <label>Тип</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="Клієнт">Покупець</option>
            <option value="Постачальник">Постачальник</option>
            <option value="Обидва">Покупець + Постачальник</option>
          </select>
        </div>
        <div className="field">
          <label>ЄДРПОУ</label>
          <input value={edrpou} onChange={(e) => setEdrpou(e.target.value)} placeholder="12345678" />
        </div>
      </div>
      <div className="field">
        <label>Сайт компанії</label>
        <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="напр. company.ua" />
      </div>

      <div className="dyn-block">
        <label>Працівники (ПІБ, телефон, email)</label>
        {employees.map((e, i) => (
          <div className="dyn-row dyn-row-emp" key={i}>
            <input type="text" value={e.name} onChange={(ev) => updateEmployee(i, 'name', ev.target.value)} placeholder="ПІБ працівника" />
            <input type="text" value={e.phone} onChange={(ev) => updateEmployee(i, 'phone', ev.target.value)} placeholder="Телефон" />
            <input type="email" value={e.email} onChange={(ev) => updateEmployee(i, 'email', ev.target.value)} placeholder="Email" />
            <button type="button" className="dyn-remove" onClick={() => removeEmployee(i)}>✕</button>
          </div>
        ))}
        <button type="button" className="dyn-add" onClick={addEmployee}>+ Додати ще працівника</button>
      </div>

      <div className="field">
        <label>Адреса</label>
        <input value={address} onChange={(e) => setAddress(e.target.value)} />
      </div>
      <div className="modal-actions">
        <button className="btn btn-outline" onClick={onCancel}>Скасувати</button>
        <button className="btn btn-amber" onClick={submit}>Зберегти</button>
      </div>
    </>
  );
}
