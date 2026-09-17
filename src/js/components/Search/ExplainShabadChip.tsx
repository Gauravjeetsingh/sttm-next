'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { PrimaryButton, Icon, useMediaQuery } from '@khalisfoundation/sikhi-ui';

import { useAppSelector } from '@/features/store/hooks';
import { useShabadContext } from '@/hooks';
import { getShabadId } from '@/util';
import { toExplainVerses } from '@/util/explain-api';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { BetaBadge } from '@/components/BetaBadge';

/**
 * A suggested-command chip above the Khalis AI composer. Pressing it posts
 * `/explain <shabadId>` into the chat as the user's message, answered by the
 * explain endpoint.
 *
 * The verses it sends are the ones the reading pane already fetched and merged
 * the AI translations into (shabadData.gurbani), so nothing is refetched.
 *
 * On desktop it's offered only in the split layout, where the Shabad sits beside
 * the chat — the full-width takeover covers it, so "this Shabad" would refer to
 * nothing on screen. Mobile has no split layout at all: the panel is an overlay
 * on top of the shabad page, so a loaded shabad is still the one open and the
 * command applies whenever there is one.
 *
 * Hidden either way when there's no single shabad to explain: before the shabad
 * loads, on Sundar Gutka banis (where `getShabadId` returns the baniID, not a
 * shabad id), and when no verse carries a meaning to explain from.
 */
export const ExplainShabadChip: React.FC = () => {
  const { shabadData, explainShabad } = useShabadContext();

  const isSplit =
    useAppSelector((state) => state.search?.khalisAiLayout ?? 'full') === 'split';
  // The breakpoint below which there is no split layout — the same one the
  // answer card's expand control uses.
  const isSmallScreen = useMediaQuery('(max-width: 1024px)');

  const pathname = usePathname();
  // Same Sundar-Gutka test the shabad actions use: `shabadData.type` doesn't
  // distinguish banis, and there `getShabadId` returns the baniID.
  const isSundarGutka = !!pathname?.startsWith('/sundar-gutka/');
  const info = shabadData?.info;
  const shabadId = !isSundarGutka && info ? getShabadId(info) || undefined : undefined;
  const verses = toExplainVerses(shabadData?.gurbani ?? []);

  // The layout gate is desktop-only; on mobile a loaded shabad is enough.
  if (!isSmallScreen && !isSplit) return null;
  if (!shabadId || !verses.length) return null;

  return (
    <div className="khalis-ai-chat__commands">
      <PrimaryButton
        variant="outline"
        size="sm"
        shape="circle"
        type="button"
        className="khalis-ai-chat__command"
        leftIcon={<Icon name="sparkles" className="sui-icon--sm" />}
        onClick={() => {
          clickEvent({ action: ACTIONS.EXPLAIN_SHABAD_CLICKED, label: `chat-command:${shabadId}` });
          explainShabad(shabadId, verses);
        }}
      >
        Explain this Shabad
        <BetaBadge />
      </PrimaryButton>
    </div>
  );
};

export default ExplainShabadChip;
