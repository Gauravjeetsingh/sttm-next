import React from 'react';
import Link from 'next/link';
import { DataTable } from '@khalisfoundation/sikhi-ui';
import type { DataTableColumn, DataTableRow } from '@khalisfoundation/sikhi-ui';
import BreadCrumb from '@/components/Breadcrumb';
import { TEXTS } from '@/constants';
import { ROUTES } from '@/routes';
import { chapterIndices } from './constants/chapter-indices';

const columns: DataTableColumn<DataTableRow>[] = [
  {
    header: 'Chapter',
    accessor: (row) => (
      <Link href={row.path as string} style={{ textDecoration: 'none', color: 'inherit' }}>
        {row.name as string}
      </Link>
    ),
    width: '60%',
  },
  {
    header: 'Author',
    // Author is display-only (non-clickable).
    accessor: () => 'Bhai Nand Lal Ji',
    width: '40%',
  },
];

const rows: DataTableRow[] = Object.entries(chapterIndices).map(([name, { path }]) => ({
  key: name,
  name,
  path,
  author: 'Bhai Nand Lal Ji',
}));

const BhaiNandLalVaaranIndex: React.FC = () => {
  return (
    <div className="granth-index">
      <BreadCrumb links={[{ title: TEXTS.URIS.INDEX, url: ROUTES.BANI_INDEX }, { title: 'Bhai Nand Lal Ji Vaaran' }]} separator=" → " />
      <DataTable columns={columns} rows={rows} stickyHeader />
    </div>
  );
};

export default BhaiNandLalVaaranIndex;
