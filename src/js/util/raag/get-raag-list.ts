export const getRaagList = () => {
  const url = process.env.RAAGS_API_URL || 'https://api.banidb.com/v2/raags';

  return new Promise((resolve, reject) => {
    const json = fetch(url).then((response) => response.json());
    json.then(
      (data) => {
        const { rows: raags } = data;
        const raagList = [];

        for (const raag of raags) {
          raagList.push({
            raagID: raag.RaagID,
            raagEnglish: raag.RaagEnglish,
          });
        }

        // add "All Raags" at first position
        raagList.unshift({ raagID: 'all', raagEnglish: 'All Raags' });

        resolve(raagList);
      },
      (error) => {
        reject(error);
      }
    );
  });
};
