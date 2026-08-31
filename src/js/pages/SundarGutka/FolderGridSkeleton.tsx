'use client';

import React from 'react';
import { Skeleton } from '@khalisfoundation/sikhi-ui';

// Stand-in for the FolderGrid while baanis load. Reuses the real folder/card
// classes so spacing + wrapping match, with card skeletons sized to the
// ButtonCard (144x96). Card counts vary per section so it reads like folders.
const SECTION_CARD_COUNTS = [6, 4, 8];

export const FolderGridSkeleton: React.FC = () => (
  <div className="sg-folders" aria-hidden="true">
    <div className="sg-folders__header">
      <Skeleton variant="rounded" count={3} direction="row" width={64} height={28} />
    </div>

    {SECTION_CARD_COUNTS.map((cards, s) => (
      <div
        className="sg-folder-section"
        key={s}
        style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        <div className="sg-folder-section__header">
          <Skeleton variant="text" width={140} />
        </div>
        <div className="sg-folder-section__cards">
          {Array.from({ length: cards }).map((_, i) => (
            <Skeleton key={i} variant="rounded" width={144} height={96} />
          ))}
        </div>
      </div>
    ))}
  </div>
);
