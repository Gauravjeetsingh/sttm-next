// Dev-only fallback so the hukamnama page renders something usable when
// the BaniDB API rate-limits us (returns 429 for /hukamnamas/today).
// Mirrors the shape consumed by getHukamnama() -> Layout -> Meta, with
// empty verses and minimal metadata.

const today = new Date();

export const DEV_HUKAMNAMA_STUB = {
  date: {
    gregorian: {
      date: today.getDate(),
      month: today.getMonth() + 1,
      year: today.getFullYear(),
    },
  },
  shabads: [
    {
      shabadInfo: {
        shabadId: 0,
        shabadName: 'Hukamnama (dev stub)',
        source: {
          sourceId: 'G',
          english: 'Sri Guru Granth Sahib Ji',
          pageNo: null,
        },
        writer: {
          writerID: 1,
          english: 'Guru Arjan Dev Ji',
        },
        raag: {
          raagID: null,
          english: null,
        },
      },
      verses: [],
    },
  ],
};

export const isHukamnamaUrl = (url: string): boolean =>
  /\/v2\/hukamnamas?\b/.test(url);
