// Entry point: load the data, wire up every part of the page, run the clock.

import { createStore } from './store.js';
import { remaining, SECOND } from './calc.js';
import { initTimer } from './ui/timer.js';
import { initHero } from './ui/hero.js';
import { initStats } from './ui/stats.js';
import { initRecovery } from './ui/recovery.js';
import { initSettings } from './ui/settings.js';
import { initTitleCard } from './features/titlecard.js';
import { initBreath } from './features/breath.js';
import { initGame } from './features/game.js';
import { initJudge } from './features/judge.js';
import { initEasterEggs } from './features/eastereggs.js';
import { initDiary } from './features/diary.js';
import { confetti } from './lib/confetti.js';

const RECOVERY_REFRESH_SECONDS = 30;

async function loadJson(path) {
  const res = await fetch(path, { cache: 'no-cache' }); // revalidate: the diary changes during the day
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

function showLoadError(err) {
  document.getElementById('loadError').hidden = false;
  document.getElementById('card').classList.add('hide');
  if (err) console.error(err);
}

async function start() {
  window.appStarted = true;
  const [config, content, diary] = await Promise.all([
    loadJson('data/config.json'),
    loadJson('data/content.json'),
    loadJson('data/diary.json').catch(() => ({ entries: [] })), // the page still works without it
  ]);
  const store = createStore(config);

  // Shared by every module. `start` is a getter because the settings can change it.
  const app = {
    config, content, store,
    goal: Date.parse(config.goalAt),
    get start() { return store.state.start; },
  };

  const updateTimer = initTimer(document.getElementById('timer'));
  const hero = initHero(app);
  const stats = initStats(app);
  const renderRecovery = initRecovery(app);
  initSettings(app, () => renderRecovery(Date.now(), true));
  const showTitleCard = initTitleCard(app);
  initBreath(app);
  initGame(app);
  initJudge(app);
  initEasterEggs(showTitleCard);
  initDiary(app, diary);

  renderRecovery(Date.now(), true);
  showTitleCard();

  let lastSecond = -1, finished = false;

  function finish() {
    finished = true;
    hero.finish();
    if (!store.state.done) {
      store.state.done = true;
      store.save();
      showTitleCard('end');
    }
    confetti(6000);
  }

  function frame() {
    const now = Date.now();
    const left = remaining(now, app.goal);

    updateTimer(left);
    hero.update(now, left);
    stats.update(now);

    const second = Math.floor(now / SECOND);
    if (second !== lastSecond) {
      lastSecond = second;
      hero.tick(now, left);
      stats.tick(now);
      if (second % RECOVERY_REFRESH_SECONDS === 0) renderRecovery(now);
    }

    if (left === 0 && !finished) finish();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

start().catch(showLoadError);
