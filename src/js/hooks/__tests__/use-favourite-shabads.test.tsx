import React from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { renderHook, waitFor } from '@testing-library/react';

const mockGet = jest.fn();
jest.mock('@/util/api/khalis-user-store', () => ({
  khalisUserStore: { GET: (...args: unknown[]) => mockGet(...args) },
}));
jest.mock('@/util', () => ({ showToast: jest.fn() }));
jest.mock('@/util/analytics', () => ({ clickEvent: jest.fn(), ACTIONS: {} }));

import { useFavourite } from '../use-favourite-shabads';

const TOKEN_KEY = '__khalis_auth_token__';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } })}>
    {children}
  </QueryClientProvider>
);

const reply = (status: number, data?: unknown) => ({
  data: status === 200 ? data : undefined,
  error: status === 200 ? undefined : { statusCode: status },
  response: { status, ok: status === 200 },
});

describe('useFavourite: loading the list', () => {
  beforeEach(() => {
    mockGet.mockReset();
    window.localStorage.clear();
    window.localStorage.setItem(TOKEN_KEY, 'test-token');
  });

  it('reports loading until the favourites arrive', async () => {
    mockGet.mockResolvedValue(reply(200, [{ id: 1, shabadId: 42 }]));
    const { result } = renderHook(() => useFavourite(), { wrapper });
    expect(result.current.isFavouritesLoading).toBe(true);
    await waitFor(() => expect(result.current.favourites).toHaveLength(1));
    expect(result.current.isFavouritesLoading).toBe(false);
  });

  // A server error used to be cached as "no favourites", which only a page
  // refresh replaced.
  it('retries a server error and reports it, instead of an empty list', async () => {
    mockGet.mockResolvedValue(reply(503));
    const { result } = renderHook(() => useFavourite(), { wrapper });
    await waitFor(() => expect(result.current.isFavouritesError).toBe(true));
    expect(mockGet).toHaveBeenCalledTimes(4);
  });

  it('recovers when a retry succeeds', async () => {
    mockGet.mockResolvedValueOnce(reply(503)).mockResolvedValue(reply(200, [{ id: 1, shabadId: 42 }]));
    const { result } = renderHook(() => useFavourite(), { wrapper });
    await waitFor(() => expect(result.current.favourites).toHaveLength(1));
    expect(result.current.isFavouritesError).toBe(false);
  });

  it('does not retry a rejected token', async () => {
    mockGet.mockResolvedValue(reply(401));
    const { result } = renderHook(() => useFavourite(), { wrapper });
    await waitFor(() => expect(result.current.isFavouritesError).toBe(true));
    expect(mockGet).toHaveBeenCalledTimes(1);
  });

  it('does not ask without a session', () => {
    window.localStorage.removeItem(TOKEN_KEY);
    const { result } = renderHook(() => useFavourite(), { wrapper });
    expect(mockGet).not.toHaveBeenCalled();
    expect(result.current.favourites).toEqual([]);
  });
});
