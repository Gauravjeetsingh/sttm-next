'use client';

import React, { useState } from 'react';
import { Tooltip, PrimaryButton, Icon, Adorner, Indicator, cn } from '@khalisfoundation/sikhi-ui';

import { clickEvent, ACTIONS } from '@/util/analytics';
import { useNotifications } from '@/hooks/use-notifications';

const formatRelativeTime = (ts: number): string => {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

// Header notifications: bell with an unread red dot, opening a dropdown of
// announcements (newest first). Opening marks everything read; the list still
// highlights what was unread this view (snapshot taken on open).
export const NotificationsDropdown: React.FC = () => {
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const [unreadAtOpen, setUnreadAtOpen] = useState<Set<string>>(new Set());

  const handleOpenChange = (open: boolean) => {
    if (!open) return;
    clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'notifications' });
    const unread = notifications.filter((n) => !n.read);
    setUnreadAtOpen(new Set(unread.map((n) => n.id)));
    // Only hit the read API when there's actually something to mark — otherwise
    // it's a no-op write + needless refetch.
    if (unread.length > 0) {
      markAllRead();
    }
  };

  return (
    <Tooltip
      trigger="click"
      position="bottom-end"
      showArrow={false}
      maxWidth={360}
      onOpenChange={handleOpenChange}
      content={
        <div className="notifications-panel">
          <div className="notifications-panel__header">
            <span className="notifications-panel__title">Notifications</span>
          </div>
          {notifications.length === 0 ? (
            <p className="notifications-panel__empty">No notifications yet</p>
          ) : (
            <ul className="notifications-panel__list">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    'notifications-panel__item',
                    unreadAtOpen.has(n.id) && 'notifications-panel__item--unread',
                  )}
                >
                  <div className="notifications-panel__item-head">
                    <span className="notifications-panel__item-title">{n.title}</span>
                    <span className="notifications-panel__item-time">
                      {formatRelativeTime(n.timestamp)}
                    </span>
                  </div>
                  <p className="notifications-panel__item-body">{n.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      }
    >
      <Adorner
        className="header-notification-adorner"
        placement="circle"
        {...(unreadCount > 0 ? { bottomLeft: <Indicator color="red" /> } : {})}
      >
        <PrimaryButton
          variant="link"
          shape="circle"
          mode="icon"
          size="sm"
          aria-label="Notifications"
          className="header-notification-btn"
        >
          <Icon name="bell" className="sui-icon--sm" />
        </PrimaryButton>
      </Adorner>
    </Tooltip>
  );
};
