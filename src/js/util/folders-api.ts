import { khalisUserStore } from '@/util/api/khalis-user-store';
import type { components } from '@/util/api/khalis-user-store';
import { Folder, FolderSource, FoldersState } from '@/features/folders/foldersSlice';

type ServerFolder = components['schemas']['FolderDto'];

// `isPublic` is part of the v2.x backend but isn't in the
// types.gen yet (regenerated on the next `gen:user-store-types`).
// Cast through a wider shape until that lands.
type ServerFolderWithPublic = ServerFolder & { isPublic?: boolean };

const toServerFolder = (f: Folder): ServerFolder => {
  const body: ServerFolderWithPublic = {
    id: f.id,
    name: f.name,
    source: f.source,
    // Strip the client-only `unsynced` flag (MyPothi items carry it) so it never
    // reaches the server or round-trips back.
    items: f.items.map((it) => {
      const rest = { ...it } as Record<string, unknown>;
      delete rest.unsynced;
      return rest as unknown as typeof it;
    }),
    createdAt: f.createdAt,
    updatedAt: f.updatedAt,
  };
  // Public sharing applies to folders of any source, so send `isPublic`
  // for SG and mypothi alike. Only emit it when truthy to keep payloads
  // lean and let the server default the rest to false.
  if (f.isPublic) {
    body.isPublic = true;
  }
  return body as ServerFolder;
};

const fromServerFolder = (f: ServerFolder): Folder => {
  const wide = f as ServerFolderWithPublic;
  const base: Folder = {
    id: f.id,
    name: f.name,
    source: f.source,
    items: f.items as Folder['items'],
    createdAt: f.createdAt,
    updatedAt: f.updatedAt,
  };
  // Only surface `isPublic` if the server actually sent it — older
  // payloads + non-shared folders shouldn't sprout a spurious `false`.
  if (typeof wide.isPublic === 'boolean') {
    base.isPublic = wide.isPublic;
  }
  return base;
};

const errorMessage = (error: unknown, fallback: string): string => {
  if (!error || typeof error !== 'object') return fallback;
  const message = (error as { message?: unknown }).message;
  if (Array.isArray(message)) return message.join(', ');
  if (typeof message === 'string') return message;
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
  return { folders: data.folders.map(fromServerFolder), ownerId: data.userId };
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

// Delete a single folder by id — lets the client drop one folder without
// re-uploading the whole source. Idempotent server-side (204 even if absent).
export async function deleteFolder(folderId: string): Promise<void> {
  const { error } = await khalisUserStore.DELETE('/folders/{folderId}', {
    params: { path: { folderId } },
  });
  if (error) {
    throw new Error(errorMessage(error, 'deleteFolder failed'));
  }
}
