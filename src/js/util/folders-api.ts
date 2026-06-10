import { khalisUserStore } from '@/util/api/khalis-user-store';
import type { components } from '@/util/api/khalis-user-store';
import { Folder, FolderSource, FoldersState } from '@/features/folders/foldersSlice';

type ServerFolder = components['schemas']['FolderDto'];

const toServerFolder = (f: Folder): ServerFolder => ({
  id: f.id,
  name: f.name,
  source: f.source,
  items: f.items,
  createdAt: f.createdAt,
  updatedAt: f.updatedAt,
});

const fromServerFolder = (f: ServerFolder): Folder => ({
  id: f.id,
  name: f.name,
  source: f.source,
  items: f.items as Folder['items'],
  createdAt: f.createdAt,
  updatedAt: f.updatedAt,
});

const errorMessage = (error: any, fallback: string): string => {
  if (!error) return fallback;
  if (Array.isArray(error.message)) return error.message.join(', ');
  if (typeof error.message === 'string') return error.message;
  return fallback;
};

// 404 = "no folders saved yet for this user" → null. Other errors throw.
// Response carries folders across BOTH sources; the caller filters per
// surface (SG hook ignores mypothi; MyPothi hook reads both).
export async function fetchFolders(): Promise<FoldersState | null> {
  const { data, error, response } = await khalisUserStore.GET('/folders');
  if (response.status === 404) return null;
  if (error || !data) {
    throw new Error(errorMessage(error, 'fetchFolders failed'));
  }
  return { folders: data.folders.map(fromServerFolder) };
}

// PUT is source-scoped — the server replaces only this source's folders;
// the other source is untouched.
export async function saveFolders(source: FolderSource, folders: Folder[]): Promise<void> {
  const { error } = await khalisUserStore.PUT('/folders', {
    body: {
      source,
      folders: folders.map(toServerFolder),
    },
  });
  if (error) {
    throw new Error(errorMessage(error, 'saveFolders failed'));
  }
}

// DELETE requires ?source= (no "nuke everything" path by design).
export async function deleteFolders(source: FolderSource): Promise<void> {
  const { error } = await khalisUserStore.DELETE('/folders', {
    params: { query: { source } },
  });
  if (error) {
    throw new Error(errorMessage(error, 'deleteFolders failed'));
  }
}
