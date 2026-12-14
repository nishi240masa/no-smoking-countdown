// "誘惑殲滅戦": tap falling cigarettes, avoid the green lungs. High score is saved.

import { createModal } from '../lib/modal.js';
import { toast } from '../lib/toast.js';
import { confetti } from '../lib/confetti.js';

const $ = id => document.getElementById(id);
const SPRITE_SIZE = 64;

const CIGARETTE = '<svg viewBox="0 0 64 64"><g transform="rotate(-35 32 32)" fill="none" stroke-width="2.5"><rect x="6" y="26" width="14" height="12" stroke="#ff8a00" fill="#ff8a0040"/><rect x="20" y="26" width="32" height="12" stroke="#f4f1ea"/><rect x="52" y="26" width="6" height="12" fill="#e8001c" stroke="#e8001c"/></g></svg>';
const LUNG = '<svg viewBox="0 0 64 64"><polygon points="32,6 55,19 55,45 32,58 9,45 9,19" fill="#39ff7a30" stroke="#39ff7a" stroke-width="3"/><text x="32" y="40" text-anchor="middle" font-size="20" font-weight="900" fill="#39ff7a">肺</text></svg>';

export function initGame(app) {
  const { state, save } = app.store;
  const { durationMs, lungChance, lungPenalty } = app.config.game;
  const area = $('game'), startBtn = $('startGame');
  let game = null; // the round in progress, or null

  const showBest = () => { $('best').textContent = state.best; };

  function stop() {
    if (game) {
      cancelAnimationFrame(game.raf);
      game.items.forEach(it => it.el.remove());
      game = null;
    }
    startBtn.disabled = false;
  }
  const modal = createModal('gameModal', stop);

  function popText(text, x, y, color) {
    const pop = Object.assign(document.createElement('div'), { className: 'pop', textContent: text });
    Object.assign(pop.style, { left: x + 'px', top: y + 'px', color: color || '' });
    area.appendChild(pop);
    setTimeout(() => pop.remove(), 700);
  }

  function spawn(round, t) {
    const isLung = Math.random() < lungChance;
    const el = Object.assign(document.createElement('div'), { className: 'fall', innerHTML: isLung ? LUNG : CIGARETTE });
    const sinceStart = durationMs - (round.end - t);
    const item = {
      el, isLung,
      x: Math.random() * (area.clientWidth - SPRITE_SIZE), y: -SPRITE_SIZE,
      speed: 1.5 + Math.random() * 2 + sinceStart / 6000, // falls faster as the round goes on
      rotation: Math.random() * 360,
    };
    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (game !== round) return;
      round.score = Math.max(0, round.score + (isLung ? -lungPenalty : 1));
      $('score').textContent = round.score;
      if (isLung) {
        popText(`-${lungPenalty} 肺を撃つな`, item.x, item.y, 'var(--red)');
        area.classList.add('shake');
        setTimeout(() => area.classList.remove('shake'), 400);
      } else {
        popText('+1 撃破', item.x, item.y);
      }
      el.remove();
      round.items = round.items.filter(i => i !== item);
    });
    area.appendChild(el);
    round.items.push(item);
  }

  function endRound(round) {
    const isBest = round.score > state.best;
    if (isBest) { state.best = round.score; save(); showBest(); confetti(2000); }
    stop();
    toast(`撃破数 ${round.score}` + (isBest ? '。ハイスコア更新。' : ''), 3500);
  }

  function frame(round, t) {
    if (game !== round) return;
    const left = Math.max(0, round.end - t);
    $('gtime').textContent = (left / 1000).toFixed(3);

    if (t > round.nextSpawn) {
      spawn(round, t);
      round.nextSpawn = t + Math.max(220, 650 - (durationMs - left) / 40); // spawns speed up too
    }
    for (const it of round.items) {
      it.y += it.speed;
      it.el.style.transform = `translate(${it.x}px,${it.y}px) rotate(${it.isLung ? 0 : it.rotation + it.y}deg)`;
      if (it.y > area.clientHeight) it.el.remove();
    }
    round.items = round.items.filter(it => it.y <= area.clientHeight);

    if (left <= 0) return endRound(round);
    round.raf = requestAnimationFrame(next => frame(round, next));
  }

  $('gameBtn').onclick = () => {
    modal.open();
    $('score').textContent = 0;
    $('gtime').textContent = (durationMs / 1000).toFixed(3);
  };

  startBtn.onclick = () => {
    stop();
    startBtn.disabled = true;
    const round = game = { items: [], score: 0, end: performance.now() + durationMs, nextSpawn: 0, raf: 0 };
    round.raf = requestAnimationFrame(t => frame(round, t));
  };

  showBest();
}
