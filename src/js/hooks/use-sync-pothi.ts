import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useGetUser } from './use-get-user';
import { saveFolders } from '@/util/folders-api';
import { useWindowFocusSignal } from '@khalisfoundation/sikhi-ui';
import { getSharedFolders } from './folders-sync-cache';
import { consumeFolderSaveSkip } from './folders-sync-control';
import {
  hydratePothi,
  setPothiOwnerId,
  markPothiSynced,
  resetPothi,
  PothiFolder,
  PothiItem,
  PothiState,
} from '@/features/pothi/pothiSlice';
import type { Folder, FolderItem } from '@/features/folders/foldersSlice';
import { IUser } from '@/types/user';
import { clickEvent, errorEvent, ACTIONS } from '@/util/analytics';

const DEBOUNCE_MS = 500;

// Mirrors the server-side validation so we drop known-bad payloads
// before they round-trip. Numbers match the v2.0.0 backend.
const MAX_FOLDERS = 50;
const MAX_ITEMS_PER_FOLDER = 500;
const MAX_NAME_LEN = 50;
const MAX_ID_LEN = 64;
const MAX_TITLE_LEN = 200;
const MAX_PAYLOAD_BYTES = 256 * 1024;

// Stable per-item identity for the union-merge. Mirrors the server's
// silent-dedup rules: shabad items key on (shabadId, verseId);
// bani items key on baaniId.
function itemKey(item: PothiItem): string {
  if (item.type === 'shabad') return `s:${item.shabadId}:${item.verseId ?? ''}`;
  return `b:${item.baaniId}`;
}

function isValidItem(item: unknown): item is PothiItem {
  if (!item || typeof item !== 'object') return false;
  const it = item as Record<string, unknown>;
  if (typeof it.id !== 'string') return false;
  if (it.id.length < 1 || it.id.length > MAX_ID_LEN) return false;
  if (typeof it.title !== 'string') return false;
  if (it.title.length < 1 || it.title.length > MAX_TITLE_LEN) return false;
  if (it.type === 'shabad') {
    if (!Number.isInteger(it.shabadId) || (it.shabadId as number) <= 0) return false;
    if (it.verseId != null && (!Number.isInteger(it.verseId) || (it.verseId as number) <= 0)) return false;
    return true;
  }
  if (it.type === 'bani') {
    if (!Number.isInteger(it.baaniId) || (it.baaniId as number) <= 0) return false;
    return true;
  }
  return false;
}

function isValidPothiState(state: PothiState): boolean {
  if (!Array.isArray(state.folders)) return false;
  if (state.folders.length > MAX_FOLDERS) return false;
  for (const f of state.folders) {
    if (!f || typeof f.id !== 'string') return false;
    if (f.id.length < 1 || f.id.length > MAX_ID_LEN) return false;
    const name = (f.name ?? '').trim();
    if (name.length < 1 || name.length > MAX_NAME_LEN) return false;
    if (f.source !== 'mypothi') return false;
    if (!Array.isArray(f.items)) return false;
    if (f.items.length > MAX_ITEMS_PER_FOLDER) return false;
    for (const item of f.items) {
      if (!isValidItem(item)) return false;
    }
    if (typeof f.createdAt !== 'number' || f.createdAt < 0) return false;
    if (typeof f.updatedAt !== 'number' || f.updatedAt < f.createdAt) return false;
  }
  try {
    if (JSON.stringify(state.folders).length > MAX_PAYLOAD_BYTES) return false;
  } catch {
    return false;
  }
  return true;
}

