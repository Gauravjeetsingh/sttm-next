import { khalisUserStore } from '@/util/api/khalis-user-store';
import { FoldersState } from '@/features/folders/foldersSlice';

// 404 = "no folders saved yet for this user" → null, anything else
// surfaces as a thrown error so the caller's try/catch fires.
export async function fetchFolders(): Promise<FoldersState | null> {
  const { data, error, response } = await khalisUserStore.GET('/folders');
  if (response.status === 404) return null;
  if (error || !data) {
    throw new Error(
      Array.isArray(error?.message) ? error.message.join(', ') : (error?.message as string) || 'fetchFolders failed',
    );
  }
  return { folders: data.folders };
}

export async function saveFolders(config: FoldersState): Promise<void> {
  const { error } = await khalisUserStore.PUT('/folders', {
    body: { folders: config.folders },
  });
  if (error) {
    throw new Error(
      Array.isArray(error.message) ? error.message.join(', ') : (error.message as string) || 'saveFolders failed',
    );
  }
}

export async function deleteFolders(): Promise<void> {
  const { error } = await khalisUserStore.DELETE('/folders');
  if (error) {
    throw new Error(
      Array.isArray(error.message) ? error.message.join(', ') : (error.message as string) || 'deleteFolders failed',
    );
  }
}
