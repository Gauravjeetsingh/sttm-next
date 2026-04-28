import React from 'react';
import { getBaniCategories } from '@/util/api/sundar-gutka';

interface Bani {
  ID: number;
  gurmukhi: string;
}

interface BaniCategory {
  heading: string;
  banis: Bani[];
}

interface BaniListProps {
  socket: { emit: (event: string, payload: unknown) => void } | null;
  controllerPin: number;
  onBaniSelect?: (baniId: number) => void;
}

const BaniList: React.FC<BaniListProps> = ({ socket, controllerPin, onBaniSelect }) => {
  const [baniList, setBaniList] = React.useState<Bani[] | null>(null);

  React.useEffect(() => {
    fetch(process.env.BANIS_API_URL as string)
      .then((r) => r.json())
      .then((list) => setBaniList(list));
  }, []);

  const handleBaniClick = (baniId: number) => {
    socket?.emit('data', {
      host: 'sttm-web',
      type: 'bani',
      baniId,
      pin: controllerPin,
    });
    onBaniSelect?.(baniId);
  };

  if (!baniList) {
    return (
      <ul className="sidebar sg-sidebar">
        <div className="spinner" />
      </ul>
    );
  }

  const categories: BaniCategory[] = getBaniCategories(baniList);

  return (
    <ul className="sidebar sg-sidebar">
      {categories.map((c) => (
        <div key={`baniCategory${c.heading}`}>
          <p className="bani-category">{c.heading}</p>
          {c.banis.map((bani) => (
            <li
              key={`bani${bani.ID}`}
              className="gurbani-font bani-slide"
              data-bani-id={bani.ID}
              onClick={() => handleBaniClick(bani.ID)}
            >
              {bani.gurmukhi}
            </li>
          ))}
          <hr />
        </div>
      ))}
    </ul>
  );
};

export default BaniList;
