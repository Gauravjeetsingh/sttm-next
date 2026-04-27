import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ControllerState {
  namespaceString: string;
  isPaused: boolean;
}

const initialState: ControllerState = {
  namespaceString: '',
  isPaused: false,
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
    resetController(state) {
      state.namespaceString = '';
      state.isPaused = false;
    },
  },
});

export const {
  setControllerNamespace,
  setControllerPaused,
  resetController,
} = controllerSlice.actions;

export default controllerSlice.reducer;
