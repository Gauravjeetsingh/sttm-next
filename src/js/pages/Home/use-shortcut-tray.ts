import { useState, useMemo, useCallback } from 'react';
import {
  LOCAL_STORAGE_KEY_FOR_SHORTCUT_TRAY,
  LOCAL_STORAGE_KEY_FOR_CUSTOM_SHABADS,
  LOCAL_STORAGE_KEY_FOR_CUSTOM_BAANIS,
} from '@/constants';
import { saveToLocalStorage, getStringFromLocalStorage } from '@/util';
import {
  SHORTCUT_REGISTRY,
  getDefaultEnabledIds,
  ShortcutDefinition,
  CustomShabadData,
  customShabadId,
  createCustomShabadDefinition,
  CustomBaaniData,
  customBaaniId,
  createCustomBaaniDefinition,
} from './shortcut-types';

function loadEnabledIds(): string[] {
  const stored = getStringFromLocalStorage(LOCAL_STORAGE_KEY_FOR_SHORTCUT_TRAY);
  if (!stored) return getDefaultEnabledIds();
  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // corrupted value — fall back to defaults
  }
  return getDefaultEnabledIds();
}

function persistIds(ids: string[]) {
  saveToLocalStorage(LOCAL_STORAGE_KEY_FOR_SHORTCUT_TRAY, JSON.stringify(ids));
}

function loadCustomShabads(): CustomShabadData[] {
  const stored = getStringFromLocalStorage(LOCAL_STORAGE_KEY_FOR_CUSTOM_SHABADS);
  if (!stored) return [];
  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // corrupted value
  }
  return [];
}

function persistCustomShabads(data: CustomShabadData[]) {
  saveToLocalStorage(LOCAL_STORAGE_KEY_FOR_CUSTOM_SHABADS, JSON.stringify(data));
}

function loadCustomBaanis(): CustomBaaniData[] {
  const stored = getStringFromLocalStorage(LOCAL_STORAGE_KEY_FOR_CUSTOM_BAANIS);
  if (!stored) return [];
  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // corrupted value
  }
  return [];
}

function persistCustomBaanis(data: CustomBaaniData[]) {
  saveToLocalStorage(LOCAL_STORAGE_KEY_FOR_CUSTOM_BAANIS, JSON.stringify(data));
}

const registryMap = new Map<string, ShortcutDefinition>(
  SHORTCUT_REGISTRY.map((s) => [s.id, s])
);

export function useShortcutTray() {
  const [enabledIds, setEnabledIds] = useState<string[]>(loadEnabledIds);
  const [customShabads, setCustomShabads] = useState<CustomShabadData[]>(loadCustomShabads);
  const [customBaanis, setCustomBaanis] = useState<CustomBaaniData[]>(loadCustomBaanis);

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

  // Tray shortcuts — enabled AND currently available
  const trayShortcuts = useMemo(
    () => enabledShortcuts.filter((s) => s.isAvailable()),
    [enabledShortcuts]
  );

  // Addable shortcuts — not enabled AND currently available
  const addableShortcuts = useMemo(
    () =>
      SHORTCUT_REGISTRY.filter(
        (s) => !enabledIds.includes(s.id) && s.isAvailable()
      ),
    [enabledIds]
  );

  const addShortcut = useCallback((id: string) => {
    setEnabledIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      persistIds(next);
      return next;
    });
  }, []);

  const removeShortcut = useCallback((id: string) => {
    setEnabledIds((prev) => {
      const next = prev.filter((i) => i !== id);
      persistIds(next);
      return next;
    });
    if (id.startsWith('custom-shabad-')) {
      setCustomShabads((prev) => {
        const next = prev.filter((d) => customShabadId(d.shabadId) !== id);
        persistCustomShabads(next);
        return next;
      });
    }
    if (id.startsWith('custom-baani-')) {
      setCustomBaanis((prev) => {
        const next = prev.filter((d) => customBaaniId(d.baaniId) !== id);
        persistCustomBaanis(next);
        return next;
      });
    }
  }, []);

  const addCustomShabad = useCallback((data: CustomShabadData) => {
    const id = customShabadId(data.shabadId);
    setCustomShabads((prev) => {
      if (prev.some((d) => d.shabadId === data.shabadId)) return prev;
      const next = [...prev, data];
      persistCustomShabads(next);
      return next;
    });
    setEnabledIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      persistIds(next);
      return next;
    });
  }, []);

  const addCustomBaani = useCallback((data: CustomBaaniData) => {
    const id = customBaaniId(data.baaniId);
    setCustomBaanis((prev) => {
      if (prev.some((d) => d.baaniId === data.baaniId)) return prev;
      const next = [...prev, data];
      persistCustomBaanis(next);
      return next;
    });
    setEnabledIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      persistIds(next);
      return next;
    });
  }, []);

  // TODO: temp — remove after testing
  const resetShortcuts = useCallback(() => {
    const defaults = getDefaultEnabledIds();
    persistIds(defaults);
    setEnabledIds(defaults);
    persistCustomShabads([]);
    setCustomShabads([]);
    persistCustomBaanis([]);
    setCustomBaanis([]);
  }, []);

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
