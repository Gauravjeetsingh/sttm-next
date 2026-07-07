import { useMemo } from 'react';
import { useLocalStorage } from '@sikhi-ui/core';

import { NOTIFICATIONS, AppNotification } from '@/features/notifications';

export interface NotificationView extends AppNotification {
  read: boolean;
}

// Header notifications: the static feed + client-side read tracking (which ids
// have been seen, in localStorage). Sorted newest-first.
export function useNotifications() {
  const [readIds, setReadIds] = useLocalStorage<string[]>('notifications:readIds', []);
  const readSet = useMemo(() => new Set(readIds), [readIds]);

  const notifications = useMemo<NotificationView[]>(
    () =>
      [...NOTIFICATIONS]
        .sort((a, b) => b.timestamp - a.timestamp)
        .map((n) => ({ ...n, read: readSet.has(n.id) })),
    [readSet],
  );

  const unreadCount = notifications.reduce((acc, n) => (n.read ? acc : acc + 1), 0);

  const markAllRead = () => setReadIds(NOTIFICATIONS.map((n) => n.id));

  return { notifications, unreadCount, markAllRead };
}
