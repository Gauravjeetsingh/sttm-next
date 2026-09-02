import React from 'react';
import { Skeleton } from '@khalisfoundation/sikhi-ui';

const PLACEHOLDER_COUNT = 6;

interface Props {
  label?: string;
}

const SearchResultsSkeleton: React.FC<Props> = ({
  label = 'Loading search results',
}) => (
  <div
    aria-busy="true"
    aria-label={label}
    aria-live="polite"
    className="search-results-skeleton"
    role="status"
  >
    <ul
      aria-hidden="true"
      className="search-results-display search-results-skeleton__list"
    >
      {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
        <li
          className="search-result search-results-skeleton__item"
          key={index}
        >
          <div className="sui-shabad-card search-results-skeleton__card">
            <div className="sui-shabad-card__bani-row">
              <Skeleton
                className="search-results-skeleton__gurbani"
                variant="text"
              />
              <Skeleton height={24} variant="circular" width={24} />
            </div>
            <Skeleton
              className="search-results-skeleton__transliteration"
              variant="text"
            />
            <Skeleton
              className="search-results-skeleton__meta"
              variant="text"
            />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default SearchResultsSkeleton;
