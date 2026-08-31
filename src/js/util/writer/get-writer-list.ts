export const getWriterList = () => {
  const url = process.env.WRITERS_API_URL || 'https://api.banidb.com/v2/writers/';

  return new Promise((resolve, reject) => {
    const json = fetch(url).then((response) => response.json());
    json.then(
      (data) => {
        const { rows : writers } = data;
        const writerList = [];
        
        for (const writer of writers) {
          writerList.push({
            writerID: writer.WriterID,
            writerEnglish : writer.WriterEnglish
          })
        }

        // Remove unknown writer
        const newWriterList = writerList.slice(1);

        // add at first position
        newWriterList.unshift({writerID: 'all', writerEnglish: 'All Writers'})
        
        resolve(newWriterList);
      },
      (error) => { reject(error); });
  });
}
