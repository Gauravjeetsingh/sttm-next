import '@testing-library/jest-dom';
import { renderHook, waitFor } from '@testing-library/react';
import { useCeremonies } from '../use-ceremonies';

const ceremoniesPayload = [
  { ID: 1, token: 'anandkaraj', gurmukhi: 'A', gurmukhiUni: 'A', transliteration: 'a' },
  { ID: 3, token: 'anand', gurmukhi: 'B', gurmukhiUni: 'B', transliteration: 'b' },
];

describe('useCeremonies', () => {
  beforeEach(() => {
    process.env.CEREMONIES_URL = 'https://test/ceremonies/';
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fetches and exposes ceremonies on first mount', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue({ json: () => Promise.resolve(ceremoniesPayload) });
    (global as any).fetch = fetchMock;

    const { result } = renderHook(() => useCeremonies());
    expect(result.current.isLoading).toBe(true);
    expect(result.current.ceremonies).toBeNull();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.ceremonies).toEqual(ceremoniesPayload);
    expect(fetchMock).toHaveBeenCalledWith('https://test/ceremonies/');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('serves the cached ceremonies on a second mount without refetching', () => {
    const fetchMock = jest.fn();
    (global as any).fetch = fetchMock;

    const { result } = renderHook(() => useCeremonies());
    // first test cached the payload — second mount should be ready immediately
    expect(result.current.isLoading).toBe(false);
    expect(result.current.ceremonies).toEqual(ceremoniesPayload);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
