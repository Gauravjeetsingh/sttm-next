import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';
import { apiClient } from '@/components/FavouriteShabadButton/utils/api-client';
import { ShortcutsState } from '@/features/shortcuts/shortcutsSlice';

function getToken(): string | null {
  return window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
}

function shortcutsUrl(userId: string): string {
  return `${process.env.SP_API}/user/${encodeURIComponent(userId)}/shortcuts`;
}

export async function fetchShortcuts(userId: string): Promise<ShortcutsState | null> {
  const data = await apiClient(shortcutsUrl(userId), {
    token: getToken(),
  });
  return data ?? null;
}

export async function saveShortcuts(userId: string, config: ShortcutsState): Promise<void> {
  await apiClient(shortcutsUrl(userId), {
    token: getToken(),
    data: JSON.stringify(config),
    method: 'PUT',
  });
}

export async function deleteShortcuts(userId: string): Promise<void> {
  await apiClient(shortcutsUrl(userId), {
    token: getToken(),
    method: 'DELETE',
  });
}
