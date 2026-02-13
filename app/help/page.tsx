'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextHelp = dynamic(() => import('@/pages/Help/NextHelp'), {
  ssr: false,
  loading: () => (
    <div id="app-root">
      <div className="spinner" />
    </div>
  ),
});

export default function HelpRoute() {
  return <NextHelp />;
}
