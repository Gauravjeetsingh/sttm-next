import React from 'react';
import { TEXTS } from '@/constants';
import { StarsRating } from '../StarsRating';
import { RatingType } from '@/types/shabad-review';

const { SHABAD_RATING } = TEXTS;

const ratingOptions = [
  { label: SHABAD_RATING.ACCURACY, value: 'accuracy' as RatingType },
  { label: SHABAD_RATING.READABILITY, value: 'readability' as RatingType },
  { label: SHABAD_RATING.TONE, value: 'tone' as RatingType },
  { label: SHABAD_RATING.APPROPRIATENESS, value: 'appropriateness' as RatingType },
];

interface ShabadRatingProps {
  updateRating: (rating: number, type: RatingType) => void;
  currentRating: {
    accuracy: number;
    readability: number;
    tone: number;
    appropriateness: number;
  };
}

const ShabadRating: React.FC<ShabadRatingProps> = ({ updateRating, currentRating }) => {
  return (
    <ul className="shabad-rating">
      {ratingOptions.map((option) => (
        <li className="shabad-rating__item" key={option.value}>
          <span className="shabad-rating__label">{option.label}</span>
          <StarsRating
            count={5}
            updateRating={updateRating}
            type={option.value}
            currentRating={currentRating[option.value]}
          />
        </li>
      ))}
    </ul>
  );
};

export default ShabadRating;
