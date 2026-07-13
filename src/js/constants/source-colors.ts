/**
 * Color map for scripture sources — used in ShabadCard and search results
 * to visually distinguish different sources.
 */
export const SOURCE_COLORS: Record<string, string> = {
  G: '#f9a825', // Guru Granth Sahib Ji — amber/gold
  D: '#e8710a', // Dasam Granth Sahib — orange
  B: '#0d904f', // Bhai Gurdas Ji Vaaran — green
  A: '#9c27b0', // Amrit Keertan — purple
  S: '#00897b', // Bhai Gurdas Singh Ji Vaaran — teal
  N: '#ad1457', // Bhai Nand Lal Ji Vaaran — rose
  R: '#5c6bc0', // Rehatnamas & Panthic Sources — indigo
};

/**
 * Get the color for a source ID, with a fallback default
 */
export const getSourceColor = (sourceId?: string): string | undefined => {
  if (!sourceId) return undefined;
  return SOURCE_COLORS[sourceId];
};
