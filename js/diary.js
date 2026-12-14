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
