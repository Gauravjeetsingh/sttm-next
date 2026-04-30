import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ControllerState {
  namespaceString: string;
  isPaused: boolean;
  disconnectRequested: boolean;
}

const initialState: ControllerState = {
  namespaceString: '',
  isPaused: false,
  disconnectRequested: false,
};

const controllerSlice = createSlice({
  name: 'controller',
  initialState,
  reducers: {
    setControllerNamespace(state, action: PayloadAction<string>) {
      state.namespaceString = action.payload;
    },
    setControllerPaused(state, action: PayloadAction<boolean>) {
      state.isPaused = action.payload;
    },
    requestControllerDisconnect(state) {
      state.disconnectRequested = true;
    },
    clearControllerDisconnect(state) {
      state.disconnectRequested = false;
    },
    resetController(state) {
      state.namespaceString = '';
      state.isPaused = false;
      state.disconnectRequested = false;
    },
  },
});

export const {
  setControllerNamespace,
  setControllerPaused,
  requestControllerDisconnect,
  clearControllerDisconnect,
  resetController,
} = controllerSlice.actions;

export default controllerSlice.reducer;
