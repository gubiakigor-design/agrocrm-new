import React from 'react';
import { contragentName, dealAmount, fmtMoney, fmtNum } from '../utils.js';

function tagDirection(dir) {
  return dir === 'Купівля' ? <span className="tag tag-buy">Купівля</span> : <span className="tag tag-sell">Продаж</span>;
}
function tagCategory(cat) {
  return cat === 'Зерно' ? <span className="tag tag-grain">Зерно</span> : <span className="tag tag-fert">Добрива</span>;
}
function tagStatus(s) {
  if (s === 'Активна') return <span className="tag tag-active">Активна</span>;
  if (s === 'Виконана') return <span className="tag tag-done">Виконана</span>;
  return <span className="tag tag-cancel">Скасована</span>;
}

export default function DealsTable({ list, data, showCategory, onEdit, onDelete, emptyText }) {
  if (list.length === 0) {
    return <div className="empty"><b>{emptyText || 'Операцій немає'}</b>Спробуйте змінити пошук/фільтр або додайте угоду кнопкою вище.</div>;
  }
  const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <table>
      <thead>
        <tr>
          <th>Дата</th><th>Контрагент</th><th>Тип</th>{showCategory && <th>Категорія</th>}<th>Товар</th>
          <th style={{ textAlign: 'right' }}>К-сть</th><th style={{ textAlign: 'right' }}>Ціна</th>
          <th style={{ textAlign: 'right' }}>Сума</th><th>Статус</th><th></th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((d) => (
          <tr key={d.id}>
            <td style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{d.date}</td>
            <td>{contragentName(data, d.contragentId)}</td>
            <td>{tagDirection(d.direction)}</td>
            {showCategory && <td>{tagCategory(d.category)}</td>}
            <td>{d.product}</td>
            <td className="num">{fmtNum(d.quantity)} т</td>
            <td className="num">{fmtMoney(d.price)}/т</td>
            <td className="num"><b>{fmtMoney(dealAmount(d))}</b></td>
            <td>{tagStatus(d.status)}</td>
            <td>
              <button className="btn btn-outline btn-sm" onClick={() => onEdit(d.id)}>Редагувати</button>{' '}
              <button className="btn btn-danger btn-sm" onClick={() => onDelete(d.id)}>Видалити</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
