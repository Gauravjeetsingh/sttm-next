export interface GuruName {
  english: string;
  // AnmolLipi-encoded gurmukhi, used as the wire payload to the desktop so
  // the existing announcement overlay (gurmukhi_heavy font) renders it.
  gurmukhi: string;
  // Unicode gurmukhi, used for on-screen display in the web dialog.
  gurmukhiUni: string;
}

export const GURU_NAMES: GuruName[] = [
  {
    english: 'Dhan Guru Nanak Dev Jee',
    gurmukhi: 'DMn gurU nwnk dyv jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ',
  },
  {
    english: 'Dhan Guru Angad Dev Jee',
    gurmukhi: 'DMn gurU AMgd dyv jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਅੰਗਦ ਦੇਵ ਜੀ',
  },
  {
    english: 'Dhan Guru Amar Das Sahib Jee',
    gurmukhi: 'DMn gurU Amrdwsu swihb jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਅਮਰਦਾਸੁ ਸਾਹਿਬ ਜੀ',
  },
  {
    english: 'Dhan Guru Ram Das Sahib Jee',
    gurmukhi: 'DMn gurU rwmdws swihb jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਰਾਮਦਾਸ ਸਾਹਿਬ ਜੀ',
  },
  {
    english: 'Dhan Guru Arjun Dev Jee',
    gurmukhi: 'DMn gurU Arjun dyv jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਅਰਜੁਨ ਦੇਵ ਜੀ',
  },
  {
    english: 'Dhan Guru Hargobind Sahib Jee',
    gurmukhi: 'DMn gurU hirgoibMd swihb jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ',
  },
  {
    english: 'Dhan Guru Har Rai Sahib Jee',
    gurmukhi: 'DMn gurU hirrwie swihb jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਹਰਿਰਾਇ ਸਾਹਿਬ ਜੀ',
  },
  {
    english: 'Dhan Guru Har Krishan Sahib Jee',
    gurmukhi: 'DMn gurU hirikRSn swihb jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਹਰਿਕ੍ਰਿਸ਼ਨ ਸਾਹਿਬ ਜੀ',
  },
  {
    english: 'Dhan Guru Teg Bahadur Sahib Jee',
    gurmukhi: 'DMn gurU qyg bhwdr swihb jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਸਾਹਿਬ ਜੀ',
  },
  {
    english: 'Dhan Guru Gobind Singh Sahib Jee',
    gurmukhi: 'DMn gurU goibMd isMG swihb jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ',
  },
  {
    english: 'Dhan Guru Granth Sahib Jee',
    gurmukhi: 'DMn gurU gRMQ swihb jI',
    gurmukhiUni: 'ਧੰਨ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ',
  },
];
