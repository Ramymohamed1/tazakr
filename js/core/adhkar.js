/**
 * Adhkar progress logic. Pure: takes and returns plain data, no storage or DOM.
 * A day is { morning: {counts:{[index]:number}}, evening: {...} }.
 */

export function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Fresh day state for today's date. */
export function freshDay(date) {
  return { date: dayKey(date), morning: { counts: {} }, evening: { counts: {} } };
}

/** Rolls the day over at midnight without losing anything. */
export function ensureToday(adhkarState, date) {
  const key = dayKey(date);
  if (!adhkarState || adhkarState.date !== key) return freshDay(date);
  if (!adhkarState.morning) adhkarState.morning = { counts: {} };
  if (!adhkarState.evening) adhkarState.evening = { counts: {} };
  return adhkarState;
}

export function countFor(dayState, kind, index) {
  return dayState?.[kind]?.counts?.[index] ?? 0;
}

/** Adds one repetition, never past the target. Returns the new count. */
export function addRepetition(dayState, kind, index, target) {
  const bucket = (dayState[kind].counts[index] ?? 0) + 1;
  dayState[kind].counts[index] = Math.min(bucket, target);
  return dayState[kind].counts[index];
}

export function isDone(dayState, kind, index, target) {
  return countFor(dayState, kind, index) >= target;
}

export function progress(dayState, kind, items) {
  const done = items.filter((item, i) => isDone(dayState, kind, i, item.c)).length;
  return { done, total: items.length, ratio: items.length ? done / items.length : 0 };
}

export function allDone(dayState, kind, items) {
  return items.every((item, i) => isDone(dayState, kind, i, item.c));
}
