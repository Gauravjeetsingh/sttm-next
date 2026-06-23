'use client';

import React from 'react';

import { KEYBOARD_SHORTCUTS } from '@/components/ControlsSettings/ControlSettings';

interface KeyboardShortcutsProps {
  className?: string;
}

// Reference list of keyboard shortcuts (previously surfaced inside the old
// settings dialog).
export const KeyboardShortcuts: React.FC<KeyboardShortcutsProps> = ({ className }) => {
  const shortcuts = KEYBOARD_SHORTCUTS();

  return (
    <section className={['keyboard-shortcuts-settings', className].filter(Boolean).join(' ')}>
      <h4 className="keyboard-shortcuts-settings__heading">Keyboard Shortcuts</h4>
      <ul className="keyboard-shortcuts-settings__list">
        {shortcuts.map((item, index) => (
          <li key={index} className="keyboard-shortcuts-settings__row">
            <span className="keyboard-shortcuts-settings__label">{item.label}</span>
            <span className="keyboard-shortcuts-settings__keys">
              {item.shortcut.map((key, keyIndex) => (
                <kbd key={keyIndex} className="keyboard-shortcuts-settings__key">
                  {key}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
