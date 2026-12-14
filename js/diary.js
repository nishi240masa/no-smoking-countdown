// The diary's data rules. Pure: no DOM, no network.
// data/diary.json: { "entries": [ { "day": 3, "text": "…", "updatedAt": "2026-12-14T12:34:56.000Z" } ] }

export const MAX_LENGTH = 140;

/** Trim, fold line breaks into spaces, cut to MAX_LENGTH characters. */
export function normalizeText(text) {
  const oneLine = String(text).replace(/\s*\n\s*/g, ' ').trim();
  return [...oneLine].slice(0, MAX_LENGTH).join(''); // count characters, not UTF-16 units
}

/** Newest day first. */
export const sortEntries = entries => [...entries].sort((a, b) => b.day - a.day);

/** Add or replace the entry for `day`. Returns a new list. */
export function upsertEntry(entries, day, text, now = new Date()) {
  const rest = entries.filter(e => e.day !== day);
  return sortEntries([...rest, { day, text: normalizeText(text), updatedAt: now.toISOString() }]);
}

/** Remove the entry for `day`. Returns a new list. */
export const removeEntry = (entries, day) => entries.filter(e => e.day !== day);

/** Accept whatever is in the file, keep only well-formed entries. */
export function parseDiary(json) {
  const list = Array.isArray(json?.entries) ? json.entries : [];
  return sortEntries(list.filter(e => Number.isInteger(e?.day) && typeof e.text === 'string'));
}

// ---- Diary entries arrive as GitHub issues ----
// Title "[diary] day 3", body = the text. A body of "/delete" (or empty) removes that day.

export const ISSUE_PREFIX = '[diary]';
export const DELETE_COMMAND = '/delete';

/** Title and body for a new issue that writes `text` on `day`. */
export function issueFor(day, text) {
  return { title: `${ISSUE_PREFIX} day ${day}`, body: normalizeText(text) || DELETE_COMMAND };
}

/**
 * Read an issue back. Throws with a readable message if it is not a valid diary issue.
 * @returns {{day: number, text: string | null}}  text null means delete
 */
export function parseIssue(title, body, totalDays) {
  const m = /^\[diary\]\s*day\s*(\d+)\s*$/i.exec(String(title).trim());
  if (!m) throw new Error(`タイトルは「${ISSUE_PREFIX} day 3」の形にしてください`);
  const day = Number(m[1]);
  if (day < 1 || day > totalDays) throw new Error(`日は 1〜${totalDays} の範囲で指定してください`);
  const text = normalizeText(String(body ?? '').replace(/\r/g, ''));
  return { day, text: text && text !== DELETE_COMMAND ? text : null };
}
