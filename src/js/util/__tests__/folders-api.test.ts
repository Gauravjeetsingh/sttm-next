import { fetchFolders, saveFolders, deleteFolders } from '../folders-api';

jest.mock('@/util/api-client', () => ({
  apiClient: jest.fn(),
}));

jest.mock('@/constants', () => ({
  LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN: 'sttm-session-token',
}));

const { apiClient } = jest.requireMock('@/util/api-client');

describe('folders-api', () => {
  beforeEach(() => {
    apiClient.mockReset();
    process.env.SP_API = 'https://sp.test';
    window.localStorage.setItem('sttm-session-token', 'test-jwt');
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  describe('fetchFolders', () => {
    it('returns the folders payload on a 200 response', async () => {
      apiClient.mockResolvedValue({
        userId: 'u1',
        folders: [{ id: 'a', name: 'Daily', baaniIds: [9] }],
        updatedAt: '2026-05-06T00:00:00Z',
      });
      const result = await fetchFolders();
      expect(result).toEqual({
        folders: [{ id: 'a', name: 'Daily', baaniIds: [9] }],
      });
      expect(apiClient).toHaveBeenCalledWith('https://sp.test/api/folders', {
        token: 'test-jwt',
      });
    });

    it('returns null when the API resolves to undefined (404 path)', async () => {
      apiClient.mockResolvedValue(undefined);
      expect(await fetchFolders()).toBeNull();
    });

    it('returns null when the response is missing the folders field', async () => {
      apiClient.mockResolvedValue({ userId: 'u1' });
      expect(await fetchFolders()).toBeNull();
    });
  });

  describe('saveFolders', () => {
    it('PUTs the folders payload with the bearer token', async () => {
      apiClient.mockResolvedValue({});
      await saveFolders({
        folders: [{ id: 'a', name: 'Daily', baaniIds: [9, 23] }],
      });
      expect(apiClient).toHaveBeenCalledWith('https://sp.test/api/folders', {
        token: 'test-jwt',
        data: JSON.stringify({
          folders: [{ id: 'a', name: 'Daily', baaniIds: [9, 23] }],
        }),
        method: 'PUT',
      });
    });

    it('sends a null token when no session token exists', async () => {
      window.localStorage.clear();
      apiClient.mockResolvedValue({});
      await saveFolders({ folders: [] });
      expect(apiClient).toHaveBeenCalledWith(
        'https://sp.test/api/folders',
        expect.objectContaining({ token: null, method: 'PUT' })
      );
    });
  });

  describe('deleteFolders', () => {
    it('issues a DELETE with the bearer token', async () => {
      apiClient.mockResolvedValue(undefined);
      await deleteFolders();
      expect(apiClient).toHaveBeenCalledWith('https://sp.test/api/folders', {
        token: 'test-jwt',
        method: 'DELETE',
      });
    });
  });
});
