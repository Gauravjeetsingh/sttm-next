import React from 'react';
import ShabadReviewClient from './ShabadReviewClient';
import { privateMetadata } from '@/util/link-preview';

export const metadata = privateMetadata('Shabad Review');

export default function Page({
  params,
}: {
  params: Promise<{ shabadId: string }>;
}) {
  return <ShabadReviewClient params={params} />;
}
