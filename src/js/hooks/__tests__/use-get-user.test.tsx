import React from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { renderHook, waitFor } from '@testing-library/react';

const mockApiClient = jest.fn();
jest.mock('@/util/api-client', () => ({
  apiClient: (...args: unknown[]) => mockApiClient(...args),
}));

import { useGetUser } from '../use-get-user';

const TOKEN_KEY = '__khalis_auth_token__';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } })}>
    {children}
  </QueryClientProvider>
);

describe('useGetUser', () => {
  beforeEach(() => {
    mockApiClient.mockReset();
    window.localStorage.clear();
    window.localStorage.setItem(TOKEN_KEY, 'test-token');
  });

  it('returns the signed-in user and keeps the session', async () => {
    mockApiClient.mockResolvedValue({ email: 'reader@example.com' });
    const { result } = renderHook(() => useGetUser<{ email: string }>(), { wrapper });
    await waitFor(() => expect(result.current.user).toEqual({ email: 'reader@example.com' }));
    expect(window.localStorage.getItem(TOKEN_KEY)).toBe('test-token');
  });

  // apiClient resolves to undefined when the request fails, e.g. SSO down.
  it('signs the reader out when the session cannot be verified', async () => {
    mockApiClient.mockResolvedValue(undefined);
    const { result } = renderHook(() => useGetUser(), { wrapper });
    await waitFor(() => expect(window.localStorage.getItem(TOKEN_KEY)).toBeNull());
    expect(result.current.user).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
    // Tried twice: the first attempt and one retry.
    expect(mockApiClient).toHaveBeenCalledTimes(2);
  });

  it('does not ask for the user without a session', () => {
    window.localStorage.removeItem(TOKEN_KEY);
    renderHook(() => useGetUser(), { wrapper });
    expect(mockApiClient).not.toHaveBeenCalled();
  });
});
