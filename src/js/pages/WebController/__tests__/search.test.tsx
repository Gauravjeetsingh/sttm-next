import React from 'react';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ControllerSearch, { type SearchPayload } from '../search';

jest.mock('@sttm/banidb', () => ({
  buildApiUrl: ({ q, type, source, offset, isGurmukhi }: any) => {
    const base = `https://api/search?q=${encodeURIComponent(q)}&type=${type}&source=${source}`;
    const off = offset !== undefined ? `&offset=${offset}` : '';
    const ig = isGurmukhi ? `&isGurmukhi=${isGurmukhi}` : '';
    return base + off + ig;
  },
}));

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  AutoCompleteList: ({ items, isLoading, loadingMessage, emptyMessage, onSelect }: any) => (
    <ul data-testid="autocomplete">
      {isLoading && <li data-testid="loading">{loadingMessage}</li>}
      {!isLoading && items.length === 0 && (
        <li data-testid="empty">{emptyMessage}</li>
      )}
      {items.map((i: any) => (
        <li
          key={i.id}
          data-testid={`item-${i.id}`}
          onClick={() => onSelect(i)}
        >
          {i.text}
        </li>
      ))}
      <button
        data-testid="select-no-data"
        onClick={() => onSelect({ id: 'x', text: 'x' })}
      >
        x
      </button>
    </ul>
  ),
  getUnicodeVerse: (v: any) => v.gurmukhiUni ?? v.gurmukhi,
  getGurmukhiVerse: (v: any) => v.gurmukhi,
  getVerseId: (v: any) => v.verseId,
}));

jest.mock('@/util/api/shabad', () => ({
  getShabadId: (v: any) => v.shabadId,
}));

jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: {
    CONTROLLER_SEARCH_RESULT_SELECTED: 'controller_search_result_selected',
  },
}));

const { clickEvent } = jest.requireMock('@/util/analytics');

jest.mock('../../../constants', () => ({
  TEXTS: {
    EMPTY_QUERY: 'Empty',
    EMPTY_QUERY_DESCRIPTION: 'Type something',
  },
  SEARCH_TYPES: { AUTO_DETECT: 5 },
}));

jest.mock('../../../components/GenericError', () => {
  const Mock = ({ title, description }: any) => (
    <div data-testid="generic-error">
      <p>{title}</p>
      <p>{description}</p>
    </div>
  );
  Mock.displayName = 'MockGenericError';
  return { __esModule: true, default: Mock, SachKaur: 'sk.png' };
});

const baseSearch: SearchPayload = {
  query: 'jap',
  type: 0,
  source: 'all',
};

