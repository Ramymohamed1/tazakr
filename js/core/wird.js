/**
 * Daily Quran portion logic. Pure: no storage, no DOM, no network.
 * The mushaf is the 604-page Madinah edition; the wird remembers the page where
 * he stopped, so a missed day resumes from the same place instead of jumping.
 */

export const TOTAL_PAGES = 604;

export function normalizeWird(wird) {
  const nextPage = Math.min(Math.max(1, Number(wird?.nextPage) || 1), TOTAL_PAGES);
  const pagesPerDay = [1, 2, 4, 8].includes(Number(wird?.pagesPerDay)) ? Number(wird.pagesPerDay) : 1;
  return { nextPage, pagesPerDay, lastDoneDate: wird?.lastDoneDate ?? null, completed: Number(wird?.completed) || 0 };
}

/** The pages assigned for right now, starting where he stopped. */
export function portionFor(wird) {
  const w = normalizeWird(wird);
  const start = w.nextPage;
  const end = Math.min(TOTAL_PAGES, start + w.pagesPerDay - 1);
  const pages = [];
  for (let p = start; p <= end; p++) pages.push(p);
  return { start, end, pages, size: pages.length };
}

/** Marks the current portion done and moves the bookmark to the next page. */
export function advanceWird(wird, dateKey) {
  const w = normalizeWird(wird);
  const portion = portionFor(w);
  const wrapped = portion.end >= TOTAL_PAGES;
  return {
    nextPage: wrapped ? 1 : portion.end + 1,
    pagesPerDay: w.pagesPerDay,
    lastDoneDate: dateKey,
    completed: w.completed + portion.size,
  };
}

export function khatmaProgress(wird) {
  const w = normalizeWird(wird);
  return Math.min(1, w.completed / TOTAL_PAGES);
}
