// How wide the shabad page's reading column is (Display settings → Width).
// Compact is the original centred column; Wide widens it; Full Width fills
// the page, keeping a margin on both sides.
export const SHABAD_WIDTHS = ['compact', 'wide', 'full'] as const;

export type ShabadWidth = (typeof SHABAD_WIDTHS)[number];

export const DEFAULT_SHABAD_WIDTH: ShabadWidth = 'compact';

export const SHABAD_WIDTH_LABELS: Record<ShabadWidth, string> = {
  compact: 'Compact',
  wide: 'Wide',
  full: 'Full Width',
};

// A stored value from localStorage can be anything (an older or hand-edited
// entry); anything unknown reads as the default.
export const toShabadWidth = (value: unknown): ShabadWidth =>
  SHABAD_WIDTHS.find((width) => width === value) ?? DEFAULT_SHABAD_WIDTH;
