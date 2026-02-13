'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextHukamnama = dynamic(
  () => import('@/pages/Hukamnama/NextHukamnama'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  }
);

export default function HukamnamaRoute() {
  return <NextHukamnama />;
}
