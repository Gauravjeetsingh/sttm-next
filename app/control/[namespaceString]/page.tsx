'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextWebController = dynamic(
  () => import('@/pages/WebController/NextWebController'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  }
);

export default function ControlNamespaceRoute() {
  return <NextWebController />;
}
