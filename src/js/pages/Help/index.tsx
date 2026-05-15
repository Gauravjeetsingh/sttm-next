import React, { useEffect } from 'react';
import BreadCrumb from '@/components/Breadcrumb';
import { pageView } from '@/util/analytics';
import { TEXTS } from '@/constants';
import { ROUTES } from '@/routes';
import { HELP_SECTIONS } from './content';

const scrollToHash = (): void => {
  const { hash } = window.location;
  if (!hash || !hash.startsWith('#')) return;
  const el = document.getElementById(hash.slice(1));
  if (!el) return;
  requestAnimationFrame(() => {
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: 'smooth' });
  });
};

const Help: React.FC = () => {
  useEffect(() => {
    pageView(ROUTES.HELP);
  }, []);

  useEffect(() => {
    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, []);

  return (
    <div className="row" id="content-root">
      <BreadCrumb links={[{ title: TEXTS.URIS.HELP }]} />
      <div className="help-page">
        <header className="help-page__hero">
          <h1 className="help-page__title">Help &amp; FAQs</h1>
          <p className="help-page__subtitle">
            Answers to the most common questions about SikhiToTheMax — the web
            app, the desktop app, and how Gurbani search works.
          </p>
        </header>

        <div className="help-page__layout">
          <nav className="help-page__sidebar" aria-label="Help sections">
            <div className="help-page__sidebar-inner">
              <p className="help-page__sidebar-heading">On this page</p>
              {HELP_SECTIONS.map((section) => (
                <div
                  key={section.heading}
                  className="help-page__sidebar-group"
                >
                  <a
                    href={`#${section.heading}`}
                    className="help-page__sidebar-section"
                  >
                    {section.heading}
                  </a>
                  <ul className="help-page__sidebar-links">
                    {section.items.map((item) => (
                      <li key={item.slug}>
                        <a
                          href={`#${section.heading}-${item.slug}`}
                          className="help-page__sidebar-link"
                        >
                          {item.question}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>

          <main className="help-page__main">
            {HELP_SECTIONS.map((section) => (
              <section
                key={section.heading}
                id={section.heading}
                className="help-page__section"
              >
                <h2 className="help-page__section-title">{section.heading}</h2>
                <div className="help-page__questions">
                  {section.items.map((item) => {
                    const anchor = `${section.heading}-${item.slug}`;
                    return (
                      <article
                        key={item.slug}
                        id={anchor}
                        className="help-page__question"
                      >
                        <h3 className="help-page__question-title">
                          <a
                            href={`#${anchor}`}
                            className="help-page__question-anchor"
                            aria-label={`Permalink to: ${item.question}`}
                          >
                            #
                          </a>
                          {item.question}
                        </h3>
                        <div className="help-page__answer">{item.answer}</div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Help;
