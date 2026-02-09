import React from 'react';
import PropTypes from 'prop-types';

import SearchForm from '@/components/SearchForm';
import { SearchAutocomplete } from '@/components/SearchAutocomplete';
import { Shortcuts } from './Shortcuts';
import {
  SOURCES,
  SEARCH_TYPES,
  TYPES,
  SOURCES_WITH_ANG,
  SOURCE_WRITER_FILTER,
} from '../../constants';
import { toSearchURL, getShabadList, reformatSearchTypes } from '../../util';
import { pageView } from '../../util/analytics';
import { setModalOpen } from '@/features/actions';
import { connect } from 'react-redux';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel, DoodleLogo } from '@sikhi-ui/components';
import { SearchBarWithVoice } from '@/components/SearchBarWithVoice';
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
    const { isHome } = this.props;
    return (
      <SearchForm>
        {({
          query,
          type,
          source,
          writer,
          writers,
          action,
          placeholder,
          isShowKeyboard,
          setQueryAs,
          handleSearchSourceChange,
          handleSubmit,
          handleSearchTypeChange,
          handleSearchWriterChange,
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
                      <SearchBarWithVoice
                        className='search-bar-with-voice'
                        values={{
                          query,
                          type: String(type),
                          source: String(source),
                          writer: String(writer),
                        }}
                        filters={{
                          type: reformatSearchTypes(TYPES).map(({ type: label, value }) => ({
                            value: String(value),
                            label,
                          })),
                          source: Object.entries(
                            type === SEARCH_TYPES['ANG'] ? SOURCES_WITH_ANG : SOURCES
                          ).map(([value, label]) => ({ value, label })),
                          writer: writers
                            ?.filter((e) =>
                              source === 'G' || source === 'A'
                                ? !SOURCE_WRITER_FILTER[source].includes(e.writerID)
                                : source !== 'all'
                                  ? SOURCE_WRITER_FILTER[source].includes(e.writerID)
                                  : true
                            )
                            .map((w) => ({
                              value: String(w.writerID),
                              label: w.writerEnglish,
                            })) || [],
                        }}
                        placeholder={placeholder}
                        onChange={(values) => {
                          if (values.query !== query) {
                            setQueryAs(values.query || '')();
                          }
                          if (values.type !== String(type)) {
                            handleSearchTypeChange({
                              currentTarget: { value: values.type },
                            });
                          }
                          if (values.source !== String(source)) {
                            handleSearchSourceChange({
                              target: { value: values.source },
                            });
                          }
                          if (values.writer !== String(writer)) {
                            handleSearchWriterChange({
                              target: { value: values.writer },
                            });
                          }
                        }}
                        onSearch={() => {
                          handleSubmit();
                          this.props.history.push(toSearchURL({
                            query: query.trim(),
                            type,
                            source,
                            writer,
                            autoDetectGurmukhi,
                          }));
                        }}
                        onTranscriptionResult={(result) => {
                          if (type !== SEARCH_TYPES.FIRST_LETTERS_ANYWHERE) {
                            handleSearchTypeChange({
                              currentTarget: { value: SEARCH_TYPES.FIRST_LETTERS_ANYWHERE },
                            });
                          }
                          setQueryAs(result.unicode)();
                        }}
                        onTranscriptionError={(error) => {
                          console.error('Transcription error:', error);
                        }}
                        enableKeyboard={isShowKeyboard}
                        showMatras={type === SEARCH_TYPES.GURMUKHI_WORD}
                        showLanguageToggle={type === SEARCH_TYPES.AUTO_DETECT}
                        keyboardHelpLink="/help#keyboard"
                        onReset={handleReset}
                      />
                      {/* <Autocomplete
                        isShowFullResults
                        getSuggestions={getShabadList}
                        searchOptions={{
                          type,
                          source,
                          writer,
                          isGurmukhi:
                            type === SEARCH_TYPES.AUTO_DETECT && autoDetectGurmukhi,
                        }}
                        value={query}
                        isHome={isHome}
                      /> */}
                      <SearchAutocomplete
                        isShowFullResults
                        getSuggestions={getShabadList}
                        searchOptions={{
                          type,
                          source,
                          writer,
                          isGurmukhi:
                            type === SEARCH_TYPES.AUTO_DETECT && autoDetectGurmukhi,
                        }}
                        value={query}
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
