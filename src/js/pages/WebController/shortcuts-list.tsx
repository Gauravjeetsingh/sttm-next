import React, { useState } from 'react';
import {
  PrimaryButton,
  Icon,
  Dialog,
  FatehTabs,
  FatehTabList,
  FatehTab,
  FatehTabPanel,
} from '@sikhi-ui/core';
import { ShabadSearchPanel } from '@/pages/Home/ShabadSearchPanel';
import { BaaniSearchPanel } from '@/pages/Home/BaaniSearchPanel';
import type { CustomShabadData, CustomBaaniData } from '@/pages/Home/shortcut-types';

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

const ShortcutsList: React.FC<ShortcutsListProps> = ({ socket, controllerPin, compact }) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [tabIndex, setTabIndex] = useState(0);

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

  const handleAddShabad = (data: CustomShabadData) => {
    socket?.emit('data', {
      host: 'sttm-web',
      type: 'shabad',
      pin: controllerPin,
      shabadId: data.shabadId,
      verseId: data.verseId,
    });
    setIsAddOpen(false);
  };

  const handleAddBani = (data: CustomBaaniData) => {
    socket?.emit('data', {
      host: 'sttm-web',
      type: 'bani',
      pin: controllerPin,
      baniId: data.baaniId,
    });
    setIsAddOpen(false);
  };

  return (
    <>
      <div className="shortcut-sidebar-wrap">
        <div className="shortcut-sidebar">
          {SHORTCUTS.map((s) => (
            <PrimaryButton
              key={s.id}
              id={s.id}
              variant="muted"
              size="sm"
              shape={compact ? 'circle' : undefined}
              className={`shortcut-slide${s.gurbaniFont ? ' gurbani-font' : ''}`}
              onClick={handleClick(s.id)}
            >
              {s.label}
            </PrimaryButton>
          ))}
          <PrimaryButton
            id="add-new-shortcut"
            variant="amber"
            size="sm"
            shape={compact ? 'circle' : undefined}
            className="shortcut-slide"
            leftIcon={<Icon name="plus" className="sui-icon--sm" />}
            onClick={() => setIsAddOpen(true)}
          >
            Add new
          </PrimaryButton>
        </div>
      </div>

      <Dialog
        className="shortcut-edit-dialog controller-shortcut-add-dialog"
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        variant="dashed"
        headerLeft={
          <FatehTabs
            index={tabIndex}
            onChange={setTabIndex}
            className="controller-shortcut-add-dialog__tabs"
          >
            <FatehTabList>
              <FatehTab>Shabad</FatehTab>
              <FatehTab>Bani</FatehTab>
            </FatehTabList>
          </FatehTabs>
        }
        headerRight={
          <PrimaryButton
            variant="plain"
            mode="icon"
            size="sm"
            aria-label="Close"
            onClick={() => setIsAddOpen(false)}
          >
            <Icon
              name="x-circle-solid"
              className="sui-icon--base"
              fill="var(--sui-semantic-accent-default)"
            />
          </PrimaryButton>
        }
      >
        {tabIndex === 0 && <ShabadSearchPanel onAddShabad={handleAddShabad} />}
        {tabIndex === 1 && <BaaniSearchPanel onAddBaani={handleAddBani} />}
      </Dialog>
    </>
  );
};

export default ShortcutsList;
