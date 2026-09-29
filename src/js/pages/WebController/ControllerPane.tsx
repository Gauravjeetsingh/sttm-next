import React from 'react';
import { GurbaniVerseList, Icon, PrimaryButton, Tooltip, type GurbaniVerse } from '@khalisfoundation/sikhi-ui';
import ShabadControls from '@/components/ShabadControls';

interface ControllerPaneShabadData {
  verses?: GurbaniVerse[];
  highlight?: number | string;
}

interface ControllerPaneProps {
  shabadData: ControllerPaneShabadData | null;
  desktopSettings: Record<string, unknown> | null;
  updateSettings: (settings: Record<string, unknown>) => void;
  shabadControlsProps: Record<string, unknown>;
  fontSize?: number;
  className?: string;
  compactIcon?: boolean;
  /** Currently-announced text. When set, replaces the verse preview with a
   *  large centered announcement display (mirrors the desktop projection). */
  activeAnnouncement?: string | null;
}

const TypedShabadControls = ShabadControls as unknown as React.ComponentType<Record<string, unknown>>;

const ControllerPane: React.FC<ControllerPaneProps> = ({
  shabadData,
  desktopSettings,
  updateSettings,
  shabadControlsProps,
  fontSize = 2,
  className,
  compactIcon = false,
  activeAnnouncement,
}) => {
  const activeVerse =
    shabadData?.verses?.find((v) => v.verseId === shabadData?.highlight) ??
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
          <TypedShabadControls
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
          <Icon name="cog-four-solid" className={compactIcon ? 'sui-icon--base' : 'sui-icon--md'} />
        </PrimaryButton>
      </Tooltip>

      {activeAnnouncement !== null && activeAnnouncement !== undefined ? (
        <div className="announcement-display">
          <p className="announcement-display__text">{activeAnnouncement}</p>
        </div>
      ) : (
        activeVerse && (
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
        )
      )}
    </div>
  );
};

export default ControllerPane;
