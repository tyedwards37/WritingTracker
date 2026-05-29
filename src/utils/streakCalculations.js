import { toDateString, parseDateString } from './dateHelpers';

/**
 * Streak calculation for DraftStreak.
 *
 * A "writing day" is any calendar day with at least one log entry (any project).
 * Current streak: consecutive writing days ending today OR yesterday
 *   (yesterday counts so a missed today doesn't zero the streak until tomorrow).
 * Best streak: longest run of consecutive writing days in history.
 */

export function getUniqueWritingDates(logs) {
  const dates = new Set();
  for (const log of logs) {
    if (log.date) dates.add(log.date);
  }
  return [...dates].sort();
}

function dateToMs(dateStr) {
  return parseDateString(dateStr).getTime();
}

function isConsecutive(prevStr, nextStr) {
  const prev = parseDateString(prevStr);
  const next = parseDateString(nextStr);
  prev.setDate(prev.getDate() + 1);
  return toDateString(prev) === nextStr;
}

/**
 * Longest streak of consecutive days in a sorted array of date strings.
 */
export function calculateBestStreak(sortedDates) {
  if (!sortedDates.length) return 0;
  let best = 1;
  let current = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    if (isConsecutive(sortedDates[i - 1], sortedDates[i])) {
      current += 1;
      best = Math.max(best, current);
    } else {
      current = 1;
    }
  }
  return best;
}

/**
 * Current streak from today backward (or from yesterday if nothing logged today).
 */
export function calculateCurrentStreak(sortedDates) {
  if (!sortedDates.length) return 0;

  const today = toDateString(new Date());
  const yesterday = toDateString(
    new Date(parseDateString(today).getTime() - 86400000)
  );

  const dateSet = new Set(sortedDates);
  let anchor = today;
  if (!dateSet.has(today)) {
    if (!dateSet.has(yesterday)) return 0;
    anchor = yesterday;
  }

  let streak = 0;
  let cursor = anchor;
  while (dateSet.has(cursor)) {
    streak += 1;
    const prev = parseDateString(cursor);
    prev.setDate(prev.getDate() - 1);
    cursor = toDateString(prev);
  }
  return streak;
}

export function countWritingDaysInRange(sortedDates, startStr, endStr) {
  const start = dateToMs(startStr);
  const end = dateToMs(endStr);
  return sortedDates.filter((d) => {
    const ms = dateToMs(d);
    return ms >= start && ms <= end;
  }).length;
}

export function getWritingDaysThisWeek(sortedDates) {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  const startStr = toDateString(weekStart);
  const endStr = toDateString(now);
  return countWritingDaysInRange(sortedDates, startStr, endStr);
}

export function getWritingDaysThisMonth(sortedDates) {
  const now = new Date();
  const startStr = toDateString(new Date(now.getFullYear(), now.getMonth(), 1));
  const endStr = toDateString(now);
  return countWritingDaysInRange(sortedDates, startStr, endStr);
}

export function getStreakStats(logs) {
  const sortedDates = getUniqueWritingDates(logs);
  return {
    currentStreak: calculateCurrentStreak(sortedDates),
    bestStreak: calculateBestStreak(sortedDates),
    totalWritingDays: sortedDates.length,
    writingDaysThisWeek: getWritingDaysThisWeek(sortedDates),
    writingDaysThisMonth: getWritingDaysThisMonth(sortedDates),
    sortedDates,
  };
}
