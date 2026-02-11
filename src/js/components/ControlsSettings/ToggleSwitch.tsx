import React from 'react';

interface ToggleSwitchProps {
  onButtonClick: () => void;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ onButtonClick }) => {
  return (
    <div className="toggle-switch">
      <label className="switch">
        <input
          type="checkbox"
          className="switch input"
          onChange={onButtonClick}
        />
        <span className="slider round"></span>
      </label>
    </div>
  );
};
