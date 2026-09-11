import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useGetUser } from './use-get-user';
import { saveFolders } from '@/util/folders-api';
import { getSharedFolders } from './folders-sync-cache';
import { consumeFolderSaveSkip } from './folders-sync-control';
import {
  hydrateFolders,
  resetFolders,
  setFoldersSyncedUser,
  Folder,
  FolderItem,
  FoldersState,
} from '@/features/folders/foldersSlice';
import { getSundarGutkaBaanies } from '@/pages/SundarGutka/use-sundar-gutka';
import { NITNEM_BANIS, POPULAR_BANIS } from '@/constants/baanis';
import { IUser } from '@/types/user';
import { clickEvent, errorEvent, ACTIONS } from '@/util/analytics';

const DEBOUNCE_MS = 500;

// Mirrors the server-side validation so we drop a known-bad payload before round-tripping.
const MAX_FOLDERS = 50;
const MAX_ITEMS_PER_FOLDER = 500;
const MAX_NAME_LEN = 50;
const MAX_ID_LEN = 64;
const MAX_TITLE_LEN = 200;
const MAX_PAYLOAD_BYTES = 256 * 1024;

// Stable per-item identity for merge / dedup. shabad items key on
// shabadId+verseId (matching the server's silent dedup); bani items
// key on baaniId. Falls back to the item's UUID, which only collides
// across surfaces if two clients independently minted the same UUID
// (effectively never).
function itemKey(item: FolderItem): string {
  if (item.type === 'shabad') return `s:${item.shabadId}:${item.verseId ?? ''}`;
  return `b:${item.baaniId}`;
}

