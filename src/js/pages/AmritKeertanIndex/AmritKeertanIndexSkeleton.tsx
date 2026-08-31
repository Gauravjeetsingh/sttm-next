import React from 'react';
import { DataTable, Skeleton } from '@khalisfoundation/sikhi-ui';
import type { DataTableColumn, DataTableRow } from '@khalisfoundation/sikhi-ui';

interface Props {
  columns: DataTableColumn<DataTableRow>[];
}

const chapterWidths = [
  '52%',
  '44%',
  '60%',
  '38%',
  '56%',
  '47%',
  '58%',
  '42%',
  '54%',
  '46%',
  '62%',
  '50%',
  '48%',
];

const AmritKeertanIndexSkeleton: React.FC<Props> = ({ columns }) => {
  const rows: DataTableRow[] = chapterWidths.map((width, index) => ({
    key: `chapter-skeleton-${index}`,
    isSpacer: true,
    spacerContent: (
      <div className="granth-index-skeleton__chapter">
        <Skeleton height={16} variant="circular" width={16} />
        <Skeleton className="granth-index-skeleton__title" variant="text" width={width} />
      </div>
    ),
  }));

  return (
    <div
      aria-busy="true"
      aria-label="Loading Amrit Keertan index"
      className="granth-index-skeleton"
      role="status"
    >
      <DataTable columns={columns} rows={rows} stickyHeader />
    </div>
  );
};

export default AmritKeertanIndexSkeleton;
