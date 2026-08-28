import { mergePothi, isSamePothiState } from '../use-sync-pothi';
import type {
  PothiState,
  PothiFolder,
  PothiItem,
  PothiShabadItem,
  PothiBaniItem,
} from '@/features/pothi/pothiSlice';

const pShabad = (
  id: string,
  shabadId: number,
  verseId?: number,
  pinned?: boolean,
): PothiShabadItem => ({ id, type: 'shabad', shabadId, verseId, title: `s-${id}`, pinned });
const pBani = (id: string, baaniId: number): PothiBaniItem => ({
  id,
  type: 'bani',
  baaniId,
  title: `b-${id}`,
});
const pFolder = (
  id: string,
  name: string,
  items: PothiItem[],
  extra: Partial<PothiFolder> = {},
): PothiFolder => ({ id, name, source: 'mypothi', items, createdAt: 1, updatedAt: 2, ...extra });
const state = (folders: PothiFolder[], rest: Partial<PothiState> = {}): PothiState => ({
  folders,
  ...rest,
});

describe('mergePothi', () => {
  it('unions and dedupes items in a matched folder', () => {
    const server = state([pFolder('f', 'F', [pShabad('a', 10, 5)])]);
    const local = state([pFolder('f', 'F', [pShabad('b', 10, 5), pShabad('c', 10, 6)])]);
    const { folders } = mergePothi(server, local);
    expect(folders[0].items.map((i) => i.id)).toEqual(['a', 'c']);
  });

  it('carries a local pin onto the server item and moves pinned items to the front', () => {
    const server = state([pFolder('f', 'F', [pShabad('a', 10, 5), pShabad('b', 11, 1)])]);
    // same key as b (s:11:1) but pinned locally
    const local = state([pFolder('f', 'F', [pShabad('b2', 11, 1, true)])]);
    const { folders } = mergePothi(server, local);
    const items = folders[0].items;
    expect(items[0].id).toBe('b'); // b moved to front, pin carried
    expect(items[0].pinned).toBe(true);
    expect(items.map((i) => i.id)).toEqual(['b', 'a']);
  });

  it('leads the folder list with pinned folders', () => {
    const server = state([pFolder('f1', 'One', []), pFolder('f2', 'Two', [])]);
    const local = state([pFolder('f2', 'Two', [], { pinned: true })]);
    const { folders } = mergePothi(server, local);
    expect(folders.map((f) => f.name)).toEqual(['Two', 'One']);
    expect(folders[0].pinned).toBe(true);
  });

  it('lets the server isPublic win, and falls back to local when server is unset', () => {
    const serverWins = mergePothi(
      state([pFolder('f', 'F', [], { isPublic: true })]),
      state([pFolder('f', 'F', [], { isPublic: false })]),
    );
    expect(serverWins.folders[0].isPublic).toBe(true);

    const localFallback = mergePothi(
      state([pFolder('f', 'F', [])]), // server isPublic undefined
      state([pFolder('f', 'F', [], { isPublic: true })]),
    );
    expect(localFallback.folders[0].isPublic).toBe(true);
  });

  it('preserves the server stagedBani and appends local-only folders', () => {
    const server = state([pFolder('s', 'Server', [])], { stagedBani: { baaniId: 1, title: 'x' } });
    const local = state([pFolder('L', 'Local', [pBani('z', 9)])]);
    const { folders, stagedBani } = mergePothi(server, local);
    expect(folders.map((f) => f.name)).toEqual(['Server', 'Local']);
    expect(stagedBani).toEqual({ baaniId: 1, title: 'x' });
  });
});

describe('isSamePothiState', () => {
  const base = state([pFolder('f', 'F', [pShabad('a', 10, 5)])]);

  it('is true for structurally equal states', () => {
    expect(isSamePothiState(base, state([pFolder('f', 'F', [pShabad('DIFF', 10, 5)])]))).toBe(true);
  });

  it('is false when isPublic or a pin flips (they must trigger a save)', () => {
    expect(
      isSamePothiState(base, state([pFolder('f', 'F', [pShabad('a', 10, 5)], { isPublic: true })])),
    ).toBe(false);
    expect(
      isSamePothiState(base, state([pFolder('f', 'F', [pShabad('a', 10, 5, true)])])),
    ).toBe(false);
  });
});
