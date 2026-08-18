// The Khalis AI corpus keys shabads as `sttm:shabad:<N>`, where <N> is the
// upstream banidb ShabadID (see corpus-importer/jsonl-reader.ts). Strip the
// prefix to get the id the app + banidb use for loading/navigation.

const SHABAD_ID_PREFIX = 'sttm:shabad:';

// Returns the banidb ShabadID for a Khalis AI shabadId, or null if it isn't in
// the expected `sttm:shabad:<N>` form.
export function toBanidbShabadId(khalisShabadId: string): string | null {
  if (!khalisShabadId.startsWith(SHABAD_ID_PREFIX)) return null;
  const id = khalisShabadId.slice(SHABAD_ID_PREFIX.length);
  return /^\d+$/.test(id) ? id : null;
}

// Answer-verse evidence ids have the form
// `sttm:shabad:N:pss_english:<version>:verse:<banidbVerseID>`; the final segment
// is the banidb VerseID. Returns it as a string, or null for non-verse units
// (`:full:k` / `:rahao:k`).
export function banidbVerseIdFromEvidenceId(evidenceId: string): string | null {
  const match = /:verse:(\d+)$/u.exec(evidenceId);
  return match ? match[1] : null;
}

// Inverse of `toBanidbShabadId`: the Khalis AI `sttm:shabad:<N>` id for a banidb
// ShabadID, used when the app hands a user-chosen shabad back to the backend
// (e.g. to regenerate an answer grounded in that shabad).
export function toKhalisShabadId(banidbShabadId: string): string {
  return `${SHABAD_ID_PREFIX}${banidbShabadId}`;
}
