import { fetchFolders, saveFolders, deleteFolders } from '../folders-api';

jest.mock('@/util/api/khalis-user-store', () => ({
  khalisUserStore: {
    GET: jest.fn(),
    PUT: jest.fn(),
    DELETE: jest.fn(),
  },
}));

const { khalisUserStore } = jest.requireMock('@/util/api/khalis-user-store');

// Minimal Response-like stub — the wrappers only read `.status`.
const ok = <T,>(data: T) => ({ data, error: undefined, response: { status: 200 } });
const notFound = () => ({ data: undefined, error: { statusCode: 404, message: 'not found', error: 'Not Found' }, response: { status: 404 } });
const errored = (status: number, message: string | string[] = 'boom') => ({
  data: undefined,
  error: { statusCode: status, message, error: 'Error' },
  response: { status },
});

describe('folders-api', () => {
  beforeEach(() => {
    khalisUserStore.GET.mockReset();
    khalisUserStore.PUT.mockReset();
    khalisUserStore.DELETE.mockReset();
  });

  describe('fetchFolders', () => {
    it('returns the folders payload on a 200 response', async () => {
      khalisUserStore.GET.mockResolvedValue(
        ok({
          userId: 'u1',
          folders: [{ id: 'a', name: 'Daily', baaniIds: [9] }],
          updatedAt: '2026-05-06T00:00:00Z',
        })
      );
      const result = await fetchFolders();
      expect(result).toEqual({
        folders: [{ id: 'a', name: 'Daily', baaniIds: [9] }],
      });
      expect(khalisUserStore.GET).toHaveBeenCalledWith('/folders');
    });

    it('returns null on a 404 (no folders saved for this user yet)', async () => {
      khalisUserStore.GET.mockResolvedValue(notFound());
      expect(await fetchFolders()).toBeNull();
    });

    it('throws on non-404 errors', async () => {
      khalisUserStore.GET.mockResolvedValue(errored(500, 'oops'));
      await expect(fetchFolders()).rejects.toThrow('oops');
    });

    it('joins array validation messages into a single error', async () => {
      khalisUserStore.GET.mockResolvedValue(errored(400, ['bad a', 'bad b']));
      await expect(fetchFolders()).rejects.toThrow('bad a, bad b');
    });
  });

  describe('saveFolders', () => {
    it('PUTs the folders payload', async () => {
      khalisUserStore.PUT.mockResolvedValue(ok({}));
      await saveFolders({
        folders: [{ id: 'a', name: 'Daily', baaniIds: [9, 23] }],
      });
      expect(khalisUserStore.PUT).toHaveBeenCalledWith('/folders', {
        body: { folders: [{ id: 'a', name: 'Daily', baaniIds: [9, 23] }] },
      });
    });

    it('throws when the server rejects the save', async () => {
      khalisUserStore.PUT.mockResolvedValue(errored(400, 'validation failed'));
      await expect(saveFolders({ folders: [] })).rejects.toThrow('validation failed');
    });
  });

  describe('deleteFolders', () => {
    it('issues a DELETE', async () => {
      khalisUserStore.DELETE.mockResolvedValue({ data: undefined, error: undefined, response: { status: 204 } });
      await deleteFolders();
      expect(khalisUserStore.DELETE).toHaveBeenCalledWith('/folders');
    });

    it('throws on server error', async () => {
      khalisUserStore.DELETE.mockResolvedValue(errored(500, 'broke'));
      await expect(deleteFolders()).rejects.toThrow('broke');
    });
  });
});
