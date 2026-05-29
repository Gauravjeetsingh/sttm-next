// Predefined homepage background images. Drop the corresponding assets
// at /public/assets/images/homepage-backgrounds/. Keep the list at
// length 6 (spec).
export interface HomepageBackgroundOption {
  key: string;
  label: string;
  src: string;
}

export const HOMEPAGE_BACKGROUNDS: HomepageBackgroundOption[] = [
  { key: 'mountains', label: 'Mountains', src: '/assets/images/homepage-backgrounds/bg-1.jpg' },
  { key: 'sky', label: 'Sky', src: '/assets/images/homepage-backgrounds/bg-2.jpg' },
  { key: 'lake', label: 'Lake', src: '/assets/images/homepage-backgrounds/bg-3.jpg' },
  { key: 'forest', label: 'Forest', src: '/assets/images/homepage-backgrounds/bg-4.jpg' },
  { key: 'sunset', label: 'Sunset', src: '/assets/images/homepage-backgrounds/bg-5.jpg' },
  { key: 'gurdwara', label: 'Gurdwara', src: '/assets/images/homepage-backgrounds/bg-6.jpg' },
];

export const getHomepageBackgroundByKey = (key: string) =>
  HOMEPAGE_BACKGROUNDS.find((b) => b.key === key);
