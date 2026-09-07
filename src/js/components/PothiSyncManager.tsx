'use client';

import { useSyncFolders } from '@/hooks/use-sync-folders';
import { useSyncPothi } from '@/hooks/use-sync-pothi';

/**
 * Runs the pothi/folder-sync hooks ONCE for the whole app (both the MyPothi
 * `mypothi` source via useSyncPothi and the Sundar Gutka `sundar-gutka` source
 * via useSyncFolders).
 *
 * These hooks used to live only on the pages that display their data (MyPothi,
 * Sundar Gutka), so a change made anywhere else — e.g. "Add to Pothi" from the
 * Shabad reader — was only persisted the next time one of those pages happened
 * to mount and run its deferred merge. Adds could sit unsynced (and, via the
 * reconcile, get dropped).
 *
 * Mounting them here (inside the Redux Provider + PersistGate, see
 * app/providers.tsx) keeps them active on every route, so the debounced
 * `saveFolders` PUT fires immediately on any add/edit regardless of the current
 * page. Both hooks no-op while logged out (they gate on `user?.nameID`) and
 * share a single de-duped network fetch (see folders-sync-cache.ts), so running
 * them app-wide is cheap. Renders nothing.
 */
export function PothiSyncManager(): null {
  useSyncFolders();
  useSyncPothi();
  return null;
}
