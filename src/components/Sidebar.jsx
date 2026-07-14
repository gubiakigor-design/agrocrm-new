import React from 'react';
import { nextCall, callDateTime, relativeLabel } from '../utils.js';

const TABS = [
  { key: 'contragents', label: 'Контрагенти', icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="6.5" r="3.2"/><path d="M3.5 17c1-3.6 3.8-5.5 6.5-5.5s5.5 1.9 6.5 5.5"/></svg>
    )},
  { key: 'deals', label: 'Угоди / Договори', icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3.5" y="3" width="13" height="14" rx="1.4"/><path d="M6.5 7h7M6.5 10h7M6.5 13h4"/></svg>
    )},
  { key: 'grain', label: 'Зерно', icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M10 2.5c2 2 2 4 0 6-2-2-2-4 0-6Z"/><path d="M10 8.5V17.5M6 13c1-1.7 2.4-2.4 4-2.4S12.9 11.3 14 13"/></svg>
    )},
  { key: 'fert', label: 'Добрива', icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="10" r="6.7"/><path d="M10 6.3V10l2.6 2"/></svg>
    )},
  { key: 'calls', label: 'Дзвінки', icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4.5 4c0-.6.4-1 1-1h2c.4 0 .7.2.9.6l1 2.3c.2.4.1.9-.2 1.2L8 8.5c.9 2 2.5 3.6 4.5 4.5l1.4-1.2c.3-.3.8-.4 1.2-.2l2.3 1c.4.2.6.5.6.9v2c0 .6-.4 1-1 1C10.6 16.5 3.5 9.4 3.5 5c0-.6.4-1 1-1Z"/></svg>
    )},
  { key: 'warehouse', label: 'Склад / Залишки', icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="4" y="8" width="12" height="9" rx="1.6"/><path d="M4 8l6-5 6 5"/><path d="M8.3 12.5h3.4v4.5H8.3z"/></svg>
    )},
  { key: 'settings', label: 'Налаштування', icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="10" r="2.6"/><path d="M10 3.2v2M10 14.8v2M16.8 10h-2M5.2 10h-2M14.8 5.2l-1.4 1.4M6.6 13.4l-1.4 1.4M14.8 14.8l-1.4-1.4M6.6 6.6 5.2 5.2"/></svg>
    )}
];

export default function Sidebar({ tab, setTab, data, onReset }) {
  const nc = data ? nextCall(data) : null;
  const badge = nc ? relativeLabel(callDateTime(nc)) : null;

  return (
    <div className="sidebar">
      <div className="brand">
        <svg className="brand-mark" viewBox="0 0 32 32" fill="none">
          <rect x="7" y="12" width="18" height="16" rx="2" fill="#C99A3E"/>
          <path d="M7 12 L16 5 L25 12" stroke="#F4F1E8" strokeWidth="2" strokeLinejoin="round" fill="none"/>
          <rect x="13" y="18" width="6" height="10" fill="#1F2A1C"/>
        </svg>
        <div>
          <div className="brand-text">Elevator CRM</div>
          <div className="brand-sub">Зерно · Добрива</div>
        </div>
      </div>
      <div className="nav">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={'nav-item' + (tab === t.key ? ' active' : '')}
            onClick={() => setTab(t.key)}
          >
            {t.icon}
            {t.label}
            {t.key === 'calls' && badge && <span className="nav-badge">{badge}</span>}
          </button>
        ))}
      </div>
      <div className="sidebar-foot">
        <button className="reset-btn" onClick={onReset}>Скинути дані та почати заново</button>
        <div className="sync-note">Дані зберігаються в Supabase: усі, хто відкриває цей CRM, бачать та оновлюють одну й ту саму базу в реальному часі.</div>
      </div>
    </div>
  );
}
