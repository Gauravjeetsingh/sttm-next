import { MAXIMUM_DEEP_DIVE_SELECTED_VERSES } from '@/util/deep-dive-api';

/**
 * The selection as it travels in the path: one verse id, or several joined by
 * commas (`/deep-dive/16224,16225`) — all lines of one Shabad, at most eight.
 * Duplicates collapse and order is kept as given. Null when any part isn't a
 * positive integer, or the list is empty or too long.
 */
export function parseVerseIds(raw: string | undefined): number[] | null {
  if (!raw) return null;
  const ids: number[] = [];
  for (const part of raw.split(',')) {
    const id = Number(part);
    if (!/^\d+$/u.test(part) || !Number.isSafeInteger(id) || id <= 0) return null;
    if (!ids.includes(id)) ids.push(id);
  }
  return ids.length > 0 && ids.length <= MAXIMUM_DEEP_DIVE_SELECTED_VERSES ? ids : null;
}
