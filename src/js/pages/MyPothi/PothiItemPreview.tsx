'use client';

import React from 'react';
import type { PothiItem } from '@/features/pothi/pothiSlice';
import type { FolderItem } from '@/features/folders/foldersSlice';

interface Props {
  item: PothiItem | FolderItem;
}

/**
 * A muted, single-line snippet that continues the shabad/bani after the title.
 * Reads the `preview` cached on the item at add-to-pothi time (persisted in
 * the DB) — no fetch. Renders nothing if the item has none.
 */
export const PothiItemPreview: React.FC<Props> = ({ item }) => {
  // Banis don't show a preview snippet in the pothi list — only shabads do.
  if (item.type === 'bani') return null;
  if (!item.preview) return null;
  return <span className="my-pothi__item-preview">{item.preview}</span>;
};
