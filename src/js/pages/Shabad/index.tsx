import React, { useEffect, useState } from 'react';
import { buildApiUrl } from '@sttm/banidb';
import { useSelector } from 'react-redux';

import PageLoader from '../PageLoader';
import { pageView } from '../../util/analytics';
import ShabadContent from '../../components/ShabadContent';
import Banner from '../../components/Banner/Banner';
import ListOfShabads from '../../components/ShabadContent/ListOfShabads';
import { toShabadURL, isKeyExists } from '../../util';
import { SEARCH_TYPES } from '../../constants';
import { useShabadContext } from '@/hooks';
import ShabadSkeleton from './ShabadSkeleton';

interface Props {
  random: boolean;
  highlight: string | number;
  id: string;
  isVisraam?: boolean;
  isLarivaarAssist?: boolean;
  q?: string;
  type?: string;
  navArrows?: {
    hasPrevious: boolean;
    hasNext: boolean;
    onPrevious: () => void;
    onNext: () => void;
    previousLabel?: string;
    nextLabel?: string;
  };
}

interface StoreSliceState {
  visraams: boolean;
  larivaarAssist: boolean;
}

const Shabad = (props: Props) => {
  const state = useSelector<StoreSliceState>((state: any) => ({
    isVisraam: state.visraams,
    isLarivaarAssist: state.larivaarAssist,
  }));

  const {
    setRephrasedTranslation,
    setRephrasedTranslationLoading,
    isRephrasedTranslationLoading,
  } = useShabadContext();
  const isFromAskQuestion =
    !!props.type && parseInt(props.type as string, 10) === SEARCH_TYPES.ASK_A_QUESTION;
  const [isHideBanner, setIsHideBanner] = useState<boolean>(false);

  useEffect(() => {
    if (props.random) {
      pageView('/shabad?random');
    } else {
      pageView(
        toShabadURL({
          shabad: {
            shabadId: `${props.id}`,
            verseId: props?.highlight?.toString(),
          },
          q: props.q || '',
          type: props.type,
          source: undefined,
        })
      );
    }
  }, [props.random]);

  useEffect(() => {
    const hasQuery = props.q && props.q.trim() !== '';

    if (isFromAskQuestion && hasQuery) {
      const processedQuery = (props.q as string).replace(/[^a-zA-Z0-9 ]/g, '');
      const semanticApi = `${process.env.GURBANIBOT_URL}rephrase/?query=${processedQuery}&shabad_id=${props.id}&verse_id=${props.highlight}`;

      setRephrasedTranslation(null);
      setRephrasedTranslationLoading(true);
      fetch(semanticApi)
        .then((response) => response.json())
        .then((semanticData: any) => {
          const answer = semanticData.rephrased_translation || '';
          if (answer) {
            setRephrasedTranslation({
              question: props.q as string,
              answer: answer,
              verse: semanticData.verse,
            });
          }
        })
        .catch((err) => {
          console.error('Failed to fetch rephrased translation:', err.message);
        })
        .finally(() => {
          setRephrasedTranslationLoading(false);
        });
    }
  }, [props.type, props.q, props.id]);

  const url = buildApiUrl(
    props.random
      ? { random: props.random, API_URL: process.env.API_URL }
      : { random: props.random, id: props.id as unknown as number, API_URL: process.env.API_URL }
  );
  const shabadCount = props.id.split(',').filter((id) => id.trim()).length || 1;

  return (
    <PageLoader url={url}>
      {({ data, loading }: { data: any; loading: boolean }) =>
        loading || (isFromAskQuestion && isRephrasedTranslationLoading) ? (
          <ShabadSkeleton shabadCount={shabadCount} />
        ) : (
          <>
            {state.isVisraam && state.isLarivaarAssist && !isHideBanner && (
              <div className="banner-floating">
                <Banner
                  banner={{
                    type: '2',
                    message: `Larivaar Assist & Vishraams: Larivaar Assist will be displayed using different colors for words and the vishraams will be
                  shown by orange and red flashing icons between words to guide you when to pause.`,
                  }}
                  onCrossIconClick={() => setIsHideBanner(true)}
                />
              </div>
            )}
            {isKeyExists(data, 'shabadIds') ? (
              <ListOfShabads
                type="shabad"
                shabads={data.shabads}
                highlights={props.highlight}
              />
            ) : (
              <ShabadContent
                random={props.random}
                type="shabad"
                highlight={props.highlight}
                info={data.shabadInfo}
                gurbani={data.verses}
                nav={data.navigation}
                hideAddButton={false}
                navArrows={props.navArrows}
              />
            )}
          </>
        )
      }
    </PageLoader>
  );
};

export default Shabad;
