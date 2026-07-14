import React, { useState } from 'react';

export default function CallForm({ data, editing, presetContragentId, onSave, onCancel }) {
  const initialContragentId = presetContragentId || (editing ? editing.contragentId : (data.contragents[0]?.id || ''));
  const [contragentId, setContragentId] = useState(initialContragentId);
  const [employee, setEmployee] = useState(editing ? editing.employee || '' : '');
  const [status, setStatus] = useState(editing ? editing.status : 'Заплановано');
  const [date, setDate] = useState(editing ? editing.date : new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState(editing ? editing.time : '10:00');
  const [topic, setTopic] = useState(editing ? editing.topic || '' : '');

  const contragent = data.contragents.find((c) => c.id === contragentId);
  const employeeOptions = (contragent && contragent.employees ? contragent.employees.map((e) => e.name).filter(Boolean) : []);

  function submit() {
    if (!contragentId) { alert('Спершу додайте хоча б одного контрагента'); return; }
    if (!date || !time) { alert('Вкажіть дату і час дзвінка'); return; }
    onSave({ contragentId, employee, date, time, topic: topic.trim(), status });
  }

  return (
    <>
      <h3>{editing ? 'Редагувати дзвінок' : 'Новий дзвінок'}</h3>
      <div className="modal-sub">Заплануйте дзвінок контрагенту — його можна синхронізувати з вашим календарем.</div>

      <div className="field">
        <label>Контрагент</label>
        <select value={contragentId} onChange={(e) => { setContragentId(e.target.value); setEmployee(''); }}>
          {data.contragents.length === 0 && <option value="">— немає контрагентів —</option>}
          {data.contragents.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="field-row">
        <div className="field">
          <label>Працівник</label>
          <select value={employee} onChange={(e) => setEmployee(e.target.value)}>
            <option value="">— не вказано —</option>
            {employeeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Статус</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="Заплановано">Заплановано</option>
            <option value="Виконано">Виконано</option>
            <option value="Скасовано">Скасовано</option>
          </select>
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label>Дата</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field">
          <label>Час</label>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label>Тема дзвінка</label>
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="напр. узгодити ціну на партію" />
      </div>
      <div className="modal-actions">
        <button className="btn btn-outline" onClick={onCancel}>Скасувати</button>
        <button className="btn btn-amber" onClick={submit}>Зберегти</button>
      </div>
    </>
  );
}
