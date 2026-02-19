import React from 'react';
import PropTypes from 'prop-types';

import SearchForm from '@/components/SearchForm';
import SearchBarGroup from '@/components/SearchBarGroup';
import { Shortcuts } from './Shortcuts';
import { SEARCH_TYPES } from '../../constants';
import { toSearchURL } from '../../util';
import { pageView } from '../../util/analytics';
import { setModalOpen } from '@/features/actions';
import { connect } from 'react-redux';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel, DoodleLogo } from '@sikhi-ui/components';
import { AskKhalisAI } from '@/components/Modals';

/**
 *
 *
 * @export
 * @class Home
 * @extends {React.PureComponent}
 */
class Home extends React.PureComponent {
  static propTypes = {
    history: PropTypes.shape({ push: PropTypes.func }),
    isHome: PropTypes.bool,
    setModalOpen: PropTypes.func.isRequired,
  };
  static defaultProps = {
    isHome: false,
  };

  state = {
    showDoodle: false,
    doodleData: null,
    isRecording: false,
    audioStream: null,
  };

  searchButtonRef = React.createRef();

  fetchDoodle = () => {
    fetch(`${process.env.DOODLE_URL}`)
      .then((r) => r.json())
      .then(
        (data) => {
          if (data.rows.length) {
            this.setState({ showDoodle: true, doodleData: data.rows[0] });
          }
        },
        (error) => {
          console.log(error);
          this.setState({ showDoodle: false, doodleData: null });
        }
      );
  };

  onSubmit =
    ({ handleSubmit, autoDetectGurmukhi, ...data }) =>
      (e) => {
        e.preventDefault();
        handleSubmit();

        // Remove the last space in from the searched query.
        const isNotAngSearch = SEARCH_TYPES[data.type] !== SEARCH_TYPES.ANG;
        if (isNotAngSearch) {
          data.query = data.query.trim();
        }
        const searchParams = { ...data, autoDetectGurmukhi };
        if (data.type === SEARCH_TYPES.AUTO_DETECT && autoDetectGurmukhi) {
          searchParams.autoDetectGurmukhi = true;
        }

        this.props.history.push(toSearchURL(searchParams));
      };

  handleRecordingStateChange = (isRecording, stream) => {
    this.setState({
      isRecording,
      audioStream: stream,
    });
  };

  render() {
    const { showDoodle, doodleData } = this.state;
    return (
      <SearchForm>
        {({
          query,
          type,
          source,
          writer,
          writers,
          raag,
          raags,
          action,
          placeholder,
          isShowKeyboard,
          setQueryAs,
          handleSearchSourceChange,
          handleSubmit,
          handleSearchTypeChange,
          handleSearchWriterChange,
          handleSearchRaagChange,
          handleReset,
          autoDetectGurmukhi,
        }) => (
          <>
            <div className="row" id="content-root">
              <div
                className={
                  showDoodle ? 'search-page doodle-logo-page' : 'search-page'
                }
              >
                <form
                  className="search-form"
                  action={action}
                  onSubmit={this.onSubmit({
                    handleSubmit,
                    query,
                    type,
                    source,
                    writer,
                    raag,
                    autoDetectGurmukhi,
                  })}
                >

                  <DoodleLogo className="logo-long" />

                  <FatehTabs
                    className='search-bar-container'
                    defaultIndex={0}
                  >
                    <FatehTabList>
                      <FatehTab>Search Gurbani</FatehTab>
                      <FatehTab>Ask Khalis AI</FatehTab>
                    </FatehTabList>

                    <FatehTabPanel>
                      <SearchBarGroup
                        {...{
                          query,
                          type,
                          source,
                          writer,
                          writers,
                          raag,
                          raags,
                          placeholder,
                          isShowKeyboard,
                          setQueryAs,
                          handleSearchSourceChange,
                          handleSearchTypeChange,
                          handleSearchWriterChange,
                          handleSearchRaagChange,
                          handleSubmit,
                          handleReset,
                          autoDetectGurmukhi,
                        }}
                        history={this.props.history}
                        className="search-bar-with-voice"
                        isShowFullResults
                      />
                    </FatehTabPanel>

                    <FatehTabPanel>
                      <AskKhalisAI className='search-bar-with-voice' />
                    </FatehTabPanel>
                  </FatehTabs>
                </form>
              </div>

              <div className='apps-container'>
                <Shortcuts />
              </div>

              {showDoodle && (
                <a
                  href={doodleData['SourceLink']}
                  target="_blank"
                  rel="noreferrer"
                >
                  <p className="doodle-credit">
                    Special thanks to {doodleData['SourceText']}
                  </p>
                </a>
              )}
            </div>
          </>
        )
        }
      </SearchForm>
    );
  }

  componentDidMount() {
    pageView('/');
    this.fetchDoodle();
  }
}

const mapStateToProps = () => ({});

const mapDispatchToProps = {
  setModalOpen,
};

export default connect(mapStateToProps, mapDispatchToProps)(Home);
