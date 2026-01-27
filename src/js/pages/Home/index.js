import React from 'react';
import PropTypes from 'prop-types';

import { EnhancedGurmukhiKeyboard } from '@/components/EnhancedGurmukhiKeyboard';
import SehajPaathLink from '@/components/SehajPaathLink';
import { BaaniLinks } from '@/components/BaaniLinks/';
import SearchForm from '@/components/SearchForm';
import Logo from '@/components/Icons/Logo';
import Autocomplete from '@/components/Autocomplete';
import ClearSearchButton from '@/components/ClearSearchButton';
import Reset from '@/components/Icons/Reset';
import GurmukhiKeyboardToggleButton from '@/components/GurmukhiKeyboardToggleButton';
import AutoDetectGurmukhiToggle from '@/components/AutoDetectGurmukhiToggle';
import { PrimaryButton, Search, SimpleSelect } from '@sikhi-ui/core';

import HomePageIcons from './HomePageIcons';
import {
  SOURCES,
  SEARCH_TYPES,
  TYPES,
  SOURCES_WITH_ANG,
  MAX_ANGS,
  SOURCE_WRITER_FILTER,
} from '../../constants';
import { toSearchURL, getShabadList, reformatSearchTypes } from '../../util';
import { pageView } from '../../util/analytics';
import { setModalOpen } from '@/features/actions';
import { connect } from 'react-redux';
import MicIcon from '@/components/Icons/MicIcon';
import Waveform from '@/components/Waveform';
import { GhostTabs } from '@sikhi-ui/components';
import { SearchBarWithVoice } from '@/components/SearchBarWithVoice';
import { AskKhalisAI } from '@/components/Modals';

