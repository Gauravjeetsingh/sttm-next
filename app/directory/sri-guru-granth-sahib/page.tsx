'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextGranthIndex = dynamic(
  () => import('@/pages/GranthIndex/NextGranthIndex'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  }
);

export default function SriGuruGranthSahibRoute() {
  return <NextGranthIndex title="Index - Sri Guru Granth Sahib Ji - SikhiToTheMax" pathname="/directory/sri-guru-granth-sahib" />;
}
