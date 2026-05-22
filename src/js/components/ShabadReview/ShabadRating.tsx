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
    <div className="shabad-rating">
      {ratingOptions.map((option) => (
        <div className="rating-item" key={option.value}>
          <p>{option.label}: </p>
          <StarsRating
            count={5}
            updateRating={updateRating}
            type={option.value}
            currentRating={currentRating[option.value]}
          />
        </div>
      ))}
    </div>
  );
};

export default ShabadRating;
