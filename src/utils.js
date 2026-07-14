export const GRAIN_DEFAULT = ['Пшениця', 'Кукурудза', 'Ячмінь', 'Соняшник', 'Соя', 'Ріпак'];
export const FERT_DEFAULT = ['Аміачна селітра', 'Карбамід (Урея)', 'НПК (Нітроамофоска)', 'Калійна сіль', 'Суперфосфат', 'КАС (рідкий)'];

export function uid(prefix) {
  return prefix + '_' + Math.random().toString(36).slice(2, 9);
}
export function pad2(n) {
  return String(n).padStart(2, '0');
}
export function toDateStr(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
export function addDays(base, n) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}
export function ensureUrl(w) {
  if (!w) return '#';
  return /^https?:\/\//i.test(w) ? w : 'https://' + w;
}
export function fmtMoney(n) {
  const sign = n < 0 ? '-' : '';
  return sign + Math.abs(Math.round(n)).toLocaleString('uk-UA') + ' ₴';
}
export function fmtNum(n, unit) {
  return Number(n).toLocaleString('uk-UA') + (unit ? ' ' + unit : '');
}

export function dealAmount(d) {
  return d.quantity * d.price;
}

export function contragentName(data, id) {
  const c = data.contragents.find((x) => x.id === id);
  return c ? c.name : '—';
}

export function contragentBalance(data, id) {
  let bal = 0;
  data.deals.forEach((d) => {
    if (d.contragentId !== id || d.status === 'Скасована') return;
    if (d.direction === 'Продаж') bal += dealAmount(d);
    else bal -= dealAmount(d);
  });
  data.payments.forEach((p) => {
    if (p.contragentId !== id) return;
    if (p.direction === 'Надходження') bal -= p.amount;
    else bal += p.amount;
  });
  return bal;
}

export function getStock(data, product) {
  let purchased = 0,
    sold = 0;
  data.deals.forEach((d) => {
    if (d.product !== product || d.status === 'Скасована') return;
    if (d.direction === 'Купівля') purchased += Number(d.quantity);
    else sold += Number(d.quantity);
  });
  const adj = data.adjustments
    .filter((a) => a.product === product)
    .reduce((s, a) => s + Number(a.amount), 0);
  return purchased - sold + adj;
}

export function totalReceivable(data) {
  return data.contragents.reduce((s, c) => {
    const b = contragentBalance(data, c.id);
    return s + (b > 0 ? b : 0);
  }, 0);
}
export function totalPayable(data) {
  return data.contragents.reduce((s, c) => {
    const b = contragentBalance(data, c.id);
    return s + (b < 0 ? -b : 0);
  }, 0);
}
export function totalStockByCategory(data, cat) {
  return (data.products[cat] || []).reduce((s, p) => s + getStock(data, p), 0);
}

export function warehouseName(data, id) {
  const w = (data.warehouses || []).find((x) => x.id === id);
  return w ? w.name + (w.address ? ', ' + w.address : '') : '—';
}

export function callDateTime(c) {
  return new Date(c.date + 'T' + (c.time || '09:00') + ':00');
}
export function nextCall(data) {
  const now = new Date();
  return (
    data.calls
      .filter((c) => c.status === 'Заплановано' && callDateTime(c) >= now)
      .sort((a, b) => callDateTime(a) - callDateTime(b))[0] || null
  );
}
export function relativeLabel(dt) {
  const now = new Date();
  const diffMin = Math.round((dt - now) / 60000);
  const timeStr = pad2(dt.getHours()) + ':' + pad2(dt.getMinutes());
  if (diffMin < 0) return 'прострочено · ' + timeStr;
  if (diffMin < 60) return 'через ' + diffMin + ' хв';
  const sameDay = dt.toDateString() === now.toDateString();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const isTomorrow = dt.toDateString() === tomorrow.toDateString();
  if (sameDay) return 'сьогодні о ' + timeStr;
  if (isTomorrow) return 'завтра о ' + timeStr;
  return dt.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' }) + ' о ' + timeStr;
}

function icsDateTime(date, time) {
  const [y, m, d] = date.split('-');
  const [hh, mm] = (time || '09:00').split(':');
  return `${y}${m}${d}T${pad2(hh)}${pad2(mm)}00`;
}
function icsEscape(s) {
  return String(s || '')
    .replace(/[\n\r]/g, ' ')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}
