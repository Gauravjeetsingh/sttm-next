import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Folder {
  id: string;
  name: string;
  baaniIds: number[];
}

export interface FoldersState {
  folders: Folder[];
}

const initialState: FoldersState = {
  folders: [],
};

const foldersSlice = createSlice({
  name: 'folders',
  initialState,
  reducers: {
    addFolder(state, action: PayloadAction<string>) {
      state.folders.push({
        id: crypto.randomUUID(),
        name: action.payload,
        baaniIds: [],
      });
    },
    removeFolder(state, action: PayloadAction<string>) {
      state.folders = state.folders.filter((f) => f.id !== action.payload);
    },
    renameFolder(state, action: PayloadAction<{ folderId: string; name: string }>) {
      const folder = state.folders.find((f) => f.id === action.payload.folderId);
      if (folder) folder.name = action.payload.name;
    },
    addBaaniToFolder(state, action: PayloadAction<{ folderId: string; baaniId: number }>) {
      const folder = state.folders.find((f) => f.id === action.payload.folderId);
      if (folder && !folder.baaniIds.includes(action.payload.baaniId)) {
        folder.baaniIds.push(action.payload.baaniId);
      }
    },
    removeBaaniFromFolder(state, action: PayloadAction<{ folderId: string; baaniId: number }>) {
      const folder = state.folders.find((f) => f.id === action.payload.folderId);
      if (folder) {
        folder.baaniIds = folder.baaniIds.filter((id) => id !== action.payload.baaniId);
      }
    },
    reorderFolders(state, action: PayloadAction<string[]>) {
      const ordered = action.payload
        .map((id) => state.folders.find((f) => f.id === id))
        .filter(Boolean) as Folder[];
      state.folders = ordered;
    },
    hydrateFolders(_state, action: PayloadAction<FoldersState>) {
      return action.payload;
    },
  },
});

export const {
  addFolder,
  removeFolder,
  renameFolder,
  addBaaniToFolder,
  removeBaaniFromFolder,
  reorderFolders,
  hydrateFolders,
} = foldersSlice.actions;

export default foldersSlice.reducer;
