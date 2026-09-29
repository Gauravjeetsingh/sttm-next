'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const Comp = dynamic(() => import('@/pages/Presenter'), { ssr: false, loading: () => null });

export default function PresenterClient() {
  return <Comp />;
}
