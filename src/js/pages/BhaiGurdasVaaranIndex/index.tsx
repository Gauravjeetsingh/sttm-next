import React from 'react';
import Link from 'next/link';
import { DataTable } from '@khalisfoundation/sikhi-ui';
import type { DataTableColumn, DataTableRow } from '@khalisfoundation/sikhi-ui';
import BreadCrumb from '@/components/Breadcrumb';
import { MAX_ANGS, TEXTS } from '@/constants';
import { ROUTES } from '@/routes';
import { toAngURL } from '@/util/url/to-ang-url';

const columns: DataTableColumn<DataTableRow>[] = [
  {
    header: 'Vaar',
    accessor: (row) => (
      <Link href={row.path as string} style={{ textDecoration: 'none', color: 'inherit' }}>
        {row.name as string}
      </Link>
    ),
    width: '60%',
  },
  {
    header: 'Author',
    accessor: () => 'Bhai Gurdas Ji',
    width: '40%',
  },
];

// BaniDB keeps each Vaar as one "ang" of source B, so Vaar n opens as that ang.
export const rows: DataTableRow[] = Array.from({ length: MAX_ANGS.B }, (_, i) => ({
  key: String(i + 1),
  name: `Vaar ${i + 1}`,
  path: toAngURL({ ang: i + 1, source: 'B' }),
}));

const BhaiGurdasVaaranIndex: React.FC = () => {
  return (
    <div className="granth-index">
      <BreadCrumb links={[{ title: TEXTS.URIS.INDEX, url: ROUTES.BANI_INDEX }, { title: 'Bhai Gurdas Ji Vaaran' }]} separator=" → " />
      <DataTable columns={columns} rows={rows} stickyHeader />
    </div>
  );
};

export default BhaiGurdasVaaranIndex;
