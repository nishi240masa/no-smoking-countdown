// Saved progress in localStorage: the start time, smoking habit, and scores.

const SCHEMA = 2; // bump when a saved value needs migrating

/** Bring older saved data up to date. Pure, so it can be tested. */
export function migrate(saved, legacy, config) {
  const state = {
    start: Date.parse(config.startAt),
    ...config.defaults,
    // v1 (the very first version) kept scores and prices under another key
    ...(legacy.price && { price: legacy.price }),
    ...(legacy.perPack && { perPack: legacy.perPack }),
    wins: legacy.wins || 0,
    best: legacy.best || 0,
    done: false,
    ...saved,
  };
  // schema 2: the default habit changed from 20 to 10 a day
  if (state.cfg !== SCHEMA) {
    if (state.perDay === 20) state.perDay = config.defaults.perDay;
    state.cfg = SCHEMA;
  }
  return state;
}

const read = key => {
  try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; }
};

/** @returns {{state: object, save: () => void}} */
export function createStore(config) {
  const state = migrate(read(config.storageKey), read(config.legacyStorageKey), config);
  const save = () => localStorage.setItem(config.storageKey, JSON.stringify(state));
  save();
  return { state, save };
}
