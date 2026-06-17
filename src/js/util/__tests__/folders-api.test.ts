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
      const serverFolder = {
        id: 'a',
        name: 'Daily',
        source: 'sundar-gutka' as const,
        items: [{ id: 'i-9', type: 'bani' as const, baaniId: 9, title: 'Anand' }],
        createdAt: 1,
        updatedAt: 2,
      };
      khalisUserStore.GET.mockResolvedValue(
        ok({
          userId: 'u1',
          folders: [serverFolder],
          updatedAt: '2026-05-06T00:00:00Z',
        })
      );
      const result = await fetchFolders();
      // `ownerId` (the server's userId) rides along so share links can be built.
      expect(result).toEqual({ folders: [serverFolder], ownerId: 'u1' });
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
    const folder = (source: 'sundar-gutka' | 'mypothi' = 'sundar-gutka') => ({
      id: 'a',
      name: 'Daily',
      source,
      items: [{ id: 'i-9', type: 'bani' as const, baaniId: 9, title: 'Anand' }],
      createdAt: 1,
      updatedAt: 2,
    });

    it('PUTs the source-scoped folders payload', async () => {
      khalisUserStore.PUT.mockResolvedValue(ok({}));
      await saveFolders('sundar-gutka', [folder()]);
      expect(khalisUserStore.PUT).toHaveBeenCalledWith('/folders', {
        body: { source: 'sundar-gutka', folders: [folder()] },
      });
    });

    it('throws when the server rejects the save', async () => {
      khalisUserStore.PUT.mockResolvedValue(errored(400, 'validation failed'));
      await expect(saveFolders('mypothi', [])).rejects.toThrow('validation failed');
    });
  });

  describe('deleteFolders', () => {
    it('issues a DELETE with the source query', async () => {
      khalisUserStore.DELETE.mockResolvedValue({ data: undefined, error: undefined, response: { status: 204 } });
      await deleteFolders('sundar-gutka');
      expect(khalisUserStore.DELETE).toHaveBeenCalledWith('/folders', {
        params: { query: { source: 'sundar-gutka' } },
      });
    });

    it('throws on server error', async () => {
      khalisUserStore.DELETE.mockResolvedValue(errored(500, 'broke'));
      await expect(deleteFolders('mypothi')).rejects.toThrow('broke');
    });
  });
});
