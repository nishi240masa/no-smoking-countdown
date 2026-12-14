// "三系統判定システム": ask permission to smoke. Every system always says no.

import { createModal } from '../lib/modal.js';
import { pick } from '../format.js';

const $ = id => document.getElementById(id);
const VOTE_INTERVAL_MS = 900;

export function initJudge(app) {
  const { systems, votes, verdicts } = app.content.judge;
  let timers = [];
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const modal = createModal('judgeModal', stop);

  $('judgeBtn').onclick = () => {
    stop();
    modal.open();
    $('judges').innerHTML = systems.map((name, i) =>
      `<div class="jd" id="jd${i}"><small>SYSTEM ${name}</small><span class="blink">審議中</span></div>`).join('');
    $('verdict').textContent = '';

    systems.forEach((name, i) => timers.push(setTimeout(() => {
      const el = $('jd' + i);
      el.classList.add('no');
      el.innerHTML = `<small>SYSTEM ${name}</small>${pick(votes)}`;
    }, VOTE_INTERVAL_MS * (i + 1))));

    timers.push(setTimeout(() => { $('verdict').textContent = pick(verdicts); }, VOTE_INTERVAL_MS * (systems.length + 1)));
  };
}
