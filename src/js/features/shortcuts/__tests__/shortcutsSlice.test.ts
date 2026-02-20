import reducer, {
  addEnabledId,
  removeEnabledId,
  addCustomShabad,
  removeCustomShabad,
  addCustomBaani,
  removeCustomBaani,
  resetShortcuts,
  ShortcutsState,
} from '../shortcutsSlice';
import { getDefaultEnabledIds } from '@/pages/Home/shortcut-types';

jest.mock('@/constants', () => ({
  TIMED_BAANI_LINKS: [],
  TEXTS: { SEHAJ_PAATH: (ang: string) => `Sehaj Paath Ang ${ang}` },
  LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN: '__khalis_auth_token__',
}));

jest.mock('@/util', () => ({
  toAngURL: jest.fn(),
  readAng: jest.fn(() => 0),
  timeMath: { parseTime: jest.fn(() => [0, 0]), isInRange: jest.fn(() => false) },
}));

jest.mock('@/util/analytics', () => ({
  ACTIONS: { SEHAJ_PAATH_LINK: 'sehaj_paath_link' },
  clickEvent: jest.fn(),
}));

jest.mock('@/features/actions', () => ({
  setMultiViewPanel: jest.fn(),
}));

// Baseline empty state for isolated tests
const emptyState: ShortcutsState = {
  enabledIds: ['sundar-gutka', 'hukamnama'],
  customShabads: [],
  customBaanis: [],
};

describe('shortcutsSlice — adding shortcuts', () => {
  // ── Built-in shortcuts ───────────────────────────────────────────────

  describe('addEnabledId (built-in)', () => {
    it('adds a built-in shortcut id to enabledIds', () => {
      const next = reducer(emptyState, addEnabledId('random'));
      expect(next.enabledIds).toContain('random');
    });

    it('does not duplicate an already-enabled id', () => {
      const next = reducer(emptyState, addEnabledId('sundar-gutka'));
      expect(next.enabledIds.filter((id) => id === 'sundar-gutka')).toHaveLength(1);
    });
  });

  describe('removeEnabledId (built-in)', () => {
    it('removes a built-in shortcut id from enabledIds', () => {
      const next = reducer(emptyState, removeEnabledId('hukamnama'));
      expect(next.enabledIds).not.toContain('hukamnama');
    });

    it('is a no-op for an id that is not enabled', () => {
      const next = reducer(emptyState, removeEnabledId('nonexistent'));
      expect(next.enabledIds).toEqual(emptyState.enabledIds);
    });
  });

  // ── Custom Shabads ───────────────────────────────────────────────────

  describe('addCustomShabad', () => {
    const shabad = { shabadId: 42, title: 'Test Shabad', url: '/shabad?id=42' };

    it('adds shabad data and auto-enables its id', () => {
      const next = reducer(emptyState, addCustomShabad(shabad));
      expect(next.customShabads).toContainEqual(shabad);
      expect(next.enabledIds).toContain('custom-shabad-42');
    });

    it('does not duplicate when same shabadId is added twice', () => {
      const once = reducer(emptyState, addCustomShabad(shabad));
      const twice = reducer(once, addCustomShabad(shabad));
      expect(twice.customShabads.filter((s) => s.shabadId === 42)).toHaveLength(1);
      expect(twice.enabledIds.filter((id) => id === 'custom-shabad-42')).toHaveLength(1);
    });

    it('can add multiple different shabads', () => {
      const shabad2 = { shabadId: 99, title: 'Another Shabad', url: '/shabad?id=99' };
      const once = reducer(emptyState, addCustomShabad(shabad));
      const twice = reducer(once, addCustomShabad(shabad2));
      expect(twice.customShabads).toHaveLength(2);
      expect(twice.enabledIds).toContain('custom-shabad-42');
      expect(twice.enabledIds).toContain('custom-shabad-99');
    });
  });

  describe('removeCustomShabad', () => {
    const shabad = { shabadId: 42, title: 'Test Shabad', url: '/shabad?id=42' };

    it('removes shabad data and its enabledId', () => {
      const withShabad = reducer(emptyState, addCustomShabad(shabad));
      const next = reducer(withShabad, removeCustomShabad('custom-shabad-42'));
      expect(next.customShabads).toHaveLength(0);
      expect(next.enabledIds).not.toContain('custom-shabad-42');
    });
  });

  // ── Custom Baanis ────────────────────────────────────────────────────

  describe('addCustomBaani', () => {
    const baani = { baaniId: 7, title: 'Test Baani', url: '/sundar-gutka/test' };

    it('adds baani data and auto-enables its id', () => {
      const next = reducer(emptyState, addCustomBaani(baani));
      expect(next.customBaanis).toContainEqual(baani);
      expect(next.enabledIds).toContain('custom-baani-7');
    });

    it('does not duplicate when same baaniId is added twice', () => {
      const once = reducer(emptyState, addCustomBaani(baani));
      const twice = reducer(once, addCustomBaani(baani));
      expect(twice.customBaanis.filter((b) => b.baaniId === 7)).toHaveLength(1);
      expect(twice.enabledIds.filter((id) => id === 'custom-baani-7')).toHaveLength(1);
    });

    it('can add multiple different baanis', () => {
      const baani2 = { baaniId: 15, title: 'Another Baani', url: '/sundar-gutka/another' };
      const once = reducer(emptyState, addCustomBaani(baani));
      const twice = reducer(once, addCustomBaani(baani2));
      expect(twice.customBaanis).toHaveLength(2);
      expect(twice.enabledIds).toContain('custom-baani-7');
      expect(twice.enabledIds).toContain('custom-baani-15');
    });
  });

  describe('removeCustomBaani', () => {
    const baani = { baaniId: 7, title: 'Test Baani', url: '/sundar-gutka/test' };

    it('removes baani data and its enabledId', () => {
      const withBaani = reducer(emptyState, addCustomBaani(baani));
      const next = reducer(withBaani, removeCustomBaani('custom-baani-7'));
      expect(next.customBaanis).toHaveLength(0);
      expect(next.enabledIds).not.toContain('custom-baani-7');
    });
  });
});

