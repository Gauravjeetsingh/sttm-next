import React, { createRef } from 'react';
import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

let capturedOnSelect: any;
let capturedOnIconClick: any;

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  AutoCompleteList: (props: any) => {
    capturedOnSelect = props.onSelect;
    capturedOnIconClick = props.onIconClick;
    return (
      <div data-testid="autocomplete-list">
        {props.items.map((item: any) => (
          <div key={item.id} data-testid={`suggestion-${item.id}`}>{item.text}</div>
        ))}
        {props.isLoading && <div data-testid="loading" />}
      </div>
    );
  },
  Icon: () => <span />,
}));

const mockAddToMultiView = jest.fn();
jest.mock('@/hooks', () => ({
  useMultiView: () => ({ addShabadToMultiView: mockAddToMultiView }),
}));

const mockGetShabadList = jest.fn();
jest.mock('@/util', () => ({
  getShabadList: (...args: any[]) => mockGetShabadList(...args),
  toSearchURL: jest.fn(() => '/search?q=test'),
}));

jest.mock('@/constants', () => ({
  SEARCH_TYPES: { ASK_A_QUESTION: 9, ANG: 5, ROMANIZED: 4 },
}));

import { SearchAutocomplete, SearchAutocompleteHandle } from '../SearchAutocomplete';

const fakeSuggestions = [
  { verseId: '100', shabadId: '200', verse: 'siq nwmu', url: '/shabad?id=200', pankti: 'siq nwmu' },
  { verseId: '101', shabadId: '201', verse: 'krqw purKu', url: '/shabad?id=201', pankti: 'krqw purKu' },
];

describe('SearchAutocomplete', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });
  afterEach(() => jest.useRealTimers());

  it('returns null when value is empty', () => {
    const { container } = render(
      <SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="" />
    );
    expect(container.innerHTML).toBe('');
  });

  it('returns null for ASK_A_QUESTION type', async () => {
    mockGetShabadList.mockResolvedValue(fakeSuggestions);
    const { container, rerender } = render(
      <SearchAutocomplete searchOptions={{ type: 9, source: 'all' }} value="" />
    );
    rerender(<SearchAutocomplete searchOptions={{ type: 9, source: 'all' }} value="test" />);
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(container.querySelector('[data-testid="autocomplete-list"]')).not.toBeInTheDocument();
  });

  it('fetches suggestions after debounce', async () => {
    mockGetShabadList.mockResolvedValue(fakeSuggestions);
    const { rerender } = render(
      <SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="" />
    );
    rerender(<SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="sn" />);
    expect(mockGetShabadList).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(mockGetShabadList).toHaveBeenCalledWith('sn', { type: 0, source: 'all' });
  });

  it('renders suggestions after fetch', async () => {
    mockGetShabadList.mockResolvedValue(fakeSuggestions);
    const { rerender } = render(
      <SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="" />
    );
    rerender(<SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="sn" />);
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(screen.getByTestId('suggestion-100')).toBeInTheDocument();
    expect(screen.getByTestId('suggestion-101')).toBeInTheDocument();
  });

  it('clicking suggestion navigates via router', async () => {
    mockGetShabadList.mockResolvedValue(fakeSuggestions);
    const { rerender } = render(
      <SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="" />
    );
    rerender(<SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="sn" />);
    await act(async () => { jest.advanceTimersByTime(500); });
    capturedOnSelect({ id: '100', text: 'siq nwmu', data: fakeSuggestions[0] });
    expect(mockPush).toHaveBeenCalledWith('/shabad?id=200');
  });

  it('clicking icon adds to multiview', async () => {
    mockGetShabadList.mockResolvedValue(fakeSuggestions);
    const { rerender } = render(
      <SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="" />
    );
    rerender(<SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="sn" />);
    await act(async () => { jest.advanceTimersByTime(500); });
    capturedOnIconClick({ id: '100', text: 'siq nwmu', data: fakeSuggestions[0] });
    expect(mockAddToMultiView).toHaveBeenCalledWith({
      verseId: 100, shabadId: 200, verse: 'siq nwmu', url: '/shabad?id=200',
    });
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('close ref hides suggestions', async () => {
    mockGetShabadList.mockResolvedValue(fakeSuggestions);
    const ref = createRef<SearchAutocompleteHandle>();
    const { rerender } = render(
      <SearchAutocomplete ref={ref} searchOptions={{ type: 0, source: 'all' }} value="" />
    );
    rerender(<SearchAutocomplete ref={ref} searchOptions={{ type: 0, source: 'all' }} value="sn" />);
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(screen.getByTestId('autocomplete-list')).toBeInTheDocument();
    act(() => { ref.current!.close(); });
    expect(screen.queryByTestId('autocomplete-list')).not.toBeInTheDocument();
  });

  it('does not fetch for single char on default search type', async () => {
    const { rerender } = render(
      <SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="" />
    );
    rerender(<SearchAutocomplete searchOptions={{ type: 0, source: 'all' }} value="s" />);
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(mockGetShabadList).not.toHaveBeenCalled();
  });

  it('fetches for single char on ANG search type', async () => {
    mockGetShabadList.mockResolvedValue(fakeSuggestions);
    const { rerender } = render(
      <SearchAutocomplete searchOptions={{ type: 5, source: 'all' }} value="" />
    );
    rerender(<SearchAutocomplete searchOptions={{ type: 5, source: 'all' }} value="1" />);
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(mockGetShabadList).toHaveBeenCalled();
  });
});
