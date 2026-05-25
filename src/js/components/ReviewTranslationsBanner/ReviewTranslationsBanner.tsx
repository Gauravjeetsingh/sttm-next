'use client';

import React from 'react';
import { useSelector } from 'react-redux';

import { TEXTS } from '@/constants';
import { useShabadContext } from '@/hooks';

const REVIEW_SOURCE = 'sahib singh english';

/**
 * Floats a call-to-action above the shabad whenever:
 *   - the AI-translation fetch in ShabadContent flagged at least one
 *     verse with translated text (reviewEligibility.isEligible), AND
 *   - the reader has the AI translation source enabled.
 *
 * Renders nothing otherwise so it's safe to drop into any page layout.
 */
const ReviewTranslationsBanner: React.FC = () => {
  const { reviewEligibility, shabadData } = useShabadContext();
  const englishTranslationLanguages = useSelector(
    (state: { englishTranslationLanguages?: string[] }) =>
      state.englishTranslationLanguages ?? [],
  );

  if (!reviewEligibility.isEligible) return null;
  if (!englishTranslationLanguages.includes(REVIEW_SOURCE)) return null;
  if (!shabadData?.info?.shabadId) return null;

  return (
    <div className="review-translations-banner">
      <h4 className="review-translations-banner__heading">
        <a
          className="review-translations-link"
          href={`/review-shabad/${shabadData.info.shabadId}`}
        >
          {TEXTS.SHABAD_REVIEW.BANNER_HEADING}
        </a>
      </h4>
      <p className="review-translations-banner__body">
        {reviewEligibility.scholarReviewed
          ? TEXTS.SHABAD_REVIEW.BANNER_BODY_REVIEWED
          : TEXTS.SHABAD_REVIEW.BANNER_BODY_NOT_REVIEWED}{' '}
        <a
          className="review-translations-link review-translations-banner__process"
          href={TEXTS.SHABAD_REVIEW.LEARN_ABOUT_PROCESS_URL}
        >
          {TEXTS.SHABAD_REVIEW.LEARN_ABOUT_PROCESS}
        </a>
      </p>
    </div>
  );
};

export default ReviewTranslationsBanner;
