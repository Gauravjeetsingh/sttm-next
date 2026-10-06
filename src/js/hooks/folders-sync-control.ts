import type { FolderSource } from '@/features/folders/foldersSlice';
import { deleteFolder } from '@/util/folders-api';

// Lets an imperative, targeted folder mutation (e.g. deleting one folder via
// DELETE /folders/:id) tell the debounced whole-source sync to skip the next
// save it would otherwise fire from the resulting Redux change — so dropping
// one folder doesn't re-upload the entire source.

const skip = new Set<FolderSource>();

/** Suppress the next debounced save for this source. */
export function skipNextFolderSave(source: FolderSource): void {
  skip.add(source);
}

/** Returns true (and clears the flag) if the next save for this source should be skipped. */
export function consumeFolderSaveSkip(source: FolderSource): boolean {
  if (!skip.has(source)) return false;
  skip.delete(source);
  return true;
}

/**
 * Deletes one signed-in user's folder on the server. Call it alongside the
 * Redux removal: the whole-source save never deletes a folder that's missing
 * from it (the server only deletes on request), so without this the folder
 * comes back on the next sync and stays on other devices.
 */
export function deleteFolderOnServer(source: FolderSource, folderId: string): void {
  skipNextFolderSave(source);
  deleteFolder(folderId).catch((err) => {
    console.error('Failed to delete folder:', err);
  });
}
