import rawData from './frTriestDaily.json';

export interface FrTriestDailyEntry {
  boldText: string;
  boldRef: string;
  triestText: string;
  triestRef: string;
}

export const FR_TRIEST_DAILY: Record<string, FrTriestDailyEntry> = rawData;

function getLocalTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns the daily entry extracted from "365 — Bidden als Broeder van Liefde"
 * matching the month and day of `dateKey` (`YYYY-MM-DD`).
 * Leap-day `02-29` maps to `02-28` since the book contains 365 entries.
 */
export function getFrTriestEntryForDate(
  dateKey?: string
): { key: string; entry: FrTriestDailyEntry } | null {
  const source = dateKey && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? dateKey : getLocalTodayKey();
  const rawMonthDay = source.slice(5, 10);
  const key = rawMonthDay === '02-29' ? '02-28' : rawMonthDay;
  const entry = FR_TRIEST_DAILY[key];
  if (!entry) return null;
  return { key, entry };
}
