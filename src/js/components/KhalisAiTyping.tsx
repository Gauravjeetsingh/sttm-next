import React from 'react';

interface KhalisAiTypingProps {
  /**
   * Optional text shown beside the dots, naming the current turn stage (e.g.
   * "Searching for shabads…") so a long turn reads as progress rather than a
   * stall. Omit it for a plain animated bubble.
   */
  label?: string;
  className?: string;
}

/**
 * Chat-style "typing" indicator — a small bubble with three dots that bounce
 * in sequence while a Khalis AI turn is being generated. Shared by the search
 * side panel and the shabad page. Styles live in `_search-side-panel.scss`
 * under `.khalis-ai-chat__typing` (the BEM class is ancestor-independent).
 */
export const KhalisAiTyping: React.FC<KhalisAiTypingProps> = ({ label, className }) => (
  <div
    className={`khalis-ai-chat__typing${className ? ` ${className}` : ''}`}
    role="status"
    aria-label={label || 'Generating AI response'}
  >
    <span className="khalis-ai-chat__typing-dot" />
    <span className="khalis-ai-chat__typing-dot" />
    <span className="khalis-ai-chat__typing-dot" />
    {label && <span className="khalis-ai-chat__typing-label">{label}</span>}
  </div>
);
