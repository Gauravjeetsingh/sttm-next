// ---------------------------------------------------------------------------
// Uniform Granth Index Structure
// ---------------------------------------------------------------------------

export interface GranthEntry {
  name: string;
  pages: [number, number];
  contributors?: string[];
  highlight?: number;
}

export interface GranthSection {
  title: string;
  entries: GranthEntry[];
}

export interface GranthIndex {
  name: string;
  source: 'G' | 'D';
  path: string;
  sections: GranthSection[];
}

// ---------------------------------------------------------------------------
// Sri Guru Granth Sahib Ji
// ---------------------------------------------------------------------------

const sggs: GranthIndex = {
  name: 'Sri Guru Granth Sahib Ji',
  source: 'G',
  path: 'sri-guru-granth-sahib',
  sections: [
    {
      title: 'Pre-Raga Section',
      entries: [
        { name: 'Japji Sahib', pages: [1, 8], contributors: ['Guru Nanak Dev Ji'] },
        { name: 'So Dar', pages: [8, 12], contributors: ['Guru Nanak Dev Ji', 'Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Sohilaa', pages: [12, 13], contributors: ['Guru Nanak Dev Ji', 'Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
      ],
    },
    {
      title: 'Sri Raga',
      entries: [
        { name: 'Gurbani', pages: [14, 53], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji', 'Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Ashtpadiyan (Octets)', pages: [53, 71], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'More Gurbani', pages: [71, 74], contributors: ['Guru Nanak Dev Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Pahrei (The Hours)', pages: [74, 78], contributors: ['Guru Nanak Dev Ji', 'Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Chhant (Lyrics)', pages: [78, 81], contributors: ['Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Vanjara (The Merchant)', pages: [81, 82], contributors: ['Guru Raam Daas Ji'] },
        { name: 'Sri Rag Ki Var Mahalla IV', pages: [83, 91], contributors: ['Guru Amar Daas Ji', 'Guru Raam Daas Ji', 'Guru Nanak Dev Ji'] },
        { name: 'Bhagat Bani', pages: [91, 93], contributors: ['Bhagat Kabeer Ji', 'Bhagat Trilochan Ji', 'Bhagat Beni Ji', 'Bhagat Ravi Daas Ji'] },
      ],
    },
    {
      title: 'Raga Majh',
      entries: [
        { name: 'Gurbani', pages: [94, 109], contributors: ['Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Ashtpadi (Octet)', pages: [109, 109], contributors: ['Guru Nanak Dev Ji'] },
        { name: 'Ashtpadiyan (Octets)', pages: [110, 129], contributors: ['Guru Amar Daas Ji'] },
        { name: 'Ashtpadi (Octet)', pages: [129, 130], contributors: ['Guru Raam Daas Ji'] },
        { name: 'Ashtpadiyan (Octets)', pages: [130, 133], contributors: ['Guru Arjan Dev Ji'] },
        { name: 'Bara Maha (Song of the 12 Months)', pages: [133, 136], contributors: ['Guru Arjan Dev Ji'] },
        { name: 'Din-Rayni (Day and Night)', pages: [136, 137], contributors: ['Guru Arjan Dev Ji'] },
        { name: 'Var in the Measure Majh', pages: [137, 150], contributors: ['Guru Nanak Dev Ji', 'Guru Angad Dev Ji', 'Guru Raam Daas Ji', 'Guru Amar Daas Ji'] },
      ],
    },
    {
      title: 'Raga Gauri',
      entries: [
        { name: 'Gurbani Raga Gauri', pages: [151, 185], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji', 'Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Quartets and Couplets', pages: [185, 220], contributors: ['Guru Arjan Dev Ji', 'Guru Tegh Bahaadur Ji'] },
        { name: 'Ashtpadiyan (Octets)', pages: [220, 234], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji'] },
        { name: 'Karhalei (Camel Drivers)', pages: [234, 235], contributors: ['Guru Raam Daas Ji'] },
        { name: 'Ashtpadiyan (Octets)', pages: [235, 242], contributors: ['Guru Arjan Dev Ji'] },
        { name: 'Chhant (Lyrics)', pages: [242, 249], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Bawan Akkhari (Acrostic)', pages: [250, 262], contributors: ['Guru Arjan Dev Ji'] },
        { name: 'Sukhmani (Jewel of Bliss)', pages: [262, 296], contributors: ['Guru Arjan Dev Ji'] },
        { name: 'Thittin (Lunar Dates)', pages: [296, 300], contributors: ['Guru Arjan Dev Ji'] },
        { name: 'Var', pages: [300, 323], contributors: ['Guru Raam Daas Ji', 'Guru Amar Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'More Bani', pages: [323, 330], contributors: ['Bhagat Kabeer Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Ashtpadi (Octet)', pages: [330, 340], contributors: ['Bhagat Kabeer Ji'] },
        { name: 'Bawan Akkhari (Acrostic)', pages: [340, 343], contributors: ['Bhagat Kabeer Ji'] },
        { name: 'Thiteen (Lunar Dates of Fortnight)', pages: [343, 344], contributors: ['Bhagat Kabeer Ji'] },
        { name: 'Var - Seven Days of the Week', pages: [344, 345], contributors: ['Bhagat Kabeer Ji'] },
        { name: 'Bhagat Bani', pages: [345, 346], contributors: ['Bhagat Naam Dev Ji', 'Bhagat Ravi Daas Ji'] },
      ],
    },
    {
      title: 'Raga Asa',
      entries: [
        { name: 'Gurbani', pages: [347, 348], contributors: ['Guru Nanak Dev Ji', 'Guru Raam Daas Ji'] },
        { name: 'Quartets', pages: [348, 364], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji'] },
        { name: 'Quintets', pages: [364, 365], contributors: ['Guru Amar Daas Ji'] },
        { name: 'In the Form/tune Kafi', pages: [365, 409], contributors: ['Guru Amar Daas Ji', 'Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Asavari (sub-measure)', pages: [409, 411], contributors: ['Guru Arjan Dev Ji', 'Guru Tegh Bahaadur Ji'] },
        { name: 'Ashtpadiyan (Octets) / in the tune Kafi', pages: [411, 432], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Patti (Acrostic)', pages: [432, 435], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji'] },
        { name: 'Chhant (Lyrics)', pages: [435, 462], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji', 'Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Asa di Var', pages: [462, 475], contributors: ['Guru Nanak Dev Ji', 'Guru Angad Dev Ji'] },
        { name: 'Bhagat Bani', pages: [475, 488], contributors: ['Bhagat Kabeer Ji', 'Bhagat Naam Dev Ji', 'Bhagat Ravi Daas Ji', 'Bhagat Dhannaa Ji', 'Bhagat Sheikh Fareed Ji'] },
      ],
    },
    {
      title: 'Raga Gujari',
      entries: [
        { name: 'Gurbani', pages: [489, 503], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji', 'Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Ashtpadiyan (Octets)', pages: [503, 508], contributors: ['Guru Nanak Dev Ji', 'Guru Amar Daas Ji', 'Guru Raam Daas Ji', 'Guru Arjan Dev Ji'] },
        { name: 'Gujari Ki Var', pages: [508, 517], contributors: ['Guru Amar Daas Ji'] },
        { name: 'Var', pages: [517, 526], contributors: ['Guru Arjan Dev Ji', 'Bhagat Kabeer Ji', 'Bhagat Naam Dev Ji', 'Bhagat Ravi Daas Ji', 'Bhagat Trilochan Ji', 'Bhagat Jaidev Ji'] },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Sri Dasam Granth Sahib
// ---------------------------------------------------------------------------

const dg: GranthIndex = {
  name: 'Sri Dasam Granth Sahib',
  source: 'D',
  path: 'sri-dasam-granth-sahib',
  sections: [
    {
      title: 'Sri Dasam Granth Sahib',
      entries: [
        { name: 'Jaap Sahib', pages: [1, 10] },
        { name: 'Akal Ustat', pages: [11, 38] },
        { name: 'Bachittar Natak', pages: [39, 73] },
        { name: 'Chandi Charitar Ukti Bilas', pages: [74, 100] },
        { name: 'Chandi Charitar II', pages: [100, 119], highlight: 78950 },
        { name: 'Vaar Sri Bhagouti Jee kee', pages: [119, 127], highlight: 80052 },
        { name: 'Gyan Prabodh', pages: [127, 155], highlight: 80410 },
        { name: 'Ath Chaubis Avtar', pages: [155, 611], highlight: 81827 },
        { name: 'Brahma Avtar', pages: [611, 635], highlight: 100482 },
        { name: 'Rudra Avtar', pages: [635, 709], highlight: 101932 },
        { name: 'Shabad Patshahi 10', pages: [709, 712], highlight: 105804 },
        { name: '33 Swayyee', pages: [712, 716], highlight: 105892 },
        { name: 'Khalsa Mahima', pages: [716, 717], highlight: 106028 },
        { name: 'Ath Sri Shastar Naam Mala Purana Likhyate', pages: [717, 809], highlight: 106046 },
        { name: 'Sri Charitropakhyan', pages: [809, 1386] },
        { name: 'Chaupai', pages: [1386, 1388], highlight: 140033 },
        { name: 'Zafarnamah', pages: [1389, 1389] },
        { name: 'Hikayat', pages: [1394, 1428], highlight: 140380 },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export const granthIndices: Record<string, GranthIndex> = {
  SGGS: sggs,
  DG: dg,
};
