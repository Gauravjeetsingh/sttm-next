import reducer, {
  addFolder,
  removeFolder,
  renameFolder,
  addBaaniToFolder,
  removeBaaniFromFolder,
  reorderFolders,
  hydrateFolders,
  FoldersState,
} from '../foldersSlice';

// Mock crypto.randomUUID
const mockUUID = 'test-uuid-1234';
Object.defineProperty(global, 'crypto', {
  value: { randomUUID: jest.fn(() => mockUUID) },
});

const emptyState: FoldersState = { folders: [] };

const stateWithFolder: FoldersState = {
  folders: [{ id: 'folder-1', name: 'Nitnem', baaniIds: [2, 4, 6] }],
};

describe('foldersSlice', () => {
  it('returns initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(emptyState);
  });

  describe('addFolder', () => {
    it('adds a folder with empty baaniIds', () => {
      const state = reducer(emptyState, addFolder('Nitnem'));
      expect(state.folders).toHaveLength(1);
      expect(state.folders[0]).toEqual({
        id: mockUUID,
        name: 'Nitnem',
        baaniIds: [],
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
    it('renames an existing folder', () => {
      const state = reducer(stateWithFolder, renameFolder({ folderId: 'folder-1', name: 'Morning' }));
      expect(state.folders[0].name).toBe('Morning');
    });

    it('does nothing if folder not found', () => {
      const state = reducer(stateWithFolder, renameFolder({ folderId: 'nonexistent', name: 'X' }));
      expect(state.folders[0].name).toBe('Nitnem');
    });
  });

  describe('addBaaniToFolder', () => {
    it('adds a baani id to the folder', () => {
      const state = reducer(stateWithFolder, addBaaniToFolder({ folderId: 'folder-1', baaniId: 9 }));
      expect(state.folders[0].baaniIds).toEqual([2, 4, 6, 9]);
    });

    it('does not add duplicate baani id', () => {
      const state = reducer(stateWithFolder, addBaaniToFolder({ folderId: 'folder-1', baaniId: 4 }));
      expect(state.folders[0].baaniIds).toEqual([2, 4, 6]);
    });
  });

  describe('removeBaaniFromFolder', () => {
    it('removes a baani id from the folder', () => {
      const state = reducer(stateWithFolder, removeBaaniFromFolder({ folderId: 'folder-1', baaniId: 4 }));
      expect(state.folders[0].baaniIds).toEqual([2, 6]);
    });
  });

  describe('reorderFolders', () => {
    it('reorders folders by id array', () => {
      const state: FoldersState = {
        folders: [
          { id: 'a', name: 'A', baaniIds: [] },
          { id: 'b', name: 'B', baaniIds: [] },
          { id: 'c', name: 'C', baaniIds: [] },
        ],
      };
      const reordered = reducer(state, reorderFolders(['c', 'a', 'b']));
      expect(reordered.folders.map((f) => f.id)).toEqual(['c', 'a', 'b']);
    });
  });

  describe('hydrateFolders', () => {
    it('replaces the whole state with the action payload', () => {
      const next: FoldersState = {
        folders: [
          { id: 'srv-1', name: 'Synced', baaniIds: [9, 23] },
          { id: 'srv-2', name: 'Other', baaniIds: [] },
        ],
      };
      expect(reducer(stateWithFolder, hydrateFolders(next))).toEqual(next);
    });

    it('hydrates an empty state from a populated payload', () => {
      const next: FoldersState = {
        folders: [{ id: 'srv-1', name: 'Synced', baaniIds: [9] }],
      };
      expect(reducer(emptyState, hydrateFolders(next))).toEqual(next);
    });

    it('clears state when payload has no folders', () => {
      expect(reducer(stateWithFolder, hydrateFolders(emptyState))).toEqual(emptyState);
    });
  });
});
