import React from 'react';
import { Badge } from '@khalisfoundation/sikhi-ui';
import { useAppSelector } from '@/features/store/hooks';
import type { PothiFolder, PothiItem } from '@/features/pothi/pothiSlice';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface PothiListProps {
  socket?: { emit: (event: string, payload: unknown) => void } | null;
  controllerPin?: number;
  onShabadOpen?: (shabadId: number, verseId?: number) => void;
  onBaniSelect?: (baniId: number) => void;
  onClose?: () => void;
}

// The operator's saved MyPothi folders, browsable from the controller. Read-only
// (folders are created/edited on the MyPothi page); tapping an item pushes it to
// the connected display + the controller's own pane, mirroring HistoryList. The
// data comes straight from the persisted `pothi` slice, so no fetch is needed —
// the same source the MyPothi page and FolderGrid read.
export const PothiList: React.FC<PothiListProps> = ({
  socket,
  controllerPin,
  onShabadOpen,
  onBaniSelect,
  onClose,
}) => {
  const folders = useAppSelector(
    (state) => (state.pothi?.folders ?? []) as PothiFolder[],
  );

  const handleOpen = (item: PothiItem) => {
    if (item.type === 'shabad') {
      clickEvent({
        action: ACTIONS.CONTROLLER_POTHI_ITEM_CLICKED,
        label: `shabad:${item.shabadId}`,
      });
      socket?.emit('data', {
        host: 'sttm-web',
        type: 'shabad',
        pin: controllerPin,
        shabadId: item.shabadId,
        ...(item.verseId ? { verseId: item.verseId } : {}),
      });
      onShabadOpen?.(item.shabadId, item.verseId);
    } else {
      clickEvent({
        action: ACTIONS.CONTROLLER_POTHI_ITEM_CLICKED,
        label: `bani:${item.baaniId}`,
      });
      socket?.emit('data', {
        host: 'sttm-web',
        type: 'bani',
        pin: controllerPin,
        baniId: item.baaniId,
      });
      onBaniSelect?.(item.baaniId);
    }
    onClose?.();
  };

  const totalItems = folders.reduce((n, f) => n + (f.items?.length ?? 0), 0);
  if (totalItems === 0) {
    return (
      <div className="bani-list">
        <p className="history-list__empty">
          No pothis yet. Create them in My Pothi to open them here.
        </p>
      </div>
    );
  }

  return (
    <div className="bani-list pothi-list">
      {folders.map((folder) => {
        const items = folder.items ?? [];
        if (items.length === 0) return null;
        return (
          <div key={folder.id} className="pothi-list__folder">
            <h3 className="pothi-list__folder-name">{folder.name}</h3>
            <ul className="bani-list__items">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="bani-list__item history-list__item"
                  onClick={() => handleOpen(item)}
                >
                  <Badge
                    variant={item.type === 'shabad' ? 'default' : 'secondary'}
                    size="xs"
                    shape="pill"
                  >
                    {item.type === 'shabad' ? 'Shabad' : 'Bani'}
                  </Badge>
                  <span className="gurbani-font">{item.name || item.title}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
};

export default PothiList;
