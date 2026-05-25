import React, { useEffect, useState } from 'react';
import { Box, Dialog, Icon, PrimaryButton } from '@sikhi-ui/core';

import { Verse } from './interfaces';
import { DiffInput } from '../DiffInput';
import { VerseFeedback, AI_Translation_Text } from '@/types/shabad-review';
import { TEXTS } from '@/constants';

interface VerseReviewProps {
  verse: Verse;
  currentFeedback: VerseFeedback | null;
  updateFeedback: (feedback: VerseFeedback) => void;
}

const VerseReview: React.FC<VerseReviewProps> = ({
  verse,
  currentFeedback,
  updateFeedback,
}) => {
  const [status, setStatus] = useState<'approved' | 'rejected' | ''>('');
  const [isPopupOpen, setPopupOpen] = useState(false);
  const [comment, setComment] = useState(currentFeedback?.details.comment || '');
  const [translationText, setTranslationText] = useState('');
  const [suggested, setSuggested] = useState(currentFeedback?.details.suggested || '');
  const [translationId, setTranslationId] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number>(0);

  // Sync local state when a previously-saved feedback payload arrives.
  useEffect(() => {
    if (!currentFeedback) return;
    if (currentFeedback.status !== status) setStatus(currentFeedback.status);
    if (currentFeedback.details.comment !== comment) setComment(currentFeedback.details.comment);
    if (currentFeedback.details.suggested !== suggested) setSuggested(currentFeedback.details.suggested);
    if (currentFeedback.translationId && currentFeedback.translationId !== translationId) {
      setTranslationId(currentFeedback.translationId);
    }
    const categoryIndex = Object.keys(TEXTS.VERSE_REVIEW_OPTIONS).findIndex(
      (key) => TEXTS.VERSE_REVIEW_OPTIONS[Number(key)] === currentFeedback.details.category,
    );
    if (categoryIndex !== selectedOption && categoryIndex !== -1) {
      setSelectedOption(categoryIndex);
    }
  }, [currentFeedback]);

  // Pull the AI translation for this verse so the user reviews the AI
  // text rather than the canonical bdb translation.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/ai-translations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verse_id: [verse.verseId] }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (cancelled) return;
        const aiTranslation = data?.verses?.[verse.verseId];
        if (!aiTranslation) return;
        let text = '';
        (aiTranslation.text || []).forEach((item: AI_Translation_Text) => {
          text += item.translation_text + ' ';
          setTranslationId(item.translation_id);
        });
        const trimmed = text.trim();
        setTranslationText(trimmed);
        setSuggested(trimmed);
      })
      .catch((error) => {
        console.error('Error fetching AI translations:', error);
      });
    return () => {
      cancelled = true;
    };
  }, [verse]);

  useEffect(() => {
    if (status === '' || comment === '') return;
    updateFeedback({
      verseId: verse.verseId,
      status,
      translationId,
      details: {
        category: TEXTS.VERSE_REVIEW_OPTIONS[selectedOption],
        suggested,
        comment,
      },
    });
  }, [suggested, comment]);

  const approveVerse = () => {
    if (status === 'approved') return;
    setStatus('approved');
    updateFeedback({
      verseId: verse.verseId,
      status: 'approved',
      translationId,
      details: {
        category: TEXTS.VERSE_REVIEW_OPTIONS[selectedOption],
        suggested: translationText,
        comment: '',
      },
    });
  };

  const rejectVerse = () => {
    if (status === 'rejected') return;
    setStatus('rejected');
    updateFeedback({
      verseId: verse.verseId,
      status: 'rejected',
      translationId,
      details: {
        category: TEXTS.VERSE_REVIEW_OPTIONS[selectedOption],
        suggested: translationText,
        comment: '',
      },
    });
  };

  const addVerseDetails = () => {
    if (status === '') return;
    updateFeedback({
      verseId: verse.verseId,
      status,
      translationId,
      details: {
        category: TEXTS.VERSE_REVIEW_OPTIONS[selectedOption],
        suggested,
        comment,
      },
    });
    closePopup();
  };

  const openPopup = () => setPopupOpen(true);
  const closePopup = () => setPopupOpen(false);

  const hasDetails = !!(currentFeedback?.details.suggested || currentFeedback?.details.comment);

  return (
    <Box
      variant="glass"
      className={`verse-review-card${status ? ` verse-review-card--${status}` : ''}`}
    >
      <div className="verse-review-card__content">
        <p className="verse-review-card__gurmukhi">{verse.verse.unicode}</p>
        {verse.translation?.pu?.ss?.gurmukhi && (
          <div className="verse-review-card__teeka">
            <span className="verse-review-card__caption">Prof Sahib Singh&apos;s teeka</span>
            <p className="gurbani-font">{verse.translation.pu.ss.gurmukhi}</p>
          </div>
        )}
        <div className="verse-review-card__translation">
          <span className="verse-review-card__caption">Translation</span>
          <p>{translationText || '—'}</p>
        </div>
      </div>

      <div className="verse-review-card__actions">
        <PrimaryButton
          variant={status === 'approved' ? 'default' : 'outline'}
          mode="icon"
          size="sm"
          aria-label="Approve translation"
          aria-pressed={status === 'approved'}
          onClick={approveVerse}
          className="verse-review-card__btn verse-review-card__btn--approve"
        >
          <Icon name="star-solid" size={18} />
        </PrimaryButton>
        <PrimaryButton
          variant={status === 'rejected' ? 'destructive' : 'outline'}
          mode="icon"
          size="sm"
          aria-label="Reject translation"
          aria-pressed={status === 'rejected'}
          onClick={rejectVerse}
          className="verse-review-card__btn verse-review-card__btn--reject"
        >
          <Icon name="x" size={18} />
        </PrimaryButton>
        {status === 'rejected' && (
          <PrimaryButton
            variant="link"
            size="sm"
            onClick={openPopup}
            className="verse-review-card__details-btn"
          >
            <span>{hasDetails ? 'Edit' : 'Add'} details</span>
          </PrimaryButton>
        )}
      </div>

      <Dialog
        isOpen={isPopupOpen}
        onClose={closePopup}
        variant="glass"
        className="verse-review-dialog"
        headerLeft={<h3 className="verse-review-dialog__title">Feedback on this verse</h3>}
        headerRight={
          <PrimaryButton
            variant="plain"
            mode="icon"
            size="sm"
            aria-label="Close"
            onClick={closePopup}
          >
            <Icon name="x" size={20} />
          </PrimaryButton>
        }
      >
        <h4 className="verse-review-dialog__gurmukhi">{verse.verse.unicode}</h4>
        {verse.translation?.pu?.ss?.gurmukhi && (
          <p className="verse-review-dialog__teeka gurbani-font">
            {verse.translation.pu.ss.gurmukhi}
          </p>
        )}
        <label className="verse-review-dialog__label">Suggest Edits (optional)</label>
        <DiffInput
          actualText={translationText}
          editedText={suggested}
          updateText={setSuggested}
        />
        <label className="verse-review-dialog__label" htmlFor="verse-category">
          What is wrong with translation?
        </label>
        <select
          id="verse-category"
          name="category"
          className="verse-review-dialog__select"
          value={selectedOption}
          onChange={(e) => setSelectedOption(parseInt(e.target.value, 10))}
        >
          <option value="0" disabled>
            {TEXTS.VERSE_REVIEW_OPTIONS[0]}
          </option>
          <option value="1">{TEXTS.VERSE_REVIEW_OPTIONS[1]}</option>
          <option value="2">{TEXTS.VERSE_REVIEW_OPTIONS[2]}</option>
          <option value="3">{TEXTS.VERSE_REVIEW_OPTIONS[3]}</option>
          <option value="4">{TEXTS.VERSE_REVIEW_OPTIONS[4]}</option>
        </select>
        {selectedOption !== 0 && (
          <textarea
            className="verse-review-dialog__textarea"
            placeholder="Enter your feedback here"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        )}
        <div className="verse-review-dialog__actions">
          <PrimaryButton variant="default" size="base" onClick={addVerseDetails}>
            Submit
          </PrimaryButton>
        </div>
      </Dialog>
    </Box>
  );
};

export default VerseReview;
