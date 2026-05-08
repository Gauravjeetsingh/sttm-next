import reducer, {
  addControllerCustomShabad,
  removeControllerCustomShabad,
  addControllerCustomBaani,
  removeControllerCustomBaani,
  resetControllerShortcuts,
  type ControllerShortcutsState,
} from '../controllerShortcutsSlice';

const empty: ControllerShortcutsState = { customShabads: [], customBaanis: [] };

describe('controllerShortcutsSlice', () => {
  it('returns the initial state for an unknown action', () => {
    expect(reducer(undefined, { type: '@@INIT' })).toEqual(empty);
  });

  describe('addControllerCustomShabad', () => {
    it('appends a new shabad', () => {
      const next = reducer(empty, addControllerCustomShabad({ shabadId: 1, verseId: 10, title: 'A' }));
      expect(next.customShabads).toEqual([{ shabadId: 1, verseId: 10, title: 'A' }]);
    });

    it('dedupes by shabadId', () => {
      const state: ControllerShortcutsState = {
        customShabads: [{ shabadId: 1, verseId: 10, title: 'A' }],
        customBaanis: [],
      };
      const next = reducer(state, addControllerCustomShabad({ shabadId: 1, verseId: 99, title: 'A2' }));
      expect(next.customShabads).toEqual([{ shabadId: 1, verseId: 10, title: 'A' }]);
    });
  });

  describe('removeControllerCustomShabad', () => {
    it('removes by shabadId', () => {
      const state: ControllerShortcutsState = {
        customShabads: [
          { shabadId: 1, verseId: 10, title: 'A' },
          { shabadId: 2, verseId: 20, title: 'B' },
        ],
        customBaanis: [],
      };
      const next = reducer(state, removeControllerCustomShabad(1));
      expect(next.customShabads).toEqual([{ shabadId: 2, verseId: 20, title: 'B' }]);
    });
  });

  describe('addControllerCustomBaani', () => {
    it('appends a new bani', () => {
      const next = reducer(empty, addControllerCustomBaani({ baaniId: 9, title: 'X', slug: 'x' }));
      expect(next.customBaanis).toEqual([{ baaniId: 9, title: 'X', slug: 'x' }]);
    });

    it('dedupes by baaniId', () => {
      const state: ControllerShortcutsState = {
        customShabads: [],
        customBaanis: [{ baaniId: 9, title: 'X', slug: 'x' }],
      };
      const next = reducer(state, addControllerCustomBaani({ baaniId: 9, title: 'X2', slug: 'x' }));
      expect(next.customBaanis).toEqual([{ baaniId: 9, title: 'X', slug: 'x' }]);
    });
  });

  describe('removeControllerCustomBaani', () => {
    it('removes by baaniId', () => {
      const state: ControllerShortcutsState = {
        customShabads: [],
        customBaanis: [
          { baaniId: 9, title: 'X', slug: 'x' },
          { baaniId: 10, title: 'Y', slug: 'y' },
        ],
      };
      const next = reducer(state, removeControllerCustomBaani(9));
      expect(next.customBaanis).toEqual([{ baaniId: 10, title: 'Y', slug: 'y' }]);
    });
  });

  it('resetControllerShortcuts clears both lists', () => {
    const state: ControllerShortcutsState = {
      customShabads: [{ shabadId: 1, verseId: 10, title: 'A' }],
      customBaanis: [{ baaniId: 9, title: 'X', slug: 'x' }],
    };
    expect(reducer(state, resetControllerShortcuts())).toEqual(empty);
  });
});
