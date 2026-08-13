import React, { useEffect, useRef, useState } from 'react';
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
import { findRahaoVerseId } from '@/util/rahao';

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
    conversation,
    currentTurn,
    conversationHydrated,
    startConversation,
  } = useShabadContext();
  const isFromAskQuestion =
    !!props.type && parseInt(props.type as string, 10) === SEARCH_TYPES.ASK_A_QUESTION;
  const [isHideBanner, setIsHideBanner] = useState<boolean>(false);

  // Ask mode: seed the Khalis AI chat with the URL question. Follow-ups are
  // asked from the side-panel composer (they don't change the URL), so this
  // only fires for a brand-new top-level question — tracked via a ref so the
  // streaming turn updates don't re-trigger it. The main reading pane then
  // follows the newest turn (currentTurn).
  const seededQuestionRef = useRef<string | null>(null);
  // The last shabad a turn resolved. While a follow-up is still loading (its
  // selectedShabadId not in yet), the reading pane keeps showing this instead of
  // flashing back to a skeleton on every follow-up. Cleared when a new chat
  // starts so it never leaks the prior chat's shabad.
  const lastResolvedShabadIdRef = useRef<string>('');
  useEffect(() => {
    // Wait for the persisted thread to hydrate so we don't seed over a chat the
    // user is resuming.
    if (!conversationHydrated) return;
    if (!isFromAskQuestion || !props.q) return;
    // Skip if this question's chat is already loaded (a reload of an existing
    // chat — the persisted thread starts with it) or was already seeded this
    // mount. Otherwise it's a new top-level question → start a fresh chat.
    const alreadyThisChat =
      conversation.length > 0 && conversation[0].question === props.q;
    if (alreadyThisChat || seededQuestionRef.current === props.q) return;
    seededQuestionRef.current = props.q;
    lastResolvedShabadIdRef.current = '';
    startConversation(props.q);
  }, [conversationHydrated, isFromAskQuestion, props.q, conversation, startConversation]);

  useEffect(() => {
    if (currentTurn?.selectedShabadId) {
      lastResolvedShabadIdRef.current = currentTurn.selectedShabadId;
    }
  }, [currentTurn?.selectedShabadId]);

  // Reflect the AI-resolved shabad in the URL (alongside the question `q`) so it
  // is shareable and survives a reload, while staying in ask mode. Skip when the
  // URL already carries an explicit id (e.g. a related-shabad click navigated
  // here) — that shabad is authoritative, not the turn's resolved one.
  useEffect(() => {
    if (!isFromAskQuestion || props.id) return;
    const id = currentTurn?.selectedShabadId;
    if (!id) return;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('id') !== id) {
        url.searchParams.set('id', id);
        window.history.replaceState(window.history.state, '', url);
      }
    } catch {
      // no-op if history / URL is unavailable
    }
  }, [isFromAskQuestion, props.id, currentTurn?.selectedShabadId]);

  // Drive the existing answer-gated UI (ShabadMeta hides until ready) from the
  // newest turn.
  useEffect(() => {
    if (!isFromAskQuestion) {
      setRephrasedTranslationLoading(false);
      setRephrasedTranslation(null);
      return;
    }
    setRephrasedTranslationLoading(currentTurn?.status === 'loading');
    if (currentTurn?.answer) {
      setRephrasedTranslation({
        question: currentTurn.question,
        answer: currentTurn.answer,
        verse: null,
      });
    }
  }, [
    currentTurn,
    isFromAskQuestion,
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

  // The shabad to load: an explicit id, else the newest turn's primary shabad,
  // falling back to the last resolved one while a follow-up is still loading.
  const resolvedId =
    props.id || currentTurn?.selectedShabadId || lastResolvedShabadIdRef.current || '';

  // Ask mode, turn hasn't resolved a shabad yet: skeleton, or a message on a
  // terminal outcome that yields no shabad.
  if (isFromAskQuestion && !resolvedId) {
    if (
      currentTurn?.status === 'no_match' ||
      currentTurn?.status === 'refused' ||
      currentTurn?.status === 'error'
    ) {
      return (
        <div className="ai-answer-card">
          <p className="ai-answer-card__answer">
            {currentTurn.message ||
              (currentTurn.status === 'no_match'
                ? 'No matching Gurbani was found for this question.'
                : 'Sorry, this question could not be answered.')}
          </p>
        </div>
      );
    }
    // The typing indicator lives in the Khalis AI side panel — the shabad
    // section just shows the skeleton while the turn resolves a shabad.
    return <ShabadSkeleton shabadCount={1} />;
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
                // In ask mode, highlight the exact panktee the answer is
                // grounded in: the grounding unit's verseId from the backend
                // when available, else (older backend) the client-side Rahao
                // heuristic as a fallback.
                highlight={
                  props.highlight ||
                  (isFromAskQuestion
                    ? currentTurn?.groundedVerseId ??
                      (currentTurn?.groundedInRahao
                        ? findRahaoVerseId(data.verses)
                        : undefined)
                    : undefined)
                }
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
