// Header notifications feed types. The feed itself now lives in the
// khalis-user-store (static global-notifications.json, served via
// GET /notifications) — edit it there to publish an announcement.

/** 'global' (static feed) or 'user' (user-specific — a later ticket). */
export type NotificationScope = 'global' | 'user';

/** The kind of notification. Currently only announcements. */
export type NotificationType = 'announcement';

export interface AppNotification {
  id: string;
  /** 'global' for now; 'user' when user-specific notifications land. */
  scope: NotificationScope;
  /** Defaults to 'announcement'; kept explicit for forward-compatibility. */
  type: NotificationType;
  title: string;
  body: string;
  /** ms since epoch — the list is shown newest-first. */
  timestamp: number;
}
