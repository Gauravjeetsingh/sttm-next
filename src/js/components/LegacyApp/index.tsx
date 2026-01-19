/**
 * LegacyApp - Mounts the existing React Router app inside Next.js
 *
 * This component:
 * - Renders client-side only (SSR disabled via dynamic import)
 * - Mounts the existing Root component with all react-router routes
 * - Preserves all existing behavior without modifications
 *
 * When migrating a route to Next.js:
 * 1. Create the new route in app/ directory
 * 2. Remove the route from src/js/routes.js
 * 3. The catch-all will stop matching that path
 */

import React, { useEffect, useState } from 'react';
import Root from '../../Root';
import { LOCAL_STORAGE_KEY_FOR_GDPR_NOTICE, TEXTS } from '../../constants';
import {
  getBooleanFromLocalStorage,
  showToast,
  saveToLocalStorage,
} from '../../util';

export default function LegacyApp() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // GDPR notice (moved from Root.componentDidMount)
    const hasNotAcknowledged =
      getBooleanFromLocalStorage(LOCAL_STORAGE_KEY_FOR_GDPR_NOTICE, false) ===
      false;

    if (hasNotAcknowledged) {
      showToast(TEXTS.GDPR_NOTICE, Infinity).then(() => {
        saveToLocalStorage(LOCAL_STORAGE_KEY_FOR_GDPR_NOTICE, 'true');
      });
    }
  }, []);

  // Only render on client
  if (!mounted) {
    return (
      <div id="app-root">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div id="app-root">
      <Root />
    </div>
  );
}
