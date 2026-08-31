import React from 'react';
import { Divider, Skeleton } from '@khalisfoundation/sikhi-ui';

const VERSE_PLACEHOLDER_COUNT = 6;
const MAX_SHABAD_PLACEHOLDER_GROUPS = 3;

interface Props {
  label?: string;
  shabadCount: number;
}

const ShabadSkeleton: React.FC<Props> = ({ label, shabadCount }) => {
  const loadingLabel = label ?? (
    shabadCount === 1 ? 'Loading Shabad' : `Loading ${shabadCount} Shabads`
  );
  const placeholderGroupCount = Math.min(shabadCount, MAX_SHABAD_PLACEHOLDER_GROUPS);

  return (
    <div
      aria-busy="true"
      aria-label={loadingLabel}
      aria-live="polite"
      className="shabad-skeleton"
      role="status"
    >
      {Array.from({ length: placeholderGroupCount }, (_, groupIndex) => (
        <React.Fragment key={groupIndex}>
          {groupIndex > 0 && (
            <Divider className="shabad-skeleton__divider" variant="fade" />
          )}
          <div className="shabad-skeleton__group">
            {Array.from({ length: VERSE_PLACEHOLDER_COUNT }, (_, verseIndex) => (
              <div className="shabad-skeleton__verse" key={verseIndex}>
                <Skeleton className="shabad-skeleton__gurbani" variant="text" />
                <Skeleton className="shabad-skeleton__transliteration" variant="text" />
                <Skeleton className="shabad-skeleton__translation" variant="text" />
              </div>
            ))}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};

export default ShabadSkeleton;
