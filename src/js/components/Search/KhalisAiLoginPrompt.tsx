import React from 'react';
import { PrimaryButton } from '@khalisfoundation/sikhi-ui';

interface KhalisAiLoginPromptProps {
  onLogin: () => void;
}

// Shown in place of an answer when a logged-out visitor asks Khalis AI a
// question after already spending their one free question — that question was
// never sent to the backend (see the 'login_required' status in
// use-khalis-ai-turn.ts). Once logged in, this turn is cleared automatically
// (no answer is fetched — the visitor asks again themselves).
export const KhalisAiLoginPrompt: React.FC<KhalisAiLoginPromptProps> = ({ onLogin }) => (
  <div className="ai-answer-card">
    <p className="ai-answer-card__answer">
      Please log in to keep asking Khalis AI questions.
    </p>
    <PrimaryButton
      variant="default"
      size="sm"
      type="button"
      className="ai-answer-card__login-btn"
      onClick={onLogin}
    >
      Login
    </PrimaryButton>
  </div>
);
