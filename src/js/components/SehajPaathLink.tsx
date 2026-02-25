import React from 'react';
import { useRouter } from 'next/navigation';
import { TEXTS } from '../constants';
import { ACTIONS, clickEvent } from '../util/analytics';
import { toAngURL, readAng } from '../util';
import History from './Icons/History';

const SehajPaathLink = () => {
  const router = useRouter();
  const previouslyReadAng = readAng();

  const handleClick = () => {
    clickEvent({
      action: ACTIONS.SEHAJ_PAATH_LINK,
      label: String(previouslyReadAng),
    });
    router.push(toAngURL({ ang: previouslyReadAng, source: 'G' }));
  };

  if (Number.isNaN(previouslyReadAng) || previouslyReadAng <= 0) {
    return null;
  }

  return (
    <div className="">
      <button
        className="apps-item sehaj-paath-link fp-buttons"
        role="button"
        aria-label="open"
        onClick={handleClick}
      >
        <div className="apps-text"><History /></div>
      </button>
      <div className="fp-buttons-text">{TEXTS.SEHAJ_PAATH(String(previouslyReadAng))}</div>
    </div>
  );
};

export default SehajPaathLink;
