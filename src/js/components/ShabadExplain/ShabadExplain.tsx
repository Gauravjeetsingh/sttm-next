'use client';

import React from 'react';

import type { ShabadExplanation } from '@/util/explain-api';
import { inlineMarkdown } from '@/util/inline-markdown';

// A section of bullet points — used for both key takeaways and daily routine.
const ExplainList: React.FC<{ title: string; items: string[] }> = ({ title, items }) => {
  if (!items.length) return null;
  return (
    <section className="shabad-explain__section">
      <h4 className="shabad-explain__section-title">{title}</h4>
      <ul className="shabad-explain__list">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="shabad-explain__list-item">
            {inlineMarkdown(item)}
          </li>
        ))}
      </ul>
    </section>
  );
};

/**
 * Renders a Shabad explanation as the answer to a `/explain <shabadId>` turn in
 * the Khalis AI chat. Purely presentational — the turn owns the request (see
 * useKhalisAiConversation's `explain`), so this just formats what came back.
 */
export const ShabadExplain: React.FC<{ explanation: ShabadExplanation }> = ({ explanation }) => (
  <article className="shabad-explain">
    {explanation.summary && (
      <section className="shabad-explain__section">
        <h4 className="shabad-explain__section-title">Summary</h4>
        <p className="shabad-explain__summary">{inlineMarkdown(explanation.summary)}</p>
      </section>
    )}

    {explanation.verses.length > 0 && (
      <section className="shabad-explain__section">
        <h4 className="shabad-explain__section-title">Verse by verse</h4>
        <div className="shabad-explain__verses">
          {explanation.verses.map((verse, index) => (
            <div key={`${verse.gurmukhi}-${index}`} className="shabad-explain__verse">
              <p className="shabad-explain__verse-gurmukhi">{verse.gurmukhi}</p>
              <p className="shabad-explain__verse-explanation">
                {inlineMarkdown(verse.explanation)}
              </p>
            </div>
          ))}
        </div>
      </section>
    )}

    <ExplainList title="Key takeaways" items={explanation.key_takeaways} />
    <ExplainList title="Bringing it into daily life" items={explanation.daily_routine} />
  </article>
);

export default ShabadExplain;
