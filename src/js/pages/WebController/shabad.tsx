import React, { useCallback } from 'react';
import PropTypes from 'prop-types';

import Pankti from './Pankti';

const ControllerShabad = ({ data, highlight, homeId, socket, controllerPin, resultType }) => {
  const handlePanktiClick = useCallback((verseId, shabadId, lineCount) => {
    const isItCeremony = data.ceremonyInfo;
    const isItBani = data.baniInfo;
    socket.emit('data', {
      host: "sttm-web",
      type: resultType,
      pin: controllerPin,
      ceremonyId: isItCeremony ? isItCeremony.ceremonyID : null,
      baniId: isItBani ? isItBani.baniID : null,
      shabadId,
      verseId,
      lineCount,
    });
  }, [data, socket, controllerPin, resultType]);

  return (
    <div id="shabad" className="controller-shabad shabad display">
      <div className="shabad-container">
        <Pankti
          type="shabad"
          gurbani={data.verses}
          highlight={highlight}
          homeId={homeId}
          splitView={false}
          unicode={false}
          larivaar={false}
          fontSize={1.5}
          fontFamily="gurmukhi_heavy"
          larivaarAssist={false}
          translationLanguages={[]}
          transliterationLanguages={[]}
          centerAlignGurbani={true}
          onPanktiClick={handlePanktiClick}
          socket={socket}
        />
      </div>
    </div>
  );
};

ControllerShabad.propTypes = {
  data: PropTypes.object,
  highlight: PropTypes.number,
  homeId: PropTypes.number,
  socket: PropTypes.object,
  controllerPin: PropTypes.number,
  resultType: PropTypes.string,
};

export default ControllerShabad;
