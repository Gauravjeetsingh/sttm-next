// Input: a shabad row from the banidb fetch with the user's favorite
// row already merged in via getFormattedShabads (so `verseId` + `createdAt`
// come from the favorite, `verses`/`shabadInfo` come from banidb).
const convertApiDataToFavoriteShabad = (apiShabadData: any) => {
  const verseMatch = apiShabadData.verses?.find(
    (v: any) => v.verseId === apiShabadData.verseId,
  );
  return {
    ...apiShabadData.shabadInfo,
    ...(verseMatch ?? apiShabadData.verses?.[0]),
    createdAt: apiShabadData.createdAt,
  };
};

export default convertApiDataToFavoriteShabad;