export function buildICS(data, calls) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Elevator CRM//UK', 'CALSCALE:GREGORIAN'];
  const now = new Date();
  calls.forEach((c) => {
    lines.push('BEGIN:VEVENT');
    lines.push('UID:' + c.id + '@elevator-crm');
    lines.push('DTSTAMP:' + icsDateTime(toDateStr(now), pad2(now.getHours()) + ':' + pad2(now.getMinutes())));
    lines.push('DTSTART:' + icsDateTime(c.date, c.time));
    lines.push(
      'SUMMARY:' +
        icsEscape('Дзвінок: ' + contragentName(data, c.contragentId) + (c.employee ? ' (' + c.employee + ')' : ''))
    );
    lines.push('DESCRIPTION:' + icsEscape(c.topic || ''));
    lines.push('END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
export function downloadICS(filename, content) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function seedData() {
  const products = { Зерно: [...GRAIN_DEFAULT], Добрива: [...FERT_DEFAULT] };
  const contragents = [
    {
      id: uid('c'),
      name: 'ТОВ "Агросвіт Плюс"',
      type: 'Клієнт',
      edrpou: '34567812',
      website: 'agrosvit.ua',
      employees: [
        { name: 'Олена Мельник', phone: '+380 67 123 45 67', email: 'melnyk@agrosvit.ua' },
        { name: 'Богдан Швець', phone: '+380 63 555 22 11', email: 'shvets@agrosvit.ua' }
      ],
      address: 'м. Тернопіль'
    },
    {
      id: uid('c'),
      name: 'ФГ "Колос Поділля"',
      type: 'Постачальник',
      edrpou: '41234567',
      website: 'kolospodillya.com',
      employees: [{ name: 'Ігор Ткачук', phone: '+380 50 234 56 78', email: 'tkachuk@kolospodillya.com' }],
      address: 'с. Великі Бірки'
    },
    {
      id: uid('c'),
      name: 'ТОВ "АгроХім Трейд"',
      type: 'Постачальник',
      edrpou: '39887766',
      website: 'agrohimtrade.ua',
      employees: [
        { name: 'Наталія Гнатюк', phone: '+380 68 345 67 89', email: 'hnatiuk@agrohimtrade.ua' },
        { name: 'Роман Кравець', phone: '+380 44 200 10 20', email: 'kravets@agrohimtrade.ua' }
      ],
      address: 'м. Львів'
    },
    {
      id: uid('c'),
      name: 'СТОВ "Нива-2005"',
      type: 'Обидва',
      edrpou: '30112233',
      website: '',
      employees: [{ name: 'Петро Савчук', phone: '+380 97 456 78 90', email: 'savchuk.p@gmail.com' }],
      address: 'с. Байківці'
    }
  ];
  const [agrosvit, kolos, agrohim, nyva] = contragents;

  const deals = [
    { id: uid('d'), contragentId: kolos.id, date: '2026-06-02', direction: 'Купівля', category: 'Зерно', product: 'Пшениця', quantity: 120, price: 8200, status: 'Виконана' },
    { id: uid('d'), contragentId: nyva.id, date: '2026-06-10', direction: 'Купівля', category: 'Зерно', product: 'Кукурудза', quantity: 80, price: 7100, status: 'Виконана' },
    { id: uid('d'), contragentId: agrosvit.id, date: '2026-06-18', direction: 'Продаж', category: 'Зерно', product: 'Пшениця', quantity: 60, price: 9400, status: 'Виконана' },
    { id: uid('d'), contragentId: agrohim.id, date: '2026-06-05', direction: 'Купівля', category: 'Добрива', product: 'Аміачна селітра', quantity: 40, price: 15500, status: 'Виконана' },
    { id: uid('d'), contragentId: nyva.id, date: '2026-06-20', direction: 'Продаж', category: 'Добрива', product: 'Аміачна селітра', quantity: 15, price: 18200, status: 'Активна' },
    { id: uid('d'), contragentId: agrosvit.id, date: '2026-07-01', direction: 'Продаж', category: 'Зерно', product: 'Кукурудза', quantity: 30, price: 7800, status: 'Активна' }
  ];

  const payments = [
    { id: uid('p'), contragentId: agrosvit.id, date: '2026-06-19', direction: 'Надходження', amount: 300000, comment: 'Часткова оплата за пшеницю' },
    { id: uid('p'), contragentId: kolos.id, date: '2026-06-03', direction: 'Виплата', amount: 500000, comment: 'Оплата за поставку пшениці' }
  ];

  const now = new Date();
  const calls = [
    { id: uid('cl'), contragentId: agrosvit.id, employee: 'Олена Мельник', date: toDateStr(addDays(now, 1)), time: '10:00', topic: 'Узгодити партію пшениці на липень', status: 'Заплановано' },
    { id: uid('cl'), contragentId: kolos.id, employee: 'Ігор Ткачук', date: toDateStr(addDays(now, 3)), time: '14:30', topic: 'Уточнити терміни поставки кукурудзи', status: 'Заплановано' },
    { id: uid('cl'), contragentId: agrohim.id, employee: 'Наталія Гнатюк', date: toDateStr(addDays(now, -2)), time: '11:00', topic: 'Заявка на добрива під осінній сезон', status: 'Виконано' }
  ];

  const warehouses = [
    { id: uid('w'), name: 'Елеватор №1', address: 'Тернопіль' },
    { id: uid('w'), name: 'Елеватор №2', address: 'Чортків' },
    { id: uid('w'), name: 'Склад №3', address: 'Тернопіль' },
    { id: uid('w'), name: 'Склад добрив', address: 'Тернопіль' },
    { id: uid('w'), name: 'Резервуар', address: 'Тернопіль' }
  ];
  const [wh1, wh2, wh3, whFert, whTank] = warehouses;

  const warehouseConfig = {
    'Пшениця': { warehouseId: wh1.id, capacity: 500 },
    'Кукурудза': { warehouseId: wh1.id, capacity: 300 },
    'Ячмінь': { warehouseId: wh2.id, capacity: 200 },
    'Соняшник': { warehouseId: wh2.id, capacity: 150 },
    'Соя': { warehouseId: wh3.id, capacity: 100 },
    'Ріпак': { warehouseId: wh3.id, capacity: 100 },
    'Аміачна селітра': { warehouseId: whFert.id, capacity: 80 },
    'Карбамід (Урея)': { warehouseId: whFert.id, capacity: 80 },
    'НПК (Нітроамофоска)': { warehouseId: whFert.id, capacity: 60 },
    'Калійна сіль': { warehouseId: whFert.id, capacity: 60 },
    'Суперфосфат': { warehouseId: whFert.id, capacity: 60 },
    'КАС (рідкий)': { warehouseId: whTank.id, capacity: 40 }
  };

  return { contragents, deals, payments, adjustments: [], calls, products, warehouses, warehouseConfig };
}

export function migrateState(state) {
  const s = { ...state };
  if (!s.products) s.products = { Зерно: [...GRAIN_DEFAULT], Добрива: [...FERT_DEFAULT] };
  if (!s.products['Зерно']) s.products['Зерно'] = [...GRAIN_DEFAULT];
  if (!s.products['Добрива']) s.products['Добрива'] = [...FERT_DEFAULT];
  s.contragents = (s.contragents || []).map((c) => {
    if (!c.employees) {
      const names = c.contacts || [];
      const phones = c.phones || [];
      c = { ...c, employees: names.map((n, i) => ({ name: n, phone: phones[i] || '', email: '' })) };
      delete c.contacts;
      delete c.phones;
    }
    if (c.website === undefined) c = { ...c, website: '' };
    return c;
  });
  if (!s.calls) s.calls = [];
  if (!s.adjustments) s.adjustments = [];
  if (!s.warehouseConfig) s.warehouseConfig = {};
  if (!s.payments) s.payments = [];
  if (!s.deals) s.deals = [];
  if (!s.warehouses) s.warehouses = [];

  // migrate legacy per-product {location, capacity} into named warehouses + warehouseId
  const byLocation = {};
  s.warehouses.forEach((w) => { byLocation[w.name + '|' + (w.address || '')] = w.id; });
  Object.keys(s.warehouseConfig).forEach((product) => {
    const cfg = s.warehouseConfig[product];
    if (cfg && cfg.location && !cfg.warehouseId) {
      const key = cfg.location + '|';
      let whId = byLocation[key];
      if (!whId) {
        const w = { id: uid('w'), name: cfg.location, address: '' };
        s.warehouses.push(w);
        byLocation[key] = w.id;
        whId = w.id;
      }
      s.warehouseConfig[product] = { warehouseId: whId, capacity: cfg.capacity };
    }
  });

  return s;
}
