import React, { createRef } from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import DatePicker from 'react-date-picker';
import AudioPlayer from 'react-h5-audio-player';

import CalendarIcon from './Icons/CalendarIcon';
import ForwardIcon from './Icons/ForwardIcon';
import HeadphonesIcon from './Icons/HeadphonesIcon';
import TimesIcon from './Icons/Times';

import {
  toAngURL,
  toNavURL,
  getSourceId,
  getWriter,
  getRaag,
  checkAPIHealth,
  getShabadAudioUrl,
} from '@/util';
import {
  TEXTS,
  FIRST_HUKAMNAMA_DATE,
  HUKAMNAMA_AUDIO_URL,
} from '@/constants';
import PlayerViewButton from './PlayerViewButton';
import PlayerCloseButton from './PlayerCloseButton';

type ShabadContentType = 'shabad' | 'ang' | 'hukamnama' | 'sync';

interface NavInfo {
  current?: number | string;
  previous?: number | string;
  next?: number | string;
}

interface MetaProps {
  history: { push: (path: string) => void };
  type: ShabadContentType;
  info: any;
  translationLanguages: string[];
  transliterationLanguages: string[];
  isUnicode: boolean;
  nav: NavInfo;
  isArrowsHidden?: boolean;
  showPinSettings?: boolean;
  showShabadAudioPlayer?: boolean;
}

interface MetaState {
  audioPlayer: any;
  isHukamnamaAudioPlayerVisible: boolean;
  shabadURL: string;
  isShabadPlayable: boolean;
  isCalendarOpen?: boolean;
}

class Meta extends React.PureComponent<MetaProps, MetaState> {
  static defaultProps = {
    nav: {},
  };

  audioPlayerRef = createRef<any>();
  audioPlayerIconRef = createRef<HTMLDivElement>();
  wrapperRef = createRef<HTMLDivElement>();

  constructor(props: MetaProps) {
    super(props);
    this.state = {
      audioPlayer: null,
      isHukamnamaAudioPlayerVisible: true,
      shabadURL: '',
      isShabadPlayable: false,
    };
  }

  setShabadURL = (url: string) => {
    this.setState((previousState) => ({
      ...previousState,
      shabadURL: url,
    }));
  };

  setHukamnamaAudioPlayerVisibility = (e: React.MouseEvent) => {
    e.preventDefault();
    const audioPlayer = this.audioPlayerRef.current?.audio?.current;

    this.setState((previousState) => {
      const isAudioPlayerState = !previousState.isHukamnamaAudioPlayerVisible;
      if (!isAudioPlayerState && audioPlayer) {
        audioPlayer.pause();
      }

      return {
        ...previousState,
        isHukamnamaAudioPlayerVisible: !previousState.isHukamnamaAudioPlayerVisible,
      };
    });
  };

  removeAudioPlayer = (e: React.MouseEvent) => {
    return this.setHukamnamaAudioPlayerVisibility(e);
  };

  async componentDidMount() {
    if (this.props.type === 'shabad') {
      const healthy = await checkAPIHealth();
      if (healthy) {
        const audioUrl = await getShabadAudioUrl(this.props.info);
        this.setShabadURL(audioUrl);
      }
    }
  }

  goToParticularHukamnama = (date: Date) => {
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const day = date.getDate();

    const hukamnamaDate = `${year}/${month}/${day}`;
    const link = toNavURL(this.props);
    this.props.history.push(link + hukamnamaDate);
  };

  goToNextAng = () => {
    const link = toNavURL(this.props);
    this.props.history.push(link + this.props.nav.next);
  };

