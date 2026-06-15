// Item shape used by the Pothi View panel (legacy name: Multi View).
// Started as shabad-only; now a discriminated union so the same panel
// can hold banis too. `id` is the stable identity used to de-dup +
// remove — for shabads that's the highlight verseId, for banis the
// baaniId. `type` is added so consumers can route rendering + URL
// emission per kind.

export interface IMultipleShabadItem {
  type?: 'shabad';
  id?: number;
  verseId: number;
  shabadId?: number;
  verse?: string;
  url?: string;
}

export interface IMultipleBaniItem {
  type: 'bani';
  id: number;
  baaniId: number;
  title: string;
  url?: string;
}

export type IMultipleShabadsProps = IMultipleShabadItem | IMultipleBaniItem;
