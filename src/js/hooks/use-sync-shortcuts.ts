import { useEffect, useRef } from 'react';
import { useAppSelector } from '@/features/store/hooks';
import { useSelector, useDispatch } from 'react-redux';
import { useGetUser } from './use-get-user';
import { fetchShortcuts, saveShortcuts } from '@/util/shortcuts-api';
import { hydrateShortcuts, ShortcutsState } from '@/features/shortcuts/shortcutsSlice';
import { customShabadId, customBaaniId } from '@/pages/Home/shortcut-types';
import { IUser } from '@/types/user';
import { clickEvent, errorEvent, ACTIONS } from '@/util/analytics';

const DEBOUNCE_MS = 500;

function mergeShortcuts(server: ShortcutsState, local: ShortcutsState): ShortcutsState {
  // 1. Server enabledIds win for ordering; local-only IDs appended
  const serverIdSet = new Set(server.enabledIds);
  const merged: ShortcutsState = {
    enabledIds: [...server.enabledIds],
    customShabads: [...server.customShabads],
    customBaanis: [...server.customBaanis],
  };

  for (const id of local.enabledIds) {
    if (!serverIdSet.has(id)) {
      merged.enabledIds.push(id);
    }
  }

  // 2. Union customShabads, dedup by shabadId
  const existingShabadIds = new Set(merged.customShabads.map((s) => s.shabadId));
  for (const s of local.customShabads) {
    if (!existingShabadIds.has(s.shabadId)) {
      merged.customShabads.push(s);
    }
  }

  // 3. Union customBaanis, dedup by baaniId
  const existingBaaniIds = new Set(merged.customBaanis.map((b) => b.baaniId));
  for (const b of local.customBaanis) {
    if (!existingBaaniIds.has(b.baaniId)) {
      merged.customBaanis.push(b);
    }
  }

  // 4. Clean up orphaned custom IDs in enabledIds
  const validCustomShabadIds = new Set(merged.customShabads.map((s) => customShabadId(s.shabadId)));
  const validCustomBaaniIds = new Set(merged.customBaanis.map((b) => customBaaniId(b.baaniId)));
  merged.enabledIds = merged.enabledIds.filter((id) => {
    if (id.startsWith('custom-shabad-')) return validCustomShabadIds.has(id);
    if (id.startsWith('custom-baani-')) return validCustomBaaniIds.has(id);
    return true;
  });

  return merged;
}

export function useSyncShortcuts() {
  const dispatch = useDispatch();
  const { user } = useGetUser<IUser>();
  const shortcuts = useAppSelector((state) => state.shortcuts) as ShortcutsState;
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialSyncDone = useRef(false);

  // On mount (user logged in): fetch from server and merge
  useEffect(() => {
    if (!user?.nameID) {
      initialSyncDone.current = false;
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const serverConfig = await fetchShortcuts();

        if (cancelled) return;

        if (!serverConfig) {
          // First-time: save local config to server
          await saveShortcuts(shortcuts);
        } else {
          // Merge server + local, push merged to both Redux and server
          const merged = mergeShortcuts(serverConfig, shortcuts);
          dispatch(hydrateShortcuts(merged));
          await saveShortcuts(merged);
        }
        clickEvent({ action: ACTIONS.SHORTCUT_SYNC_SUCCEEDED, label: 'type:initial' });
      } catch (err) {
        console.error('Failed to sync shortcuts:', err);
        errorEvent({ action: ACTIONS.SHORTCUT_SYNC_FAILED, label: `type:initial,error:${(err as Error).message}` });
      } finally {
        if (!cancelled) {
          initialSyncDone.current = true;
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // Only run on user login/logout, not on every shortcuts change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.nameID]);

  // On Redux shortcuts changes: debounced PUT to server
  useEffect(() => {
    if (!user?.nameID || !initialSyncDone.current) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      saveShortcuts(shortcuts)
        .then(() => {
          clickEvent({ action: ACTIONS.SHORTCUT_SYNC_SUCCEEDED, label: 'type:save' });
        })
        .catch((err) => {
          console.error('Failed to save shortcuts:', err);
          errorEvent({ action: ACTIONS.SHORTCUT_SYNC_FAILED, label: `type:save,error:${(err as Error).message}` });
        });
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [shortcuts, user?.nameID]);
}
