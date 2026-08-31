import React from 'react';
import { Skeleton } from '@khalisfoundation/sikhi-ui';

const VERSE_PLACEHOLDER_COUNT = 6;

const AngSkeleton: React.FC = () => (
  <div
    aria-busy="true"
    aria-label="Loading Ang"
    aria-live="polite"
    className="ang-skeleton"
    role="status"
  >
    {Array.from({ length: VERSE_PLACEHOLDER_COUNT }, (_, index) => (
      <div className="ang-skeleton__verse" key={index}>
        <Skeleton className="ang-skeleton__gurbani" variant="text" />
        <Skeleton className="ang-skeleton__transliteration" variant="text" />
        <Skeleton className="ang-skeleton__translation" variant="text" />
      </div>
    ))}
  </div>
);

export default AngSkeleton;
