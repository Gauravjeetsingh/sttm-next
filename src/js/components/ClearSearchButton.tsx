import React from 'react';
import CrossIcon from './Icons/Times';

interface ClearSearchButtonProps {
  clickHandler: (value: string) => () => void;
}

const ClearSearchButton: React.FC<ClearSearchButtonProps> = ({ clickHandler }) => {
  return <button
    type="button"
    className="clear-search-toggle"
    onClick={clickHandler('')}
    aria-label="clear search"
  >
    <CrossIcon />
  </button>
}

export default ClearSearchButton;
