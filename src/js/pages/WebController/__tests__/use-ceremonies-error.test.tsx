import '@testing-library/jest-dom';
import { renderHook, waitFor } from '@testing-library/react';
import { useCeremonies } from '../use-ceremonies';

describe('useCeremonies (error path)', () => {
  it('returns an empty list and stops loading when the fetch rejects', async () => {
    process.env.CEREMONIES_URL = 'https://test/ceremonies/';
    (global as any).fetch = jest.fn().mockRejectedValue(new Error('boom'));

    const { result } = renderHook(() => useCeremonies());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.ceremonies).toEqual([]);
  });
});
