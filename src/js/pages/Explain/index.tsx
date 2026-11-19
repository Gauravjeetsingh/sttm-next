'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PrimaryButton, Icon, Skeleton, UnicodeText, cn } from '@khalisfoundation/sikhi-ui';

import { KhalisAiExplainProgress } from '@/components/KhalisAiExplainProgress';
import { ShabadExplain } from '@/components/ShabadExplain/ShabadExplain';
import { ShabadExplainSuggest } from '@/components/ShabadExplain/ShabadExplainSuggest';
import { KHALIS_AI_DISCLAIMER } from '@/constants/khalis-ai';
import { ROUTES } from '@/routes';
import { toShabadURL } from '@/util';
import { clickEvent, pageView, ACTIONS } from '@/util/analytics';
import { hasSessionToken, loginWithSso } from '@/util/auth';
import {
  fetchShabadExplanation,
  loadExplainVerses,
  ShabadNotFoundError,
  type ShabadExplanation,
} from '@/util/explain-api';
import { cacheExplanation, readCachedExplanation } from '@/util/explain-cache';

interface ExplainProps {
  shabadId: number;
}

type ExplainState =
  | { status: 'loading' }
  | { status: 'ready'; explanation: ShabadExplanation }
  | { status: 'login_required' }
  | { status: 'not_found' }
  | { status: 'error'; message: string | null };

/**
 * /explain/<shabadId>: a Shabad's Khalis AI explanation as a full article.
 *
 * Reached from the "Continue reading" on an explain turn in the chat, which has
 * already fetched the explanation and cached it — so the usual path renders
 * straight from the cache. A shared link or a cleared browser has no cache,
 * and then the page runs the same request the chat would (banidb verses →
 * explain endpoint) and caches the result itself.
 *
 * Explaining is for signed-in users only (the same gate the chat's explain
 * turn applies): signed out, the page asks for a sign-in that returns here,
 * and requests nothing — not even the cache is read.
 */
