import { buildSeed, SEED_VERSION } from './seed';

const KEY = 'marindal:mock-db';
let cache = null;

const load = () => {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.version === SEED_VERSION) {
        cache = parsed;
        return cache;
      }
    }
  } catch {
    /* data rusak -> buat ulang */
  }
  cache = buildSeed();
  persist();
  return cache;
};

const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* kuota penuh: abaikan, data tetap ada di memori */
  }
};

export const db = {
  get: load,
  save: persist,
  reset() {
    cache = buildSeed();
    persist();
  },
  nextId(counter, prefix, start = 0) {
    const d = load();
    d.counters[counter] = (d.counters[counter] ?? start) + 1;
    return `${prefix}${d.counters[counter]}`;
  },
};

if (typeof window !== 'undefined') {
  // Helper untuk pengujian manual: window.__resetMockDb()
  window.__resetMockDb = () => {
    db.reset();
    location.reload();
  };
}
