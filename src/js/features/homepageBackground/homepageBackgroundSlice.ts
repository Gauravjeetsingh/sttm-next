import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type HomepageBackgroundType = 'default' | 'predefined' | 'custom';

export interface HomepageBackgroundState {
  type: HomepageBackgroundType;
  /** For `predefined`, this is the key from the constants list. For
   *  `custom`, this is a data URL (already downscaled + JPEG-encoded
   *  at upload time so it fits in localStorage). Empty when `default`. */
  value: string;
}

const initialState: HomepageBackgroundState = {
  type: 'default',
  value: '',
};

const homepageBackgroundSlice = createSlice({
  name: 'homepageBackground',
  initialState,
  reducers: {
    setPredefinedHomepageBackground(state, action: PayloadAction<string>) {
      state.type = 'predefined';
      state.value = action.payload;
    },
    setCustomHomepageBackground(state, action: PayloadAction<string>) {
      state.type = 'custom';
      state.value = action.payload;
    },
    clearHomepageBackground(state) {
      state.type = 'default';
      state.value = '';
    },
    hydrateHomepageBackground(_state, action: PayloadAction<HomepageBackgroundState>) {
      return action.payload;
    },
  },
});

export const {
  setPredefinedHomepageBackground,
  setCustomHomepageBackground,
  clearHomepageBackground,
  hydrateHomepageBackground,
} = homepageBackgroundSlice.actions;

export default homepageBackgroundSlice.reducer;
