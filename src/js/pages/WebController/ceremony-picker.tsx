import React from 'react';
import { useCeremonies, type Ceremony } from './use-ceremonies';

const VISIBLE_IDS: number[] = [1, 3, 5];

interface CeremonyPickerProps {
  socket: { emit: (event: string, payload: unknown) => void } | null;
  controllerPin: number;
  onCeremonySelect?: (ceremonyId: number) => void;
}

export const CeremonyPicker: React.FC<CeremonyPickerProps> = ({
  socket,
  controllerPin,
  onCeremonySelect,
}) => {
  const { ceremonies, isLoading } = useCeremonies();

  if (isLoading) return <div className="spinner" />;

  const visible: Ceremony[] = (ceremonies ?? []).filter((c) =>
    VISIBLE_IDS.includes(c.ID)
  );

  const handleClick = (ceremony: Ceremony) => {
    socket?.emit('data', {
      host: 'sttm-web',
      type: 'ceremony',
      ceremonyId: ceremony.ID,
      pin: controllerPin,
    });
    onCeremonySelect?.(ceremony.ID);
  };

  return (
    <div className="bani-list">
      <ul className="bani-list__items">
        {visible.map((ceremony) => (
          <li
            key={ceremony.token}
            className="bani-list__item"
            onClick={() => handleClick(ceremony)}
          >
            {ceremony.gurmukhiUni}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CeremonyPicker;
