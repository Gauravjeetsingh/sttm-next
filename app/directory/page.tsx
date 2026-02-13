'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextBaniIndex = dynamic(
  () => import('@/pages/BaniIndex/NextBaniIndex'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  }
);

export default function DirectoryRoute() {
  return <NextBaniIndex />;
}
