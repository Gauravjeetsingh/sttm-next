'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PrimaryButton, Icon } from '@khalisfoundation/sikhi-ui';

import { DeepDive as DeepDiveArticle } from '@/components/DeepDive/DeepDive';
import { KHALIS_AI_DISCLAIMER } from '@/constants/khalis-ai';
import { ROUTES } from '@/routes';
import { toShabadURL } from '@/util';
import { clickEvent, pageView, ACTIONS } from '@/util/analytics';
import {
  DeepDiveError,
  fetchDeepDive,
  toBanidbShabadId,
  type DeepDiveResult,
} from '@/util/deep-dive-api';
import { loadGurmukhi, type GurmukhiByVerse } from '@/util/deep-dive-gurmukhi';
import { readDeepDiveHandoff } from '@/util/deep-dive-handoff';
import {
  loadSelectedLines,
  type SelectedLine,
} from '@/util/deep-dive-selection';

interface DeepDiveProps {
  /** The selected verses — one or more lines of one Shabad. */
  verseIds: number[];
  /** The Shabad they belong to, when the link said (`?shabad=`), so their
   *  Gurmukhi can be shown before the deep dive names it. */
  shabadHint?: number | null;
}

const NO_GURMUKHI: GurmukhiByVerse = new Map();

type DeepDiveState =
  | { status: 'loading' }
  | { status: 'ready'; result: DeepDiveResult }
  | { status: 'not_found' }
  | { status: 'error'; message: string | null; retryable: boolean };

/**
 * /deep-dive/<verseIds>: the selected lines read in the light of their
 * Shabad, and the Shabads that reinforce or develop what they teach.
 *
 * The request carries only the verse ids; the backend reads the lines and
 * their Shabad from its corpus. A cold call is several seconds; repeats of the
 * same selection come back from the backend's cache. The selected lines show
 * at once: a link from the reading pane hands them over (deep-dive-handoff),
 * and failing that they are fetched on their own, quickly. The endpoint
 * returns English only, so the Gurmukhi for every related card is fetched
 * from banidb — best-effort: without it a card shows the translation alone.
 */
