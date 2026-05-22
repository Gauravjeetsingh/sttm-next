'use client';

import React, { useEffect, useRef, useState } from 'react';
import { buildApiUrl } from '@sttm/banidb';

import VerseReview from './VerseReview';
import ShabadRating from './ShabadRating';
import { TEXTS } from '@/constants';
import { CalloutIcon } from '../Icons/calloutIcon';
import { Verse } from './interfaces';
import { FeedbackData, VerseFeedback, RatingType } from '@/types/shabad-review';
import { showToast } from '@/util';

interface ShabadReviewProps {
  shabadId: string;
}

const Spinner = () => <div className="spinner" />;

const ShabadReview: React.FC<ShabadReviewProps> = ({ shabadId }) => {
  const [data, setData] = useState<{ verses: Verse[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const shabadFeedbackRef = useRef<HTMLTextAreaElement>(null);
  const [submitted, setSubmitted] = useState(false);

  const [feedbackData, setFeedbackData] = useState<FeedbackData>({
    rating: {
      accuracy: 0,
      readability: 0,
      tone: 0,
      appropriateness: 0,
    },
    overallFeedback: '',
    verses: [],
    userId: 0, // TODO: wire up with the real user id once auth is integrated.
    shabadId: parseInt(shabadId, 10),
  });

  const addVerseFeedback = (feedbackObj: VerseFeedback) => {
    setFeedbackData((prev) => {
      const existingIndex = prev.verses.findIndex(
        (verse) => verse.verseId === feedbackObj.verseId,
      );
      const updatedVerses =
        existingIndex >= 0
          ? prev.verses.map((verse, index) =>
              index === existingIndex ? feedbackObj : verse,
            )
          : [...prev.verses, feedbackObj];
      return { ...prev, verses: updatedVerses };
    });
  };

  const addStarRating = (rating: number, type: RatingType) => {
    setFeedbackData((prev) => ({
      ...prev,
      rating: { ...prev.rating, [type]: rating },
    }));
  };

  const submitFeedback = () => {
    const hasMissingRating = Object.values(feedbackData.rating).some((value) => value === 0);
    if (hasMissingRating) {
      showToast(TEXTS.SHABAD_RATING.MISSING_RATING_ERROR);
      return;
    }
    const comment = shabadFeedbackRef.current?.value;
    if (comment) {
      setFeedbackData((prev) => ({ ...prev, overallFeedback: comment }));
    }
    setSubmitted(true);
  };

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
            <VerseReview
              key={`verse${verse.verseId}`}
              verse={verse}
              updateFeedback={addVerseFeedback}
              currentFeedback={
                feedbackData.verses.find((feedback) => feedback.verseId === verse.verseId) || null
              }
            />
          ))}
        </div>
        <div className="shabad-review">
          {submitted ? (
            <>
              <h3>Thank you</h3>
              <p>
                Your feedback has been submitted and will help others understand the gurbani better.
              </p>
              <button className="btn btn-primary">
                <CalloutIcon width={24} />
                <span>Review another</span>
              </button>
              <button className="btn btn-secondary" onClick={() => setSubmitted(false)}>
                Edit review
              </button>
            </>
          ) : (
            <>
              <h3 className="review-heading">Feedback on translations for whole shabad</h3>
              <ShabadRating updateRating={addStarRating} currentRating={feedbackData.rating} />
              <h5 className="feedback-question">{TEXTS.SHABAD_RATING.FEEDBACK}</h5>
              <textarea
                name="shabadFeedback"
                ref={shabadFeedbackRef}
                onInput={resizeTextarea}
                className="feedback-textarea"
                placeholder="Enter your feedback here"
              />
              <button className="btn btn-primary" onClick={submitFeedback}>
                <CalloutIcon width={24} />
                <span>Submit Feedback</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShabadReview;
