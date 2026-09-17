import React from 'react';
import { PrimaryButton } from '@khalisfoundation/sikhi-ui';

import { LOGIN_REQUIRED } from '@/hooks/use-khalis-ai-turn';
import { emptyTurnMessage, emptyTurnOffersSupport } from '@/util/ai-turn-notice';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { loginWithSso } from '@/util/auth';
import { openFreshworksWidget } from '@/util/freshworks';

interface KhalisAiEmptyTurnProps {
  turn: { status: string; code?: string | null; message: string | null; retryable?: boolean };
}

// Shown in place of an answer for a turn that ended without one (see
// util/ai-turn-notice for the copy). Where the call could have been wrong —
// an off-topic judgement, no match — it also offers the support widget the
// footer's "Need Help?" opens, so a question that should have worked can be
// reported from where it failed rather than hunted for at the foot of the page.
// An explain command from a signed-out reader offers the sign-in instead,
// returning to this page once done.
export const KhalisAiEmptyTurn: React.FC<KhalisAiEmptyTurnProps> = ({ turn }) => {
  const message = emptyTurnMessage(turn);
  if (!message) return null;

  const needsLogin = turn.code === LOGIN_REQUIRED;

  const onReport = () => {
    clickEvent({ action: ACTIONS.ASK_REPORT_UNANSWERED, label: turn.code ?? turn.status });
    openFreshworksWidget();
  };

  return (
    <div className="ai-answer-card">
      <p className="ai-answer-card__answer">{message}</p>
      {needsLogin && (
        <PrimaryButton
          variant="default"
          size="sm"
          type="button"
          className="ai-answer-card__login-btn"
          onClick={() => loginWithSso()}
        >
          Sign in to continue
        </PrimaryButton>
      )}
      {emptyTurnOffersSupport(turn) && (
        <p className="ai-answer-card__support">
          If you feel this question should have been answered,{' '}
          <button type="button" className="ai-answer-card__support-link" onClick={onReport}>
            let us know
          </button>{' '}
          — it helps us improve Khalis AI.
        </p>
      )}
    </div>
  );
};
