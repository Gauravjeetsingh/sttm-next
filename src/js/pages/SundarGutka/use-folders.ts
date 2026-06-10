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

export function useFolders() {
  const dispatch = useDispatch();
  const folders = useSelector((state: { folders: FoldersState }) => state.folders?.folders ?? []);

  const createFolder = useCallback((name: string) => {
    dispatch(addFolderAction(name));
  }, [dispatch]);

  const deleteFolder = useCallback((id: string) => {
    dispatch(removeFolderAction(id));
  }, [dispatch]);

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
