// Hidden commands:
//   type "smoke" or "tabako"  → red warning flash
//   Konami code               → preview the mission-complete card
//   click the day gauge 5×    → replay today's title card

import { confetti } from '../lib/confetti.js';

const KONAMI = 'ArrowUpArrowUpArrowDownArrowDownArrowLeftArrowRightArrowLeftArrowRightba';
const SMOKE_WORDS = ['smoke', 'tabako'];
const GAUGE_CLICKS = 5;

/** @param {(mode?: 'day'|'end') => void} showTitleCard */
export function initEasterEggs(showTitleCard) {
  const flash = document.getElementById('flash');
  let typed = '', keys = '', clicks = 0;

  function warn() {
    flash.classList.remove('on');
    void flash.offsetWidth; // restart the CSS animation
    flash.classList.add('on');
    setTimeout(() => flash.classList.remove('on'), 1600);
  }

  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    typed = (typed + e.key.toLowerCase()).slice(-10);
    keys = (keys + e.key).slice(-KONAMI.length);
    if (SMOKE_WORDS.some(w => typed.endsWith(w))) warn();
    if (keys === KONAMI) { showTitleCard('end'); confetti(5000); }
  });

  document.getElementById('gauge').addEventListener('click', () => {
    if (++clicks < GAUGE_CLICKS) return;
    clicks = 0;
    showTitleCard();
  });
}
