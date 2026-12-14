// Turning numbers into display strings. Pure: no DOM.

import { splitDuration } from './calc.js';

export const pad = (n, width = 2) => String(n).padStart(width, '0');

/** 12d 8h 20m 5s 261ms → "12082005261": the 11 digits shown on the 7-segment display. */
export function timerDigits(ms) {
  const d = splitDuration(ms);
  return pad(Math.min(99, d.days)) + pad(d.hours) + pad(d.minutes) + pad(d.seconds) + pad(d.millis, 3);
}

/** 1D 15:39:54.739 */
export function elapsedText(ms) {
  const d = splitDuration(ms);
  return (d.days ? d.days + 'D ' : '') + `${pad(d.hours)}:${pad(d.minutes)}:${pad(d.seconds)}.${pad(d.millis, 3)}`;
}

/** ¥991.630 */
export const yenText = yen => '¥' + yen.toLocaleString('ja-JP', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

/** 6時間3分 / 45分 */
export const lifeText = minutes => minutes >= 60 ? `${Math.floor(minutes / 60)}時間${minutes % 60}分` : `${minutes}分`;

/** 11.805121% */
export const percentText = p => (p * 100).toFixed(6) + '%';

const KANJI = ['', '壱', '弐', '参', '四', '伍', '六', '七', '八', '九'];
/** 2 → 弐, 12 → 拾弐 (1..19) */
export const kanjiNumber = n => n < 10 ? KANJI[n] : '拾' + KANJI[n - 10];

/** 12.12 06:00 in the given time zone */
export function shortDateTime(ts, timeZone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(ts).map(p => [p.type, p.value]));
  return `${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`;
}

/** 12.12 in the given time zone */
export const shortDate = (ts, timeZone) => shortDateTime(ts, timeZone).split(' ')[0];

/** 2026/12/13 21:39:54.739 in the given time zone */
export function clockText(ts, timeZone) {
  const s = new Intl.DateTimeFormat('ja-JP', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(ts);
  return s + '.' + pad(ts % 1000, 3);
}

/** Value for <input type="datetime-local"> in the browser's own time zone. */
export function toLocalInputValue(ts) {
  const d = new Date(ts);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export const pick = list => list[Math.floor(Math.random() * list.length)];
