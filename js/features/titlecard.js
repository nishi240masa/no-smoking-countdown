// Full-screen black title card: "第弐日 ニコチン、抜けゆく". Shown on load.

import { dayNumber, totalDays } from '../calc.js';
import { kanjiNumber, pad } from '../format.js';

const $ = id => document.getElementById(id);
const SHOW_MS = { day: 2400, end: 6000 };

export function initTitleCard(app) {
  const card = $('card');
  let timer;
  card.onclick = () => card.classList.add('hide');

  /** @param {'day'|'end'} mode  "end" shows the mission-complete card */
  return function show(mode = 'day') {
    const now = Date.now();
    if (mode === 'end' || now >= app.goal) {
      mode = 'end';
      $('cardEp').textContent = '最終日';
      $('cardSub').textContent = '作戦、完了。';
      $('cardEn').textContent = 'MISSION COMPLETE';
    } else {
      const days = totalDays(app.start, app.goal);
      const d = dayNumber(now, app.start, days);
      $('cardEp').textContent = '第' + kanjiNumber(d) + '日';
      $('cardSub').textContent = app.content.dailySubtitles[d - 1] ?? '';
      $('cardEn').textContent = `DAY ${pad(d)} / ${days}`;
    }
    card.classList.remove('hide');
    clearTimeout(timer);
    timer = setTimeout(() => card.classList.add('hide'), SHOW_MS[mode]);
  };
}
