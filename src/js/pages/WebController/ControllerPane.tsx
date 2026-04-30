import React from 'react';
import { GurbaniVerseList, Icon, PrimaryButton, Tooltip } from '@sikhi-ui/core';
import ShabadControls from '@/components/ShabadControls';

interface ControllerPaneProps {
  shabadData: {
    verses?: any[];
    highlight?: number | string;
  } | null;
  desktopSettings: any;
  updateSettings: (settings: any) => void;
  shabadControlsProps: any;
  fontSize?: number;
  className?: string;
  compactIcon?: boolean;
}

const ControllerPane: React.FC<ControllerPaneProps> = ({
  shabadData,
  desktopSettings,
  updateSettings,
  shabadControlsProps,
  fontSize = 2,
  className,
  compactIcon = false,
}) => {
  const activeVerse =
    shabadData?.verses?.find((v: any) => v.verseId === shabadData?.highlight) ??
    shabadData?.verses?.[0];

  return (
    <div className={`controller-pane ${className || ''}`}>
      <Tooltip
        trigger="click"
        position="bottom"
        showClose={false}
        maxWidth={420}
        className="controller-icon"
        content={
          <ShabadControls
            {...shabadControlsProps}
            isBaniController={true}
            updateSettings={updateSettings}
            desktopSettings={desktopSettings}
          />
        }
      >
        <PrimaryButton
          variant="plain"
          size="sm"
          mode="icon"
          aria-label="Open shabad controls"
        >
          <Icon name="cog-four-solid" className={compactIcon ? 'sui-icon--base' : 'sui-icon--lg'} />
        </PrimaryButton>
      </Tooltip>

      {activeVerse && (
        <GurbaniVerseList
          className="controller-shabad"
          verses={[activeVerse]}
          unicode
          fontSize={fontSize}
          translationFontSize={0.8}
          transliterationFontSize={0.8}
          transliterationLanguages={['english']}
          translationLanguages={['english']}
          englishTranslationSources={['BaniDB']}
        />
      )}
    </div>
  );
};

export default ControllerPane;
