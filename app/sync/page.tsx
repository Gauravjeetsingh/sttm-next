'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextSync = dynamic(() => import('@/pages/Sync/NextSync'), {
  ssr: false,
  loading: () => (
    <div id="app-root">
      <div className="spinner" />
    </div>
  ),
});

export default function SyncRoute() {
  return <NextSync />;
}
