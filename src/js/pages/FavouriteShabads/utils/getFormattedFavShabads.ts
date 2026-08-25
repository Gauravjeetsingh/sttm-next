interface FavShabad {
  shabadId: number | null;
  [key: string]: unknown;
}
interface ShabadItem {
  shabadInfo: { shabadId: number };
  [key: string]: unknown;
}

const getFormattedShabads = (shabads: ShabadItem[], favShabads: FavShabad[]) => {
  const getFavShabad = (shabadId: number) =>
    favShabads.find((shabad) => shabad.shabadId === shabadId);
  const formattedShabads = shabads.map((shabad) => {
    return { ...shabad, ...getFavShabad(shabad.shabadInfo.shabadId) };
  });
  return formattedShabads;
};

export default getFormattedShabads;
