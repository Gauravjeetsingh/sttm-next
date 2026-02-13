'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextBhaiNandLalVaaranIndex = dynamic(
  () => import('@/pages/BhaiNandLalVaaranIndex/NextBhaiNandLalVaaranIndex'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  }
);

export default function BhaiNandLalVaaranRoute() {
  return <NextBhaiNandLalVaaranIndex />;
}
