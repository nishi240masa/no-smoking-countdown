import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  DAY, HOUR, MINUTE, splitDuration, remaining, progress, totalDays, dayNumber,
  gaugeFills, savings, bestAffordable, phaseOf, recoveryStatus,
} from '../js/calc.js';
import { timerDigits, elapsedText, yenText, lifeText, kanjiNumber, shortDateTime, clockText } from '../js/format.js';
import { migrate } from '../js/store.js';

const config = JSON.parse(readFileSync(new URL('../data/config.json', import.meta.url)));
const content = JSON.parse(readFileSync(new URL('../data/content.json', import.meta.url)));
const START = Date.parse(config.startAt);
const GOAL = Date.parse(config.goalAt);

test('the operation runs 14 days, 12/12 06:00 → 12/26 06:00 JST', () => {
  assert.equal(totalDays(START, GOAL), 14);
  assert.equal(shortDateTime(START, 'Asia/Tokyo'), '12.12 06:00');
  assert.equal(shortDateTime(GOAL, 'Asia/Tokyo'), '12.26 06:00');
});

test('splitDuration and the 7-segment digits', () => {
  const ms = 12 * DAY + 8 * HOUR + 20 * MINUTE + 5_261;
  assert.deepEqual(splitDuration(ms), { days: 12, hours: 8, minutes: 20, seconds: 5, millis: 261 });
  assert.equal(timerDigits(ms), '12082005261');
  assert.equal(timerDigits(0), '00000000000');
});

test('remaining time stops at zero after the goal', () => {
  assert.equal(remaining(GOAL - 1, GOAL), 1);
  assert.equal(remaining(GOAL + 5000, GOAL), 0);
});

test('progress is clamped to 0..1', () => {
  assert.equal(progress(START - DAY, START, GOAL), 0);
  assert.equal(progress(START + 7 * DAY, START, GOAL), 0.5);
  assert.equal(progress(GOAL + DAY, START, GOAL), 1);
});

test('day number: 12/12 06:00 is day 1, 12/13 05:59 still day 1, 12/13 06:00 day 2, capped at 14', () => {
  assert.equal(dayNumber(START, START, 14), 1);
  assert.equal(dayNumber(START + DAY - 1, START, 14), 1);
  assert.equal(dayNumber(START + DAY, START, 14), 2);
  assert.equal(dayNumber(GOAL + 10 * DAY, START, 14), 14);
});

test('gauge cells fill one per day', () => {
  const [first, second, third] = gaugeFills(1.5 / 14, 14); // a day and a half in
  assert.equal(first, 1);
  assert.ok(Math.abs(second - 0.5) < 1e-9);
  assert.equal(third, 0);
  assert.ok(gaugeFills(1, 14).every(f => f === 1));
});

test('savings with the default habit (10 a day, ¥600 for 20)', () => {
  const s = savings(2 * DAY, config.defaults, config.minutesLostPerCigarette);
  assert.equal(s.cigarettes, 20);
  assert.equal(s.yen, 600);
  assert.equal(s.lifeMinutes, 220);
});

test('best affordable purchase', () => {
  assert.equal(bestAffordable(100, content.purchases), null);
  assert.equal(bestAffordable(600, content.purchases).label, 'ラーメン1杯');
  assert.equal(bestAffordable(1e9, content.purchases).label, '新しいゲーム機');
});

test('phases: first half, second half, final day', () => {
  assert.equal(phaseOf(10 * DAY, 0.2), 'first');
  assert.equal(phaseOf(3 * DAY, 0.8), 'second');
  assert.equal(phaseOf(DAY - 1, 0.95), 'final');
});

test('recovery: reached ones are done, the next is now, the rest standby', () => {
  const { reached, items } = recoveryStatus(DAY + HOUR, content.recovery);
  assert.equal(reached, 3);
  assert.deepEqual(items.map(i => i.status).slice(0, 5), ['done', 'done', 'done', 'now', 'standby']);
  assert.equal(items[3].percent, 25 / 48 * 100);
});

test('display text', () => {
  assert.equal(elapsedText(DAY + 15 * HOUR + 39 * MINUTE + 54_739), '1D 15:39:54.739');
  assert.equal(elapsedText(5 * MINUTE), '00:05:00.000');
  assert.equal(yenText(991.63), '¥991.630');
  assert.equal(lifeText(45), '45分');
  assert.equal(lifeText(363), '6時間3分');
  assert.deepEqual([1, 2, 10, 12, 14].map(kanjiNumber), ['壱', '弐', '拾', '拾弐', '拾四']);
  assert.equal(clockText(Date.parse('2026-12-13T12:39:54.739Z'), 'Asia/Tokyo'), '2026/12/13 21:39:54.739');
});

test('every day of the operation has a subtitle', () => {
  assert.equal(content.dailySubtitles.length, totalDays(START, GOAL));
});

test('migrate: fresh visitor gets the config defaults', () => {
  const s = migrate({}, {}, config);
  assert.equal(s.start, START);
  assert.equal(s.perDay, 10);
  assert.equal(s.cfg, 2);
});

test('migrate: an old saved 20/day becomes 10 once; a later 20 is kept', () => {
  assert.equal(migrate({ perDay: 20 }, {}, config).perDay, 10);
  assert.equal(migrate({ perDay: 20, cfg: 2 }, {}, config).perDay, 20);
  assert.equal(migrate({ perDay: 15 }, {}, config).perDay, 15);
});

test('migrate: v1 scores and prices carry over', () => {
  const s = migrate({}, { wins: 4, best: 9, price: 580, perPack: 20, perDay: 20 }, config);
  assert.deepEqual([s.wins, s.best, s.price, s.perDay], [4, 9, 580, 10]);
});
