'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextMyPothi = dynamic(() => import('@/pages/MyPothi/NextMyPothi'), {
  ssr: false,
  loading: () => (
    <div id="app-root">
      <div className="spinner" />
    </div>
  ),
});

export default function MyPothiRoute() {
  return <NextMyPothi />;
}
