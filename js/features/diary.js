// "作戦日誌": a one-line entry per day.
// Everyone reads data/diary.json. The owner signs in with a GitHub token and writes through the API.

import { DAY, dayNumber, totalDays } from '../calc.js';
import { kanjiNumber, shortDate } from '../format.js';
import { MAX_LENGTH, normalizeText, parseDiary, upsertEntry, removeEntry } from '../diary.js';
import { createGitHub } from '../lib/github.js';
import { createModal } from '../lib/modal.js';
import { toast } from '../lib/toast.js';

const $ = id => document.getElementById(id);
const TOKEN_KEY = 'nosmoke-github-token'; // stays in this browser only

/** Plain-language message for a failed GitHub call. */
function explain(err) {
  if (err.status === 401) return 'トークンが無効か期限切れ。もう一度ログインして。';
  if (err.status === 403 || err.status === 404) return 'このトークンではこのリポジトリに書き込めない。権限（Contents: Read and write）を確認して。';
  if (err.status === 409 || err.status === 422) return '他の端末と同時に更新された。もう一度押して。';
  return '送信に失敗した：' + err.message;
}

/** @param {{entries: object[]}} published  data/diary.json as served by the site */
export function initDiary(app, published) {
  const { github: repo, timeZone } = app.config;
  const start = Date.parse(app.config.startAt); // diary days follow the official start, not the settings
  const days = totalDays(start, app.goal);

  let entries = parseDiary(published);
  let gh = null; // set while signed in

  const list = $('diaryList'), form = $('diaryForm'), daySel = $('diaryDay'), textIn = $('diaryText'), status = $('diaryStatus');
  textIn.maxLength = MAX_LENGTH;

  // ---- reading (everyone) ----
  function render() {
    list.replaceChildren(...(entries.length ? entries.map(e => {
      const li = document.createElement('li');
      li.className = 'log';
      li.innerHTML = '<div class="lh"><span class="d"></span><span class="en"></span></div><p></p>';
      li.querySelector('.d').textContent = '第' + kanjiNumber(e.day) + '日';
      li.querySelector('.en').textContent = shortDate(start + (e.day - 1) * DAY, timeZone);
      li.querySelector('p').textContent = e.text;
      return li;
    }) : [Object.assign(document.createElement('li'), { className: 'empty', textContent: 'まだ記録はない。' })]));
  }

  // ---- writing (owner) ----
  daySel.innerHTML = Array.from({ length: days }, (_, i) =>
    `<option value="${i + 1}">第${kanjiNumber(i + 1)}日（${shortDate(start + i * DAY, timeZone)}）</option>`).join('');
  const fillText = () => { textIn.value = entries.find(e => e.day === +daySel.value)?.text ?? ''; };
  daySel.onchange = fillText;

  async function signIn(token) {
    const client = createGitHub(repo, token);
    const { data } = await client.readJson(repo.diaryPath); // proves the token can see the repo
    gh = client;
    entries = parseDiary(data); // the API is fresher than the published site
    form.hidden = false;
    $('loginOpen').hidden = true;
    daySel.value = String(dayNumber(Date.now(), start, days));
    fillText();
    render();
  }

  function signOut() {
    localStorage.removeItem(TOKEN_KEY);
    gh = null;
    form.hidden = true;
    $('loginOpen').hidden = false;
  }

  form.onsubmit = async e => {
    e.preventDefault();
    const day = +daySel.value, text = normalizeText(textIn.value);
    if (!text && !entries.some(en => en.day === day)) return;
    if (!text && !confirm(`第${kanjiNumber(day)}日の記録を消す？`)) return;

    const save = $('diarySave');
    save.disabled = true;
    status.textContent = '送信中…';
    try {
      const { data, sha } = await gh.readJson(repo.diaryPath); // start from the latest version
      const current = parseDiary(data);
      const next = text ? upsertEntry(current, day, text) : removeEntry(current, day);
      await gh.writeJson(repo.diaryPath, { entries: next }, sha, `diary: 第${day}日${text ? '' : '（削除）'}`);
      entries = next;
      render();
      status.textContent = '';
      toast(text ? '日誌を記録した。公開ページへの反映は1分ほど。' : '記録を消した。');
    } catch (err) {
      status.textContent = explain(err);
      if (err.status === 401) signOut();
    } finally {
      save.disabled = false;
    }
  };
  $('diaryLogout').onclick = () => { signOut(); toast('ログアウトした'); };

  // ---- sign-in dialog ----
  const loginModal = createModal('loginModal');
  $('loginOpen').onclick = () => { $('loginStatus').textContent = ''; loginModal.open(); $('tokenInput').focus(); };
  $('loginForm').onsubmit = async e => {
    e.preventDefault();
    const token = $('tokenInput').value.trim();
    if (!token) return;
    $('loginStatus').textContent = '確認中…';
    try {
      await signIn(token);
      localStorage.setItem(TOKEN_KEY, token);
      $('tokenInput').value = '';
      loginModal.close();
      toast('編集者として認証した');
      $('diary').scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      $('loginStatus').textContent = explain(err);
    }
  };

  render();
  const saved = localStorage.getItem(TOKEN_KEY);
  if (saved) signIn(saved).catch(err => { if (err.status === 401) signOut(); console.warn('diary sign-in failed', err); });
}
