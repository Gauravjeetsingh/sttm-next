'use client';

import React, { useEffect, useState } from 'react';
import { buildApiUrl } from '@sttm/banidb';

import VerseReview from './VerseReview';
import ShabadRating from './ShabadRating';
import { TEXTS } from '@/constants';
import { CalloutIcon } from './calloutIcon';
import { Verse } from './interfaces';

interface ShabadReviewProps {
  shabadId: string;
}

const Spinner = () => <div className="spinner" />;

const ShabadReview: React.FC<ShabadReviewProps> = ({ shabadId }) => {
  const [data, setData] = useState<{ verses: Verse[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const url = buildApiUrl({
      random: false,
      id: parseInt(shabadId, 10),
      API_URL: process.env.API_URL,
    });
    setLoading(true);
    fetch(url)
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [shabadId]);

  const resizeTextarea = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
  };

  if (loading || !data) {
    return (
      <div className="row" id="content-root">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="row" id="content-root">
      <div className="review-container">
        <div className="verse-review-container">
          <h3 className="review-heading">Review each verse</h3>
          {data.verses.map((verse) => (
            <VerseReview key={`verse${verse.verseId}`} verse={verse} />
          ))}
        </div>
        <div className="shabad-review">
          <h3 className="review-heading">Feedback on translations for whole shabad</h3>
          <ShabadRating />
          <h5 className="feedback-question">{TEXTS.SHABAD_RATING.FEEDBACK}</h5>
          <textarea
            onInput={resizeTextarea}
            className="feedback-textarea"
            placeholder="Enter your feedback here"
          />
          <button className="btn btn-primary">
            <CalloutIcon width={24} />
            <span>Submit Feedback</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShabadReview;
