import React from 'react';

const TAB_META = {
  contragents: { title: 'Контрагенти', sub: 'Покупці та постачальники, баланс взаєморозрахунків' },
  deals: { title: 'Угоди / Договори', sub: 'Усі операції купівлі-продажу зерна та добрив' },
  grain: { title: 'Зерно', sub: 'Закупівля та продаж зернових культур' },
  fert: { title: 'Добрива', sub: 'Закупівля та продаж мінеральних добрив' },
  calls: { title: 'Дзвінки', sub: 'Заплановані дзвінки та нагадування, синхронізація з календарем' },
  warehouse: { title: 'Склад / Залишки', sub: 'Поточні залишки, місця зберігання, ємність' },
  settings: { title: 'Налаштування', sub: 'Управління складами та елеваторами' }
};

export default function TopBar({ tab, syncStatus }) {
  const meta = TAB_META[tab];
  const today = new Date().toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });

  let statusHtml;
  if (syncStatus.kind === 'ok') {
    statusHtml = <span><span style={{ color: 'var(--ok)' }}>●</span> синхронізовано о {syncStatus.time}</span>;
  } else if (syncStatus.kind === 'offline') {
    statusHtml = <span><span style={{ color: 'var(--brick)' }}>●</span> Supabase не налаштовано — працюємо локально</span>;
  } else if (syncStatus.kind === 'error') {
    statusHtml = <span><span style={{ color: 'var(--brick)' }}>●</span> помилка з'єднання з базою, о {syncStatus.time}</span>;
  } else {
    statusHtml = <span><span style={{ color: 'var(--ink-soft)' }}>●</span> підключення...</span>;
  }

  return (
    <div className="topbar">
      <div>
        <h1 className="page-title">{meta.title}</h1>
        <div className="page-sub">{meta.sub}</div>
      </div>
      <div className="topbar-right">
        <div className="topbar-date">{today}</div>
        <div className="sync-status">{statusHtml}</div>
      </div>
    </div>
  );
}
