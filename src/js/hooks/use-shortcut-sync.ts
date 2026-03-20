import { useEffect, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { apiClient } from '@/util/api-client';
import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';
import { hydrateShortcuts, type ShortcutsState } from '@/features/shortcuts/shortcutsSlice';
import { clickEvent, errorEvent, ACTIONS } from '@/util/analytics';

// TODO: Move to SP_API once shortcuts endpoint is deployed
const SHORTCUTS_API = 'http://localhost:8081/api/shortcuts';

function getToken() {
  return typeof window !== 'undefined'
    ? window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN)
    : null;
}

export function useShortcutSync() {
  const dispatch = useDispatch();
  const shortcuts = useSelector((state: { shortcuts: ShortcutsState }) => state.shortcuts);
  const hasFetched = useRef(false);
  const isSaving = useRef(false);

  // Fetch shortcuts from API on mount (if logged in)
  useEffect(() => {
    const token = getToken();
    if (!token || hasFetched.current) return;

    hasFetched.current = true;

    apiClient(SHORTCUTS_API, { token })
      .then((data: ShortcutsState | null) => {
        if (data && data.enabledIds) {
          dispatch(hydrateShortcuts(data));
          clickEvent({ action: ACTIONS.SHORTCUT_SYNC_SUCCEEDED, label: `count:${data.enabledIds.length}` });
        }
      })
      .catch((err) => {
        // 404 means no saved shortcuts — that's fine, use defaults
        errorEvent({ action: ACTIONS.SHORTCUT_SYNC_FAILED, label: err?.message || 'fetch_failed' });
      });
  }, [dispatch]);

  // Save shortcuts to API when they change
  const saveShortcuts = useCallback(async () => {
    const token = getToken();
    if (!token || !hasFetched.current || isSaving.current) return;

    isSaving.current = true;
    try {
      await apiClient(SHORTCUTS_API, {
        token,
        method: 'PUT',
        data: JSON.stringify({
          enabledIds: shortcuts.enabledIds,
          customShabads: shortcuts.customShabads.map(({ shabadId, verseId, title }) => ({ shabadId, verseId, title })),
          customBaanis: shortcuts.customBaanis.map(({ baaniId, title, slug }) => ({ baaniId, title, slug })),
        }),
      });
    } catch (err: any) {
      errorEvent({ action: ACTIONS.SHORTCUT_SYNC_FAILED, label: err?.message || 'save_failed' });
    } finally {
      isSaving.current = false;
    }
  }, [shortcuts]);

  // Debounced save on shortcuts change (skip initial hydration)
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timeout = setTimeout(saveShortcuts, 1000);
    return () => clearTimeout(timeout);
  }, [saveShortcuts]);
}
