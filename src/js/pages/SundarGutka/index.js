import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { connect } from 'react-redux';
import SmartBanner from '@/components/SmartBanner';

import { RenderShabads } from '@/components/RenderShabads';
import BreadCrumb from '@/components/Breadcrumb';
import { SundarGutkaHeader } from './SundarGutkaHeader';
import { TEXTS, SG_BAANIS, SG_MULTIPLE_VERSION_BAANIS } from '@/constants';
import { setSgBaaniLength } from '@/features/actions';
import { pageView } from '@/util/analytics';
import { ROUTES } from '@/routes';
import { sanitizeBaani, baaniNameToIdMapper } from './utils';
class SundarGutka extends React.PureComponent {
  static propTypes = {
    transliterationLanguages: PropTypes.array.isRequired,
  };

  static HOME_LINKS = [{ title: TEXTS.URIS.SUNDAR_GUTKA }];

  static BAANI_LINKS = [
    { url: ROUTES.SUNDAR_GUTKA, title: TEXTS.URIS.SUNDAR_GUTKA },
    { title: TEXTS.URIS.SUNDAR_GUTKA_BAANI },
  ];

  state = {
    baanies: null,
    q: '',
  };

  render() {
    const {
      props: {
        transliterationLanguages,
        sgBaaniLength,
        setSgBaaniLength,
      },
      state: { baanies, q },
    } = this;

    const pathname = window.location.pathname;
    const isSundarGutkaHome = pathname === ROUTES.SUNDAR_GUTKA;

    const links = isSundarGutkaHome
      ? SundarGutka.HOME_LINKS
      : SundarGutka.BAANI_LINKS;

    //eg /sundar-gutka/japji-sahib, get japji-sahib from this
    const baaniIdOrName = pathname.split('/')[2];
    const baaniId = baanies
      ? baaniNameToIdMapper(baanies, baaniIdOrName)
      : baaniIdOrName;

    return (
      <div className="row" id="content-root">
        <SmartBanner key="sundarGutka" title={'Sundar Gutka'} />
        <BreadCrumb links={links} />
        <div id="help">
          {baanies === null ? (
            <div className="spinner" />
          ) : isSundarGutkaHome ? (
            <>
              <div className="wrapper" style={{ width: '100%' }}>
                <SundarGutkaHeader
                  sgBaaniLength={sgBaaniLength}
                  setSgBaaniLength={setSgBaaniLength}
                />
              </div>
              <input
                type="search"
                name="baani-query"
                className="search"
                value={q}
                autoCorrect="off"
                autoCapitalize="none"
                onChange={this.handleSearch}
                placeholder="Search"
              />
              <div className="sgCards">
                {baanies
                  .filter(SundarGutka.filter(q))
                  .map(({ ID, transliteration, gurmukhi }, i) => {
                    const isMultipleVersionExists =
                      SG_MULTIPLE_VERSION_BAANIS.some((bId) => bId == ID);
                    return (
                      <Link
                        href={`${ROUTES.SUNDAR_GUTKA}/${sanitizeBaani(transliteration)
                          .split(' ')
                          .join('-')}`}
                        key={ID}
                      >
                        <div
                          className="sgCard"
                          style={{
                            animationDelay: i < 15 ? `${20 * i}ms` : 0,
                          }}
                        >
                          <h2 className="sgCardGurmukhi">{gurmukhi} </h2>

                          <div className="sgCardEnglish">
                            {isMultipleVersionExists && (
                              <div className="sgBaanisVersions">
                                {SG_BAANIS.map(({ length }) => {
                                  if (length == sgBaaniLength)
                                    return (
                                      <div
                                        key={length}
                                        className="sgBaanisVersion sgBaanisVersionSelected"
                                      >
                                        {length}
                                      </div>
                                    );
                                  return null;
                                })}
                              </div>
                            )}
                            {transliterationLanguages.includes('english') &&
                              `${sanitizeBaani(transliteration)}`}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </>
          ) : (
            <RenderShabads sundarGutkaBaaniId={baaniId} />
          )}
        </div>
      </div>
    );
  }

  static filter = (q) => (i) =>
    q === '' ||
    SundarGutka.sanitize(i.transliteration)
      .toLowerCase()
      .includes(q.toLocaleLowerCase());

  static sanitize = (t) => t.replace(/\(n\)/gi, 'n');

  handleSearch = (e) => this.setState({ q: e.currentTarget.value });

  componentDidUpdate() {
    const pathname = window.location.pathname;
    const isSundarGutkaHome = pathname === ROUTES.SUNDAR_GUTKA;
    if (this._prevPathname && this._prevPathname !== pathname) {
      if (isSundarGutkaHome) {
        pageView(ROUTES.SUNDAR_GUTKA);
      }
      window.scrollTo(0, 0);
    }
    this._prevPathname = pathname;
  }

  componentDidMount() {
    this._prevPathname = window.location.pathname;
    if (window.location.pathname === ROUTES.SUNDAR_GUTKA) {
      pageView(ROUTES.SUNDAR_GUTKA);
    }

    fetch(process.env.BANIS_API_URL)
      .then((r) => r.json())
      .then((baanies) =>
        this.setState({
          baanies,
          currentBaaniId: baanies[0].ID,
        })
      );
  }
}

const mapStateToProps = ({ transliterationLanguages, sgBaaniLength }) => ({
  transliterationLanguages,
  sgBaaniLength,
});

const mapDispatchToProps = {
  setSgBaaniLength,
};

export default connect(mapStateToProps, mapDispatchToProps)(SundarGutka);
