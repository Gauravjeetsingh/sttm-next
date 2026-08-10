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
import { useKhalisAiTurn, KhalisAiTurnState } from '@/hooks/use-khalis-ai-turn';
import ShabadSkeleton from './ShabadSkeleton';

// Human label for the temporary progress line shown while a Khalis AI turn runs.
const AI_STAGE_LABELS: Record<string, string> = {
  searching: 'Searching Gurbani…',
  selecting_sources: 'Selecting shabads…',
  generating: 'Writing an answer…',
  rewriting: 'Refining the answer…',
  validating: 'Checking the answer…',
  checking_safety: 'Reviewing…',
  auditing: 'Finishing up…',
};

function aiProgressLabel(turn: KhalisAiTurnState): string {
  return (turn.stage && AI_STAGE_LABELS[turn.stage]) || 'Asking Khalis AI…';
}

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
  const state = useSelector((s: StoreSliceState) => ({
    isVisraam: s.visraams,
    isLarivaarAssist: s.larivaarAssist,
  }));

  const {
    setRephrasedTranslation,
    setRephrasedTranslationLoading,
    isRephrasedTranslationLoading,
    setAiTurn,
  } = useShabadContext();
  const isFromAskQuestion =
    !!props.type && parseInt(props.type as string, 10) === SEARCH_TYPES.ASK_A_QUESTION;
  const [isHideBanner, setIsHideBanner] = useState<boolean>(false);

  // Ask mode: run one Khalis AI turn for the question. It resolves the primary
  // shabad + a grounded answer; the side panel reads its related shabads.
  const askQuestion = isFromAskQuestion ? props.q ?? null : null;
  const aiTurn = useKhalisAiTurn(askQuestion);

  // Share the turn with the side panel and drive the existing answer-card UI
  // (rephrasedTranslation) from it.
  useEffect(() => {
    if (!isFromAskQuestion) {
      setAiTurn(null);
      return;
    }
    setAiTurn(aiTurn);
    setRephrasedTranslationLoading(aiTurn.status === 'loading');
    if (aiTurn.answer) {
      setRephrasedTranslation({
        question: props.q ?? '',
        answer: aiTurn.answer,
        verse: null,
      });
    }
  }, [
    aiTurn,
    isFromAskQuestion,
    props.q,
    setAiTurn,
    setRephrasedTranslation,
    setRephrasedTranslationLoading,
  ]);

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

  // The shabad to load: an explicit id, else the AI-resolved primary shabad.
  const resolvedId = props.id || aiTurn.selectedShabadId || '';

  // Ask mode, turn hasn't resolved a shabad yet: skeleton + temp progress, or a
  // message on a terminal outcome that yields no shabad.
  if (isFromAskQuestion && !resolvedId) {
    if (
      aiTurn.status === 'no_match' ||
      aiTurn.status === 'refused' ||
      aiTurn.status === 'error'
    ) {
      return (
        <div className="ai-answer-card">
          <p className="ai-answer-card__answer">
            {aiTurn.message ||
              (aiTurn.status === 'no_match'
                ? 'No matching Gurbani was found for this question.'
                : 'Sorry, this question could not be answered.')}
          </p>
        </div>
      );
    }
    return (
      <>
        <p className="ai-progress">{aiProgressLabel(aiTurn)}</p>
        <ShabadSkeleton shabadCount={1} />
      </>
    );
  }

  const url = buildApiUrl(
    props.random
      ? { random: props.random, API_URL: process.env.API_URL }
      : { random: props.random, id: resolvedId as unknown as number, API_URL: process.env.API_URL }
  );
  const shabadCount = resolvedId.split(',').filter((id) => id.trim()).length || 1;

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
                highlights={String(props.highlight)}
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