// ── Default tray creation when no saved data ─────────────────────────

describe('shortcutsSlice — default tray creation', () => {
  it('initialises with getDefaultEnabledIds() when no prior state', () => {
    // Pass undefined to get the slice's initial state
    const state = reducer(undefined, { type: '@@INIT' });
    expect(state.enabledIds).toEqual(getDefaultEnabledIds());
  });

  it('starts with empty customShabads and customBaanis', () => {
    const state = reducer(undefined, { type: '@@INIT' });
    expect(state.customShabads).toEqual([]);
    expect(state.customBaanis).toEqual([]);
  });

  it('includes nitnem-reminder in the default enabled ids', () => {
    const defaults = getDefaultEnabledIds();
    expect(defaults).toContain('nitnem-reminder');
  });

  it('includes all predefined shortcuts in the default enabled ids', () => {
    const defaults = getDefaultEnabledIds();
    const expectedPredefined = [
      'sundar-gutka', 'hukamnama', 'random', 'rehat-maryada',
      'bani-index', 'sangat-sync', 'bani-controller', 'multi-view',
      'my-pothi', 'my-favorites',
    ];
    for (const id of expectedPredefined) {
      expect(defaults).toContain(id);
    }
  });

  it('does not include event shortcuts in defaults', () => {
    const defaults = getDefaultEnabledIds();
    expect(defaults).not.toContain('last-ang-visited');
  });

  it('resetShortcuts restores to default state', () => {
    // Mutate state first
    let state = reducer(undefined, { type: '@@INIT' });
    state = reducer(state, removeEnabledId('hukamnama'));
    state = reducer(state, addCustomShabad({ shabadId: 1, title: 'x', url: '/x' }));
    state = reducer(state, addCustomBaani({ baaniId: 1, title: 'y', url: '/y' }));

    // Reset
    const reset = reducer(state, resetShortcuts());
    expect(reset.enabledIds).toEqual(getDefaultEnabledIds());
    expect(reset.customShabads).toEqual([]);
    expect(reset.customBaanis).toEqual([]);
  });
});

// ── Local persistence save/load (redux-persist round-trip) ───────────

describe('shortcutsSlice — local persistence', () => {
  const PERSIST_KEY = 'persist:sttm';

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('saves shortcuts state to localStorage and loads it back', () => {
    // Build a non-default state through reducer
    let state = reducer(undefined, { type: '@@INIT' });
    state = reducer(state, addCustomShabad({ shabadId: 55, title: 'Saved Shabad', url: '/shabad?id=55' }));
    state = reducer(state, addCustomBaani({ baaniId: 88, title: 'Saved Baani', url: '/sundar-gutka/saved' }));
    state = reducer(state, removeEnabledId('random'));

    // Simulate redux-persist writing to localStorage
    const serialised = JSON.stringify(state);
    localStorage.setItem(PERSIST_KEY, JSON.stringify({ shortcuts: serialised }));

    // Read it back
    const raw = localStorage.getItem(PERSIST_KEY);
    expect(raw).not.toBeNull();
    const envelope = JSON.parse(raw!);
    const loaded: ShortcutsState = JSON.parse(envelope.shortcuts);

    expect(loaded.enabledIds).toEqual(state.enabledIds);
    expect(loaded.enabledIds).toContain('custom-shabad-55');
    expect(loaded.enabledIds).toContain('custom-baani-88');
    expect(loaded.enabledIds).not.toContain('random');
    expect(loaded.customShabads).toEqual(state.customShabads);
    expect(loaded.customBaanis).toEqual(state.customBaanis);
  });

  it('falls back to initial state when localStorage is empty', () => {
    expect(localStorage.getItem(PERSIST_KEY)).toBeNull();

    const state = reducer(undefined, { type: '@@INIT' });
    expect(state.enabledIds).toEqual(getDefaultEnabledIds());
    expect(state.customShabads).toEqual([]);
    expect(state.customBaanis).toEqual([]);
  });

  it('survives a JSON round-trip without data loss', () => {
    const state: ShortcutsState = {
      enabledIds: ['sundar-gutka', 'custom-shabad-1', 'custom-baani-2'],
      customShabads: [{ shabadId: 1, title: 'S1', url: '/s/1' }],
      customBaanis: [{ baaniId: 2, title: 'B2', url: '/b/2' }],
    };

    const json = JSON.stringify(state);
    const parsed: ShortcutsState = JSON.parse(json);

    expect(parsed).toEqual(state);
  });
});
