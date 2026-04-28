import React, { useCallback, useEffect } from 'react';
import { GurbaniVerseList } from '@sikhi-ui/core';

interface ControllerShabadProps {
  data: {
    verses: any[];
    ceremonyInfo?: { ceremonyID?: any };
    baniInfo?: { baniID?: any };
  };
  highlight?: number;
  homeId?: number;
  socket: { emit: (event: string, payload: unknown) => void; on: (event: string, cb: (d: any) => void) => void } | null;
  controllerPin: number;
  resultType: string;
}

const ControllerShabad: React.FC<ControllerShabadProps> = ({
  data,
  highlight,
  socket,
  controllerPin,
  resultType,
}) => {
  const [activeVerseId, setActiveVerseId] = React.useState<number | undefined>(highlight);

  useEffect(() => {
    setActiveVerseId(highlight);
  }, [highlight]);

  useEffect(() => {
    if (!socket) return;
    socket.on('data', (d: any) => {
      if (d.host !== 'sttm-web' && d.verseChange && !d.homeId) {
        setActiveVerseId(d.highlight);
      }
    });
  }, [socket]);

  const handleVerseClick = useCallback(
    (verseId: number) => {
      const verse = data.verses?.find((v) => v.verseId === verseId);
      if (!verse) return;
      const isItCeremony = data.ceremonyInfo;
      const isItBani = data.baniInfo;
      socket?.emit('data', {
        host: 'sttm-web',
        type: resultType,
        pin: controllerPin,
        ceremonyId: isItCeremony ? isItCeremony.ceremonyID : null,
        baniId: isItBani ? isItBani.baniID : null,
        shabadId: verse.shabadId,
        verseId,
      });
      setActiveVerseId(verseId);
    },
    [data, socket, controllerPin, resultType]
  );

  return (
    <div className="controller-shabad-list">
      <GurbaniVerseList
        verses={data.verses}
        unicode
        highlight={activeVerseId}
        fontSize={1.125}
        translationFontSize={0.8}
        transliterationFontSize={0.8}
        translationLanguages={[]}
        transliterationLanguages={[]}
        onVerseClick={handleVerseClick}
      />
    </div>
  );
};

export default ControllerShabad;
