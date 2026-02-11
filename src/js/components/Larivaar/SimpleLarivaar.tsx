import React from 'react';
import {
  LARIVAAR_ASSIST_COLOR,
  HIGHLIGHTED_SEARCH_COLOR,
  NORMAL_SEARCH_COLOR,
} from '../../constants';

interface SimpleLarivaarProps {
  larivaarAssist?: boolean;
  enable?: boolean;
  startIndex?: number;
  endIndex?: number;
  children: string;
}

const SimpleLarivaar: React.FC<SimpleLarivaarProps> = ({
  larivaarAssist = false,
  enable = true,
  children,
  startIndex,
  endIndex,
}) => {
  if (enable === false) {
    return <>{children}</>;
  }

  return (
    <>
      {children.split(' ').map((word, index) => {
        if (['॥', ']'].some(v => word.includes(v))) {
          return `${word} `;
        }

        let color;

        if (!(startIndex !== undefined && endIndex !== undefined)) {
          color = larivaarAssist && index % 2 === 1 ? LARIVAAR_ASSIST_COLOR : '';
        } else {
          color = NORMAL_SEARCH_COLOR;

          if (larivaarAssist && index % 2 === 1) {
            color = LARIVAAR_ASSIST_COLOR;
          }

          if (index >= startIndex && index < endIndex) {
            color = HIGHLIGHTED_SEARCH_COLOR;
          }
        }

        return (
          <span key={index} style={{ color }}>
            {word}
          </span>
        );
      })}
    </>
  );
};

export default SimpleLarivaar;