const Explain: React.FC<ExplainProps> = ({ shabadId }) => {
  const router = useRouter();
  const [state, setState] = useState<ExplainState>({ status: 'loading' });
  // Bumped by "Try again" so the effect re-runs the request.
  const [attempt, setAttempt] = useState(0);
  // "Suggest improvements": the article gives way to an editable copy beside
  // a form; once a suggestion is sent, the article returns with a thank-you.
  const [suggesting, setSuggesting] = useState(false);
  const [suggestionSent, setSuggestionSent] = useState(false);

  useEffect(() => {
    pageView(`${ROUTES.EXPLAIN}/${shabadId}`);
  }, [shabadId]);

  useEffect(() => {
    if (!hasSessionToken()) {
      setState({ status: 'login_required' });
      return undefined;
    }

    const cached = readCachedExplanation(shabadId);
    if (cached) {
      setState({ status: 'ready', explanation: cached });
      return undefined;
    }

    setState({ status: 'loading' });
    const controller = new AbortController();
    loadExplainVerses(shabadId, controller.signal)
      .then((verses) => fetchShabadExplanation(shabadId, verses, controller.signal))
      .then((explanation) => {
        cacheExplanation(shabadId, explanation);
        setState({ status: 'ready', explanation });
      })
      .catch((error: Error) => {
        if (error?.name === 'AbortError') return;
        setState(
          error instanceof ShabadNotFoundError
            ? { status: 'not_found' }
            : { status: 'error', message: error?.message ?? null },
        );
      });
    return () => controller.abort();
  }, [shabadId, attempt]);

  const backToShabad = () => {
    clickEvent({ action: ACTIONS.EXPLAIN_BACK_TO_SHABAD_CLICKED, label: `shabad:${shabadId}` });
    router.push(toShabadURL({ shabad: { shabadId } }));
  };

  const startSuggesting = () => {
    clickEvent({ action: ACTIONS.EXPLAIN_SUGGEST_CLICKED, label: `shabad:${shabadId}` });
    setSuggestionSent(false);
    setSuggesting(true);
  };

  const backButton = (
    <PrimaryButton
      variant="outline"
      size="sm"
      shape="circle"
      type="button"
      className="explain-page__back"
      leftIcon={<Icon name="arrow-left" className="sui-icon--sm" />}
      onClick={backToShabad}
    >
      Back to Shabad
    </PrimaryButton>
  );

  // The first Gurmukhi line stands as the article's title once the explanation
  // is in; until then (and for a shabad with no verses) a plain label does —
  // ids are never shown.
  const firstLine =
    state.status === 'ready' ? state.explanation.passages[0]?.gurmukhi[0] : undefined;

  // The browser tab too: the line once it is known, never the id.
  useEffect(() => {
    document.title = `${firstLine ? `${firstLine} explained` : 'Shabad explained'} - SikhiToTheMax`;
  }, [firstLine]);

  return (
    <main className={cn('explain-page', suggesting && 'explain-page--suggesting')}>
      <header className="explain-page__header">
        <div className="explain-page__toolbar">
          {backButton}
          {state.status === 'ready' && !suggesting && (
            <PrimaryButton
              variant="outline"
              size="sm"
              shape="circle"
              type="button"
              className="explain-page__suggest"
              leftIcon={<Icon name="edit" className="sui-icon--sm" />}
              onClick={startSuggesting}
            >
              Suggest improvements
            </PrimaryButton>
          )}
        </div>
        <p className="explain-page__eyebrow">Khalis AI · Shabad explained</p>
        {firstLine ? (
          <h1 className="explain-page__title explain-page__title--gurmukhi">
            <UnicodeText>{firstLine}</UnicodeText>
          </h1>
        ) : (
          <h1 className="explain-page__title">Shabad explained</h1>
        )}
        <p className="explain-page__meta">
          An explanation to read alongside the Shabad and the teeka, not in
          place of them.
        </p>
        <p className="explain-page__meta">{KHALIS_AI_DISCLAIMER}</p>
      </header>

      {/* The same paced status the chat shows for an explain turn (the
          endpoint streams no progress); it carries its own live region. */}
      {state.status === 'loading' && (
        <div className="explain-page__state">
          <KhalisAiExplainProgress className="explain-page__progress" />
          <Skeleton count={4} width="100%" />
        </div>
      )}

      {state.status === 'login_required' && (
        <div className="explain-page__state explain-page__state--error" role="alert">
          <p className="explain-page__state-text">
            Sign in to use Explain this Shabad. It is only available to signed-in users.
          </p>
          <PrimaryButton
            variant="default"
            size="sm"
            shape="circle"
            type="button"
            onClick={() => loginWithSso()}
          >
            Sign in to continue
          </PrimaryButton>
        </div>
      )}

      {state.status === 'not_found' && (
        <div className="explain-page__state explain-page__state--error" role="alert">
          <p className="explain-page__state-text">
            This Shabad was not found. Go back and open it again.
          </p>
        </div>
      )}

      {state.status === 'error' && (
        <div className="explain-page__state explain-page__state--error" role="alert">
          <p className="explain-page__state-text">
            The explanation couldn&apos;t be prepared right now.
            {state.message ? ` (${state.message})` : ''}
          </p>
          <PrimaryButton
            variant="outline"
            size="sm"
            shape="circle"
            type="button"
            onClick={() => setAttempt((n) => n + 1)}
          >
            Try again
          </PrimaryButton>
        </div>
      )}

      {state.status === 'ready' && suggesting && (
        <ShabadExplainSuggest
          shabadId={shabadId}
          explanation={state.explanation}
          onCancel={() => setSuggesting(false)}
          onSubmitted={() => {
            setSuggesting(false);
            setSuggestionSent(true);
          }}
        />
      )}

      {state.status === 'ready' && !suggesting && (
        <>
          {suggestionSent && (
            <p className="explain-page__notice" role="status">
              Thank you — your suggestion has been sent for review.
            </p>
          )}
          <ShabadExplain explanation={state.explanation} />
          <footer className="explain-page__footer">{backButton}</footer>
        </>
      )}
    </main>
  );
};

export default Explain;
