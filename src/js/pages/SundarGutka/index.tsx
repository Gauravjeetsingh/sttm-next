import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import SmartBanner from '@/components/SmartBanner';

import { RenderShabads } from '@/components/RenderShabads';
import { SundarGutkaHeader } from './SundarGutkaHeader';
import { FolderGrid } from './FolderGrid';
import { setSgBaaniLength } from '@/features/actions';
import { pageView } from '@/util/analytics';
import { ROUTES } from '@/routes';
import { baaniNameToIdMapper } from './utils';
class SundarGutka extends React.PureComponent {
  static propTypes = {
    transliterationLanguages: PropTypes.array.isRequired,
  };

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

    //eg /sundar-gutka/japji-sahib, get japji-sahib from this
    const baaniIdOrName = pathname.split('/')[2];
    const baaniId = baanies
      ? baaniNameToIdMapper(baanies, baaniIdOrName)
      : baaniIdOrName;

    return (
      <div className="row" id="content-root">
        <SmartBanner key="sundarGutka" title={'Sundar Gutka'} />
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
              <FolderGrid />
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
