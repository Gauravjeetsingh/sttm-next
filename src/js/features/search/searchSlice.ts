import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// The two side panels driven solely by the shabad-page rail (Search / Ask
// Khalis AI keep using `isSearchPanelOpen` + `searchTabIndex`).
export type RailSidePanel = 'gutka' | 'index' | null;

// How the Khalis AI chat is laid out: 'full' takes over the whole page (the
// shabad is hidden), 'split' puts the chat back in the left panel with the
// shabad open beside it — toggled by the expand control on an answer.
export type KhalisAiLayout = 'full' | 'split';

export interface SearchState {
  searchTabIndex: number;
  requestFiltersOpenInPanel: boolean;
  // Which rail-only side panel (Gutka / Index) is currently shown.
  railSidePanel: RailSidePanel;
  khalisAiLayout: KhalisAiLayout;
}

const initialState: SearchState = {
  searchTabIndex: 0,
  requestFiltersOpenInPanel: false,
  railSidePanel: null,
  khalisAiLayout: 'full',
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
    setKhalisAiLayout(state, action: PayloadAction<KhalisAiLayout>) {
      state.khalisAiLayout = action.payload;
    },
  },
});

export const {
  setSearchTabIndex,
  setRequestFiltersOpenInPanel,
  setRailSidePanel,
  setKhalisAiLayout,
} = searchSlice.actions;

export default searchSlice.reducer;
