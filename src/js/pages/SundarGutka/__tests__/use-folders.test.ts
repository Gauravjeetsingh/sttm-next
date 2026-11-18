import { renderHook } from '@testing-library/react';
import { useFolders } from '../use-folders';

const mockDispatch = jest.fn();
jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (fn: (s: unknown) => unknown) => fn({ folders: { folders: [] } }),
}));

let mockUser: { nameID?: string } | undefined;
jest.mock('@/hooks', () => ({
  useGetUser: () => ({ user: mockUser }),
}));

const mockDeleteFolderOnServer = jest.fn();
jest.mock('@/hooks/folders-sync-control', () => ({
  deleteFolderOnServer: (...args: unknown[]) => mockDeleteFolderOnServer(...args),
}));

describe('useFolders deleteFolder', () => {
  beforeEach(() => {
    mockDispatch.mockClear();
    mockDeleteFolderOnServer.mockClear();
  });

  it('deletes the folder on the server when signed in', () => {
    mockUser = { nameID: 'user-1' };
    const { result } = renderHook(() => useFolders());
    result.current.deleteFolder('f1');
    expect(mockDeleteFolderOnServer).toHaveBeenCalledWith('sundar-gutka', 'f1');
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'folders/removeFolder', payload: 'f1' }),
    );
  });

  it('only removes it locally when signed out', () => {
    mockUser = undefined;
    const { result } = renderHook(() => useFolders());
    result.current.deleteFolder('f1');
    expect(mockDeleteFolderOnServer).not.toHaveBeenCalled();
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'folders/removeFolder', payload: 'f1' }),
    );
  });
});
