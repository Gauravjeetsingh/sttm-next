import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// --- Item types ------------------------------------------------------
//
// Folders are now a unified shape between Sundar Gutka and MyPothi.
// SG folders live in THIS slice and are always `source: 'sundar-gutka'`
// with `bani`-only items. MyPothi folders live in `state.pothi.folders`
// (see pothiSlice) and can carry shabad OR bani items.

export interface BaniItem {
  id: string;
  type: 'bani';
  baaniId: number;
  title: string;
  /** Optional user-set custom name; overrides `title` in the UI. */
  name?: string;
  /** Cached opening-verses snippet (unicode); shown in the list w/o a fetch. */
  preview?: string;
  /** Pinned to the top (MyPothi only; typed here for the shared unified list). */
  pinned?: boolean;
}

// Reserved for cross-source rendering — SG folders themselves never
// hold shabad items, but consumer code that walks a unified list (e.g.
// the MyPothi page showing SG folders too) types items as the union.
export interface ShabadItem {
  id: string;
  type: 'shabad';
  shabadId: number;
  verseId?: number;
  title: string;
  /** Optional user-set custom name; overrides `title` in the UI. */
  name?: string;
  /** Cached opening-verses snippet (unicode); shown in the list w/o a fetch. */
  preview?: string;
  /** Pinned to the top (MyPothi only; typed here for the shared unified list). */
  pinned?: boolean;
}

export type FolderItem = ShabadItem | BaniItem;

export type FolderSource = 'sundar-gutka' | 'mypothi';

export interface Folder {
  id: string;
  name: string;
  source: FolderSource;
  items: FolderItem[];
  /** ms epoch, client-stamped at create/edit time. */
  createdAt: number;
  updatedAt: number;
  /** Sharing flag — only meaningful for `source: 'mypothi'` folders.
   *  SG folders cannot be public (server rejects with 400). Optional
   *  so legacy rows hydrate cleanly with `undefined`. */
  isPublic?: boolean;
  /** Pinned to the top (MyPothi only; typed here for the shared unified list). */
  pinned?: boolean;
}

export interface FoldersState {
  folders: Folder[];
  /** Owner's khalis-user-store user id, surfaced by `GET /folders`. Needed
   *  to build public share links, which are keyed by (ownerId, folderId).
   *  Optional — absent until the first server sync. */
  ownerId?: string;
  /** The user this persisted state belongs to (their `nameID`), stamped on each
   *  sync. Compared on the next sync; a mismatch means a different account is
   *  signed in (or the session expired and someone else logged in) → reset
   *  before merging, so a previous user's folders can't leak in. */
  syncedUserId?: string;
}

const initialState: FoldersState = {
  folders: [],
};

const now = () => Date.now();

const findFolder = (state: FoldersState, folderId: string) =>
  state.folders.find((f) => f.id === folderId);

