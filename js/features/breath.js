// "緊急" button: a guided 4-7-8 breathing session. Finishing it counts as a win.

import { createModal } from '../lib/modal.js';
import { toast } from '../lib/toast.js';
import { confetti } from '../lib/confetti.js';
import { pick } from '../format.js';

const $ = id => document.getElementById(id);

export function initBreath(app) {
  const { state, save } = app.store;
  const { cycles, steps, quotes } = app.content.breath;
  const totalSeconds = cycles * steps.reduce((sum, s) => sum + s.seconds, 0);
  const hex = $('hex'), phase = $('phase'), sync = $('sync');

  let timers = [];
  const stop = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; };
  const modal = createModal('sosModal', stop);
  const showWins = () => { $('wins').textContent = state.wins; };

  const setHex = (scale, seconds) => {
    hex.style.transitionDuration = seconds + 's';
    hex.style.transform = `scale(${scale})`;
  };

  function finish() {
    phase.textContent = '同調完了。よく耐えた。';
    sync.textContent = 'SYNC 100.0%';
    state.wins++; save(); showWins();
    toast('誘惑を撃退。通算 ' + state.wins + ' 勝');
    confetti(1500);
  }

  function run(cycle, stepIndex, secondsDone) {
    if (stepIndex === steps.length) {
      if (cycle + 1 < cycles) return run(cycle + 1, 0, secondsDone);
      return finish();
    }
    const { label, seconds, scale } = steps[stepIndex];
    let left = seconds, done = secondsDone;
    phase.textContent = `${label}　${left}`;
    setHex(scale, seconds);
    const tickId = setInterval(() => {
      left--; done++;
      phase.textContent = left > 0 ? `${label}　${left}` : label;
      sync.textContent = `SYNC ${(done / totalSeconds * 100).toFixed(1)}%`;
    }, 1000);
    timers.push(tickId);
    timers.push(setTimeout(() => { clearInterval(tickId); run(cycle, stepIndex + 1, secondsDone + seconds); }, seconds * 1000));
  }

  $('sosBtn').onclick = () => {
    stop();
    modal.open();
    $('quote').textContent = pick(quotes);
    setHex(.45, 0);
    phase.textContent = '準備';
    sync.textContent = 'SYNC 0.0%';
    timers.push(setTimeout(() => run(0, 0, 0), 800));
  };

  showWins();
}
