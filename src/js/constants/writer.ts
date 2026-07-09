export const SOURCE_WRITER_FILTER = {
    'G': [22, 47, 48, 49, 50, 51, 52, 53, 54],      // Guru Granth Sahib Ji
    'D': [47],                                      // Dasam Granth Sahib
    'B': [22],                                      // Bhai Gurdas Ji Vaaran
    'A': [50, 51, 52, 54],                          // Amrit Keertan
    'S': [49],                                      // Bhai Gurdas Singh Ji Vaaran
    'N': [48],                                      // Bhai Nand Lal Ji Vaaran
    'R': ['all', 47, 48, 49, 50, 51, 52, 53, 54],   // Rehatnamas & Panthic Sources - include
}

// Writer display name → banidb WriterID. Kept here for reuse (e.g. linking a
// writer name to a filtered search).
export const WRITER_NAME_TO_ID: Record<string, number> = {
  'Guru Nanak Dev Ji': 1,
  'Guru Angad Dev Ji': 2,
  'Guru Amar Daas Ji': 3,
  'Guru Raam Daas Ji': 4,
  'Guru Arjan Dev Ji': 5,
  'Guru Tegh Bahaadur Ji': 6,
  'Bhagat Beni Ji': 8,
  'Bhagat Dhannaa Ji': 9,
  'Bhagat Trilochan Ji': 10,
  'Bhagat Jaidev Ji': 11,
  'Bhagat Kabeer Ji': 12,
  'Bhagat Naam Dev Ji': 13,
  'Bhagat Ravi Daas Ji': 16,
  'Bhagat Sheikh Fareed Ji': 21,
  'Bhai Gurdaas Ji': 22,
};
