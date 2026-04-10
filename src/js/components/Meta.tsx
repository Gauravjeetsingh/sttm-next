import React, { useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AudioPlayer from 'react-h5-audio-player';
import { PrimaryButton, Icon } from '@sikhi-ui/core';

import {
  toAngURL,
  toNavURL,
  toSearchURL,
  getSourceId,
  getWriter,
  getWriterId,
  getRaag,
  clickEvent,
  ACTIONS,
} from '@/util';
import {
  TEXTS,
  FIRST_HUKAMNAMA_DATE,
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

const formatDateForInput = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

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
  const wrapperRef = useRef<HTMLDivElement>(null);

  const isHukamnama = type === 'hukamnama';

  const goToParticularHukamnama = useCallback((dateStr: string) => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return;
    clickEvent({ action: ACTIONS.HUKAMNAMA_DATE_CHANGED, label: dateStr });
    const hukamnamaDate = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
    const link = toNavURL({ type, info });
    router.push(link + hukamnamaDate);
  }, [type, info, router]);

  const todayDate = new Date(new Date().toDateString());
  const hukamnamaDate = new Date(nav.current as string);

  return (
    <div ref={wrapperRef} id="metadata" className={`metadata-${type}`}>
      <div className="meta">
        {isHukamnama && (
          <div className="meta-hukamnama">
            <div className="meta-hukamnama__header">
              <Icon name="hukamnama" className="sui-icon--base" />
              <h4 className="meta-hukamnama__title">
                {TEXTS.HUKAMNAMA_HEADING}
              </h4>
              <span className="meta-hukamnama__date">{nav.current}</span>
            </div>
            <div className="meta-hukamnama__actions">
              <input
                type="date"
                className="meta-hukamnama__date-input"
                value={!isNaN(hukamnamaDate.getTime()) ? formatDateForInput(hukamnamaDate) : ''}
                min={FIRST_HUKAMNAMA_DATE}
                max={formatDateForInput(todayDate)}
                onChange={(e) => goToParticularHukamnama(e.target.value)}
                aria-label="Select hukamnama date"
              />
              <Link href={`/shabad?id=${info.shabadId}`}>
                <PrimaryButton variant="outline" size="xs">
                  <Icon name="arrow-right" className="sui-icon--sm" />
                  {TEXTS.GO_TO_SHABAD}
                </PrimaryButton>
              </Link>
            </div>
          </div>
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
            <>{', authored by '}
              <Link
                href={toSearchURL({ query: '', type: 0, source: 'all', writer: String(getWriterId(info)) })}
                className="meta__writer-link"
              >
                {getWriter(info)['english']}
              </Link>
            </>
          )}
        </p>
      </div>

      {isShabadPlayable && showShabadAudioPlayer && (
        <div
          className={`hukamnama-audio hukamnama-audio--shown ${showPinSettings ? 'hukamnama-audio--pin-settings' : ''}`}
        >
          <AudioPlayer
            ref={audioPlayerRef}
            src={shabadURL}
            customAdditionalControls={[]}
            customVolumeControls={[]}
            header={
              <div>
                <h3 className="hukamnama-player-title">
                  {isHukamnama
                    ? (hukamnamaDate.toDateString() === todayDate.toDateString()
                      ? `Listen to Today's Hukamnama`
                      : `Listen to Hukamnama`)
                    : 'Shabad player'}
                </h3>
                <PlayerCloseButton />
              </div>
            }
            footer={
              !isHukamnama ? (
                <div>
                  <h4 className="shabad-player-footer">Courtesy: Baru Sahib</h4>
                </div>
              ) : undefined
            }
          />
        </div>
      )}
    </div>
  );
};

export default Meta;
