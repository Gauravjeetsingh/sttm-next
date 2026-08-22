import { mergeFolders, isSameFoldersState, buildDefaultFolders } from '../use-sync-folders';
import { NITNEM_BANIS, POPULAR_BANIS } from '@/constants/baanis';
import type { Folder, FoldersState } from '@/features/folders/foldersSlice';

const NOW = 1_700_000_000_000;

const baniItem = (baaniId: number, overrides: Partial<{ id: string; title: string }> = {}) => ({
  id: overrides.id ?? `bani-${baaniId}`,
  type: 'bani' as const,
  baaniId,
  title: overrides.title ?? `Bani ${baaniId}`,
});

const folder = (
  id: string,
  name: string,
  baaniIds: number[] = [],
): Folder => ({
  id,
  name,
  source: 'sundar-gutka',
  items: baaniIds.map((b) => baniItem(b)),
  createdAt: NOW - 10_000,
  updatedAt: NOW - 10_000,
});

describe('mergeFolders', () => {
  it('returns server state unchanged when local is empty', () => {
    const server: FoldersState = { folders: [folder('a', 'Daily', [9, 23])] };
    const local: FoldersState = { folders: [] };
    expect(mergeFolders(server, local)).toEqual(server);
  });

  it('returns local state when server is empty', () => {
    const server: FoldersState = { folders: [] };
    const local: FoldersState = { folders: [folder('a', 'Daily', [9])] };
    expect(mergeFolders(server, local)).toEqual(local);
  });

  it('appends a local-only folder to the end of the server list', () => {
    const server: FoldersState = { folders: [folder('s1', 'Morning', [9])] };
    const local: FoldersState = { folders: [folder('l1', 'Evening', [23])] };
    const merged = mergeFolders(server, local);
    expect(merged.folders).toHaveLength(2);
    expect(merged.folders[0].id).toBe('s1');
    expect(merged.folders[1].id).toBe('l1');
  });

  it('matches folders by id and unions their items (server order first)', () => {
    const server: FoldersState = { folders: [folder('a', 'Daily', [9, 23])] };
    const local: FoldersState = { folders: [folder('a', 'Renamed Locally', [4, 23, 7])] };
    const merged = mergeFolders(server, local);
    expect(merged.folders).toHaveLength(1);
    expect(merged.folders[0].name).toBe('Daily'); // server name wins
    expect(
      merged.folders[0].items.map((i) => i.type === 'bani' && i.baaniId),
    ).toEqual([9, 23, 4, 7]);
  });

  it('falls back to a case-insensitive name match when the id differs', () => {
    const server: FoldersState = { folders: [folder('server-id', 'Daily', [9])] };
    const local: FoldersState = { folders: [folder('local-id', 'daily', [23])] };
    const merged = mergeFolders(server, local);
    expect(merged.folders).toHaveLength(1);
    expect(merged.folders[0].id).toBe('server-id');
    expect(
      merged.folders[0].items.map((i) => i.type === 'bani' && i.baaniId),
    ).toEqual([9, 23]);
  });

  it('preserves order across matched + appended folders', () => {
    const server: FoldersState = {
      folders: [folder('s1', 'Morning', []), folder('s2', 'Evening', [])],
    };
    const local: FoldersState = {
      folders: [
        folder('s2', 'Evening', [11]),
        folder('l1', 'Custom', [99]),
        folder('s1', 'Morning', [22]),
      ],
    };
    const merged = mergeFolders(server, local);
    expect(merged.folders.map((f) => f.id)).toEqual(['s1', 's2', 'l1']);
    expect(merged.folders[0].items.map((i) => i.type === 'bani' && i.baaniId)).toEqual([22]);
    expect(merged.folders[1].items.map((i) => i.type === 'bani' && i.baaniId)).toEqual([11]);
    expect(merged.folders[2].items.map((i) => i.type === 'bani' && i.baaniId)).toEqual([99]);
  });

  it('does not mutate the input states', () => {
    const server: FoldersState = { folders: [folder('a', 'Daily', [9])] };
    const local: FoldersState = { folders: [folder('a', 'Daily', [23])] };
    const serverSnapshot = JSON.parse(JSON.stringify(server));
    const localSnapshot = JSON.parse(JSON.stringify(local));
    mergeFolders(server, local);
    expect(server).toEqual(serverSnapshot);
    expect(local).toEqual(localSnapshot);
  });

  it('handles missing items arrays defensively', () => {
    const server: FoldersState = {
      folders: [
        { id: 'a', name: 'Daily', source: 'sundar-gutka', createdAt: 0, updatedAt: 0 } as any,
      ],
    };
    const local: FoldersState = { folders: [folder('a', 'Daily', [9])] };
    const merged = mergeFolders(server, local);
    expect(merged.folders[0].items.map((i) => i.type === 'bani' && i.baaniId)).toEqual([9]);
  });
});

