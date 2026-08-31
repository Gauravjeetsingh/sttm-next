export interface VerseFeedback {
  verseId: number;
  status: 'approved' | 'rejected' | '';
  translationId: number;
  details: {
    category: string;
    suggested: string;
    comment: string;
  };
}

export interface FeedbackData {
  rating: {
    accuracy: number;
    readability: number;
    tone: number;
    appropriateness: number;
  };
  overallFeedback: string;
  teekaFeedback: string;
  source: string;
  verses: VerseFeedback[];
  email: string;
  shabadId: number;
}

export interface AI_Translation_Text {
  // "pss" (full translation), "pss_simple" (short) or "pss-padarth" (word meanings).
  type?: string;
  prompt_id: number;
  run_id: number;
  translation_id: number;
  translation_text: string;
  is_scholar_reviewed?: number;
}

export type RatingType = 'accuracy' | 'readability' | 'tone' | 'appropriateness';
