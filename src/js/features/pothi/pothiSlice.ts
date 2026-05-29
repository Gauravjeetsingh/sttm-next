import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// A single saved shabad inside a Pothi folder. verseId is optional;
// when set, opening the entry highlights that pankti.
export interface PothiShabad {
  shabadId: number;
  verseId?: number;
  title: string;
}

// A bani saved into a Pothi folder. baaniId maps to BAANIS_LIST.
export interface PothiBani {
  baaniId: number;
  title: string;
}

export interface PothiFolder {
  id: string;
  name: string;
  shabads: PothiShabad[];
  banis: PothiBani[];
  /** ms epoch — used for sort + display in the folders list. */
  createdAt: number;
  updatedAt: number;
}

export interface PothiState {
  folders: PothiFolder[];
}

const initialState: PothiState = {
  folders: [],
};

const now = () => Date.now();

const pothiSlice = createSlice({
  name: 'pothi',
  initialState,
  reducers: {
    addPothiFolder: {
      reducer(state, action: PayloadAction<{ id: string; name: string }>) {
        const ts = now();
        state.folders.push({
          id: action.payload.id,
          name: action.payload.name,
          shabads: [],
          banis: [],
          createdAt: ts,
          updatedAt: ts,
        });
      },
      // Callers can pass `name` and get an auto-generated id, or
      // `{ id, name }` if they need to know the id up front (e.g. to
      // dispatch a follow-up addShabad against it in the same handler).
      prepare(input: string | { id?: string; name: string }) {
        const name = typeof input === 'string' ? input : input.name;
        const id =
          typeof input === 'object' && input.id
            ? input.id
            : crypto.randomUUID();
        return { payload: { id, name } };
      },
    },
    removePothiFolder(state, action: PayloadAction<string>) {
      state.folders = state.folders.filter((f) => f.id !== action.payload);
    },
    renamePothiFolder(
      state,
      action: PayloadAction<{ folderId: string; name: string }>,
    ) {
      const folder = state.folders.find((f) => f.id === action.payload.folderId);
      if (folder) {
        folder.name = action.payload.name;
        folder.updatedAt = now();
      }
    },
    addShabadToPothiFolder(
      state,
      action: PayloadAction<{ folderId: string; shabad: PothiShabad }>,
    ) {
      const folder = state.folders.find((f) => f.id === action.payload.folderId);
      if (!folder) return;
      const exists = folder.shabads.some(
        (s) =>
          s.shabadId === action.payload.shabad.shabadId &&
          (s.verseId ?? null) === (action.payload.shabad.verseId ?? null),
      );
      if (exists) return;
      folder.shabads.push(action.payload.shabad);
      folder.updatedAt = now();
    },
    removeShabadFromPothiFolder(
      state,
      action: PayloadAction<{ folderId: string; shabadId: number; verseId?: number }>,
    ) {
      const folder = state.folders.find((f) => f.id === action.payload.folderId);
      if (!folder) return;
      folder.shabads = folder.shabads.filter(
        (s) =>
          !(
            s.shabadId === action.payload.shabadId &&
            (s.verseId ?? null) === (action.payload.verseId ?? null)
          ),
      );
      folder.updatedAt = now();
    },
    addBaniToPothiFolder(
      state,
      action: PayloadAction<{ folderId: string; bani: PothiBani }>,
    ) {
      const folder = state.folders.find((f) => f.id === action.payload.folderId);
      if (!folder) return;
      if (folder.banis.some((b) => b.baaniId === action.payload.bani.baaniId)) return;
      folder.banis.push(action.payload.bani);
      folder.updatedAt = now();
    },
    removeBaniFromPothiFolder(
      state,
      action: PayloadAction<{ folderId: string; baaniId: number }>,
    ) {
      const folder = state.folders.find((f) => f.id === action.payload.folderId);
      if (!folder) return;
      folder.banis = folder.banis.filter((b) => b.baaniId !== action.payload.baaniId);
      folder.updatedAt = now();
    },
    hydratePothi(_state, action: PayloadAction<PothiState>) {
      return action.payload;
    },
  },
});

export const {
  addPothiFolder,
  removePothiFolder,
  renamePothiFolder,
  addShabadToPothiFolder,
  removeShabadFromPothiFolder,
  addBaniToPothiFolder,
  removeBaniFromPothiFolder,
  hydratePothi,
} = pothiSlice.actions;

export default pothiSlice.reducer;
