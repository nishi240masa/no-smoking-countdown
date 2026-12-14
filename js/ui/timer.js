// 7-segment countdown: DD:HH:MM:SS:mmm drawn as SVG polygons.

import { timerDigits } from '../format.js';

// Segment shapes in a 60×100 box, in the order a b c d e f g.
const H = y => `10,${y} 15,${y - 5} 45,${y - 5} 50,${y} 45,${y + 5} 15,${y + 5}`;
const V = (x, a, b) => `${x},${a} ${x + 5},${a + 5} ${x + 5},${b - 5} ${x},${b} ${x - 5},${b - 5} ${x - 5},${a + 5}`;
const SEGMENTS = [H(8), V(52, 10, 49), V(52, 51, 90), H(92), V(8, 51, 90), V(8, 10, 49), H(50)];

// Which segments (a..g) are lit for each digit 0-9.
const LIT = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];

const GROUPS = [
  { cls: 'd', digits: 2, label: 'DAY' },
  { cls: 'h', digits: 2, label: 'HOUR' },
  { cls: 'm', digits: 2, label: 'MIN' },
  { cls: 's', digits: 2, label: 'SEC' },
  { cls: 'ms', digits: 3, label: 'MSEC' },
];

const digitSvg = () => `<svg viewBox="0 0 60 100">${SEGMENTS.map(p => `<polygon points="${p}"/>`).join('')}</svg>`;

/** @returns {(remainingMs: number) => void} */
export function initTimer(container) {
  container.innerHTML = GROUPS.map((g, i) =>
    (i ? '<div class="colon"><i></i><i></i></div>' : '') +
    `<div class="grp ${g.cls}"><div class="dgs">${Array.from({ length: g.digits }, digitSvg).join('')}</div><span class="en">${g.label}</span></div>`,
  ).join('');

  const digits = [...container.querySelectorAll('.dgs svg')].map(svg => ({ polygons: [...svg.children], shown: -1 }));

  return function update(remainingMs) {
    const text = timerDigits(remainingMs);
    digits.forEach((d, i) => {
      const n = +text[i];
      if (d.shown === n) return; // only touch the DOM when a digit changes
      d.shown = n;
      d.polygons.forEach((poly, s) => poly.classList.toggle('on', LIT[n][s] === '1'));
    });
  };
}
