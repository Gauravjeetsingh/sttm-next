import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SearchState {
  searchTabIndex: number;
}

const initialState: SearchState = {
  searchTabIndex: 0,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearchTabIndex(state, action: PayloadAction<number>) {
      state.searchTabIndex = action.payload;
    },
  },
});

export const { setSearchTabIndex } = searchSlice.actions;

export default searchSlice.reducer;
