import reducer, {
  addFolder,
  removeFolder,
  renameFolder,
  addBaaniToFolder,
  removeBaaniFromFolder,
  reorderFolders,
  hydrateFolders,
  Folder,
  FoldersState,
} from '../foldersSlice';

const mockUUID = 'test-uuid-1234';
let uuidCounter = 0;
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: jest.fn(() => `${mockUUID}-${++uuidCounter}`),
  },
});

const emptyState: FoldersState = { folders: [] };

const NOW = 1_700_000_000_000;
const realNow = Date.now;

const baaniItem = (
  overrides: { id?: string; baaniId?: number; title?: string } = {},
): Folder['items'][number] => ({
  id: overrides.id ?? 'item-1',
  type: 'bani',
  baaniId: overrides.baaniId ?? 4,
  title: overrides.title ?? 'Anand Sahib',
});

const folderWithItems = (items: Folder['items']): Folder => ({
  id: 'folder-1',
  name: 'Nitnem',
  source: 'sundar-gutka' as const,
  items,
  createdAt: NOW - 1_000,
  updatedAt: NOW - 1_000,
});

const stateWithFolder: FoldersState = {
  folders: [
    folderWithItems([
      baaniItem({ id: 'i-2', baaniId: 2, title: 'Japji Sahib' }),
      baaniItem({ id: 'i-4', baaniId: 4, title: 'Anand Sahib' }),
      baaniItem({ id: 'i-6', baaniId: 6, title: 'Chaupai Sahib' }),
    ]),
  ],
};

beforeAll(() => {
  Date.now = jest.fn(() => NOW);
});

afterAll(() => {
  Date.now = realNow;
});

beforeEach(() => {
  uuidCounter = 0;
});

describe('foldersSlice', () => {
  it('returns initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(emptyState);
  });

  describe('addFolder', () => {
    it('adds a SG-sourced folder with empty items and stamped timestamps', () => {
      const state = reducer(emptyState, addFolder('Nitnem'));
      expect(state.folders).toHaveLength(1);
      expect(state.folders[0]).toEqual({
        id: `${mockUUID}-1`,
        name: 'Nitnem',
        source: 'sundar-gutka',
        items: [],
        createdAt: NOW,
        updatedAt: NOW,
        unsynced: true,
      });
    });
  });

  describe('removeFolder', () => {
    it('removes a folder by id', () => {
      const state = reducer(stateWithFolder, removeFolder('folder-1'));
      expect(state.folders).toHaveLength(0);
    });

    it('does nothing if id not found', () => {
      const state = reducer(stateWithFolder, removeFolder('nonexistent'));
      expect(state.folders).toHaveLength(1);
    });
  });

  describe('renameFolder', () => {
    it('renames an existing folder and bumps updatedAt', () => {
      const state = reducer(
        stateWithFolder,
        renameFolder({ folderId: 'folder-1', name: 'Morning' }),
      );
      expect(state.folders[0].name).toBe('Morning');
      expect(state.folders[0].updatedAt).toBe(NOW);
    });

    it('does nothing if folder not found', () => {
      const state = reducer(
        stateWithFolder,
        renameFolder({ folderId: 'nonexistent', name: 'X' }),
      );
      expect(state.folders[0].name).toBe('Nitnem');
    });
  });

  describe('addBaaniToFolder', () => {
    it('appends a bani item with title to the folder', () => {
      const state = reducer(
        stateWithFolder,
        addBaaniToFolder({ folderId: 'folder-1', baaniId: 9, title: 'Sukhmani Sahib' }),
      );
      expect(state.folders[0].items.map((i) => i.type === 'bani' && i.baaniId)).toEqual([
        2,
        4,
        6,
        9,
      ]);
      const added = state.folders[0].items[3];
      expect(added.type === 'bani' && added.title).toBe('Sukhmani Sahib');
      expect(added.id).toBe(`${mockUUID}-1`);
      expect(state.folders[0].updatedAt).toBe(NOW);
    });

    it('does not add duplicate baaniId', () => {
      const state = reducer(
        stateWithFolder,
        addBaaniToFolder({ folderId: 'folder-1', baaniId: 4, title: 'Anand Sahib (again)' }),
      );
      expect(state.folders[0].items).toHaveLength(3);
    });
  });

  describe('removeBaaniFromFolder', () => {
    it('removes a bani item by baaniId', () => {
      const state = reducer(
        stateWithFolder,
        removeBaaniFromFolder({ folderId: 'folder-1', baaniId: 4 }),
      );
      expect(state.folders[0].items.map((i) => i.type === 'bani' && i.baaniId)).toEqual([2, 6]);
    });
  });

  describe('reorderFolders', () => {
    it('reorders folders by id array', () => {
      const state: FoldersState = {
        folders: [
          folderWithItems([]),
          { ...folderWithItems([]), id: 'b', name: 'B' },
          { ...folderWithItems([]), id: 'c', name: 'C' },
        ].map((f, i) => ({ ...f, id: ['folder-1', 'b', 'c'][i] })),
      };
      const reordered = reducer(state, reorderFolders(['c', 'folder-1', 'b']));
      expect(reordered.folders.map((f) => f.id)).toEqual(['c', 'folder-1', 'b']);
    });
  });

  describe('hydrateFolders', () => {
    it('replaces the whole state with the action payload', () => {
      const next: FoldersState = {
        folders: [
          {
            ...folderWithItems([baaniItem({ id: 'i-9', baaniId: 9, title: 'X' })]),
            id: 'srv-1',
            name: 'Synced',
          },
        ],
      };
      expect(reducer(stateWithFolder, hydrateFolders(next))).toEqual(next);
    });

    it('clears state when payload has no folders', () => {
      expect(reducer(stateWithFolder, hydrateFolders(emptyState))).toEqual(emptyState);
    });
  });
});