const foldersSlice = createSlice({
  name: 'folders',
  initialState,
  reducers: {
    addFolder: {
      reducer(state, action: PayloadAction<{ id: string; name: string }>) {
        const ts = now();
        state.folders.push({
          id: action.payload.id,
          name: action.payload.name,
          source: 'sundar-gutka',
          items: [],
          createdAt: ts,
          updatedAt: ts,
        });
      },
      prepare(name: string) {
        return { payload: { id: crypto.randomUUID(), name } };
      },
    },
    removeFolder(state, action: PayloadAction<string>) {
      state.folders = state.folders.filter((f) => f.id !== action.payload);
    },
    renameFolder(
      state,
      action: PayloadAction<{ folderId: string; name: string }>,
    ) {
      const folder = findFolder(state, action.payload.folderId);
      if (!folder) return;
      folder.name = action.payload.name;
      folder.updatedAt = now();
    },
    addBaaniToFolder: {
      reducer(
        state,
        action: PayloadAction<{
          folderId: string;
          item: BaniItem;
        }>,
      ) {
        const folder = findFolder(state, action.payload.folderId);
        if (!folder) return;
        // De-dup by baaniId — same as the server's silent dedup rule.
        const dup = folder.items.some(
          (i) => i.type === 'bani' && i.baaniId === action.payload.item.baaniId,
        );
        if (dup) return;
        folder.items.push(action.payload.item);
        folder.updatedAt = now();
      },
      prepare(input: {
        folderId: string;
        baaniId: number;
        title: string;
        preview?: string;
      }) {
        return {
          payload: {
            folderId: input.folderId,
            item: {
              id: crypto.randomUUID(),
              type: 'bani' as const,
              baaniId: input.baaniId,
              title: input.title,
              ...(input.preview ? { preview: input.preview } : {}),
            },
          },
        };
      },
    },
    removeBaaniFromFolder(
      state,
      action: PayloadAction<{ folderId: string; baaniId: number }>,
    ) {
      const folder = findFolder(state, action.payload.folderId);
      if (!folder) return;
      folder.items = folder.items.filter(
        (i) => !(i.type === 'bani' && i.baaniId === action.payload.baaniId),
      );
      folder.updatedAt = now();
    },
    // Set/clear a custom display name for one item. An empty name clears it
    // (falls back to the item's title in the UI).
    renameFolderItem(
      state,
      action: PayloadAction<{ folderId: string; itemId: string; name: string }>,
    ) {
      const folder = findFolder(state, action.payload.folderId);
      if (!folder) return;
      const item = folder.items.find((i) => i.id === action.payload.itemId);
      if (!item) return;
      const trimmed = action.payload.name.trim();
      if (trimmed) item.name = trimmed;
      else delete item.name;
      folder.updatedAt = now();
    },
    reorderItemsInFolder(
      state,
      action: PayloadAction<{ folderId: string; itemIds: string[] }>,
    ) {
      const folder = findFolder(state, action.payload.folderId);
      if (!folder) return;
      const byId = new Map(folder.items.map((i) => [i.id, i] as const));
      const reordered: FolderItem[] = [];
      for (const id of action.payload.itemIds) {
        const item = byId.get(id);
        if (item) {
          reordered.push(item);
          byId.delete(id);
        }
      }
      // Anything missing from the supplied order is appended in its
      // original position so we never drop data.
      for (const item of byId.values()) reordered.push(item);
      folder.items = reordered;
      folder.updatedAt = now();
    },
    reorderFolders(state, action: PayloadAction<string[]>) {
      const byId = new Map(state.folders.map((f) => [f.id, f] as const));
      const reordered: Folder[] = [];
      for (const id of action.payload) {
        const f = byId.get(id);
        if (f) {
          reordered.push(f);
          byId.delete(id);
        }
      }
      for (const f of byId.values()) reordered.push(f);
      // Bump updatedAt on every folder whose position actually changed, so the
      // server's per-folder last-write-wins sync applies the new order (order is
      // stored as each folder's `position`; without a timestamp bump LWW would
      // skip the reorder as "not newer"). Ties are broken to the same instant.
      const ts = now();
      reordered.forEach((f, index) => {
        if (state.folders[index]?.id !== f.id) {
          f.updatedAt = ts;
        }
      });
      state.folders = reordered;
    },
    // Public sharing applies to folders of any source — SG folders are
    // shareable via their link just like mypothi ones. Mirrors
    // pothiSlice's setPothiFolderPublic. Bumping updatedAt trips the sync.
    setFolderPublic(
      state,
      action: PayloadAction<{ folderId: string; isPublic: boolean }>,
    ) {
      const folder = findFolder(state, action.payload.folderId);
      if (!folder) return;
      folder.isPublic = action.payload.isPublic;
      folder.updatedAt = now();
    },
    hydrateFolders(_state, action: PayloadAction<FoldersState>) {
      return action.payload;
    },
    // Clear all folder state — dispatched when a different account signs in (or
    // on logout) so the next user's sync doesn't merge/leak the previous user's
    // folders (a session ending drops only the token, not this persisted slice).
    resetFolders() {
      return { folders: [] };
    },
    // Stamp the account this state belongs to (set after a successful sync).
    setFoldersSyncedUser(state, action: PayloadAction<string>) {
      state.syncedUserId = action.payload;
    },
  },
});

export const {
  addFolder,
  removeFolder,
  renameFolder,
  addBaaniToFolder,
  removeBaaniFromFolder,
  renameFolderItem,
  reorderItemsInFolder,
  reorderFolders,
  setFolderPublic,
  hydrateFolders,
  resetFolders,
  setFoldersSyncedUser,
} = foldersSlice.actions;

export default foldersSlice.reducer;
