/** Date helpers for calendar and streak logic (local dates, not UTC midnight surprises). */

export function toDateString(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateString(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function startOfMonth(year, month) {
  return new Date(year, month, 1);
}

export function endOfMonth(year, month) {
  return new Date(year, month + 1, 0);
}

export function getMonthGrid(year, month) {
  const first = startOfMonth(year, month);
  const last = endOfMonth(year, month);
  const startPad = first.getDay();
  const daysInMonth = last.getDate();
  const cells = [];

  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(toDateString(new Date(year, month, day)));
  }
  return cells;
}

export function addMonths(year, month, delta) {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function isToday(dateStr) {
  return dateStr === toDateString(new Date());
}

export function formatDisplayDate(dateStr) {
  const d = parseDateString(dateStr);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function daysBetween(startStr, endStr) {
  const start = parseDateString(startStr);
  const end = parseDateString(endStr);
  const ms = end - start;
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function getWeekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  return toDateString(d);
}

export function getMonthStart(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return toDateString(new Date(d.getFullYear(), d.getMonth(), 1));
}
