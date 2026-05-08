import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { CustomShabadData, CustomBaaniData } from '@/pages/Home/shortcut-types';

// Bani Controller's own custom-shortcuts list. Intentionally separate from
// the home page's shortcut tray (`state.shortcuts.customShabads/customBaanis`)
// because the two surfaces serve different goals — home shortcuts navigate
// the web app, these project content onto sttm-desktop.

export interface ControllerShortcutsState {
  customShabads: CustomShabadData[];
  customBaanis: CustomBaaniData[];
}

const initialState: ControllerShortcutsState = {
  customShabads: [],
  customBaanis: [],
};

const slice = createSlice({
  name: 'controllerShortcuts',
  initialState,
  reducers: {
    addControllerCustomShabad(state, action: PayloadAction<CustomShabadData>) {
      const data = action.payload;
      if (state.customShabads.some((d) => d.shabadId === data.shabadId)) return;
      state.customShabads.push(data);
    },
    removeControllerCustomShabad(state, action: PayloadAction<number>) {
      state.customShabads = state.customShabads.filter(
        (d) => d.shabadId !== action.payload
      );
    },
    addControllerCustomBaani(state, action: PayloadAction<CustomBaaniData>) {
      const data = action.payload;
      if (state.customBaanis.some((d) => d.baaniId === data.baaniId)) return;
      state.customBaanis.push(data);
    },
    removeControllerCustomBaani(state, action: PayloadAction<number>) {
      state.customBaanis = state.customBaanis.filter(
        (d) => d.baaniId !== action.payload
      );
    },
    resetControllerShortcuts(state) {
      state.customShabads = [];
      state.customBaanis = [];
    },
  },
});

export const {
  addControllerCustomShabad,
  removeControllerCustomShabad,
  addControllerCustomBaani,
  removeControllerCustomBaani,
  resetControllerShortcuts,
} = slice.actions;

export default slice.reducer;