export function isSamePothiState(a: PothiState, b: PothiState): boolean {
  if (a.folders.length !== b.folders.length) return false;
  for (let i = 0; i < a.folders.length; i++) {
    const x = a.folders[i];
    const y = b.folders[i];
    if (x.id !== y.id || x.name !== y.name) return false;
    // `isPublic` flips drive a PUT even with no other folder change,
    // so include it in the equality check.
    if ((x.isPublic ?? false) !== (y.isPublic ?? false)) return false;
    // Same for a folder-level pin toggle.
    if ((x.pinned ?? false) !== (y.pinned ?? false)) return false;
    if (x.items.length !== y.items.length) return false;
    for (let j = 0; j < x.items.length; j++) {
      if (itemKey(x.items[j]) !== itemKey(y.items[j])) return false;
      // A pin toggle can leave array order unchanged (e.g. the first item),
      // so compare the flag explicitly to still trigger a save.
      if (!!x.items[j].pinned !== !!y.items[j].pinned) return false;
    }
  }
  return true;
}

// Convert FolderItem (foldersSlice union) → PothiItem (pothiSlice union).
// Same structural shape; the two types only diverge by which slice
// declares them. Cast keeps the boundaries clean.
const toPothiFolder = (f: Folder): PothiFolder => {
  const out: PothiFolder = {
    id: f.id,
    name: f.name,
    source: 'mypothi',
    items: f.items as unknown as PothiItem[],
    createdAt: f.createdAt,
    updatedAt: f.updatedAt,
  };
  // Carry `isPublic` only when the server actually surfaced it, so we
  // don't fabricate a false where the field never existed.
  if (typeof f.isPublic === 'boolean') {
    out.isPublic = f.isPublic;
  }
  return out;
};

// Reconcile local folders against the server (source of truth). For a local
// folder the server no longer has, `folder.unsynced` tells the two look-alike
// cases apart:
//   - unsynced === false → it was confirmed-synced before and the server has
//     since dropped it → deleted on another device (e.g. the Sundar Gutka app)
//     → drop it, don't resurrect it.
//   - unsynced === true  → created here and never synced → keep & push.
//   - unsynced undefined → a folder from before this flag existed → keep (never
//     drop, so nothing pre-existing is lost); the next sync marks it synced.
export function mergePothi(server: PothiState, local: PothiState): PothiState {
  const merged: PothiFolder[] = server.folders.map((f) => ({
    ...f,
    items: [...(f.items ?? [])],
  }));

  const byId = new Map<string, PothiFolder>();
  const byName = new Map<string, PothiFolder>();
  for (const f of merged) {
    byId.set(f.id, f);
    byName.set(f.name.trim().toLowerCase(), f);
  }

  for (const localFolder of local.folders) {
    const match =
      byId.get(localFolder.id) ?? byName.get((localFolder.name ?? '').trim().toLowerCase());

    if (match) {
      // Track whether we fold any local-only change into this server-derived
      // folder — that decides whether the clock must be advanced (below).
      let mutated = false;
      const serverByKey = new Map(match.items.map((it) => [itemKey(it), it] as const));
      for (const item of localFolder.items ?? []) {
        const key = itemKey(item);
        const existing = serverByKey.get(key);
        if (existing) {
          // Carry a local (not-yet-synced) pin onto the server copy.
          if (item.pinned && !existing.pinned) {
            existing.pinned = true;
            mutated = true;
          }
        } else if (item.unsynced === false) {
          // Confirmed-synced before, now gone from the server → deleted on
          // another device → skip so it isn't resurrected. (A new item is
          // unsynced:true, a pre-flag item undefined — both are kept.)
          continue;
        } else {
          match.items.push(item);
          serverByKey.set(key, item);
          mutated = true;
        }
      }
      // Keep pinned items at the front after merging.
      match.items = [
        ...match.items.filter((i) => i.pinned),
        ...match.items.filter((i) => !i.pinned),
      ];
      // Server `isPublic` wins on initial-sync conflict — sharing
      // status is owned by the server, not a draft on the device.
      match.isPublic = match.isPublic ?? localFolder.isPublic ?? false;
      // Carry a local (not-yet-synced) folder pin onto the server copy.
      if (localFolder.pinned && !match.pinned) {
        match.pinned = true;
        mutated = true;
      }
      // The merged folder is built from the SERVER row, so it inherits the
      // server's `updatedAt`. When we've folded in a local-only change, the
      // follow-up saveFolders() PUT is gated server-side by a strictly-greater
      // last-write-wins guard (`updatedAt: { lt: incoming }`): if the merged
      // clock doesn't beat the stored one the PUT is a SILENT no-op (server
      // keeps its older row, still 200), markPothiSynced clears `unsynced`, and
      // the NEXT merge drops the item as "deleted elsewhere" — the add vanishes.
      // Advance to STRICTLY past the server's clock so the write is accepted:
      // use the local edit clock when it already wins, else one tick past the
      // server's (covers a server row another device bumped past our add-time,
      // where the plain local clock would tie or trail and silently lose).
      if (mutated) {
        match.updatedAt = Math.max(localFolder.updatedAt, match.updatedAt + 1);
      }
    } else if (localFolder.unsynced === false) {
      // Confirmed-synced before, now gone from the server → deleted on another
      // device. Skip it so a remote delete isn't resurrected here. (A new folder
      // is unsynced:true, and a pre-flag folder is undefined — both are kept.)
      continue;
    } else {
      const copy: PothiFolder = {
        ...localFolder,
        items: [...(localFolder.items ?? [])],
      };
      merged.push(copy);
      byId.set(copy.id, copy);
      byName.set(copy.name.trim().toLowerCase(), copy);
    }
  }

  // Pinned folders lead the list after merging.
  const orderedFolders = [
    ...merged.filter((f) => f.pinned),
    ...merged.filter((f) => !f.pinned),
  ];
  return { folders: orderedFolders, stagedBani: server.stagedBani ?? null };
}

