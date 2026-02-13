'use client';

import React from 'react';
import dynamic from 'next/dynamic';

// Dynamic import with SSR disabled - legacy app is client-only
const LegacyApp = dynamic(() => import('@/components/LegacyApp'), {
  ssr: false,
  loading: () => (
    <div id="app-root">
      <div className="spinner" />
    </div>
  ),
});

export default function LegacyPage() {
  return <LegacyApp />;
}
