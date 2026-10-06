import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addFolder as addFolderAction,
  removeFolder as removeFolderAction,
  renameFolder as renameFolderAction,
  addBaaniToFolder as addBaaniAction,
  removeBaaniFromFolder as removeBaaniAction,
} from '@/features/folders/foldersSlice';
import type { Folder, FoldersState } from '@/features/folders/foldersSlice';
import { deleteFolderOnServer } from '@/hooks/folders-sync-control';
import { useGetUser } from '@/hooks';
import type { IUser } from '@/types/user';

export function useFolders() {
  const dispatch = useDispatch();
  const folders = useSelector((state: { folders: FoldersState }) => state.folders?.folders ?? []);
  const { user } = useGetUser<IUser>();
  const isSignedIn = !!user?.nameID;

  const createFolder = useCallback((name: string) => {
    dispatch(addFolderAction(name));
  }, [dispatch]);

  const deleteFolder = useCallback((id: string) => {
    // Logged-out folders are local-only, so no server call.
    if (isSignedIn) {
      deleteFolderOnServer('sundar-gutka', id);
    }
    dispatch(removeFolderAction(id));
  }, [dispatch, isSignedIn]);

  const renameFolder = useCallback((folderId: string, name: string) => {
    dispatch(renameFolderAction({ folderId, name }));
  }, [dispatch]);

  const addBaani = useCallback(
    (folderId: string, baaniId: number, title: string) => {
      dispatch(addBaaniAction({ folderId, baaniId, title }));
    },
    [dispatch],
  );

  const removeBaani = useCallback((folderId: string, baaniId: number) => {
    dispatch(removeBaaniAction({ folderId, baaniId }));
  }, [dispatch]);

  return { folders, createFolder, deleteFolder, renameFolder, addBaani, removeBaani };
}

export type { Folder };
