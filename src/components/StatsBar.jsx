import React from 'react';
import { fmtMoney, fmtNum, totalReceivable, totalPayable, totalStockByCategory } from '../utils.js';

export default function StatsBar({ data }) {
  return (
    <div className="stats">
      <div className="stat-card receivable">
        <div className="stat-label">Винні нам (дебіторка)</div>
        <div className="stat-value">{fmtMoney(totalReceivable(data))}</div>
      </div>
      <div className="stat-card payable">
        <div className="stat-label">Винні ми (кредиторка)</div>
        <div className="stat-value">{fmtMoney(totalPayable(data))}</div>
      </div>
      <div className="stat-card grain">
        <div className="stat-label">Залишок зерна</div>
        <div className="stat-value">{fmtNum(totalStockByCategory(data, 'Зерно'), 'т')}</div>
      </div>
      <div className="stat-card fert">
        <div className="stat-label">Залишок добрив</div>
        <div className="stat-value">{fmtNum(totalStockByCategory(data, 'Добрива'), 'т')}</div>
      </div>
    </div>
  );
}
