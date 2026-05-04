import React from 'react';
import { PrimaryButton } from '@sikhi-ui/core';

interface ShortcutsListProps {
  socket: { emit: (event: string, payload: unknown) => void } | null;
  controllerPin: number;
  compact?: boolean;
}

const SLIDE_TEXT: Record<string, string> = {
  'waheguru-slide': 'vwihgurU',
  'moolmantra-slide': '<> siq nwmu krqw purKu inrBau inrvYru Akwl mUriq AjUnI sYBM gur pRswid ]',
  'blank-slide': '',
};

const SHORTCUTS = [
  { id: 'waheguru-slide', label: 'vwihgurU', gurbaniFont: true },
  { id: 'moolmantra-slide', label: 'Mool Mantra' },
  { id: 'blank-slide', label: 'Blank Slide' },
  { id: 'anand-slide', label: 'Anand Sahib' },
];

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const ShortcutsList: React.FC<ShortcutsListProps> = ({ socket, controllerPin, compact }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleClick = (id: string) => (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    const prevSlide = document.querySelector('.active-slide');
    prevSlide?.classList.remove('active-slide');
    button.classList.add('active-slide');

    if (id === 'anand-slide') {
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
      text: SLIDE_TEXT[id],
      isGurmukhi: true,
      isAnnouncement: true,
    });
  };

  const handleCustomImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      // eslint-disable-next-line no-alert
      alert('Only PNG or JPEG images are supported.');
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    socket?.emit('data', {
      host: 'sttm-web',
      type: 'image',
      pin: controllerPin,
      image: dataUrl,
      name: file.name,
    });
  };

  return (
    <div className="shortcut-sidebar-wrap">
      <div className="shortcut-sidebar">
        {SHORTCUTS.map((s) => (
          <PrimaryButton
            key={s.id}
            id={s.id}
            variant="muted"
            size={compact ? 'sm' : undefined}
            shape={compact ? 'circle' : undefined}
            className={`shortcut-slide${s.gurbaniFont ? ' gurbani-font' : ''}`}
            onClick={handleClick(s.id)}
          >
            {s.label}
          </PrimaryButton>
        ))}
        <PrimaryButton
          id="custom-image-slide"
          variant="muted"
          size={compact ? 'sm' : undefined}
          shape={compact ? 'circle' : undefined}
          className="shortcut-slide"
          onClick={handleCustomImageClick}
        >
          Custom Image
        </PrimaryButton>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  );
};

export default ShortcutsList;
