// Run by .github/workflows/diary.yml when the owner opens a "[diary] day N" issue.
// Reads the issue from env vars (never from the command line) and updates data/diary.json.
//
//   ISSUE_TITLE="[diary] day 3" ISSUE_BODY="ひとこと" node scripts/apply-diary-issue.mjs

import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { totalDays } from '../js/calc.js';
import { kanjiNumber } from '../js/format.js';
import { parseDiary, parseIssue, upsertEntry, removeEntry } from '../js/diary.js';

const root = new URL('../', import.meta.url);
const DIARY = new URL('data/diary.json', root);

function output(name, value) {
  if (!process.env.GITHUB_OUTPUT) return;
  const end = `END_${randomUUID()}`; // a delimiter the issue text cannot contain
  appendFileSync(process.env.GITHUB_OUTPUT, `${name}<<${end}\n${value}\n${end}\n`);
}

try {
  const config = JSON.parse(readFileSync(new URL('data/config.json', root)));
  const days = totalDays(Date.parse(config.startAt), Date.parse(config.goalAt));
  const { day, text } = parseIssue(process.env.ISSUE_TITLE, process.env.ISSUE_BODY, days);

  const entries = parseDiary(JSON.parse(readFileSync(DIARY)));
  const next = text === null ? removeEntry(entries, day) : upsertEntry(entries, day, text);
  writeFileSync(DIARY, JSON.stringify({ entries: next }, null, 2) + '\n');

  const label = `第${kanjiNumber(day)}日`;
  const summary = text === null ? `${label}の記録を消しました。` : `${label}に記録しました：${text}`;
  output('day', String(day));
  output('summary', summary);
  console.log(summary);
} catch (err) {
  output('error', err.message);
  console.error(err.message);
  process.exit(1);
}
