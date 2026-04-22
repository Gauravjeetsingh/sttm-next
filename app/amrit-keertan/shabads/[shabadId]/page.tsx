'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextAmritKeertanShabads = dynamic(
  () => import('@/pages/AmritKeertanShabads/NextAmritKeertanShabads'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  }
);

export default function AmritKeertanShabadsRoute() {
  return <NextAmritKeertanShabads />;
}
