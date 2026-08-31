import React, { useEffect } from 'react';
import { Box } from '@khalisfoundation/sikhi-ui';
import { pageView } from '../../util/analytics';
import { ROUTES } from '@/routes';

const About = () => {
  useEffect(() => {
    pageView(ROUTES.ABOUT);
  }, []);

  return (
    <div className="about-page">
      <h2 className="about-page__heading">About</h2>

      <Box variant="glass" className="about-page__section">
        <p className="about-page__text">
          SikhiToTheMax has become a defacto standard for events, camps and Gurdwaras around the world
          to display Gurbani on large screens for Sangat to be able to join into the depth of Gurbani
          and translations. This website further expands the reach of the software allowing anyone
          to search Gurbani any time from their desktop web browsers or mobile devices.
        </p>
        <p className="about-page__text">
          Our desktop application also includes features for overlaying Gurbani and translations as subtitles whilst
          broadcasting live. We offer multiple languages for translations and transliterations to
          make Gurbani more accessible and understandable.
        </p>
        <p className="about-page__text">
          SikhiToTheMax is now developed by Khalis Foundation (a registered 501(c)(3) non-profit organization) as seva to the
          Panth and are working hard to ensure it remains the most accurate Gurbani application, powered by BaniDB.
        </p>
      </Box>

      <Box variant="glass" className="about-page__section">
        <p className="about-page__label">Website</p>
        <a className="about-page__link" href="http://www.sikhitothemax.org">SikhiToTheMax.org</a>
      </Box>

      <Box variant="glass" className="about-page__section">
        <p className="about-page__label">Acknowledgements</p>
        <p className="about-page__text">
          Bhai Tarsem Singh (UK),{' '}
          <a className="about-page__link" href="https://sharecharityuk.com/" target="_blank" rel="noopener noreferrer">
            SHARE Charity UK
          </a>
          , Khalis Foundation, Khalsa Foundation UK, Dr. Sant Singh Khalsa, Dr.
          Kulbir Singh Thind,{' '}
          <a className="about-page__link" href="https://barusahib.org/" target="_blank" rel="noopener noreferrer">
            Baru Sahib
          </a>.
        </p>
      </Box>

      <div className="about-page__logos">
        <div className="about-page__logo-block">
          <span className="about-page__label">Powered by</span>
          <a href="http://www.banidb.com" target="_blank" rel="noopener noreferrer">
            <img src="/assets/images/banidb-full.png" alt="BaniDB logo" />
          </a>
        </div>
        <div className="about-page__logo-block">
          <span className="about-page__label">Developed by</span>
          <a href="http://www.khalisfoundation.org" target="_blank" rel="noopener noreferrer">
            <img src="/assets/images/khalis.png" alt="Khalis Foundation logo" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default About;
