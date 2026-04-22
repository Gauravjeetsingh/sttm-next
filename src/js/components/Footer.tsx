import React from 'react';
import { PrimaryButton, Icon, FatehLinkBar } from '@sikhi-ui/core';
import DonateButton from './DonateButton';
import { ROUTES } from '@/routes';
import { openFreshworksWidget } from '@/util/freshworks';
import { clickEvent, ACTIONS } from '@/util/analytics';

const footerLinks = [
  { id: 'help', label: 'Help', href: 'https://support.khalisfoundation.org/' },
  { id: 'about', label: 'About Us', href: ROUTES.ABOUT },
  { id: 'legal', label: 'Legal', href: ROUTES.TERMS },
  { id: 'download', label: 'Download', href: 'https://khalisfoundation.org/portfolio/sikhitothemax/' },
];

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="footer__left">
        <PrimaryButton
          className="footer__help-button"
          size="sm"
          shape="circle"
          onClick={() => { clickEvent({ action: ACTIONS.FOOTER_NEED_HELP, label: 'footer' }); openFreshworksWidget(); }}
        >
          <Icon name="question-circle" className="sui-icon--base" />
          Need Help?
        </PrimaryButton>
        <FatehLinkBar
          links={footerLinks}
          className="footer__links"
          onChange={(id) => clickEvent({ action: ACTIONS.FOOTER_LINK_CLICKED, label: id })}
        />
      </div>
      <div className="footer__right">
        <span className="footer__copyright">
          Copyright &copy; 2026 Khalis Foundation,<br />
          SikhiToTheMax Trademark SHARE Charity, UK
        </span>
        <DonateButton />
      </div>
    </footer>
  );
};

export default Footer;
