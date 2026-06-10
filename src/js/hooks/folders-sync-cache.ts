import { fetchFolders } from '@/util/folders-api';
import type { FoldersState } from '@/features/folders/foldersSlice';

// Shared in-flight coalescer for `GET /folders` so that:
// 1. `useSyncFolders` + `useSyncPothi` both reuse one network call
//    (the endpoint returns both sources in one response).
// 2. React StrictMode's double-mount in dev doesn't double-fetch.
//
// No time-based cache: every page entry that completes its in-flight
// window will re-fetch on the next mount.

let inFlightPromise: Promise<FoldersState | null> | null = null;

/**
 * Returns the server's folders, sharing the in-flight request across
 * concurrent callers. The promise is cleared once it resolves, so the
 * next caller (a fresh mount, a later page visit) starts a new fetch.
 */
export async function getSharedFolders(): Promise<FoldersState | null> {
  if (inFlightPromise) return inFlightPromise;

  inFlightPromise = fetchFolders().finally(() => {
    inFlightPromise = null;
  });

  return inFlightPromise;
}
