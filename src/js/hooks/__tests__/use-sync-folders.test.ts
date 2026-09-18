import { mergeFolders, isSameFoldersState } from '../use-sync-folders';
import type {
  Folder,
  FolderItem,
  FolderSource,
  ShabadItem,
  BaniItem,
} from '@/features/folders/foldersSlice';

const shabad = (id: string, shabadId: number, verseId?: number): ShabadItem => ({
  id,
  type: 'shabad',
  shabadId,
  verseId,
  title: `shabad-${id}`,
});
const bani = (id: string, baaniId: number): BaniItem => ({
  id,
  type: 'bani',
  baaniId,
  title: `bani-${id}`,
});
const folder = (
  id: string,
  name: string,
  items: FolderItem[],
  source: FolderSource = 'mypothi',
): Folder => ({ id, name, source, items, createdAt: 1, updatedAt: 2 });

describe('mergeFolders (login merge)', () => {
  it('unions items of a folder matched by id, deduping on stable key', () => {
    const server = { folders: [folder('f1', 'Saved', [shabad('a', 10, 5)])] };
    const local = {
      folders: [folder('f1', 'Saved', [shabad('b', 10, 5), shabad('c', 10, 6)])],
    };
    const { folders } = mergeFolders(server, local);

    expect(folders).toHaveLength(1);
    // 'b' is a duplicate of 'a' (same shabadId+verseId -> s:10:5); 'c' is new.
    expect(folders[0].items.map((i) => i.id)).toEqual(['a', 'c']);
  });

  it('matches a folder by case-insensitive name when ids differ', () => {
    const server = { folders: [folder('server-id', 'Favorites', [bani('x', 1)])] };
    const local = { folders: [folder('local-id', 'favorites', [bani('y', 2)])] };
    const { folders } = mergeFolders(server, local);

    expect(folders).toHaveLength(1);
    expect(folders[0].id).toBe('server-id'); // server folder is the base
    expect(folders[0].items.map((i) => (i as BaniItem).baaniId)).toEqual([1, 2]);
  });

  it('appends a local-only folder and preserves server ordering', () => {
    const server = { folders: [folder('s1', 'One', []), folder('s2', 'Two', [])] };
    const local = { folders: [folder('L', 'Local Only', [shabad('z', 99)])] };
    const { folders } = mergeFolders(server, local);

    expect(folders.map((f) => f.name)).toEqual(['One', 'Two', 'Local Only']);
  });

  // Regression (SG app → web): a folder deleted on another device was
  // resurrected on the web's next sync because mergeFolders always re-appended a
  // local folder missing from the server. A confirmed-synced (unsynced:false)
  // folder now gone from the server is a remote delete → drop it.
  it('drops a confirmed-synced (unsynced:false) folder the server no longer has', () => {
    const server = { folders: [folder('s1', 'One', [])] };
    const local = {
      folders: [
        folder('s1', 'One', []),
        { ...folder('gone', 'Deleted On App', []), unsynced: false },
      ],
    };
    const { folders } = mergeFolders(server, local);
    expect(folders.map((f) => f.name)).toEqual(['One']);
  });

  it('keeps a fresh offline (unsynced:true) folder missing from the server', () => {
    const server = { folders: [folder('s1', 'One', [])] };
    const local = {
      folders: [{ ...folder('new', 'Offline New', []), unsynced: true }],
    };
    const { folders } = mergeFolders(server, local);
    expect(folders.map((f) => f.name)).toEqual(['One', 'Offline New']);
  });

  it('keeps a pre-flag (unsynced undefined) folder missing from the server', () => {
    const server = { folders: [folder('s1', 'One', [])] };
    const local = { folders: [folder('legacy', 'Pre-flag', [])] };
    const { folders } = mergeFolders(server, local);
    expect(folders.map((f) => f.name)).toEqual(['One', 'Pre-flag']);
  });

  it('drops a confirmed-synced item the server no longer has from a matched folder', () => {
    const server = { folders: [folder('f', 'F', [bani('a', 10)])] };
    const local = {
      folders: [
        folder('f', 'F', [bani('a', 10), { ...bani('gone', 11), unsynced: false }]),
      ],
    };
    const { folders } = mergeFolders(server, local);
    expect(folders[0].items.map((i) => i.id)).toEqual(['a']);
  });

  // Regression: a freshly added item vanished on reload because the merged
  // folder inherited the server's older `updatedAt`, so the follow-up PUT lost
  // the server's strictly-greater last-write-wins guard (silent no-op), the
  // item was marked synced, and the next merge dropped it.
  it('advances a matched folder to the newer LOCAL clock when it folds in a local-only item', () => {
    const serverFolder = folder('f', 'F', [bani('a', 10)], 'mypothi');
    serverFolder.updatedAt = 2;
    const localFolder = folder('f', 'F', [bani('a', 10), bani('c', 11)], 'mypothi');
    localFolder.updatedAt = 5; // add reducer stamped now()
    const { folders } = mergeFolders({ folders: [serverFolder] }, { folders: [localFolder] });
    expect(folders[0].items.map((i) => i.id)).toEqual(['a', 'c']);
    expect(folders[0].updatedAt).toBe(5); // > server's 2, so the re-save wins
  });

  // Regression (multi-device): server folder bumped past our local add-time on
  // another device — advance to strictly past the server clock so the PUT wins.
  it('advances past the server clock when it is newer but a local-only item is folded in', () => {
    const serverFolder = folder('f', 'F', [bani('a', 10)], 'mypothi');
    serverFolder.updatedAt = 9;
    const localFolder = folder('f', 'F', [bani('a', 10), bani('c', 11)], 'mypothi');
    localFolder.updatedAt = 3;
    const { folders } = mergeFolders({ folders: [serverFolder] }, { folders: [localFolder] });
    expect(folders[0].items.map((i) => i.id)).toEqual(['a', 'c']);
    expect(folders[0].updatedAt).toBe(10); // server 9 + 1
  });

  it('keeps items whose keys differ (same shabad, different verse)', () => {
    const server = { folders: [folder('f', 'F', [shabad('a', 10, 5)])] };
    const local = { folders: [folder('f', 'F', [shabad('b', 10)])] }; // verseId undefined -> s:10:
    const { folders } = mergeFolders(server, local);
    expect(folders[0].items).toHaveLength(2);
  });

  it('does not mutate the server input', () => {
    const serverFolder = folder('f', 'F', [shabad('a', 10, 5)]);
    const server = { folders: [serverFolder] };
    const local = { folders: [folder('f', 'F', [shabad('b', 11, 1)])] };
    mergeFolders(server, local);
    expect(serverFolder.items).toHaveLength(1); // untouched
  });
});

describe('isSameFoldersState', () => {
  const base = { folders: [folder('f', 'F', [shabad('a', 10, 5)])] };

  it('is true for structurally equal states even if item id/title differ', () => {
    const other = { folders: [folder('f', 'F', [shabad('DIFF-ID', 10, 5)])] };
    expect(isSameFoldersState(base, other)).toBe(true);
  });

  it('is false when folder count, item count, or item key differ', () => {
    expect(isSameFoldersState(base, { folders: [] })).toBe(false);
    expect(
      isSameFoldersState(base, { folders: [folder('f', 'F', [])] }),
    ).toBe(false);
    expect(
      isSameFoldersState(base, { folders: [folder('f', 'F', [shabad('a', 10, 6)])] }),
    ).toBe(false);
  });
});