function isValidItem(item: unknown): item is FolderItem {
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

function isValidFoldersState(state: FoldersState): boolean {
  if (!Array.isArray(state.folders)) return false;
  if (state.folders.length > MAX_FOLDERS) return false;
  for (const f of state.folders) {
    if (!f || typeof f.id !== 'string') return false;
    if (f.id.length < 1 || f.id.length > MAX_ID_LEN) return false;
    const name = (f.name ?? '').trim();
    if (name.length < 1 || name.length > MAX_NAME_LEN) return false;
    // SG slice only mints 'sundar-gutka' folders, but a future
    // unified-slice could carry both. Validate generically.
    if (f.source !== 'sundar-gutka' && f.source !== 'mypothi') return false;
    if (!Array.isArray(f.items)) return false;
    if (f.items.length > MAX_ITEMS_PER_FOLDER) return false;
    for (const item of f.items) {
      if (!isValidItem(item)) return false;
      // SG-source constraint: bani items only.
      if (f.source === 'sundar-gutka' && item.type !== 'bani') return false;
    }
    if (typeof f.createdAt !== 'number' || f.createdAt < 0) return false;
    if (typeof f.updatedAt !== 'number' || f.updatedAt < f.createdAt) return false;
  }
  try {
    if (JSON.stringify(state).length > MAX_PAYLOAD_BYTES) return false;
  } catch {
    return false;
  }
  return true;
}

export function isSameFoldersState(a: FoldersState, b: FoldersState): boolean {
  if (a.folders.length !== b.folders.length) return false;
  for (let i = 0; i < a.folders.length; i++) {
    const x = a.folders[i];
    const y = b.folders[i];
    if (x.id !== y.id || x.name !== y.name) return false;
    if (x.items.length !== y.items.length) return false;
    for (let j = 0; j < x.items.length; j++) {
      if (itemKey(x.items[j]) !== itemKey(y.items[j])) return false;
    }
  }
  return true;
}

// Seeded the first time a user shows up with no Sundar Gutka folders
// anywhere (server or local) — gives them a starting point instead of an
// empty list. Bani titles come from the same banis list the SG page itself
// renders from, so a bani missing from that response is just skipped.
export function buildDefaultFolders(baanies: { ID: number; gurmukhiUni: string }[]): Folder[] {
  const byId = new Map(baanies.map((b) => [b.ID, b]));
  const ts = Date.now();
  const makeFolder = (name: string, baaniIds: number[]): Folder => ({
    id: crypto.randomUUID(),
    name,
    source: 'sundar-gutka',
    items: baaniIds
      .map((baaniId) => byId.get(baaniId))
      .filter((b): b is { ID: number; gurmukhiUni: string } => !!b)
      .map((bani) => ({
        id: crypto.randomUUID(),
        type: 'bani' as const,
        baaniId: bani.ID,
        title: bani.gurmukhiUni,
      })),
    createdAt: ts,
    updatedAt: ts,
  });
  return [
    makeFolder('Nitnem', NITNEM_BANIS),
    makeFolder('Popular Banis', POPULAR_BANIS),
  ];
}

export function mergeFolders(server: FoldersState, local: FoldersState): FoldersState {
  // Start from server folders; preserves server ordering.
  const merged: Folder[] = server.folders.map((f) => ({
    ...f,
    items: [...(f.items ?? [])],
  }));

  const byId = new Map<string, Folder>();
  const byName = new Map<string, Folder>();
  for (const f of merged) {
    byId.set(f.id, f);
    byName.set(f.name.trim().toLowerCase(), f);
  }

  for (const localFolder of local.folders) {
    const match =
      byId.get(localFolder.id) ?? byName.get((localFolder.name ?? '').trim().toLowerCase());

    if (match) {
      // Union items: server order first, then local-only items appended.
      // Dedup by stable key (shabadId+verseId / baaniId), matching the
      // server's silent dedup rule.
      let mutated = false;
      const seen = new Set(match.items.map(itemKey));
      for (const item of localFolder.items ?? []) {
        const key = itemKey(item);
        if (!seen.has(key)) {
          match.items.push(item);
          seen.add(key);
          mutated = true;
        }
      }
      // The merged folder is built from the SERVER row and inherits its
      // `updatedAt`. When it folds in a local-only item, the follow-up PUT is
      // gated server-side by a strictly-greater last-write-wins guard
      // (`updatedAt: { lt: incoming }`): re-sending with the server's own clock
      // is a SILENT no-op (200, but the item is never stored), so the add never
      // reaches the server and stays perpetually unsynced across reloads.
      // (Unlike mergePothi there's no unsynced-drop here, so it isn't lost
      // locally — but it must still win the guard to persist server-side.)
      // Advance to STRICTLY past the server's clock: the local edit clock when
      // it already wins, else one tick past the server's (covers a server row
      // another device bumped past our add-time).
      if (mutated) {
        match.updatedAt = Math.max(localFolder.updatedAt, match.updatedAt + 1);
      }
    } else {
      // Local-only folder: append to the merged list.
      const copy: Folder = {
        ...localFolder,
        items: [...(localFolder.items ?? [])],
      };
      merged.push(copy);
      byId.set(copy.id, copy);
      byName.set(copy.name.trim().toLowerCase(), copy);
    }
  }

  return { folders: merged };
}

export function useSyncFolders() {
  const dispatch = useDispatch();
  const { user } = useGetUser<IUser>();
  const folders = useSelector(
    (state: { folders?: FoldersState }) => state.folders
  ) as FoldersState | undefined;
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialSyncDone = useRef(false);

  // Guests never reach the login-sync effect below, so without this they'd
  // see an empty folder list indefinitely. Seed the same starter folders
  // locally only — nothing is saved to a server since there's no account
  // yet. `folders` is redux-persist'd, so this only fires once (the local
  // state stops being empty after); if the guest later logs in, these seeded
  // folders flow into the normal first-sync save path below like any other
  // local folder.
  useEffect(() => {
    if (user?.nameID) return;
    if ((folders?.folders.length ?? 0) > 0) return;

    let cancelled = false;
    (async () => {
      const baanies = await getSundarGutkaBaanies();
      if (cancelled) return;
      const defaults = buildDefaultFolders(baanies);
      if (defaults.some((f) => f.items.length > 0)) {
        dispatch(hydrateFolders({ folders: defaults }));
      }
    })();

    return () => {
      cancelled = true;
    };
    // Only re-check when login state changes — not on every folders update
    // (this effect's own dispatch would otherwise re-trigger it).
  }, [user?.nameID]);

  // On user login: fetch from server and merge.
  useEffect(() => {
    if (!user?.nameID) {
      initialSyncDone.current = false;
      return;
    }

    let cancelled = false;
    const currentUserId = user.nameID;
    let localState: FoldersState = folders ?? { folders: [] };

    // Account guard: if this persisted state belongs to a different user (they
    // logged out, or the session expired and someone else signed in — neither
    // hits the logout URL), clear it before merging so the previous account's
    // folders can't leak in. Keyed on whose data this is, not on a logout path.
    if (localState.syncedUserId && localState.syncedUserId !== currentUserId) {
      dispatch(resetFolders());
      localState = { folders: [] };
    }

    (async () => {
      try {
        const allServerState = await getSharedFolders();

        if (cancelled) return;

        // GET returns folders across both sources; this hook only owns
        // the Sundar Gutka subset. Filter so the merge / PUT here never
        // touches MyPothi data.
        const serverState =
          allServerState == null
            ? null
            : {
                folders: allServerState.folders.filter(
                  (f) => f.source === 'sundar-gutka',
                ),
              };

        // Treat "no SG folders saved yet" the same as a 404 — the user
        // may have MyPothi folders on the server but no SG ones, in which
        // case GET returns 200 with an empty filtered set and we still
        // want the first-time save path.
        if (!serverState || serverState.folders.length === 0) {
          // First-time: save local config to server (only if it has content + is valid).
          if (localState.folders.length > 0 && isValidFoldersState(localState)) {
            await saveFolders('sundar-gutka', localState.folders);
          } else if (localState.folders.length === 0) {
            // Brand-new user — nothing saved on the server, nothing local
            // either. Seed a couple of starter folders instead of an empty
            // list.
            const baanies = await getSundarGutkaBaanies();
            const defaults = buildDefaultFolders(baanies);
            const defaultsState: FoldersState = { folders: defaults };
            if (defaults.some((f) => f.items.length > 0) && isValidFoldersState(defaultsState)) {
              dispatch(hydrateFolders(defaultsState));
              await saveFolders('sundar-gutka', defaults);
            }
          }
        } else {
          const merged = mergeFolders(serverState, localState);
          dispatch(hydrateFolders(merged));
          const localOnly = merged.folders.length - serverState.folders.length;
          if (localOnly > 0) {
            clickEvent({
              action: ACTIONS.FOLDERS_SYNC_MERGED_LOCAL_ONLY,
              label: `count:${localOnly}`,
            });
          }
          // Skip the PUT if the merge didn't produce any new content beyond server state.
          if (
            !isSameFoldersState(merged, serverState) &&
            isValidFoldersState(merged)
          ) {
            await saveFolders('sundar-gutka', merged.folders);
          }
        }
        // Stamp the account so the next sync can detect a user change.
        dispatch(setFoldersSyncedUser(currentUserId));
        clickEvent({ action: ACTIONS.FOLDERS_SYNC_SUCCEEDED, label: 'type:initial' });
      } catch (err) {
        console.error('Failed to sync folders:', err);
        errorEvent({
          action: ACTIONS.FOLDERS_SYNC_FAILED,
          label: `type:initial,error:${(err as Error).message}`,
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
    // Only run on user login/logout, not on every folders change.
  }, [user?.nameID]);

  // On Redux folders changes: debounced PUT to server.
  useEffect(() => {
    if (!user?.nameID || !initialSyncDone.current) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // A targeted op (e.g. delete-one-folder) already synced this change to the
    // server, so skip the redundant whole-source replace it would trigger.
    if (consumeFolderSaveSkip('sundar-gutka')) return;

    const snapshot: FoldersState = folders ?? { folders: [] };
    if (!isValidFoldersState(snapshot)) {
      // Drop the save — log a payload-too-big / shape-bad event so we can find it.
      errorEvent({
        action: ACTIONS.FOLDERS_SYNC_FAILED,
        label: 'type:save,error:invalid_payload',
      });
      return;
    }

    debounceRef.current = setTimeout(() => {
      saveFolders('sundar-gutka', snapshot.folders)
        .then(() => {
          clickEvent({ action: ACTIONS.FOLDERS_SYNC_SUCCEEDED, label: 'type:save' });
        })
        .catch((err) => {
          console.error('Failed to save folders:', err);
          errorEvent({
            action: ACTIONS.FOLDERS_SYNC_FAILED,
            label: `type:save,error:${(err as Error).message}`,
          });
        });
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [folders, user?.nameID]);
}
