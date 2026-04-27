import React from 'react';

interface ShortcutsListProps {
  socket: { emit: (event: string, payload: unknown) => void } | null;
  controllerPin: number;
}

const SLIDE_TEXT: Record<string, string> = {
  'waheguru-slide': 'vwihgurU',
  'moolmantra-slide': '<> siq nwmu krqw purKu inrBau inrvYru Akwl mUriq AjUnI sYBM gur pRswid ]',
  'blank-slide': '',
};

const ShortcutsList: React.FC<ShortcutsListProps> = ({ socket, controllerPin }) => {
  const handleClick = (e: React.MouseEvent<HTMLLIElement>) => {
    const activeSlide = e.currentTarget;
    const prevSlide = document.querySelector('.active-slide');
    prevSlide?.classList.remove('active-slide');
    activeSlide.classList.add('active-slide');

    if (activeSlide.id === 'anand-slide') {
      socket?.emit('data', {
        host: 'sttm-web',
        type: 'ceremony',
        ceremonyId: 3,
        verseId: 26106,
        pin: controllerPin,
      });
      return;
    }

    socket?.emit('data', {
      host: 'sttm-web',
      type: 'text',
      pin: controllerPin,
      text: SLIDE_TEXT[activeSlide.id],
      isGurmukhi: true,
      isAnnouncement: true,
    });
  };

  return (
    <ul className="sidebar shortcut-sidebar">
      <li className="gurbani-font shortcut-slide" id="waheguru-slide" onClick={handleClick}>
        vwihgurU
      </li>
      <li className="shortcut-slide" id="moolmantra-slide" onClick={handleClick}>
        Mool Mantra
      </li>
      <li className="shortcut-slide" id="blank-slide" onClick={handleClick}>
        Blank Slide
      </li>
      <li className="shortcut-slide" id="anand-slide" onClick={handleClick}>
        Anand Sahib
      </li>
    </ul>
  );
};

export default ShortcutsList;
