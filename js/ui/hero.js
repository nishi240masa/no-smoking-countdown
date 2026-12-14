// First screen: title, status tags, the day gauge, progress %, JST clock.

import { progress, gaugeFills, phaseOf, totalDays } from '../calc.js';
import { percentText, clockText, shortDateTime } from '../format.js';

const $ = id => document.getElementById(id);
const PHASE_LABEL = { first: '第一段階', second: '第二段階', final: '最終段階' };

export function initHero(app) {
  const days = totalDays(app.start, app.goal);
  $('gauge').innerHTML = '<div class="cell"><i></i></div>'.repeat(days);
  $('gaugeLabel').textContent = `PROGRESS / ${days} DAYS`;
  const cells = [...document.querySelectorAll('#gauge .cell i')];

  return {
    /** Every frame. */
    update(now, remainingMs) {
      const p = progress(now, app.start, app.goal);
      gaugeFills(p, cells.length).forEach((f, i) => { cells[i].style.width = f * 100 + '%'; });
      $('pct').textContent = percentText(p);
      $('rest').textContent = 'REMAINING ' + remainingMs.toLocaleString('en-US') + ' MS';
      $('clock').textContent = clockText(now, app.config.timeZone);
    },

    /** Once a second. */
    tick(now, remainingMs) {
      $('phaseTag').textContent = PHASE_LABEL[phaseOf(remainingMs, progress(now, app.start, app.goal))];
      $('period').textContent = `開始 ${shortDateTime(app.start, app.config.timeZone)} → 完遂 ${shortDateTime(app.goal, app.config.timeZone)}`;
    },

    /** The goal has been reached. */
    finish() {
      $('title').textContent = '禁煙、完遂。';
      const tag = $('stTag');
      tag.textContent = '作戦完了';
      tag.classList.remove('blink');
      tag.classList.add('ok');
    },
  };
}
