import React from 'react';
import { Box, Skeleton } from '@khalisfoundation/sikhi-ui';

const VERSE_PLACEHOLDERS = 3;
const RATING_PLACEHOLDERS = 4;

const ShabadReviewSkeleton: React.FC = () => (
  <div
    aria-busy="true"
    aria-label="Loading Shabad review"
    className="shabad-review-page shabad-review-skeleton"
    role="status"
  >
    <header className="shabad-review-page__header shabad-review-skeleton__header">
      <Skeleton className="shabad-review-skeleton__title" variant="text" />
      <Skeleton className="shabad-review-skeleton__subtitle" variant="text" />
    </header>

    <div className="shabad-review-page__body">
      <section className="shabad-review-page__verses">
        <Skeleton
          className="shabad-review-skeleton__section-title"
          variant="text"
        />
        <div className="shabad-review-page__verse-list">
          {Array.from({ length: VERSE_PLACEHOLDERS }, (_, index) => (
            <Box
              className="verse-review-card shabad-review-skeleton__verse"
              key={index}
              variant="glass"
            >
              <div className="verse-review-card__content">
                <Skeleton
                  className="shabad-review-skeleton__gurmukhi"
                  variant="text"
                />
                <div className="verse-review-card__teeka">
                  <Skeleton
                    className="shabad-review-skeleton__caption"
                    variant="text"
                  />
                  <Skeleton
                    className="shabad-review-skeleton__line"
                    variant="text"
                  />
                  <Skeleton
                    className="shabad-review-skeleton__line shabad-review-skeleton__line--short"
                    variant="text"
                  />
                </div>
                <div className="verse-review-card__translation">
                  <Skeleton
                    className="shabad-review-skeleton__caption"
                    variant="text"
                  />
                  <Skeleton
                    className="shabad-review-skeleton__line shabad-review-skeleton__line--translation"
                    variant="text"
                  />
                </div>
              </div>
              <div className="verse-review-card__actions">
                <Skeleton
                  className="shabad-review-skeleton__verse-action"
                  variant="rounded"
                />
                <Skeleton
                  className="shabad-review-skeleton__verse-action"
                  variant="rounded"
                />
              </div>
            </Box>
          ))}
        </div>
      </section>

      <aside className="shabad-review-page__feedback shabad-review-skeleton__feedback">
        <Box className="shabad-review-card" variant="glass">
          <div className="shabad-review-skeleton__ratings">
            {Array.from({ length: RATING_PLACEHOLDERS }, (_, index) => (
              <div className="shabad-review-skeleton__rating" key={index}>
                <Skeleton
                  className="shabad-review-skeleton__rating-label"
                  variant="text"
                />
                <Skeleton
                  className="shabad-review-skeleton__stars"
                  variant="rounded"
                />
              </div>
            ))}
          </div>

          {Array.from({ length: 3 }, (_, index) => (
            <React.Fragment key={index}>
              <div className="shabad-review-card__field">
                <Skeleton
                  className="shabad-review-skeleton__field-label"
                  variant="text"
                />
                {index > 0 && (
                  <Skeleton
                    className="shabad-review-skeleton__field-help"
                    variant="text"
                  />
                )}
                <Skeleton
                  className={`shabad-review-skeleton__field${index === 2 ? ' shabad-review-skeleton__field--input' : ''}`}
                  variant="rounded"
                />
              </div>
              {index < 2 && <div className="shabad-review-card__divider" />}
            </React.Fragment>
          ))}

          <Skeleton
            className="shabad-review-skeleton__submit"
            variant="rounded"
          />
        </Box>
      </aside>
    </div>
  </div>
);

export default ShabadReviewSkeleton;
