import React from 'react';
import Link from 'next/link';
import { DataTable, Icon } from '@sikhi-ui/core';
import type { DataTableColumn, DataTableRow } from '@sikhi-ui/core';
import BreadCrumb from '@/components/Breadcrumb';
import { TEXTS } from '@/constants';
import { ROUTES } from '@/routes';
import { toSearchURL } from '@/util';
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
    accessor: () => (
      <Link
        href={toSearchURL({ query: '', type: 0, source: 'all', writer: '48' })}
        className="granth-index__writer-link"
        onClick={(e) => e.stopPropagation()}
      >
        Bhai Nand Lal Ji
      </Link>
    ),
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
