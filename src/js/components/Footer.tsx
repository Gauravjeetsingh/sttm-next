import React from 'react';
import { PrimaryButton, Icon } from '@sikhi-ui/core';

interface IProps { }

const Footer: React.FC<IProps> = () => {
  const handleDonateClick = () => {
    window.open('https://khalisfoundation.org/donate/', '_blank', 'noopener,noreferrer');
  };
  return (
    <footer className="footer">
      <PrimaryButton variant="pill" onClick={handleDonateClick}>
        <Icon name="heart" size={24} /> Donate
      </PrimaryButton>
    </footer>
  );
};

export default Footer;
