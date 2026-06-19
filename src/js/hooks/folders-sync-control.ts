import type { FolderSource } from '@/features/folders/foldersSlice';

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
