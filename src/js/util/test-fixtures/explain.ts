import type { ShabadExplanation } from '@/util/explain-api';

// One explanation in the endpoint's shape, shared by the tests that render or
// store one. Kept small but with every section present.
export const EXPLANATION: ShabadExplanation = {
  teaching:
    'What this Shabad is about.\n\nWhat it *teaches* about that.\n\nWhere it leads the seeker.',
  progression: [
    { heading: "The seeker's condition", text: 'Where the shabad opens.' },
    { heading: 'Why it persists', text: 'What keeps the seeker there.' },
  ],
  passages: [
    { gurmukhi: ['ਸਤਿਗੁਰ', 'ਸਤਿਗੁਰ ਦੂਜੀ'], explanation: 'What this line means.' },
    { gurmukhi: ['ਨਾਨਕ'], explanation: 'What the second line means.\n\nAnd a second paragraph.' },
  ],
  key_terms: [{ term: 'Naam', meaning: 'What it means in this shabad.' }],
  living_this_teaching: [
    { kind: 'notice', text: 'Notice one' },
    { kind: 'practice', text: 'Practice one' },
  ],
  other_interpretations: [
    {
      source: 'Bhai Vir Singh (via SriGranth.org)',
      url: 'https://www.srigranth.org/example',
      verse: 'Verse 3',
      kind: 'substantive',
      sahib_singh_reading: 'How Prof. Sahib Singh reads the line.',
      other_reading: 'How this source reads it.',
      difference: 'What the two readings disagree about.',
      effect_on_meaning: 'How this changes the central teaching.',
    },
  ],
  one_thought: 'The whole teaching in one thought.',
};

export const EMPTY_EXPLANATION: ShabadExplanation = {
  teaching: '',
  progression: [],
  passages: [],
  key_terms: [],
  living_this_teaching: [],
  other_interpretations: [],
  one_thought: '',
};
