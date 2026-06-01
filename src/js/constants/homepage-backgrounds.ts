// Predefined homepage background images. Drop the corresponding assets
// at /public/assets/images/homepage-backgrounds/. Keep the list at
// length 6 (spec).
export interface HomepageBackgroundOption {
  key: string;
  label: string;
  src: string;
}

export const HOMEPAGE_BACKGROUNDS: HomepageBackgroundOption[] = [
  { key: 'gurdwara-day', label: 'Gurdwara', src: '/assets/images/homepage-backgrounds/bg-1.png' },
  { key: 'harmandir-mist', label: 'Harmandir Sahib (Mist)', src: '/assets/images/homepage-backgrounds/bg-2.png' },
  { key: 'gurdwara-garden', label: 'Gurdwara Gardens', src: '/assets/images/homepage-backgrounds/bg-3.png' },
  { key: 'nishan-sahib', label: 'Nishan Sahib', src: '/assets/images/homepage-backgrounds/bg-4.png' },
  { key: 'palki-sahib', label: 'Palki Sahib', src: '/assets/images/homepage-backgrounds/bg-5.png' },
  { key: 'gurdwara-sunset', label: 'Sunset Gurdwara', src: '/assets/images/homepage-backgrounds/bg-6.png' },
];

export const getHomepageBackgroundByKey = (key: string) =>
  HOMEPAGE_BACKGROUNDS.find((b) => b.key === key);