export function useSyncPothi() {
  const dispatch = useDispatch();
  const { user } = useGetUser<IUser>();
  const pothi = useSelector(
    (state: { pothi?: PothiState }) => state.pothi,
  ) as PothiState | undefined;
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialSyncDone = useRef(false);
  // Bumps when the tab regains focus, so we re-pull the server and reflect a
  // folder deleted on another device (e.g. the Sundar Gutka app) without a
  // full re-login.
  const focusSignal = useWindowFocusSignal();

  // On user login (and on tab refocus): fetch from server, filter to mypothi, merge.
  useEffect(() => {
    if (!user?.nameID) {
      initialSyncDone.current = false;
      return;
    }

    let cancelled = false;
    const currentUserId = user.nameID;
    let localState: PothiState = pothi ?? { folders: [], stagedBani: null };

    // Account guard: if this persisted state belongs to a different user — they
    // logged out, OR the session simply expired and someone else signed in
    // (which never hits the logout URL) — clear it before merging so we never
    // fold/leak the previous account's folders into this one. Clearing is keyed
    // on WHOSE data this is, not on which logout path ran.
    if (localState.syncedUserId && localState.syncedUserId !== currentUserId) {
      dispatch(resetPothi());
      localState = { folders: [], stagedBani: null };
    }

    (async () => {
      try {
        const allServerState = await getSharedFolders();

        if (cancelled) return;

        // Capture the owner id regardless of which branch runs below, so
        // public share links can be built even when the user has no synced
        // mypothi folders yet. Dispatched after any hydratePothi (which
        // replaces the whole state) so it isn't clobbered.
        const ownerId = allServerState?.ownerId;

        // A 404 / no-MyPothi-folders response is just an empty server set (the
        // user may have SG folders but no MyPothi ones yet).
        const serverState: PothiState = {
          folders: (allServerState?.folders ?? [])
            .filter((f) => f.source === 'mypothi')
            .map(toPothiFolder),
          // stagedBani is purely UI state; never lives server-side.
          stagedBani: null,
        };

        // Reconcile local against the server. A folder the server dropped is
        // removed here (deleted on another device) rather than resurrected; a
        // fresh offline folder (unsynced) is kept and pushed.
        const merged = mergePothi(serverState, localState);

        // Preserve the transient staged bani across the whole-state hydrate, and
        // stamp the account so the next sync can detect a user change.
        dispatch(hydratePothi({
          folders: merged.folders,
          stagedBani: localState.stagedBani,
          syncedUserId: currentUserId,
        }));

        // Only genuinely-new (non-resurrected) local folders count here.
        const localOnly = merged.folders.length - serverState.folders.length;
        if (localOnly > 0) {
          clickEvent({
            action: ACTIONS.FOLDERS_SYNC_MERGED_LOCAL_ONLY,
            label: `pothi,count:${localOnly}`,
          });
        }

        // The server reflects `merged` only when it already matched it, or when
        // the PUT below actually runs (valid + different). If `merged` fails
        // validation the PUT is skipped, so those items never reached the
        // server — see the mark-synced guard below.
        const alreadyMatchedServer = isSamePothiState(merged, serverState);
        const pushedToServer = !alreadyMatchedServer && isValidPothiState(merged);
        if (pushedToServer) {
          await saveFolders(
            'mypothi',
            merged.folders.map((f) => ({
              ...f,
              source: 'mypothi',
              items: f.items as unknown as FolderItem[],
            })),
          );
        }

        // Mark folders/items confirmed-synced (clears `unsynced`) ONLY when the
        // server actually reflects them — it already matched, or the PUT above
        // ran and succeeded. Marking synced when the PUT was SKIPPED (merged
        // failed validation) would be a lie: the items aren't on the server, and
        // the next merge would drop them as "deleted elsewhere". Leaving them
        // unsynced keeps them (never dropped) so a later valid sync can retry.
        if (alreadyMatchedServer || pushedToServer) {
          dispatch(markPothiSynced(
            merged.folders.map((f) => ({ id: f.id, itemIds: f.items.map((i) => i.id) })),
          ));
        }

        if (ownerId) {
          dispatch(setPothiOwnerId(ownerId));
        }
        clickEvent({ action: ACTIONS.FOLDERS_SYNC_SUCCEEDED, label: 'pothi,type:initial' });
      } catch (err) {
        console.error('Failed to sync pothi:', err);
        errorEvent({
          action: ACTIONS.FOLDERS_SYNC_FAILED,
          label: `pothi,type:initial,error:${(err as Error).message}`,
        });
      } finally {
        if (!cancelled) {
          initialSyncDone.current = true;
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.nameID, focusSignal]);

  // On pothi.folders changes: debounced PUT.
  useEffect(() => {
    if (!user?.nameID || !initialSyncDone.current) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // A targeted op (e.g. delete-one-folder) already synced this change to the
    // server, so skip the redundant whole-source replace it would trigger.
    if (consumeFolderSaveSkip('mypothi')) return;

    const snapshot: PothiState = pothi ?? { folders: [], stagedBani: null };
    if (!isValidPothiState(snapshot)) {
      errorEvent({
        action: ACTIONS.FOLDERS_SYNC_FAILED,
        label: 'pothi,type:save,error:invalid_payload',
      });
      return;
    }

    debounceRef.current = setTimeout(() => {
      saveFolders(
        'mypothi',
        snapshot.folders.map((f) => ({
          ...f,
          source: 'mypothi',
          items: f.items as unknown as FolderItem[],
        })),
      )
        .then(() => {
          // These folders + items are now on the server — clear their `unsynced`
          // flag so a later remote delete is treated as a delete (dropped), not
          // a fresh offline one (resurrected).
          dispatch(markPothiSynced(
            snapshot.folders.map((f) => ({ id: f.id, itemIds: f.items.map((i) => i.id) })),
          ));
          clickEvent({ action: ACTIONS.FOLDERS_SYNC_SUCCEEDED, label: 'pothi,type:save' });
        })
        .catch((err) => {
          console.error('Failed to save pothi:', err);
          errorEvent({
            action: ACTIONS.FOLDERS_SYNC_FAILED,
            label: `pothi,type:save,error:${(err as Error).message}`,
          });
        });
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
    // We only want to debounce on folder changes; stagedBani is UI
    // transient and shouldn't trigger a PUT.
  }, [pothi?.folders, user?.nameID]);
}
