import React, { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toggleShabadAudioPlayer } from '@/features/actions';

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
import { useShabadAudio } from '@/hooks';
import ShabadAudioPlayer from './ShabadAudioPlayer';
import HukamnamaMeta from './HukamnamaMeta';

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
  const dispatch = useDispatch();
  const { isShabadPlayable, shabadURL } = useShabadAudio(type, info);

  const wrapperRef = React.useRef<HTMLDivElement>(null);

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
          <HukamnamaMeta
            currentDate={nav.current}
            shabadId={info.shabadId}
            todayDate={todayDate}
            onDateChange={goToParticularHukamnama}
          />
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
          <ShabadAudioPlayer
            src={shabadURL}
            title={
              isHukamnama
                ? hukamnamaDate.toDateString() === todayDate.toDateString()
                  ? `Listen to Today's Hukamnama`
                  : `Listen to Hukamnama`
                : 'Shabad player'
            }
            footerText={!isHukamnama ? 'Courtesy: Baru Sahib' : undefined}
            onClose={() => dispatch(toggleShabadAudioPlayer())}
          />
        </div>
      )}
    </div>
  );
};

export default Meta;
