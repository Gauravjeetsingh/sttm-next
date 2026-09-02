import React from 'react';
import { Skeleton } from '@khalisfoundation/sikhi-ui';

const VERSE_PLACEHOLDER_COUNT = 6;

const HukamnamaSkeleton: React.FC = () => (
  <div
    aria-busy="true"
    aria-label="Loading Hukamnama"
    aria-live="polite"
    className="hukamnama-skeleton"
    role="status"
  >
    {Array.from({ length: VERSE_PLACEHOLDER_COUNT }, (_, index) => (
      <div className="hukamnama-skeleton__verse" key={index}>
        <Skeleton className="hukamnama-skeleton__gurbani" variant="text" />
        <Skeleton className="hukamnama-skeleton__transliteration" variant="text" />
        <Skeleton className="hukamnama-skeleton__translation" variant="text" />
      </div>
    ))}
  </div>
);

export default HukamnamaSkeleton;