const DeepDive: React.FC<DeepDiveProps> = ({ verseIds, shabadHint = null }) => {
  const router = useRouter();
  const [state, setState] = useState<DeepDiveState>({ status: 'loading' });
  // The selected lines ahead of the dive — handed over by the link, or
  // fetched.
  const [selectedLines, setSelectedLines] = useState<SelectedLine[]>([]);
  // The selected Shabad as the link said, until the result confirms it.
  const [knownShabadId, setKnownShabadId] = useState<number | null>(null);
  // Gurmukhi by verse id, gathered as the Shabads become known.
  const [gurmukhi, setGurmukhi] = useState<GurmukhiByVerse>(NO_GURMUKHI);
  // Bumped by "Try again" so the effect re-runs the request.
  const [attempt, setAttempt] = useState(0);
  // The ids as one string, so the effects re-run on a new selection and not
  // on every render's fresh array.
  const selection = verseIds.join(',');

  const addGurmukhi = (more: GurmukhiByVerse) =>
    setGurmukhi((known) => (more.size ? new Map([...known, ...more]) : known));

  useEffect(() => {
    pageView(`${ROUTES.DEEP_DIVE}/${selection}`);
  }, [selection]);

  // The selected lines, ahead of the dive. A link from the reading pane
  // stashes them (Gurmukhi, translation, Shabad) and they show at once;
  // otherwise the translation comes from the feed, and the Gurmukhi from
  // banidb when the link at least named the Shabad.
  useEffect(() => {
    const ids = selection.split(',').map(Number);
    const handoff = readDeepDiveHandoff(ids);
    setSelectedLines(handoff ? handoff.lines : []);
    setKnownShabadId(handoff?.shabadId ?? shabadHint);
    setGurmukhi(
      handoff
        ? new Map(
            handoff.lines
              .filter((line) => line.gurmukhi)
              .map((line) => [line.verseId, line.gurmukhi])
          )
        : NO_GURMUKHI
    );
    const controller = new AbortController();
    const ignoreAbort = (error: Error) => {
      if (error?.name !== 'AbortError') throw error;
    };
    if (!handoff || handoff.lines.some((line) => !line.text)) {
      loadSelectedLines(ids, controller.signal)
        .then(setSelectedLines)
        .catch(ignoreAbort);
    }
    const shabadId = handoff?.shabadId ?? shabadHint;
    if (
      shabadId &&
      (!handoff || handoff.lines.some((line) => !line.gurmukhi))
    ) {
      loadGurmukhi([shabadId], controller.signal)
        .then(addGurmukhi)
        .catch(ignoreAbort);
    }
    return () => controller.abort();
  }, [selection, shabadHint]);

  useEffect(() => {
    setState({ status: 'loading' });
    const controller = new AbortController();
    fetchDeepDive(selection.split(',').map(Number), controller.signal)
      .then(async (result) => {
        const shabadIds = [
          result.shabadId,
          ...result.related.map((shabad) => shabad.shabadId),
        ]
          .map(toBanidbShabadId)
          .filter((id): id is number => id !== null);
        addGurmukhi(await loadGurmukhi(shabadIds, controller.signal));
        setState({ status: 'ready', result });
      })
      .catch((error: Error) => {
        if (error?.name === 'AbortError') return;
        if (
          error instanceof DeepDiveError &&
          error.code === 'VERSE_NOT_FOUND'
        ) {
          setState({ status: 'not_found' });
          return;
        }
        setState({
          status: 'error',
          message: error?.message ?? null,
          // A provider or index outage is worth another go; a rejected request
          // (400 — e.g. verses from two Shabads — or 403) would just fail the
          // same way again.
          retryable:
            !(error instanceof DeepDiveError) ||
            error.retryable ||
            error.status >= 500,
        });
      });
    return () => controller.abort();
  }, [selection, attempt]);

  const shabadId =
    (state.status === 'ready'
      ? toBanidbShabadId(state.result.shabadId)
      : null) ?? knownShabadId;

  const backToShabad = () => {
    if (!shabadId) return;
    clickEvent({
      action: ACTIONS.DEEP_DIVE_BACK_TO_SHABAD_CLICKED,
      label: `verses:${selection}`,
    });
    router.push(toShabadURL({ shabad: { shabadId, verseId: verseIds[0] } }));
  };

  // Without a Shabad — a bare URL before the result is in, or a corpus id
  // the app can't map back — there is nothing to go back to.
  const backButton = shabadId ? (
    <PrimaryButton
      variant="outline"
      size="sm"
      shape="circle"
      type="button"
      className="deep-dive-page__back"
      leftIcon={<Icon name="arrow-left" className="sui-icon--sm" />}
      onClick={backToShabad}
    >
      Back to Shabad
    </PrimaryButton>
  ) : null;

  // The selected lines: the dive's copy once it is in, the feed's until then.
  const selectedVerses: SelectedLine[] =
    state.status === 'ready' ? state.result.selectedVerses : selectedLines;
  // The first selected line stands as the page's title — its Gurmukhi when
  // banidb had it, else its translation.
  const firstVerse = selectedVerses[0];
  const firstGurmukhi = firstVerse
    ? gurmukhi.get(firstVerse.verseId)
    : undefined;
  const firstLine = firstGurmukhi || firstVerse?.text || '';
  const several = verseIds.length > 1;
  // Until either is known, a plain label does — ids are never shown.
  const pendingLabel = several ? 'Selected lines' : 'Selected line';

  // The browser tab too: the line once it is known, never the ids.
  useEffect(() => {
    document.title = `Explore Gurbani${firstLine ? `: ${firstLine}` : ''} - SikhiToTheMax`;
  }, [firstLine]);

  return (
    <main className="deep-dive-page">
      <div className="deep-dive-page__column">
        <header className="deep-dive-page__header">
          {backButton && (
            <div className="deep-dive-page__toolbar">{backButton}</div>
          )}
          <p className="deep-dive-page__eyebrow">Khalis AI · Explore Gurbani</p>
          <h1
            className={`deep-dive-page__title${firstGurmukhi ? ' deep-dive-page__title--gurmukhi' : ''}`}
            lang={firstGurmukhi ? 'pa' : undefined}
          >
            {firstLine || pendingLabel}
          </h1>
          <p className="deep-dive-page__meta">
            Gurbani that reinforces or develops what{' '}
            {several ? 'these lines teach' : 'this line teaches'}, based on
            Prof. Sahib Singh&apos;s translation.
          </p>
          <p className="deep-dive-page__meta">
            {KHALIS_AI_DISCLAIMER}
          </p>
        </header>

        {state.status === 'not_found' && (
          <div
            className="deep-dive-page__state deep-dive-page__state--error"
            role="alert"
          >
            <p className="deep-dive-page__state-text">
              {several ? 'These lines were' : 'This line was'} not found. Go
              back to the Shabad and choose {several ? 'them' : 'it'} again.
            </p>
          </div>
        )}

        {state.status === 'error' && (
          <div
            className="deep-dive-page__state deep-dive-page__state--error"
            role="alert"
          >
            <p className="deep-dive-page__state-text">
              This exploration couldn&apos;t be prepared right now.
              {state.message ? ` (${state.message})` : ''}
            </p>
            {state.retryable && (
              <PrimaryButton
                variant="outline"
                size="sm"
                shape="circle"
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
              >
                Try again
              </PrimaryButton>
            )}
          </div>
        )}
      </div>

      {/* The graph stands while the dive generates — the selected card in the
          middle, empty cards around it — and fills in when the result lands. */}
      {(state.status === 'loading' || state.status === 'ready') && (
        <DeepDiveArticle
          verseIds={verseIds}
          selectedLines={selectedVerses}
          result={state.status === 'ready' ? state.result : null}
          gurmukhi={gurmukhi}
        />
      )}

      {backButton && (
        <div className="deep-dive-page__column">
          <footer className="deep-dive-page__footer">{backButton}</footer>
        </div>
      )}
    </main>
  );
};

export default DeepDive;
