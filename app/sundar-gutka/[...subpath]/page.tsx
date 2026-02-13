'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextSundarGutka = dynamic(
  () => import('@/pages/SundarGutka/NextSundarGutka'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  }
);

export default function SundarGutkaSubRoute() {
  return <NextSundarGutka />;
}
