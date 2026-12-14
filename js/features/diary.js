// "作戦日誌": a one-line entry per day.
// Everyone reads data/diary.json. To write, the page opens a pre-filled GitHub issue;
// .github/workflows/diary.yml writes it into the JSON — but only for issues by the repo owner.
// No token is ever stored in the browser.

import { DAY, dayNumber, totalDays } from '../calc.js';
import { kanjiNumber, shortDate } from '../format.js';
import { MAX_LENGTH, parseDiary, issueFor } from '../diary.js';

const $ = id => document.getElementById(id);
const OLD_TOKEN_KEY = 'nosmoke-github-token'; // left by the earlier sign-in version

/** @param {{entries: object[]}} published  data/diary.json as served by the site */
export function initDiary(app, published) {
  localStorage.removeItem(OLD_TOKEN_KEY);

  const { github: repo, timeZone } = app.config;
  const start = Date.parse(app.config.startAt); // diary days follow the official start, not the settings
  const days = totalDays(start, app.goal);
  const entries = parseDiary(published);
  const dateOf = day => shortDate(start + (day - 1) * DAY, timeZone);

  // ---- reading (everyone) ----
  const list = $('diaryList');
  list.replaceChildren(...(entries.length ? entries.map(e => {
    const li = document.createElement('li');
    li.className = 'log';
    li.innerHTML = '<div class="lh"><span class="d"></span><span class="en"></span></div><p></p>';
    li.querySelector('.d').textContent = '第' + kanjiNumber(e.day) + '日';
    li.querySelector('.en').textContent = dateOf(e.day);
    li.querySelector('p').textContent = e.text;
    return li;
  }) : [Object.assign(document.createElement('li'), { className: 'empty', textContent: 'まだ記録はない。' })]));

  // ---- writing (opens GitHub) ----
  const daySel = $('diaryDay'), textIn = $('diaryText');
  textIn.maxLength = MAX_LENGTH;
  daySel.innerHTML = Array.from({ length: days }, (_, i) =>
    `<option value="${i + 1}">第${kanjiNumber(i + 1)}日（${dateOf(i + 1)}）</option>`).join('');
  daySel.value = String(dayNumber(Date.now(), start, days));
  const fillText = () => { textIn.value = entries.find(e => e.day === +daySel.value)?.text ?? ''; };
  daySel.onchange = fillText;
  fillText();

  $('diaryForm').onsubmit = e => {
    e.preventDefault();
    const { title, body } = issueFor(+daySel.value, textIn.value);
    const url = new URL(`https://github.com/${repo.owner}/${repo.repo}/issues/new`);
    url.search = new URLSearchParams({ title, body }).toString();
    window.open(url, '_blank', 'noopener');
  };
}
