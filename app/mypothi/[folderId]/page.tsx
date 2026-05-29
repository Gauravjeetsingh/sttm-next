'use client';

import React, { use } from 'react';
import dynamic from 'next/dynamic';

const NextMyPothiFolder = dynamic(
  () => import('@/pages/MyPothi/NextMyPothiFolder'),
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
  params: Promise<{ folderId: string }>;
}

export default function MyPothiFolderRoute({ params }: PageProps) {
  const { folderId } = use(params);
  return <NextMyPothiFolder folderId={folderId} />;
}
