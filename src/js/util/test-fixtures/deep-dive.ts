import type { DeepDiveResult } from '@/util/deep-dive-api';

// One deep dive in the endpoint's shape, shared by the tests that render one.
// Kept small: one selected line, one related Shabad on each path (scored and
// fallback) — the first with a bare id, the second with a corpus id.
export const DEEP_DIVE: DeepDiveResult = {
  shabadId: '1393',
  selectedVerses: [
    {
      verseId: 16224,
      evidenceId: 'sttm:shabad:1393:pss_english:2026-08-31:verse:16224',
      ordinal: 3,
      isRahao: false,
      text: 'I am a sinner, but still you are the forgiver.',
    },
  ],
  analysis: {
    supportQueries: ['Though I have erred, the Divine forgives', 'Take refuge and be pardoned'],
    deepenQueries: ['Forgetting the Divine is the root of sin'],
  },
  related: [
    {
      rank: 1,
      shabadId: '2872',
      relation: 'deepens',
      closeness: 0.86,
      scoreBasis: 'provider_relation',
      supports: { score: 0.61, reason: 'It too holds that the Divine pardons the one who errs.' },
      deepens: {
        score: 0.86,
        reason: 'It names refuge in the Guru as the way the erring seeker comes to praise.',
      },
      wholeShabadFit: 0.7,
      matchedVerse: {
        verseId: 32271,
        evidenceId: 'sttm:shabad:2872:pss_english:2026-08-31:verse:32271',
        ordinal: 2,
        isRahao: true,
        text: 'By taking refuge in the Guru, one should always praise the Divine.',
      },
    },
    {
      rank: 2,
      shabadId: 'sttm:shabad:4305',
      relation: 'related',
      closeness: 0.41,
      scoreBasis: 'normalized_rrf',
      supports: null,
      deepens: null,
      wholeShabadFit: null,
      matchedVerse: {
        verseId: 48010,
        evidenceId: 'sttm:shabad:4305:pss_english:2026-08-31:verse:48010',
        ordinal: 1,
        isRahao: false,
        text: 'A line search found without a judged relation.',
      },
    },
  ],
};
