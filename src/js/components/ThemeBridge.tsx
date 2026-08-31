'use client';

import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useTheme } from '@khalisfoundation/sikhi-ui';

import { setDarkMode } from '@/features/actions';

const DARK_THEME = 'khalis-blue-dark';
const LIGHT_THEME = 'khalis-blue-light';

// The library theme is the single source of truth for light/dark. This bridge:
//  1. mirrors the resolved theme into the legacy `darkMode` redux flag that some
//     Gurbani-rendering code (larivaar-assist colour, Mahankosh tooltip) reads;
//  2. converts the dark-mode keyboard shortcut (which bumps `themeToggleNonce`)
//     into a `setTheme()` call.
// Renders nothing.
export const ThemeBridge: React.FC = () => {
  const dispatch = useDispatch();
  const { resolvedThemeKey, setTheme } = useTheme();
  const isDark = resolvedThemeKey.includes('dark');

  const darkMode = useSelector((state: { darkMode?: boolean }) => state.darkMode ?? false);
  const nonce = useSelector((state: { themeToggleNonce?: number }) => state.themeToggleNonce ?? 0);
  const prevNonce = useRef(nonce);

  // Theme → darkMode flag (only when it actually changes).
  useEffect(() => {
    if (darkMode !== isDark) dispatch(setDarkMode(isDark));
  }, [isDark, darkMode, dispatch]);

  // Keyboard shortcut (nonce bump) → toggle the theme.
  useEffect(() => {
    if (nonce === prevNonce.current) return;
    prevNonce.current = nonce;
    setTheme(isDark ? LIGHT_THEME : DARK_THEME);
  }, [nonce, isDark, setTheme]);

  return null;
};

export default ThemeBridge;
