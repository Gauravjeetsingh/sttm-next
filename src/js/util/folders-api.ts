import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';
import { apiClient } from '@/util/api-client';
import { FoldersState } from '@/features/folders/foldersSlice';

function getToken(): string | null {
  return window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
}

function foldersUrl(): string {
  return `${process.env.SP_API}/api/folders`;
}

interface ServerFoldersResponse {
  userId?: string;
  folders: FoldersState['folders'];
  updatedAt?: string;
}

export async function fetchFolders(): Promise<FoldersState | null> {
  const data = (await apiClient(foldersUrl(), {
    token: getToken(),
  })) as ServerFoldersResponse | undefined;
  if (!data || !Array.isArray(data.folders)) return null;
  return { folders: data.folders };
}

export async function saveFolders(config: FoldersState): Promise<void> {
  await apiClient(foldersUrl(), {
    token: getToken(),
    data: JSON.stringify({ folders: config.folders }),
    method: 'PUT',
  });
}

export async function deleteFolders(): Promise<void> {
  await apiClient(foldersUrl(), {
    token: getToken(),
    method: 'DELETE',
  });
}
