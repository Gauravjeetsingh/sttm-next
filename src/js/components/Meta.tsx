import React, { useRef, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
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
} from '@/util';
import {
  TEXTS,
  FIRST_HUKAMNAMA_DATE,
  HUKAMNAMA_AUDIO_URL,
} from '@/constants';
import { useShabadAudio } from '@/hooks';
import PlayerCloseButton from './PlayerCloseButton';

type ShabadContentType = 'shabad' | 'ang' | 'hukamnama' | 'sync';

interface NavInfo {
  current?: number | string;
  previous?: number | string;
  next?: number | string;
}

interface MetaProps {
  type: ShabadContentType;
  info: any;
  translationLanguages: string[];
  transliterationLanguages: string[];
  isUnicode: boolean;
  nav?: NavInfo;
  isArrowsHidden?: boolean;
  showPinSettings?: boolean;
}

const Meta: React.FC<MetaProps> = ({
  type,
  info,
  nav = {},
  showPinSettings,
}) => {
  const router = useRouter();
  const showShabadAudioPlayer = useSelector((state: any) => state.showShabadAudioPlayer);
  const { isShabadPlayable, shabadURL } = useShabadAudio(type, info);

  const audioPlayerRef = useRef<any>(null);
  const audioPlayerIconRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [isHukamnamaAudioPlayerVisible, setIsHukamnamaAudioPlayerVisible] = useState(true);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const isHukamnama = type === 'hukamnama';
  const hasAudioPlayer = isHukamnama;

  const toggleHukamnamaAudioPlayer = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const audioPlayer = audioPlayerRef.current?.audio?.current;

    setIsHukamnamaAudioPlayerVisible((prev) => {
      const next = !prev;
      if (!next && audioPlayer) {
        audioPlayer.pause();
      }
      return next;
    });
  }, []);

  const goToParticularHukamnama = useCallback((date: Date) => {
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const day = date.getDate();
    const hukamnamaDate = `${year}/${month}/${day}`;
    const link = toNavURL({ type, info });
    router.push(link + hukamnamaDate);
  }, [type, info, router]);

  const todayDate = new Date(new Date().toDateString());
  const hukamnamaDate = new Date(nav.current as string);
  const maximumHukamnamaDate = new Date(todayDate);

  return (
    <div ref={wrapperRef} id="metadata" className={`metadata-${type}`}>
      <div className="meta">
        {isHukamnama && (
          <>
            <div className="meta-hukamnama">
              <div className="meta-hukamnama-left">
                <div className="meta-hukamnama-left-row">
                  <DatePicker
                    isOpen={isCalendarOpen}
                    clearIcon={null}
                    onCalendarClose={() => setIsCalendarOpen(false)}
                    onCalendarOpen={() => setIsCalendarOpen(true)}
                    onChange={goToParticularHukamnama}
                    value={hukamnamaDate}
                    maxDate={maximumHukamnamaDate}
                    minDate={new Date(FIRST_HUKAMNAMA_DATE)}
                    calendarIcon={<CalendarIcon width={20} />}
                    calendarAriaLabel="date picker"
                  />
                  <a
                    className="hukam-text-link"
                    onClick={
                      isCalendarOpen
                        ? undefined
                        : (e: React.MouseEvent) => {
                          e.preventDefault();
                          setIsCalendarOpen(true);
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
                ref={audioPlayerIconRef}
                role="button"
                className="meta-hukamnama-right"
                onClick={toggleHukamnamaAudioPlayer}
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
      </div>

      {hasAudioPlayer && (
        <div
          className={`hukamnama-audio ${isHukamnamaAudioPlayerVisible
            ? 'hukamnama-audio--shown'
            : 'hukamnama-audio--hidden'
            } ${showPinSettings ? 'hukamnama-audio--pin-settings' : ''}`}
        >
          <AudioPlayer
            ref={audioPlayerRef}
            src={HUKAMNAMA_AUDIO_URL}
            customAdditionalControls={[]}
            customVolumeControls={[]}
            header={
              <div>
                <h3 className="hukamnama-player-title">{`Listen to Today's Hukamnama`}</h3>
                <span className="hukamnama-player-close-icon">
                  <TimesIcon onClick={toggleHukamnamaAudioPlayer} />
                </span>
              </div>
            }
          />
        </div>
      )}

      {isShabadPlayable && showShabadAudioPlayer && (
        <div
          className={`hukamnama-audio ${isHukamnamaAudioPlayerVisible && isShabadPlayable
            ? 'hukamnama-audio--shown'
            : 'hukamnama-audio--hidden'
            } ${showPinSettings ? 'hukamnama-audio--pin-settings' : ''}`}
        >
          <AudioPlayer
            ref={audioPlayerRef}
            src={shabadURL}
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
};

export default Meta;
