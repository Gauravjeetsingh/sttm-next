import { useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addEnabledId,
  removeEnabledId,
  addCustomShabad as addCustomShabadAction,
  removeCustomShabad,
  addCustomBaani as addCustomBaaniAction,
  removeCustomBaani,
  resetShortcuts as resetShortcutsAction,
} from '@/features/shortcuts/shortcutsSlice';
import type { ShortcutsState } from '@/features/shortcuts/shortcutsSlice';
import {
  SHORTCUT_REGISTRY,
  ShortcutDefinition,
  CustomShabadData,
  CustomBaaniData,
  createCustomShabadDefinition,
  createCustomBaaniDefinition,
} from './shortcut-types';

const registryMap = new Map<string, ShortcutDefinition>(
  SHORTCUT_REGISTRY.map((s) => [s.id, s])
);

// Fixed display order — shortcuts not listed here appear after these in their original order
const DISPLAY_ORDER: string[] = [
  'last-ang-visited',
  'hukamnama',
  'random',
  'sundar-gutka',
  'rehat-maryada',
  'nitnem-reminder',
];

function sortByDisplayOrder(shortcuts: ShortcutDefinition[]): ShortcutDefinition[] {
  const orderMap = new Map(DISPLAY_ORDER.map((id, i) => [id, i]));
  return [...shortcuts].sort((a, b) => {
    const aIdx = orderMap.get(a.id) ?? DISPLAY_ORDER.length;
    const bIdx = orderMap.get(b.id) ?? DISPLAY_ORDER.length;
    if (aIdx !== bIdx) return aIdx - bIdx;
    return 0; // preserve original order for items not in DISPLAY_ORDER
  });
}

export function useShortcutTray() {
  const dispatch = useDispatch();
  const enabledIds = useSelector((state: { shortcuts: ShortcutsState }) => state.shortcuts.enabledIds);
  const customShabads = useSelector((state: { shortcuts: ShortcutsState }) => state.shortcuts.customShabads);
  const customBaanis = useSelector((state: { shortcuts: ShortcutsState }) => state.shortcuts.customBaanis);

  // Merge static registry with materialized custom definitions
  const combinedMap = useMemo(() => {
    const map = new Map(registryMap);
    for (const data of customShabads) {
      const def = createCustomShabadDefinition(data);
      map.set(def.id, def);
    }
    for (const data of customBaanis) {
      const def = createCustomBaaniDefinition(data);
      map.set(def.id, def);
    }
    return map;
  }, [customShabads, customBaanis]);

  // Enabled shortcuts — all that still exist in combined map (filter orphans)
  const enabledShortcuts = useMemo(
    () =>
      enabledIds
        .map((id) => combinedMap.get(id))
        .filter((s): s is ShortcutDefinition => s !== undefined),
    [enabledIds, combinedMap]
  );

  // Tray shortcuts — enabled AND currently available, sorted by fixed display order
  const trayShortcuts = useMemo(
    () => sortByDisplayOrder(enabledShortcuts.filter((s) => s.isAvailable())),
    [enabledShortcuts]
  );

  // Addable shortcuts — not enabled AND currently available
  const addableShortcuts = useMemo(
    () =>
      SHORTCUT_REGISTRY.filter(
        (s) => !enabledIds.includes(s.id)
      ),
    [enabledIds]
  );

  const addShortcut = useCallback((id: string) => {
    dispatch(addEnabledId(id));
  }, [dispatch]);

  const removeShortcut = useCallback((id: string) => {
    if (id.startsWith('custom-shabad-')) {
      dispatch(removeCustomShabad(id));
    } else if (id.startsWith('custom-baani-')) {
      dispatch(removeCustomBaani(id));
    } else {
      dispatch(removeEnabledId(id));
    }
  }, [dispatch]);

  const addCustomShabad = useCallback((data: CustomShabadData) => {
    dispatch(addCustomShabadAction(data));
  }, [dispatch]);

  const addCustomBaani = useCallback((data: CustomBaaniData) => {
    dispatch(addCustomBaaniAction(data));
  }, [dispatch]);

  const resetShortcuts = useCallback(() => {
    dispatch(resetShortcutsAction());
  }, [dispatch]);

  return {
    trayShortcuts,
    enabledShortcuts,
    addableShortcuts,
    addShortcut,
    removeShortcut,
    addCustomShabad,
    addCustomBaani,
    resetShortcuts,
  };
}
