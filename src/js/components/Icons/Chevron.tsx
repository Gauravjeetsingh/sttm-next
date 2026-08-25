import React from 'react';

export const DIRECTIONS = {
  TOP: 0,
  RIGHT: 1,
  BOTTOM: 2,
  LEFT: 3,
} as const;

type Direction = typeof DIRECTIONS[keyof typeof DIRECTIONS];

interface ChevronProps extends React.SVGProps<SVGSVGElement> {
  direction?: Direction;
  title?: string;
}

const getRotationStyles = (direction: Direction) => {
  let transform = '';

  switch (direction) {
    case DIRECTIONS.TOP:
      transform = 'rotate(90deg)';
      break;
    case DIRECTIONS.LEFT:
      transform = 'rotate(0deg)';
      break;
    case DIRECTIONS.RIGHT:
      transform = 'rotate(180deg)';
      break;
    case DIRECTIONS.BOTTOM:
      transform = 'rotate(-90deg)';
      break;
  }

  return {
    OTransform: transform,
    WebkitTransform: transform,
    MozTransform: transform,
    transform,
  };
};

const Chevron: React.FC<ChevronProps> & { DIRECTIONS: typeof DIRECTIONS } = ({
  direction = DIRECTIONS.LEFT,
  style = {},
  className = '',
  ...props
}) => (
  <svg
    data-testid="chevron"
    style={{
      ...style,
      ...getRotationStyles(direction),
    }}
    viewBox="0 0 320 512"
    width="1em"
    height="1em"
    className={`chevron ${className}`}
    {...props}
  >
    <path d="M34.52 239.03L228.87 44.69c9.37-9.37 24.57-9.37 33.94 0l22.67 22.67c9.36 9.36 9.37 24.52.04 33.9L131.49 256l154.02 154.75c9.34 9.38 9.32 24.54-.04 33.9l-22.67 22.67c-9.37 9.37-24.57 9.37-33.94 0L34.52 272.97c-9.37-9.37-9.37-24.57 0-33.94z" />
  </svg>
);

Chevron.DIRECTIONS = DIRECTIONS;

export default Chevron;
