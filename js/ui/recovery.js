// "身体回復シークエンス": one row per milestone with a progress bar.

import { elapsed, recoveryStatus } from '../calc.js';
import { toast } from '../lib/toast.js';

const STATUS_TEXT = {
  done: () => 'COMPLETE',
  now: p => `IN PROGRESS ${p.toFixed(1)}%`,
  standby: () => 'STANDBY',
};

export function initRecovery(app) {
  const list = document.getElementById('rec');
  let reachedBefore = -1;

  /** @param {boolean} [quiet] skip the "reached" toast (first render, settings change) */
  return function render(now, quiet = false) {
    const { reached, items } = recoveryStatus(elapsed(now, app.start), app.content.recovery);
    if (!quiet && reachedBefore >= 0 && reached > reachedBefore) toast('回復段階、到達：' + items[reached - 1].text);
    reachedBefore = reached;

    list.innerHTML = items.map(m => `
      <div class="rw ${m.status === 'standby' ? '' : m.status}">
        <span class="t">${m.label}</span>
        <p>${m.text}</p>
        <span class="st">${STATUS_TEXT[m.status](m.percent)}</span>
        <div class="bar2"><i style="width:${m.percent.toFixed(1)}%"></i></div>
      </div>`).join('');
  };
}
