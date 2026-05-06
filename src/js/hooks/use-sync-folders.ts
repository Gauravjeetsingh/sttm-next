import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useGetUser } from './use-get-user';
import { fetchFolders, saveFolders } from '@/util/folders-api';
import {
  hydrateFolders,
  Folder,
  FoldersState,
} from '@/features/folders/foldersSlice';
import { IUser } from '@/types/user';
import { clickEvent, errorEvent, ACTIONS } from '@/util/analytics';

const DEBOUNCE_MS = 500;

// Mirrors the server-side validation so we drop a known-bad payload before round-tripping.
const MAX_FOLDERS = 50;
const MAX_BAANI_IDS_PER_FOLDER = 200;
const MAX_NAME_LEN = 50;
const MAX_ID_LEN = 64;
const MAX_PAYLOAD_BYTES = 64 * 1024;

function isValidFoldersState(state: FoldersState): boolean {
  if (!Array.isArray(state.folders)) return false;
  if (state.folders.length > MAX_FOLDERS) return false;
  for (const f of state.folders) {
    if (!f || typeof f.id !== 'string') return false;
    if (f.id.length < 1 || f.id.length > MAX_ID_LEN) return false;
    const name = (f.name ?? '').trim();
    if (name.length < 1 || name.length > MAX_NAME_LEN) return false;
    if (!Array.isArray(f.baaniIds)) return false;
    if (f.baaniIds.length > MAX_BAANI_IDS_PER_FOLDER) return false;
    for (const b of f.baaniIds) {
      if (!Number.isInteger(b) || b <= 0) return false;
    }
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
    if (x.baaniIds.length !== y.baaniIds.length) return false;
    for (let j = 0; j < x.baaniIds.length; j++) {
      if (x.baaniIds[j] !== y.baaniIds[j]) return false;
    }
  }
  return true;
}

export function mergeFolders(server: FoldersState, local: FoldersState): FoldersState {
  // Start from server folders; preserves server ordering.
  const merged: Folder[] = server.folders.map((f) => ({
    id: f.id,
    name: f.name,
    baaniIds: [...(f.baaniIds ?? [])],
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
      // Union baaniIds: server order first, then local-only IDs appended.
      const seen = new Set(match.baaniIds);
      for (const b of localFolder.baaniIds ?? []) {
        if (!seen.has(b)) {
          match.baaniIds.push(b);
          seen.add(b);
        }
      }
    } else {
      // Local-only folder: append to the merged list.
      const copy: Folder = {
        id: localFolder.id,
        name: localFolder.name,
        baaniIds: [...(localFolder.baaniIds ?? [])],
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

  // On user login: fetch from server and merge.
  useEffect(() => {
    if (!user?.nameID) {
      initialSyncDone.current = false;
      return;
    }

    let cancelled = false;
    const localState: FoldersState = folders ?? { folders: [] };

    (async () => {
      try {
        const serverState = await fetchFolders();

        if (cancelled) return;

        if (!serverState) {
          // First-time: save local config to server (only if it has content + is valid).
          if (localState.folders.length > 0 && isValidFoldersState(localState)) {
            await saveFolders(localState);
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
            await saveFolders(merged);
          }
        }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.nameID]);

  // On Redux folders changes: debounced PUT to server.
  useEffect(() => {
    if (!user?.nameID || !initialSyncDone.current) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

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
      saveFolders(snapshot)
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
