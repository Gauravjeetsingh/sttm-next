import type { SearchState } from '../../search/searchSlice';
import { searchTabIsNotPersisted } from '..';

// The homepage tab (Search Gurbani / Ask Khalis AI) is session state: a refresh
// always lands back on the search form, even though the rest of the search
// slice is persisted.
describe('searchTabIsNotPersisted', () => {
  const state: SearchState = {
    searchTabIndex: 1,
    requestFiltersOpenInPanel: true,
    railSidePanel: 'gutka',
    khalisAiLayout: 'split',
  };

  it('never writes the active tab to storage', () => {
    const stored = searchTabIsNotPersisted.in(state, 'search', {});
    expect(stored).not.toHaveProperty('searchTabIndex');
  });

  it('keeps the rest of the search slice persisted', () => {
    expect(searchTabIsNotPersisted.in(state, 'search', {})).toEqual({
      requestFiltersOpenInPanel: true,
      railSidePanel: 'gutka',
      khalisAiLayout: 'split',
    });
  });

  it('rehydrates on Search, discarding a tab an older build had saved', () => {
    const rehydrated = searchTabIsNotPersisted.out(state, 'search', {});
    expect(rehydrated.searchTabIndex).toBe(0);
    expect(rehydrated.khalisAiLayout).toBe('split');
  });
});
