import React from 'react';
import { Icon, PrimaryButton, Tooltip, type GurbaniVerse } from '@khalisfoundation/sikhi-ui';
import ShabadControls from '@/components/ShabadControls';
import type { DesktopDisplay, DesktopFontSizes } from '@/pages/Presenter/presenter-defaults';
import PresenterPreview from './PresenterPreview';

interface ControllerPaneShabadData {
  verses?: GurbaniVerse[];
  highlight?: number | string;
}

interface ControllerPaneProps {
  shabadData: ControllerPaneShabadData | null;
  desktopSettings: Record<string, unknown> | null;
  updateSettings: (settings: Record<string, unknown>) => void;
  shabadControlsProps: Record<string, unknown>;
  className?: string;
  compactIcon?: boolean;
  /** Currently-announced text. When set, the preview shows it instead of the
   *  verse (as the desktop projects it). */
  activeAnnouncement?: string | null;
}

const TypedShabadControls = ShabadControls as unknown as React.ComponentType<Record<string, unknown>>;

const ControllerPane: React.FC<ControllerPaneProps> = ({
  shabadData,
  desktopSettings,
  updateSettings,
  shabadControlsProps,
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

      <PresenterPreview
        verse={activeVerse}
        announcement={activeAnnouncement}
        fontSizes={desktopSettings?.fontSizes as DesktopFontSizes | undefined}
        display={desktopSettings?.display as DesktopDisplay | undefined}
      />
    </div>
  );
};

export default ControllerPane;
