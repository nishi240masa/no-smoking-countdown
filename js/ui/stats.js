// "奪還した資源": money, cigarettes, life, elapsed time.

import { elapsed, savings, bestAffordable } from '../calc.js';
import { yenText, lifeText, elapsedText } from '../format.js';

const $ = id => document.getElementById(id);

export function initStats(app) {
  const current = now => {
    const ms = elapsed(now, app.start);
    return { ms, ...savings(ms, app.store.state, app.config.minutesLostPerCigarette) };
  };

  return {
    /** Every frame: the fast-moving numbers. */
    update(now) {
      const s = current(now);
      $('saved').textContent = yenText(s.yen);
      $('notSmoked').textContent = s.cigarettes.toFixed(4) + '本';
      $('elapsed').textContent = elapsedText(s.ms);
    },

    /** Once a second: the slow ones. */
    tick(now) {
      const s = current(now);
      $('life').textContent = lifeText(s.lifeMinutes);
      const item = bestAffordable(s.yen, app.content.purchases);
      const buy = $('buyable');
      buy.textContent = '資金転用可能：';
      if (item) buy.append(Object.assign(document.createElement('em'), { textContent: item.label }));
      else buy.append('まだ無し');
    },
  };
}
