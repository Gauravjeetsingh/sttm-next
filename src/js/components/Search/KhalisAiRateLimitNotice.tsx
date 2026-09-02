import React from 'react';
import { PrimaryButton } from '@khalisfoundation/sikhi-ui';

import { useGetUser } from '@/hooks/use-get-user';
import type { QuotaInfo } from '@/util/khalis-ai-api';
import type { IUser } from '@/types/user';

interface KhalisAiRateLimitNoticeProps {
  quota?: QuotaInfo | null;
}

function resetLabel(resetsAt?: number): string {
  if (!resetsAt) return 'tomorrow';
  const ms = resetsAt - Date.now();
  if (ms <= 0) return 'shortly';
  const hours = Math.round(ms / (60 * 60 * 1000));
  if (hours >= 1) return `in about ${hours} hour${hours === 1 ? '' : 's'}`;
  const mins = Math.max(1, Math.round(ms / (60 * 1000)));
  return `in about ${mins} minute${mins === 1 ? '' : 's'}`;
}

// Shown in place of an answer when the daily question limit is hit (the proxy
// returned 429; see the 'rate_limited' status in use-khalis-ai-turn.ts). Logged
// out → a sign-in nudge (1/day → 5/day); logged in → come back tomorrow.
export const KhalisAiRateLimitNotice: React.FC<KhalisAiRateLimitNoticeProps> = ({
  quota,
}) => {
  const { user } = useGetUser<IUser>();
  const isLoggedIn = !!user;

  const onLogin = () => {
    window.location.href = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(
      window.location.href,
    )}`;
  };

  return (
    <div className="ai-answer-card">
      <p className="ai-answer-card__answer">
        {isLoggedIn
          ? `You've reached your ${quota?.limit ?? 5} questions for today. Please come back ${resetLabel(
              quota?.resetsAt,
            )}.`
          : "You've used your free question for today."}
      </p>
      {!isLoggedIn && (
        <PrimaryButton
          variant="default"
          size="sm"
          type="button"
          className="ai-answer-card__login-btn"
          onClick={onLogin}
        >
          Sign in to ask up to 5 a day
        </PrimaryButton>
      )}
    </div>
  );
};
