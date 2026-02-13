'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextSearch = dynamic(() => import('@/pages/Search/NextSearch'), {
  ssr: false,
  loading: () => (
    <div id="app-root">
      <div className="spinner" />
    </div>
  ),
});

export default function SearchRoute() {
  return <NextSearch />;
}
