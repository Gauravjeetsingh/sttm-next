import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';
import { AppNotification } from '@/features/notifications';

// Notifications feed + per-user read tracking live in the khalis-user-store.
const BASE = process.env.KHALIS_USER_STORE_API || 'http://localhost:3500';

export interface NotificationView extends AppNotification {
  read: boolean;
}

export interface NotificationsResponse {
  notifications: NotificationView[];
  unreadCount: number;
}

function authHeaders(): Record<string, string> {
  const token =
    typeof window !== 'undefined'
      ? window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN)
      : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchNotifications(): Promise<NotificationsResponse> {
  const res = await fetch(`${BASE}/notifications`, {
    headers: { ...authHeaders() },
  });
  if (!res.ok) {
    throw new Error(`Failed to load notifications (${res.status})`);
  }
  return res.json();
}

/** Mark notifications read. Omit `ids` to mark every current one read. */
export async function markNotificationsRead(
  ids?: string[],
): Promise<NotificationsResponse> {
  const res = await fetch(`${BASE}/notifications/read`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(ids ? { ids } : {}),
  });
  if (!res.ok) {
    throw new Error(`Failed to mark notifications read (${res.status})`);
  }
  return res.json();
}
