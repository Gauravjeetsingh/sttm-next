// Header notifications feed. Currently general announcements only; the `type`
// field is here so future event-based kinds can be added without a schema
// change (see NOTIFICATION_UPDATE — activity/event types are a later ticket).
export type NotificationType = 'announcement';

export interface AppNotification {
  id: string;
  /** Defaults to 'announcement'; kept explicit for forward-compatibility. */
  type: NotificationType;
  title: string;
  body: string;
  /** ms since epoch — the list is shown newest-first. */
  timestamp: number;
}

// Static source for now — replace with a real feed (CMS / API) when available.
// Edit this list to publish an announcement.
export const NOTIFICATIONS: AppNotification[] = [
  {
    id: 'welcome-2026',
    type: 'announcement',
    title: 'Welcome to the new SikhiToTheMax',
    body: 'Explore Pothis, pin your favourites, and personalise your reading experience from Settings.',
    timestamp: 1783036800000, // 2026-07-03
  },
];
