'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextTermsOfService = dynamic(
  () => import('@/pages/TermsOfService/NextTermsOfService'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  }
);

export default function TermsOfServiceRoute() {
  return <NextTermsOfService />;
}