  render() {
    const {
      type,
      info,
      nav,
      showPinSettings,
      showShabadAudioPlayer,
    } = this.props;
    const isHukamnama = type === 'hukamnama';
    const todayDate = new Date(new Date().toDateString());
    const hukamnamaDate = new Date(nav.current as string);
    const maximumHukamnamaDate = new Date(todayDate);
    const hasAudioPlayer = isHukamnama;
    const isShabadPlayable = !!this.state.shabadURL;

    return (
      <div ref={this.wrapperRef} id="metadata" className={`metadata-${type}`}>
        <div className="meta">
          {isHukamnama && (
            <>
              <div className="meta-hukamnama">
                <div className="meta-hukamnama-left">
                  <div className="meta-hukamnama-left-row">
                    <DatePicker
                      isOpen={this.state.isCalendarOpen}
                      clearIcon={null}
                      onCalendarClose={() => {
                        this.setState(() => ({ isCalendarOpen: false }));
                      }}
                      onCalendarOpen={() => {
                        this.setState(() => ({ isCalendarOpen: true }));
                      }}
                      onChange={this.goToParticularHukamnama}
                      value={hukamnamaDate}
                      maxDate={maximumHukamnamaDate}
                      minDate={new Date(FIRST_HUKAMNAMA_DATE)}
                      calendarIcon={<CalendarIcon width={20} />}
                      calendarAriaLabel="date picker"
                    />
                    <a
                      className="hukam-text-link"
                      onClick={
                        this.state.isCalendarOpen
                          ? undefined
                          : (e: React.MouseEvent) => {
                            e.preventDefault();
                            this.setState(() => ({
                              isCalendarOpen: true,
                            }));
                          }
                      }
                    >
                      <span title="Past Hukamnamas">Archive</span>
                    </a>
                  </div>
                  <div className="meta-hukamnama-left-gotoshabad">
                    <Link
                      className="hukamnama-right-link"
                      href={`/shabad?id=${info.shabadId}`}
                    >
                      <ForwardIcon />
                      {TEXTS.GO_TO_SHABAD}
                    </Link>
                  </div>
                </div>
                <h4>
                  {TEXTS.HUKAMNAMA_HEADING}, <span>{nav.current}</span>
                </h4>
                <div
                  ref={this.audioPlayerIconRef}
                  role="button"
                  className="meta-hukamnama-right"
                  onClick={this.setHukamnamaAudioPlayerVisibility}
                >
                  <span className="hukamnama-right-headphonesIcon">
                    <HeadphonesIcon />
                    <a title="Listen to Today's Hukamnama">{`Today's Hukamnama`}</a>
                  </span>
                </div>
              </div>
            </>
          )}
          <p className="meta-info">
            {'In '}
            <Link href={toAngURL({ ang: 1, source: getSourceId(info) })}>
              {info.source.english}
            </Link>
            {getRaag(info) &&
              getRaag(info)['english'] &&
              getRaag(info)['english'] !== 'null' && (
                <>{', '}{getRaag(info)['english']}</>
              )}
            {info.source.pageNo !== null && (
              <>
                {' on '}
                <Link
                  href={toAngURL({
                    ang: info.source.pageNo,
                    source: getSourceId(info),
                  })}
                >
                  {getSourceId(info) == 'G' ? 'Ang' : 'Pannaa'}
                  {': '}
                  {info.source.pageNo}
                </Link>
              </>
            )}
            {getWriter(info) && getWriter(info)['english'] && (
              <>{', authored by '}<strong>{getWriter(info)['english']}</strong></>
            )}
          </p>
          {isShabadPlayable && (
            <div
              ref={this.audioPlayerIconRef}
              role="button"
              className="meta-hukamnama-right"
            >
              <PlayerViewButton />
            </div>
          )}
        </div>

        {hasAudioPlayer && (
          <div
            className={`hukamnama-audio ${this.state.isHukamnamaAudioPlayerVisible
              ? 'hukamnama-audio--shown'
              : 'hukamnama-audio--hidden'
              } ${showPinSettings ? 'hukamnama-audio--pin-settings' : ''}`}
          >
            <AudioPlayer
              ref={this.audioPlayerRef}
              src={HUKAMNAMA_AUDIO_URL}
              customAdditionalControls={[]}
              customVolumeControls={[]}
              header={
                <div>
                  <h3 className="hukamnama-player-title">{`Listen to Today's Hukamnama`}</h3>
                  <span className="hukamnama-player-close-icon">
                    <TimesIcon onClick={this.removeAudioPlayer} />
                  </span>
                </div>
              }
            />
          </div>
        )}

        {isShabadPlayable && showShabadAudioPlayer && (
          <div
            className={`hukamnama-audio ${this.state.isHukamnamaAudioPlayerVisible && isShabadPlayable
              ? 'hukamnama-audio--shown'
              : 'hukamnama-audio--hidden'
              } ${showPinSettings ? 'hukamnama-audio--pin-settings' : ''}`}
          >
            <AudioPlayer
              ref={this.audioPlayerRef}
              src={this.state.shabadURL}
              customAdditionalControls={[]}
              customVolumeControls={[]}
              header={
                <div>
                  <h3 className="shabad-player-title">Shabad player</h3>
                  <PlayerCloseButton />
                </div>
              }
              footer={
                <div>
                  <h4 className="shabad-player-footer">Courtesy: Baru Sahib</h4>
                </div>
              }
            />
          </div>
        )}
      </div>
    );
  }
}

const mapStateToProps = (state: any) => ({
  showShabadAudioPlayer: state.showShabadAudioPlayer,
});

const MetaWithRouter = (props: Omit<MetaProps, 'history'>) => {
  const router = useRouter();
  return <Meta {...props} history={router} />;
};

export default connect(mapStateToProps)(MetaWithRouter);
