'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextSundarGutkaBaani = dynamic(
  () => import('@/pages/SundarGutka/NextSundarGutkaBaani'),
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
  return <NextSundarGutkaBaani />;
}
