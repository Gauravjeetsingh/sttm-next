'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextAbout = dynamic(() => import('@/pages/About/NextAbout'), {
  ssr: false,
  loading: () => (
    <div id="app-root">
      <div className="spinner" />
    </div>
  ),
});

export default function AboutRoute() {
  return <NextAbout />;
}
