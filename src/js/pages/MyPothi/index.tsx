'use client';

import React from 'react';
import { PothiFolderList } from './PothiFolderList';

// Thin page wrapper — the folder list + all edit/update features live in the
// shared PothiFolderList (also used by the web controller). See PothiFolderList.tsx.
const MyPothi: React.FC = () => (
  <PothiFolderList
    heading={{
      title: 'My Pothi',
      subtitle:
        'Your personal collection of shabads and banis, organized into Pothis. ' +
        'Drag a Pothi to reorder, or drag items inside a Pothi to set reading order.',
    }}
  />
);

export default MyPothi;