const HOME_TABS = {
  SEARCH_GURBANI: 'search-gurbani',
  ASK_KHALIS_AI: 'ask-khalis-ai',
  AUTO_SEARCH: 'auto-search',
};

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
    activeTab: HOME_TABS.SEARCH_GURBANI,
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
    const { showDoodle, doodleData, isRecording, audioStream } = this.state;
    const { isHome } = this.props;
    return (
      <SearchForm>
        {({
          pattern,
          disabled,
          title,
          className,
          displayGurmukhiKeyboard,
          query,
          type,
          inputType,
          source,
          writer,
          writers,
          action,
          name,
          placeholder,
          isShowKeyboard,
          setGurmukhiKeyboardVisibilityAs,
          setQueryAs,
          isSourceChanged,
          isWriterChanged,
          handleKeyDown,
          handleSearchChange,
          handleSearchSourceChange,
          handleSubmit,
          handleSearchTypeChange,
          handleSearchWriterChange,
          handleReset,
          autoDetectGurmukhi,
          handleAutoDetectGurmukhiToggle,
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
                  <div className="flex justify-center align-center">
                    <div className="flex flex-direction-column">
                      <Logo
                        className="logo-long"
                        doodle={showDoodle ? doodleData : null}
                      />

                      <span className="new-text">
                        <b className="new-text-blue">NEW </b>
                        <span
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            this.props.setModalOpen('AskGurbaniBotQuestion');
                          }}
                        >
                          Get your questions answered by our AI Gurbani bot!{' '}
                          <u>Try it now.</u>
                        </span>
                      </span>
                    </div>
                  </div>

                  <GhostTabs
                    activeKey={this.state.activeTab}
                    onChange={(key) => this.setState({ activeTab: key })}
                    tabs={[
                      {
                        key: HOME_TABS.SEARCH_GURBANI,
                        label: 'Search Gurbani'
                      },
                      {
                        key: HOME_TABS.ASK_KHALIS_AI,
                        label: 'Ask Khalis AI'
                      },
                      {
                        key: HOME_TABS.AUTO_SEARCH,
                        label: 'Auto Search'
                      }
                    ]}
                  />

                  {this.state.activeTab === HOME_TABS.ASK_KHALIS_AI && (
                    <AskKhalisAI />
                  )}

                  {this.state.activeTab === HOME_TABS.SEARCH_GURBANI && (
                    <div className="search-container-wrapper">
                      <div
                        id="search-container"
                        className={displayGurmukhiKeyboard ? 'kb-active' : ''}
                      >
                        {isRecording ? (
                          <div className="waveform-container">
                            <Waveform
                              stream={audioStream}
                              isRecording={isRecording}
                              stopRecording={() => {
                                this.setState({
                                  isRecording: false,
                                  audioStream: null,
                                });
                              }}
                              width={200}
                              height={30}
                              barColor="#007bff"
                            />
                          </div>
                        ) : (
                          <input
                            autoFocus={true}
                            name={name}
                            id="search"
                            type={inputType}
                            autoCapitalize="none"
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            required="required"
                            value={query}
                            onKeyDown={handleKeyDown}
                            onChange={handleSearchChange}
                            className={className}
                            placeholder={placeholder}
                            title={title}
                            pattern={pattern}
                            min={name === 'ang' ? 1 : undefined}
                            max={name === 'ang' ? MAX_ANGS[source] : undefined}
                          />
                        )}
                        {!isRecording && query.length > 0 && (
                          <ClearSearchButton clickHandler={setQueryAs} />
                        )}
                        {type === SEARCH_TYPES.AUTO_DETECT && (
                          <AutoDetectGurmukhiToggle
                            isActive={autoDetectGurmukhi}
                            onToggle={handleAutoDetectGurmukhiToggle}
                          />
                        )}
                        {isShowKeyboard && (
                          <GurmukhiKeyboardToggleButton
                            clickHandler={setGurmukhiKeyboardVisibilityAs}
                            isVisible={displayGurmukhiKeyboard}
                          />
                        )}
                        <MicIcon
                          isRecording={isRecording}
                          onTranscriptionResult={(result) => {
                            if (type !== SEARCH_TYPES.FIRST_LETTERS_ANYWHERE) {
                              handleSearchTypeChange({
                                currentTarget: {
                                  value: SEARCH_TYPES.FIRST_LETTERS_ANYWHERE,
                                },
                              });
                            }
                            setQueryAs(result.unicode)();

                            setTimeout(() => {
                              if (this.searchButtonRef.current) {
                                this.searchButtonRef.current.click();
                              }
                            }, 100);
                          }}
                          onError={(error) => {
                            console.error('Transcription error:', error);
                          }}
                          onRecordingStateChange={this.handleRecordingStateChange}
                        />
                        <PrimaryButton
                          type="submit"
                          disabled={disabled}
                          ref={this.searchButtonRef}
                          position="right"
                        >
                          <Search />
                        </PrimaryButton>

                        {isShowKeyboard && (
                          <EnhancedGurmukhiKeyboard
                            value={query}
                            searchType={type}
                            active={displayGurmukhiKeyboard}
                            onKeyClick={(newValue) => {
                              setQueryAs(newValue)();
                            }}
                            onClose={setGurmukhiKeyboardVisibilityAs(false)}
                          />
                        )}
                      </div>

                    </div>
                  )}


                  <Autocomplete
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
                  />
                  <div className="search-options">
                    <div className="search-option">
                      <SimpleSelect
                        name="type"
                        id="search-type"
                        value={type}
                        onChange={handleSearchTypeChange}
                        options={reformatSearchTypes(TYPES).map(({ type: label, value }) => ({
                          value: String(value),
                          label,
                        }))}
                      />
                    </div>
                    {/* <div className="search-option">
                      <SimpleSelect
                        name="source"
                        value={
                          type === SEARCH_TYPES['ANG']
                            ? Object.keys(SOURCES_WITH_ANG).includes(source)
                              ? source
                              : 'G'
                            : source
                        }
                        className={isSourceChanged ? 'selected' : ''}
                        onChange={handleSearchSourceChange}
                        disabled={type === SEARCH_TYPES.ASK_A_QUESTION}
                        options={
                          type === SEARCH_TYPES['ANG']
                            ? Object.entries(SOURCES_WITH_ANG).map(([value, label]) => ({
                              value,
                              label,
                            }))
                            : Object.entries(SOURCES).map(([value, label]) => ({
                              value,
                              label,
                            }))
                        }
                      />
                    </div> */}
                    {/* <div className="search-option">
                      <SimpleSelect
                        name="writer"
                        value={writer}
                        className={isWriterChanged ? 'selected' : ''}
                        disabled={type === SEARCH_TYPES.ASK_A_QUESTION}
                        onChange={handleSearchWriterChange}
                        options={
                          writers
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
                            })) || []
                        }
                      />
                    </div> */}
                    <PrimaryButton
                      className="reset"
                      onClick={handleReset}
                      title="Reset"
                      variant='ghost'
                      aria-label="Reset"
                    >
                      <Reset />
                    </PrimaryButton>
                  </div>
                </form>
              </div>
              <SearchBarWithVoice
                values={{
                  query,
                  type: String(type),
                  source,
                  writer,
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
                  if (values.source !== source) {
                    handleSearchSourceChange({
                      currentTarget: { value: values.source },
                    });
                  }
                  if (values.writer !== writer) {
                    handleSearchWriterChange({
                      currentTarget: { value: values.writer },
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
                showLanguageToggle={true}
                keyboardHelpLink="/help#keyboard"
              />

              <div className="apps-container">
                <SehajPaathLink />
                <BaaniLinks />
                <HomePageIcons />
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
        )}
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
