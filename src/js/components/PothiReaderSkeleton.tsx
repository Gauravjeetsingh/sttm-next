import React from 'react';
import { Divider, Skeleton } from '@khalisfoundation/sikhi-ui';

interface Props {
  itemCount?: number;
  label: string;
  showHeader?: boolean;
}

const MAX_VISIBLE_ITEMS = 3;
const VERSE_ROWS = 3;

const PothiReaderSkeleton: React.FC<Props> = ({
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
      className="pothi-reader-skeleton"
      role="status"
    >
      {showHeader && (
        <header className="my-pothi-reader__header pothi-reader-skeleton__header">
          <div className="my-pothi-reader__title-row">
            <Skeleton
              className="pothi-reader-skeleton__title"
              variant="text"
            />
            <Skeleton
              className="pothi-reader-skeleton__subtitle"
              variant="text"
            />
          </div>
          <Skeleton
            className="pothi-reader-skeleton__action"
            variant="rounded"
          />
        </header>
      )}

      <section className="my-pothi-reader__section pothi-reader-skeleton__section">
        {Array.from({ length: visibleItemCount }, (_, itemIndex) => (
          <React.Fragment key={itemIndex}>
            {itemIndex > 0 && (
              <Divider
                className="my-pothi-reader__item-divider"
                variant="fade"
              />
            )}
            <article className="my-pothi-reader__item pothi-reader-skeleton__item">
              <div className="pothi-reader-skeleton__meta">
                <Skeleton
                  className="pothi-reader-skeleton__meta-title"
                  variant="text"
                />
                <Skeleton
                  className="pothi-reader-skeleton__meta-detail"
                  variant="text"
                />
              </div>
              <div className="pothi-reader-skeleton__verses">
                {Array.from({ length: VERSE_ROWS }, (_, verseIndex) => (
                  <div className="pothi-reader-skeleton__verse" key={verseIndex}>
                    <Skeleton
                      className="pothi-reader-skeleton__gurbani"
                      variant="text"
                    />
                    <Skeleton
                      className="pothi-reader-skeleton__transliteration"
                      variant="text"
                    />
                    <Skeleton
                      className="pothi-reader-skeleton__translation"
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

export default PothiReaderSkeleton;
