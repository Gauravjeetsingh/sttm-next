import React from 'react';
import { Divider, Skeleton } from '@sikhi-ui/core';

interface Props {
  itemCount?: number;
  label: string;
  showHeader?: boolean;
}

const MAX_VISIBLE_ITEMS = 3;
const VERSE_ROWS = 3;

const PublicPothiSkeleton: React.FC<Props> = ({
  itemCount = 2,
  label,
  showHeader = false,
}) => {
  const visibleItemCount = Math.min(
    Math.max(itemCount, 1),
    MAX_VISIBLE_ITEMS,
  );

  return (
    <div
      aria-busy="true"
      aria-label={label}
      className="public-pothi-skeleton"
      role="status"
    >
      {showHeader && (
        <header className="my-pothi-reader__header public-pothi-skeleton__header">
          <div className="my-pothi-reader__title-row">
            <Skeleton
              className="public-pothi-skeleton__title"
              variant="text"
            />
            <Skeleton
              className="public-pothi-skeleton__subtitle"
              variant="text"
            />
          </div>
          <Skeleton
            className="public-pothi-skeleton__action"
            variant="rounded"
          />
        </header>
      )}

      <section className="my-pothi-reader__section public-pothi-skeleton__section">
        {Array.from({ length: visibleItemCount }, (_, itemIndex) => (
          <React.Fragment key={itemIndex}>
            {itemIndex > 0 && (
              <Divider
                className="my-pothi-reader__item-divider"
                variant="fade"
              />
            )}
            <article className="my-pothi-reader__item public-pothi-skeleton__item">
              <div className="public-pothi-skeleton__meta">
                <Skeleton
                  className="public-pothi-skeleton__meta-title"
                  variant="text"
                />
                <Skeleton
                  className="public-pothi-skeleton__meta-detail"
                  variant="text"
                />
              </div>
              <div className="public-pothi-skeleton__verses">
                {Array.from({ length: VERSE_ROWS }, (_, verseIndex) => (
                  <div className="public-pothi-skeleton__verse" key={verseIndex}>
                    <Skeleton
                      className="public-pothi-skeleton__gurbani"
                      variant="text"
                    />
                    <Skeleton
                      className="public-pothi-skeleton__transliteration"
                      variant="text"
                    />
                    <Skeleton
                      className="public-pothi-skeleton__translation"
                      variant="text"
                    />
                  </div>
                ))}
              </div>
            </article>
          </React.Fragment>
        ))}
      </section>
    </div>
  );
};

export default PublicPothiSkeleton;
