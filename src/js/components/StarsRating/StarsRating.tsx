import React, { useState } from 'react';
import { Icon } from '@khalisfoundation/sikhi-ui';
import { RatingType } from '@/types/shabad-review';

interface StarsRatingProps {
  count?: number;
  updateRating: (rating: number, type: RatingType) => void;
  type: RatingType;
  currentRating: number | null;
}

const StarsRating: React.FC<StarsRatingProps> = ({
  count = 5,
  updateRating,
  type,
  currentRating,
}) => {
  const [selectedRating, setSelectedRating] = useState<number | null>(
    currentRating || null,
  );
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  React.useEffect(() => {
    setSelectedRating(currentRating);
  }, [currentRating]);

  const handleStarClick = (index: number) => {
    setSelectedRating(index + 1);
    updateRating(index + 1, type);
  };

  const handleStarHover = (index: number) => {
    setHoveredIndex(index);
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
  };

  // A star is "filled" when its index is within the active rating
  // (either hovered or selected). Otherwise it shows as an outline.
  const activeIndex =
    hoveredIndex !== null
      ? hoveredIndex
      : selectedRating !== null
      ? selectedRating - 1
      : -1;

  return (
    <div className="stars-rating" onMouseLeave={handleMouseLeave}>
      {Array.from({ length: count }, (_, index) => {
        const isFilled = index <= activeIndex;
        return (
          <button
            key={index}
            type="button"
            className={`stars-rating__star${isFilled ? ' stars-rating__star--on' : ''}`}
            onClick={() => handleStarClick(index)}
            onMouseEnter={() => handleStarHover(index)}
            aria-label={`Rate ${index + 1}`}
            aria-pressed={isFilled}
          >
            <Icon name={isFilled ? 'star-solid' : 'star'} size={20} />
          </button>
        );
      })}
    </div>
  );
};

export default StarsRating;
