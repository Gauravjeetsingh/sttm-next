'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { buildApiUrl } from '@sttm/banidb';

import VerseReview from './VerseReview';
import ShabadRating from './ShabadRating';
import { TEXTS, LOCAL_STORAGE_KEY_FOR_PENDING_SHABAD_REVIEW } from '@/constants';
import { CalloutIcon } from '../Icons/calloutIcon';
import { Verse } from './interfaces';
import { FeedbackData, VerseFeedback, RatingType } from '@/types/shabad-review';
import { showToast } from '@/util';
import { useGetUser } from '@/hooks';
import { IUser } from '@/types/user';

interface ShabadReviewProps {
  shabadId: string;
}

const Spinner = () => <div className="spinner" />;

const ShabadReview: React.FC<ShabadReviewProps> = ({ shabadId }) => {
  const [data, setData] = useState<{ verses: Verse[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const shabadFeedbackRef = useRef<HTMLTextAreaElement | null>(null);
  const teekaFeedbackRef = useRef<HTMLTextAreaElement | null>(null);
  const sourceRef = useRef<HTMLInputElement | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const { user } = useGetUser<IUser>();

  const [feedbackData, setFeedbackData] = useState<FeedbackData>({
    rating: {
      accuracy: 0,
      readability: 0,
      tone: 0,
      appropriateness: 0,
    },
    overallFeedback: '',
    teekaFeedback: '',
    source: '',
    verses: [],
    email: '',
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

  const postFeedback = async (payload: FeedbackData) => {
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then((res) => res.json());
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  const submitFeedback = async () => {
    const comment = shabadFeedbackRef.current?.value || '';
    const teekaFeedback = teekaFeedbackRef.current?.value || '';
    const source = sourceRef.current?.value || '';
    const dataToSubmit: FeedbackData = {
      ...feedbackData,
      overallFeedback: comment,
      teekaFeedback,
      source,
    };

    const hasMissingRating = Object.values(dataToSubmit.rating).some((value) => value === 0);
    if (hasMissingRating) {
      showToast(TEXTS.SHABAD_RATING.MISSING_RATING_ERROR);
      return;
    }

    if (!user) {
      localStorage.setItem(
        LOCAL_STORAGE_KEY_FOR_PENDING_SHABAD_REVIEW,
        JSON.stringify(dataToSubmit),
      );
      window.location.href = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(
        window.location.href,
      )}`;
      return;
    }

    setFeedbackData(dataToSubmit);
    postFeedback(dataToSubmit);
  };

  // Pull any previously-submitted feedback so the form opens populated.
  useEffect(() => {
    if (user && user.email) {
      const fetchUserFeedback = async () => {
        try {
          const response = await fetch(`/api/feedback/${shabadId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: user.email }),
          });
          const json = await response.json();
          if (json?.feedback) {
            setFeedbackData(json.feedback);
          }
        } catch (error) {
          console.error('Error fetching feedback:', error);
        }
      };
      fetchUserFeedback();
      setFeedbackData((prev) => ({ ...prev, email: user.email }));
    }
  }, [user, shabadId]);

  // After SSO login the user lands back here — replay the pending payload
  // we stashed before redirecting so they don't have to re-fill the form.
  useEffect(() => {
    if (!user) return;
    const pendingDataStr = localStorage.getItem(LOCAL_STORAGE_KEY_FOR_PENDING_SHABAD_REVIEW);
    if (!pendingDataStr) return;
    try {
      const pendingData: FeedbackData = JSON.parse(pendingDataStr);
      if (pendingData.shabadId === parseInt(shabadId, 10)) {
        setFeedbackData(pendingData);
        postFeedback(pendingData);
        localStorage.removeItem(LOCAL_STORAGE_KEY_FOR_PENDING_SHABAD_REVIEW);
        if (shabadFeedbackRef.current && teekaFeedbackRef.current && sourceRef.current) {
          shabadFeedbackRef.current.value = pendingData.overallFeedback;
          teekaFeedbackRef.current.value = pendingData.teekaFeedback;
          sourceRef.current.value = pendingData.source;
        }
      }
    } catch (e) {
      console.error('Error parsing pending feedback:', e);
      localStorage.removeItem(LOCAL_STORAGE_KEY_FOR_PENDING_SHABAD_REVIEW);
    }
  }, [user, shabadId]);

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

  // Generic callback ref used by overallFeedback / teekaFeedback / source
  // textareas + input. Lets a saved value seed an uncontrolled field
  // without fighting the onInput resize handler.
  const setTextAreaRef = useCallback(
    (
      node: HTMLTextAreaElement | HTMLInputElement | null,
      nodeRef: React.MutableRefObject<HTMLTextAreaElement | HTMLInputElement | null>,
      savedValue: string,
    ) => {
      nodeRef.current = node;
      if (node && savedValue && node.value !== savedValue) {
        node.value = savedValue;
        if (node instanceof HTMLTextAreaElement) {
          node.style.height = 'auto';
          node.style.height = node.scrollHeight + 'px';
        }
      }
    },
    [feedbackData.overallFeedback, feedbackData.teekaFeedback, feedbackData.source],
  );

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
              <h3 className="review-heading">{TEXTS.SHABAD_RATING.HEADING}</h3>
              <p className="review-tagline">{TEXTS.SHABAD_RATING.TAGLINE}</p>
              <ShabadRating updateRating={addStarRating} currentRating={feedbackData.rating} />
              <h5 className="feedback-question">{TEXTS.SHABAD_RATING.FEEDBACK}</h5>
              <textarea
                name="shabadFeedback"
                ref={(node) =>
                  setTextAreaRef(node, shabadFeedbackRef, feedbackData.overallFeedback)
                }
                onInput={resizeTextarea}
                className="feedback-textarea"
                placeholder="Enter your feedback here"
              />
              <hr />
              <h5 className="review-heading">{TEXTS.SHABAD_RATING.TEEKA_REVIEW_HEADING}</h5>
              <p className="review-tagline">{TEXTS.SHABAD_RATING.TEEKA_REVIEW_TAGLINE}</p>
              <textarea
                name="teekaFeedback"
                ref={(node) =>
                  setTextAreaRef(node, teekaFeedbackRef, feedbackData.teekaFeedback)
                }
                onInput={resizeTextarea}
                className="feedback-textarea"
                placeholder={TEXTS.SHABAD_RATING.TEEKA_REVIEW_PLACEHOLDER}
              />
              <hr />
              <h5 className="review-heading">{TEXTS.SHABAD_RATING.SOURCE_HEADING}</h5>
              <p className="review-tagline">{TEXTS.SHABAD_RATING.SOURCE_TAGLINE}</p>
              <input
                type="text"
                name="source"
                ref={(node) => setTextAreaRef(node, sourceRef, feedbackData.source)}
                className="feedback-textarea"
                placeholder="Enter the source URL"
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
