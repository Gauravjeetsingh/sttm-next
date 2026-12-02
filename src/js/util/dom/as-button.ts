import type React from 'react';

/**
 * Props that make a clickable element that isn't a <button> work from the
 * keyboard, as a button: it can be focused, is announced as a button, and
 * Enter or Space activates it. Keys pressed on a link or button inside it are
 * left to that element.
 */
export function asButton(onActivate: () => void) {
  return {
    role: 'button' as const,
    tabIndex: 0,
    onClick: () => onActivate(),
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onActivate();
      }
    },
  };
}
