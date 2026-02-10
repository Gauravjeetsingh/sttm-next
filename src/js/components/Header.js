import React from 'react';
import PropTypes from 'prop-types';
import {
  SOURCES,
  SEARCH_TYPES,
  TYPES,
  SOURCES_WITH_ANG,
  SOURCE_WRITER_FILTER,
  DEFAULT_SEARCH_SOURCE,
  DEFAULT_SEARCH_TYPE,
  DEFAULT_SEARCH_WRITER,
  LOCAL_STORAGE_KEY_FOR_SEARCH_SOURCE,
  LOCAL_STORAGE_KEY_FOR_SEARCH_TYPE,
  LOCAL_STORAGE_KEY_FOR_SEARCH_WRITER,
  LOCAL_STORAGE_KEY_FOR_AUTO_DETECT_GURMUKHI,
} from '../constants';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { Icon, SideLabeledButton, PrimaryButton, DoodleLogo } from '@sikhi-ui/core';

import SearchForm from './SearchForm';
import { SearchBarWithVoice } from '@/components/SearchBarWithVoice';
import { SearchAutocomplete } from '@/components/SearchAutocomplete';
import { toggleSettingsPanel, setSidebarOpen } from '@/features/actions';
import { useGetUser } from '@/hooks';

import {
  toSearchURL,
  getQueryParams,
  getShabadList,
  reformatSearchTypes,
  getNumberFromLocalStorage,
  getBooleanFromLocalStorage,
} from '@/util';


const ProfileButton = () => {
  const { user } = useGetUser();
  const handleClick = () => {
    if (user) {
      window.location.href = '/user/favourite-shabads';
    } else {
      window.location.href = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(window.location.origin)}`;
    }
  };

  return (
    <PrimaryButton
      variant="image"
      shape="circle"
      status={user ? 'green' : 'red'}
      onClick={handleClick}
      imageSrc='/assets/images/sttm_logo.png'
      imageAlt="Profile"
      aria-label={user ? `${user.firstname} ${user.lastname}` : 'Login'}
    />

  );
};

class Header extends React.PureComponent {
  static defaultProps = { isHome: false, location: { search: '' } };

  static propTypes = {
    defaultQuery: PropTypes.string,
    isHome: PropTypes.bool,
    isController: PropTypes.bool,
    isAng: PropTypes.bool,
    fullScreenMode: PropTypes.bool,
    location: PropTypes.shape({
      search: PropTypes.string,
    }),
    history: PropTypes.shape({ push: PropTypes.func }),
    toggleSettingsPanel: PropTypes.func,
    setSidebarOpen: PropTypes.func,
    isSidebarOpen: PropTypes.bool,
  };


  handleFormSubmit = (data) => {
    this.props.history.push(toSearchURL(data));
  };

  render() {
    const {
      props: {
        defaultQuery,
        isHome,
        isAng,
        fullScreenMode,
        isController,
      },
    } = this;

    if (fullScreenMode) {
      return null;
    }

    const {
      source: defaultSource = null,
      type: defaultType = isAng ? SEARCH_TYPES.ANG.toString() : null,
      writer: defaultWriter = DEFAULT_SEARCH_WRITER,
      autoDetectGurmukhi:
      defaultAutoDetectGurmukhi = getBooleanFromLocalStorage(
        LOCAL_STORAGE_KEY_FOR_AUTO_DETECT_GURMUKHI,
        false
      ),
    } = getQueryParams(location.search);

    const isAskGurbaniBotSearchType =
      Number(defaultType) === SEARCH_TYPES['ASK_A_QUESTION'];

    const key = `${defaultQuery}${defaultSource}${defaultType}${defaultWriter}`;

    const controllerHeader = (
      <div className="top-bar no-select" id="controller-bar">
        <div className="top-bar-wrapper row controller-header">
          <div className="top-bar-title">
            <Link id="sync-logo" to="/" aria-label="back to home" />
            <span className="logo-text">
              <span className="bolder">Bani</span> Controller
            </span>
          </div>
          <div className="responsive-menu">
            {/* <Menu isHome={true} /> */}
          </div>
        </div>
      </div>
    );

    if (isController) {
      return controllerHeader;
    }

    return (
      <div
        id="nav-bar"
        className={`top-bar no-select ${isHome ? 'top-bar-naked' : ''}`}
      >
        {/* <ControlsSettings {...this.props} /> */}
        <SearchForm
          key={key}
          defaultQuery={
            isAskGurbaniBotSearchType
              ? ''
              : defaultQuery && decodeURIComponent(defaultQuery)
          }
          defaultSource={
            isAskGurbaniBotSearchType
              ? localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SEARCH_SOURCE) ||
              DEFAULT_SEARCH_SOURCE
              : defaultSource
          }
          defaultType={
            isAskGurbaniBotSearchType
              ? getNumberFromLocalStorage(
                LOCAL_STORAGE_KEY_FOR_SEARCH_TYPE,
                DEFAULT_SEARCH_TYPE
              )
              : Number(defaultType)
          }
          defaultWriter={
            isAskGurbaniBotSearchType
              ? localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SEARCH_WRITER) ||
              DEFAULT_SEARCH_WRITER
              : Number(defaultWriter)
          }
          defaultAutoDetectGurmukhi={defaultAutoDetectGurmukhi}
          submitOnChangeOf={['type', 'source', 'writer']}
          onSubmit={this.handleFormSubmit}
        >
          {({
            query,
            type,
            source,
            writer,
            writers,
            placeholder,
            isShowKeyboard,
            setQueryAs,
            handleSearchSourceChange,
            handleSearchTypeChange,
            handleSearchWriterChange,
            handleSubmit,
            handleReset,
            autoDetectGurmukhi,
          }) => {
            const isSearchPageRoute = location.pathname.includes('search');

            return (
              <React.Fragment>
                <DoodleLogo height={48} width={150} />
                <div className="top-bar-menu">
                  <div id="responsive-menu">
                    <div className="top-bar-left">
                      {!isHome && (
                        <div className="header-search-wrapper">
                          <SearchBarWithVoice
                            className="header-search-bar"
                            plain
                            enableFilters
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
                          <SearchAutocomplete
                            isShowFullResults={
                              !isSearchPageRoute ||
                              (isSearchPageRoute &&
                                decodeURI(defaultQuery) !== query)
                            }
                            getSuggestions={getShabadList}
                            searchOptions={{
                              type: parseInt(type),
                              source,
                              writer,
                              isGurmukhi:
                                parseInt(type) ===
                                SEARCH_TYPES.AUTO_DETECT &&
                                autoDetectGurmukhi,
                            }}
                            value={query}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          }}
        </SearchForm>
        <PrimaryButton
          variant="ghost"
          shape="circle"
          aria-label="Notifications"
          className="header-notification-btn"
        >
          <Icon name="notification" size={20} />
        </PrimaryButton>
        <ProfileButton />
        <SideLabeledButton
          className="header-menu-btn"
          label="Menu"
          icon={<Icon name="menu" size={20} />}
          direction="right"
          variant='filled'
          onClick={() => this.props.setSidebarOpen(!this.props.isSidebarOpen)}
        />
      </div>
    );
  }
}

const mapStateToProps = ({ isSidebarOpen }) => ({ isSidebarOpen });

const mapDispatchToProps = {
  toggleSettingsPanel,
  setSidebarOpen,
};

export default connect(mapStateToProps, mapDispatchToProps)(Header);
