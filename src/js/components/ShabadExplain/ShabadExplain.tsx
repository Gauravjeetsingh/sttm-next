'use client';

import React from 'react';

import type { ShabadExplanation } from '@/util/explain-api';
import { inlineMarkdown } from '@/util/inline-markdown';

// Anchors for the table of contents — one per section, plus one per verse
// under the walkthrough.
const SECTION_IDS = {
  summary: 'summary',
  verses: 'verse-by-verse',
  takeaways: 'key-takeaways',
  routine: 'daily-life',
} as const;

const verseId = (index: number) => `verse-${index + 1}`;

const SECTION_TITLES = {
  summary: 'Summary',
  verses: 'Verse by verse',
  takeaways: 'Key takeaways',
  routine: 'Bringing it into daily life',
} as const;

// A section of bullet points — used for both key takeaways and daily routine.
const ExplainList: React.FC<{ id: string; title: string; items: string[] }> = ({
  id,
  title,
  items,
}) => {
  if (!items.length) return null;
  return (
    <section id={id} className="shabad-explain__section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="shabad-explain__section-title">
        {title}
      </h2>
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
 * The table of contents at the top of the article: every non-empty section,
 * with each verse of the walkthrough listed under it so a long shabad can be
 * jumped into by line.
 */
const ExplainContents: React.FC<{ explanation: ShabadExplanation }> = ({ explanation }) => {
  const entries: { id: string; label: string; children?: { id: string; label: string }[] }[] =
    [];
  if (explanation.summary) entries.push({ id: SECTION_IDS.summary, label: SECTION_TITLES.summary });
  if (explanation.verses.length) {
    entries.push({
      id: SECTION_IDS.verses,
      label: SECTION_TITLES.verses,
      children: explanation.verses.map((verse, index) => ({
        id: verseId(index),
        label: verse.gurmukhi,
      })),
    });
  }
  if (explanation.key_takeaways.length) {
    entries.push({ id: SECTION_IDS.takeaways, label: SECTION_TITLES.takeaways });
  }
  if (explanation.daily_routine.length) {
    entries.push({ id: SECTION_IDS.routine, label: SECTION_TITLES.routine });
  }
  if (!entries.length) return null;

  return (
    <nav className="shabad-explain__contents" aria-labelledby="shabad-explain-contents-title">
      <h2 id="shabad-explain-contents-title" className="shabad-explain__contents-title">
        Contents
      </h2>
      <ol className="shabad-explain__contents-list">
        {entries.map((entry) => (
          <li key={entry.id} className="shabad-explain__contents-item">
            <a href={`#${entry.id}`} className="shabad-explain__contents-link">
              {entry.label}
            </a>
            {entry.children && (
              <ol className="shabad-explain__contents-list shabad-explain__contents-list--verses">
                {entry.children.map((child) => (
                  <li key={child.id} className="shabad-explain__contents-item">
                    <a
                      href={`#${child.id}`}
                      className="shabad-explain__contents-link shabad-explain__contents-link--verse"
                    >
                      {child.label}
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

/**
 * A Shabad explanation laid out as an article — a table of contents, then the
 * summary, verse-by-verse walkthrough, takeaways and daily routine, each an
 * anchored section. This is the body of the /explain/<shabadId> page; the chat
 * shows only the summary (see ShabadExplainPreview) and links here.
 */
export const ShabadExplain: React.FC<{ explanation: ShabadExplanation }> = ({ explanation }) => (
  <article className="shabad-explain">
    <ExplainContents explanation={explanation} />

    {explanation.summary && (
      <section
        id={SECTION_IDS.summary}
        className="shabad-explain__section"
        aria-labelledby={`${SECTION_IDS.summary}-title`}
      >
        <h2 id={`${SECTION_IDS.summary}-title`} className="shabad-explain__section-title">
          {SECTION_TITLES.summary}
        </h2>
        <p className="shabad-explain__summary">{inlineMarkdown(explanation.summary)}</p>
      </section>
    )}

    {explanation.verses.length > 0 && (
      <section
        id={SECTION_IDS.verses}
        className="shabad-explain__section"
        aria-labelledby={`${SECTION_IDS.verses}-title`}
      >
        <h2 id={`${SECTION_IDS.verses}-title`} className="shabad-explain__section-title">
          {SECTION_TITLES.verses}
        </h2>
        <div className="shabad-explain__verses">
          {explanation.verses.map((verse, index) => (
            <div key={`${verse.gurmukhi}-${index}`} id={verseId(index)} className="shabad-explain__verse">
              <p className="shabad-explain__verse-gurmukhi">{verse.gurmukhi}</p>
              <p className="shabad-explain__verse-explanation">
                {inlineMarkdown(verse.explanation)}
              </p>
            </div>
          ))}
        </div>
      </section>
    )}

    <ExplainList
      id={SECTION_IDS.takeaways}
      title={SECTION_TITLES.takeaways}
      items={explanation.key_takeaways}
    />
    <ExplainList
      id={SECTION_IDS.routine}
      title={SECTION_TITLES.routine}
      items={explanation.daily_routine}
    />
  </article>
);

export default ShabadExplain;
