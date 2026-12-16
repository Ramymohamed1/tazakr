/**
 * Storage adapter. The only file that knows where state lives.
 * Swapping localStorage for a native store later means replacing this file only.
 */
const KEY = 'tadhakkur.state.v1';

const defaults = () => ({
  v: 1,
  location: null,
  settings: { morningOffset: 0, eveningOffset: 0, pagesPerDay: 1 },
  adhkar: null,
  wird: { nextPage: 1, pagesPerDay: 1, lastDoneDate: null, completed: 0 },
  notify: { enabled: false },
});

export const storage = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const parsed = JSON.parse(raw);
      const base = defaults();
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        wird: { ...base.wird, ...(parsed.wird || {}) },
        notify: { ...base.notify, ...(parsed.notify || {}) },
      };
    } catch {
      return defaults();
    }
  },
  save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* private mode or full disk: the app still works, it just forgets */
    }
  },
  clear() {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  },
};
