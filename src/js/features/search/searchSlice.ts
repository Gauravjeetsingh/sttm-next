import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SearchState {
  searchTabIndex: number;
  requestFiltersOpenInPanel: boolean;
}

const initialState: SearchState = {
  searchTabIndex: 0,
  requestFiltersOpenInPanel: false,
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
  },
});

export const { setSearchTabIndex, setRequestFiltersOpenInPanel } = searchSlice.actions;

export default searchSlice.reducer;
