import React from 'react';
import PresenterClient from './PresenterClient';
import { privateMetadata } from '@/util/link-preview';

export const metadata = privateMetadata('Presenter');

export default function Page() {
  return <PresenterClient />;
}
