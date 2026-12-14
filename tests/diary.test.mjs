import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAX_LENGTH, normalizeText, parseDiary, upsertEntry, removeEntry } from '../js/diary.js';

const NOW = new Date('2026-12-14T03:00:00Z');

test('text is trimmed, kept on one line, and cut to 140 characters', () => {
  assert.equal(normalizeText('  まだ平気 \n 明日も  '), 'まだ平気 明日も');
  assert.equal([...normalizeText('禁'.repeat(200))].length, MAX_LENGTH);
  assert.equal([...normalizeText('🚭'.repeat(200))].length, MAX_LENGTH); // emoji count as one
});

test('upsert adds a day, replaces the same day, newest first', () => {
  let list = upsertEntry([], 1, '初日', NOW);
  list = upsertEntry(list, 3, '三日目', NOW);
  list = upsertEntry(list, 1, '初日（書き直し）', NOW);
  assert.deepEqual(list.map(e => [e.day, e.text]), [[3, '三日目'], [1, '初日（書き直し）']]);
  assert.equal(list[0].updatedAt, NOW.toISOString());
});

test('remove deletes only that day', () => {
  const list = upsertEntry(upsertEntry([], 1, 'a', NOW), 2, 'b', NOW);
  assert.deepEqual(removeEntry(list, 1).map(e => e.day), [2]);
});

test('parse ignores broken entries and a missing file', () => {
  assert.deepEqual(parseDiary(null), []);
  assert.deepEqual(parseDiary({ entries: [{ day: '2', text: 'x' }, { day: 2 }, { day: 1, text: 'ok' }] }).map(e => e.day), [1]);
});

test('the shipped data/diary.json is valid', () => {
  const json = JSON.parse(readFileSync(new URL('../data/diary.json', import.meta.url)));
  assert.ok(Array.isArray(json.entries));
});
