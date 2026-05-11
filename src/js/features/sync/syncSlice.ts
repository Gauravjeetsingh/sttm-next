import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SyncState {
  namespaceString: string;
  isPaused: boolean;
  disconnectRequested: boolean;
}

const initialState: SyncState = {
  namespaceString: '',
  isPaused: false,
  disconnectRequested: false,
};

const syncSlice = createSlice({
  name: 'sync',
  initialState,
  reducers: {
    setSyncNamespace(state, action: PayloadAction<string>) {
      state.namespaceString = action.payload;
    },
    setSyncPaused(state, action: PayloadAction<boolean>) {
      state.isPaused = action.payload;
    },
    requestSyncDisconnect(state) {
      state.disconnectRequested = true;
    },
    clearSyncDisconnect(state) {
      state.disconnectRequested = false;
    },
    resetSync(state) {
      state.namespaceString = '';
      state.isPaused = false;
      state.disconnectRequested = false;
    },
  },
});

export const {
  setSyncNamespace,
  setSyncPaused,
  requestSyncDisconnect,
  clearSyncDisconnect,
  resetSync,
} = syncSlice.actions;

export default syncSlice.reducer;