describe('buildDefaultFolders', () => {
  const allIds = [...NITNEM_BANIS, ...POPULAR_BANIS];
  const baanies = allIds.map((id) => ({ ID: id, gurmukhiUni: `Bani ${id}` }));

  it('creates a Nitnem folder and a Popular Banis folder', () => {
    const folders = buildDefaultFolders(baanies);
    expect(folders.map((f) => f.name)).toEqual(['Nitnem', 'Popular Banis']);
    expect(folders.every((f) => f.source === 'sundar-gutka')).toBe(true);
  });

  it('seeds each folder with the matching constant bani ids, in order', () => {
    const [nitnem, popular] = buildDefaultFolders(baanies);
    expect(nitnem.items.map((i) => i.type === 'bani' && i.baaniId)).toEqual(NITNEM_BANIS);
    expect(popular.items.map((i) => i.type === 'bani' && i.baaniId)).toEqual(POPULAR_BANIS);
  });

  it('uses the bani title from the passed-in list', () => {
    const [nitnem] = buildDefaultFolders(baanies);
    expect(nitnem.items[0]).toMatchObject({ title: `Bani ${NITNEM_BANIS[0]}`, type: 'bani' });
  });

  it('skips ids missing from the banis list instead of throwing', () => {
    const partial = baanies.filter((b) => b.ID !== NITNEM_BANIS[0]);
    const [nitnem] = buildDefaultFolders(partial);
    expect(nitnem.items.map((i) => i.type === 'bani' && i.baaniId)).toEqual(
      NITNEM_BANIS.slice(1),
    );
  });

  it('produces empty-but-valid folders when the banis list is empty', () => {
    const folders = buildDefaultFolders([]);
    expect(folders).toHaveLength(2);
    expect(folders.every((f) => f.items.length === 0)).toBe(true);
  });

  it('gives every folder and item a unique id', () => {
    const folders = buildDefaultFolders(baanies);
    const ids = [
      ...folders.map((f) => f.id),
      ...folders.flatMap((f) => f.items.map((i) => i.id)),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('isSameFoldersState', () => {
  it('returns true for two empty states', () => {
    expect(isSameFoldersState({ folders: [] }, { folders: [] })).toBe(true);
  });

  it('returns true for identical content and order', () => {
    const a: FoldersState = {
      folders: [folder('a', 'Daily', [9, 23]), folder('b', 'Evening', [7])],
    };
    const b: FoldersState = {
      folders: [folder('a', 'Daily', [9, 23]), folder('b', 'Evening', [7])],
    };
    expect(isSameFoldersState(a, b)).toBe(true);
  });

  it('returns false when folder count differs', () => {
    expect(
      isSameFoldersState(
        { folders: [folder('a', 'Daily')] },
        { folders: [folder('a', 'Daily'), folder('b', 'Evening')] },
      ),
    ).toBe(false);
  });

  it('returns false when folder order differs', () => {
    expect(
      isSameFoldersState(
        { folders: [folder('a', 'Daily'), folder('b', 'Evening')] },
        { folders: [folder('b', 'Evening'), folder('a', 'Daily')] },
      ),
    ).toBe(false);
  });

  it('returns false when a folder name differs', () => {
    expect(
      isSameFoldersState(
        { folders: [folder('a', 'Daily')] },
        { folders: [folder('a', 'Renamed')] },
      ),
    ).toBe(false);
  });

  it('returns false when items differ', () => {
    expect(
      isSameFoldersState(
        { folders: [folder('a', 'Daily', [9])] },
        { folders: [folder('a', 'Daily', [9, 23])] },
      ),
    ).toBe(false);
  });

  it('returns false when item order differs', () => {
    expect(
      isSameFoldersState(
        { folders: [folder('a', 'Daily', [9, 23])] },
        { folders: [folder('a', 'Daily', [23, 9])] },
      ),
    ).toBe(false);
  });
});