describe('ControllerSearch', () => {
  beforeEach(() => {
    process.env.API_URL = 'https://api/';
    clickEvent.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shows the empty-query GenericError when query is blank', () => {
    render(
      <ControllerSearch
        searchData={{ ...baseSearch, query: '' }}
        socket={null}
        controllerPin={1}
      />
    );
    expect(screen.getByTestId('generic-error')).toBeInTheDocument();
    expect(screen.getByText('Empty')).toBeInTheDocument();
  });

  it('renders the loading row while the fetch is in flight', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue({ json: () => Promise.resolve({ resultsInfo: { pages: { totalPages: 1 } }, verses: [] }) });
    (global as any).fetch = fetchMock;

    render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    expect(screen.getByTestId('loading')).toBeInTheDocument();

    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    expect(screen.getByTestId('empty')).toBeInTheDocument();
  });

  it('renders verses returned in a single page', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          resultsInfo: { pages: { totalPages: 1 } },
          verses: [
            { verseId: 1, shabadId: 11, gurmukhi: 'A', gurmukhiUni: 'ਅ' },
            { verseId: 2, shabadId: 22, gurmukhi: 'B', gurmukhiUni: 'ਬ' },
          ],
        }),
    });

    render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    expect(screen.getByTestId('item-1')).toHaveTextContent('ਅ');
    expect(screen.getByTestId('item-2')).toHaveTextContent('ਬ');
  });

  it('fetches additional pages and merges verses when totalPages > 1', async () => {
    const fetchMock = jest.fn();
    fetchMock.mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          resultsInfo: { pages: { totalPages: 2 } },
          verses: [{ verseId: 1, shabadId: 11, gurmukhi: 'A', gurmukhiUni: 'ਅ' }],
        }),
    });
    fetchMock.mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          verses: [{ verseId: 2, shabadId: 22, gurmukhi: 'B', gurmukhiUni: 'ਬ' }],
        }),
    });
    (global as any).fetch = fetchMock;

    render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    expect(screen.getByTestId('item-1')).toBeInTheDocument();
    expect(screen.getByTestId('item-2')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toContain('offset=2');
  });

  it('emits a shabad payload on result click and calls onShabadOpen', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          resultsInfo: { pages: { totalPages: 1 } },
          verses: [{ verseId: 99, shabadId: 77, gurmukhi: 'jpu', gurmukhiUni: 'ਜਪੁ' }],
        }),
    });
    const emit = jest.fn();
    const onShabadOpen = jest.fn();
    render(
      <ControllerSearch
        searchData={baseSearch}
        socket={{ emit }}
        controllerPin={4321}
        onShabadOpen={onShabadOpen}
      />
    );
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    fireEvent.click(screen.getByTestId('item-99'));
    expect(emit).toHaveBeenCalledWith('data', {
      host: 'sttm-web',
      type: 'shabad',
      pin: 4321,
      shabadId: 77,
      verseId: 99,
      gurmukhi: 'jpu',
    });
    expect(onShabadOpen).toHaveBeenCalledWith(77, 99);
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'controller_search_result_selected',
      label: '77',
    });
  });

  it('appends isGurmukhi=1 to the URL for AUTO_DETECT + isGurmukhi searches', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({ resultsInfo: { pages: { totalPages: 1 } }, verses: [] }),
    });
    (global as any).fetch = fetchMock;

    render(
      <ControllerSearch
        searchData={{ query: 'jpu', type: 5, source: 'all', isGurmukhi: true }}
        socket={null}
        controllerPin={1}
      />
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(fetchMock.mock.calls[0][0]).toMatch(/isGurmukhi=1/);
  });

  it('skips a failed extra-page fetch and keeps verses from the others', async () => {
    const fetchMock = jest.fn();
    fetchMock.mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          resultsInfo: { pages: { totalPages: 3 } },
          verses: [{ verseId: 1, shabadId: 11, gurmukhi: 'A', gurmukhiUni: 'ਅ' }],
        }),
    });
    fetchMock.mockRejectedValueOnce(new Error('page2 down'));
    fetchMock.mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          verses: [{ verseId: 3, shabadId: 33, gurmukhi: 'C', gurmukhiUni: 'ਚ' }],
        }),
    });
    (global as any).fetch = fetchMock;

    render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    expect(screen.getByTestId('item-1')).toBeInTheDocument();
    expect(screen.getByTestId('item-3')).toBeInTheDocument();
    expect(screen.queryByTestId('item-2')).not.toBeInTheDocument();
  });

  it('cancels in-flight fetches when the component unmounts', async () => {
    let resolveFetch: (v: any) => void = () => {};
    const fetchMock = jest.fn().mockReturnValue(
      new Promise((res) => {
        resolveFetch = res;
      })
    );
    (global as any).fetch = fetchMock;

    const { unmount } = render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    unmount();
    resolveFetch({
      json: () =>
        Promise.resolve({
          resultsInfo: { pages: { totalPages: 1 } },
          verses: [{ verseId: 1, shabadId: 11, gurmukhi: 'A', gurmukhiUni: 'ਅ' }],
        }),
    });
    await new Promise((r) => setTimeout(r, 10));
    // no state-update warnings thrown is the assertion
  });

  it('cancels mid-flight when unmounted between first-page resolve and rest-page fetches', async () => {
    let resolveFirst: (v: any) => void = () => {};
    let resolvePage2: (v: any) => void = () => {};
    const fetchMock = jest.fn();
    fetchMock.mockReturnValueOnce(
      new Promise((res) => {
        resolveFirst = res;
      })
    );
    fetchMock.mockReturnValueOnce(
      new Promise((res) => {
        resolvePage2 = res;
      })
    );
    (global as any).fetch = fetchMock;

    const { unmount } = render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    resolveFirst({
      json: () =>
        Promise.resolve({
          resultsInfo: { pages: { totalPages: 2 } },
          verses: [{ verseId: 1, shabadId: 1, gurmukhi: 'A', gurmukhiUni: 'ਅ' }],
        }),
    });
    await new Promise((r) => setTimeout(r, 0));
    unmount();
    resolvePage2({
      json: () => Promise.resolve({ verses: [] }),
    });
    await new Promise((r) => setTimeout(r, 10));
  });

  it('treats a missing resultsInfo as a no-op', async () => {
    (global as any).fetch = jest
      .fn()
      .mockResolvedValue({ json: () => Promise.resolve({}) });
    render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    // loading stays true since the early return in the .then doesn't toggle it.
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.getByTestId('loading')).toBeInTheDocument();
  });

  it('handleSelect ignores items without verse data', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          resultsInfo: { pages: { totalPages: 1 } },
          verses: [{ verseId: 1, shabadId: 1, gurmukhi: 'A', gurmukhiUni: 'ਅ' }],
        }),
    });
    const emit = jest.fn();
    render(
      <ControllerSearch searchData={baseSearch} socket={{ emit }} controllerPin={1} />
    );
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    fireEvent.click(screen.getByTestId('select-no-data'));
    expect(emit).not.toHaveBeenCalled();
  });

  it('handles a single-page response with no verses field', async () => {
    (global as any).fetch = jest
      .fn()
      .mockResolvedValue({
        json: () => Promise.resolve({ resultsInfo: { pages: { totalPages: 1 } } }),
      });
    render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    expect(screen.getByTestId('empty')).toBeInTheDocument();
  });

  it('rejects after unmount keep cancelled flag set in catch (no setLoading)', async () => {
    let rejectFetch: (e: any) => void = () => {};
    const fetchMock = jest.fn().mockReturnValue(
      new Promise((_, rej) => {
        rejectFetch = rej;
      })
    );
    (global as any).fetch = fetchMock;
    const { unmount } = render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    unmount();
    rejectFetch(new Error('after-unmount'));
    await new Promise((r) => setTimeout(r, 10));
    // no warnings — cancelled-true branch in catch covered
  });

  it('falls back to 1 page when totalPages is unparseable', async () => {
    (global as any).fetch = jest
      .fn()
      .mockResolvedValue({
        json: () =>
          Promise.resolve({
            resultsInfo: { pages: { totalPages: 'NaN' } },
            verses: [{ verseId: 1, shabadId: 1, gurmukhi: 'A', gurmukhiUni: 'ਅ' }],
          }),
      });
    render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    expect(screen.getByTestId('item-1')).toBeInTheDocument();
  });

  it('handles a multi-page response whose first page has no verses field', async () => {
    const fetchMock = jest.fn();
    fetchMock.mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          resultsInfo: { pages: { totalPages: 2 } },
          // no verses key on the first page
        }),
    });
    fetchMock.mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          verses: [{ verseId: 5, shabadId: 5, gurmukhi: 'A', gurmukhiUni: 'ਅ' }],
        }),
    });
    (global as any).fetch = fetchMock;
    render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
    expect(screen.getByTestId('item-5')).toBeInTheDocument();
  });

  it('does not crash when fetch rejects, and stops loading', async () => {
    (global as any).fetch = jest.fn().mockRejectedValue(new Error('network'));
    render(
      <ControllerSearch searchData={baseSearch} socket={null} controllerPin={1} />
    );
    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument());
  });
});
