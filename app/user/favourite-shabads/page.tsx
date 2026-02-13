'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const NextFavouriteShabads = dynamic(
  () => import('@/pages/FavouriteShabads/NextFavouriteShabads'),
  {
    ssr: false,
    loading: () => (
      <div id="app-root">
        <div className="spinner" />
      </div>
    ),
  }
);

export default function FavouriteShabadsRoute() {
  return <NextFavouriteShabads />;
}
