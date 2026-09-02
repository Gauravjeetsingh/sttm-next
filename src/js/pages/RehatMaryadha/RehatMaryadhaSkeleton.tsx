import React from 'react';
import { Skeleton } from '@khalisfoundation/sikhi-ui';

const CHAPTER_PLACEHOLDER_COUNT = 5;

const RehatMaryadhaSkeleton: React.FC = () => (
  <div
    aria-busy="true"
    aria-label="Loading Rehat Maryadha"
    aria-live="polite"
    className="maryada maryada-skeleton"
    role="status"
  >
    <section className="maryada-hero maryada-skeleton__hero">
      <div className="maryada-hero__media">
        <Skeleton className="maryada-skeleton__cover" variant="rounded" />
      </div>
      <div className="maryada-hero__body">
        <Skeleton className="maryada-skeleton__eyebrow" variant="text" />
        <Skeleton className="maryada-skeleton__title" variant="text" />
        <div className="maryada-hero__lang">
          <Skeleton className="maryada-skeleton__lang-label" variant="text" />
          <Skeleton className="maryada-skeleton__lang-option" variant="rounded" />
          <Skeleton className="maryada-skeleton__lang-option maryada-skeleton__lang-option--short" variant="rounded" />
        </div>
      </div>
    </section>

    <section className="maryada-intro maryada-skeleton__intro">
      <div className="maryada-section-title">
        <Skeleton className="maryada-skeleton__section-title" variant="text" />
      </div>
      <div className="maryada-skeleton__intro-lines">
        <Skeleton className="maryada-skeleton__intro-line" variant="text" />
        <Skeleton className="maryada-skeleton__intro-line" variant="text" />
        <Skeleton className="maryada-skeleton__intro-line maryada-skeleton__intro-line--short" variant="text" />
      </div>
    </section>

    <section className="maryada-chapters">
      <div className="maryada-chapters__header">
        <div className="maryada-chapters__heading">
          <div className="maryada-section-title">
            <Skeleton className="maryada-skeleton__section-title" variant="text" />
          </div>
          <Skeleton height={24} variant="circular" width={28} />
        </div>
        <div className="maryada-chapters__actions">
          <Skeleton className="maryada-skeleton__action" variant="rounded" />
          <Skeleton className="maryada-skeleton__action" variant="rounded" />
        </div>
      </div>

      <ul className="maryada-chapters__list">
        {Array.from({ length: CHAPTER_PLACEHOLDER_COUNT }, (_, index) => (
          <li className="maryada-skeleton__chapter" key={index}>
            <div className="maryada-skeleton__chapter-title">
              <Skeleton height={36} variant="circular" width={36} />
              <Skeleton className="maryada-skeleton__chapter-text" variant="text" />
            </div>
            <Skeleton height={16} variant="circular" width={16} />
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default RehatMaryadhaSkeleton;
