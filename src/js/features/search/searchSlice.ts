import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// The two side panels driven solely by the shabad-page rail (Search / Ask
// Khalis AI keep using `isSearchPanelOpen` + `searchTabIndex`).
export type RailSidePanel = 'gutka' | 'index' | null;

export interface SearchState {
  searchTabIndex: number;
  requestFiltersOpenInPanel: boolean;
  // Which rail-only side panel (Gutka / Index) is currently shown.
  railSidePanel: RailSidePanel;
}

const initialState: SearchState = {
  searchTabIndex: 0,
  requestFiltersOpenInPanel: false,
  railSidePanel: null,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearchTabIndex(state, action: PayloadAction<number>) {
      state.searchTabIndex = action.payload;
    },
    setRequestFiltersOpenInPanel(state, action: PayloadAction<boolean>) {
      state.requestFiltersOpenInPanel = action.payload;
    },
    setRailSidePanel(state, action: PayloadAction<RailSidePanel>) {
      state.railSidePanel = action.payload;
    },
  },
});

export const {
  setSearchTabIndex,
  setRequestFiltersOpenInPanel,
  setRailSidePanel,
} = searchSlice.actions;

export default searchSlice.reducer;
