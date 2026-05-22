'use client';

import React, { use } from 'react';
import dynamic from 'next/dynamic';

const ShabadReview = dynamic(
  () => import('@/components/ShabadReview/ShabadReview'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  },
);

interface PageProps {
  params: Promise<{ shabadId: string }>;
}

export default function ReviewShabadRoute({ params }: PageProps) {
  const { shabadId } = use(params);
  return <ShabadReview shabadId={shabadId} />;
}
