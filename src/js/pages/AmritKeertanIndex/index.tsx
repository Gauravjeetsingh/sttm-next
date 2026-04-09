import React, { useState } from 'react';
import Link from 'next/link';
import { DataTable, Icon } from '@sikhi-ui/core';
import type { DataTableColumn, DataTableRow } from '@sikhi-ui/core';
import PageLoader from '@/pages/PageLoader';
import BreadCrumb from '@/components/Breadcrumb';
import { TEXTS } from '@/constants';
import { ROUTES } from '@/routes';
import { IAmritKeertanHeader } from './types';

interface AmritKeertanShabad {
  ShabadID: number;
  GurmukhiUni: string;
  WriterEnglish?: string;
}

const columns: DataTableColumn<DataTableRow>[] = [
  {
    header: 'Chapter',
    accessor: (row) => {
      if (row.shabadLink) {
        return (
          <Link href={row.shabadLink as string} style={{ textDecoration: 'none', color: 'inherit' }}>
            {row.name as string}
          </Link>
        );
      }
      return row.name as string;
    },
    width: '60%',
  },
  {
    header: 'Author',
    accessor: 'author',
    width: '40%',
  },
];

const AmritKeertanTable: React.FC<{ headers: IAmritKeertanHeader[] }> = ({ headers }) => {
  const [expandedChapters, setExpandedChapters] = useState<Set<number>>(new Set());
  const [chapterShabads, setChapterShabads] = useState<Record<number, AmritKeertanShabad[]>>({});
  const [loading, setLoading] = useState<Set<number>>(new Set());

  const toggleChapter = async (headerId: number) => {
    if (expandedChapters.has(headerId)) {
      setExpandedChapters((prev) => {
        const next = new Set(prev);
        next.delete(headerId);
        return next;
      });
      return;
    }

    // Fetch if not cached
    if (!chapterShabads[headerId]) {
      setLoading((prev) => new Set(prev).add(headerId));
      setExpandedChapters((prev) => new Set(prev).add(headerId));
      try {
        const res = await fetch(`${process.env.AMRIT_KEERTAN_API_URL}/index/${headerId}`);
        if (res.ok) {
          const data = await res.json();
          setChapterShabads((prev) => ({ ...prev, [headerId]: data.index }));
        }
      } catch (err) {
        console.error('Failed loading shabads for header', headerId);
      } finally {
        setLoading((prev) => {
          const next = new Set(prev);
          next.delete(headerId);
          return next;
        });
      }
    } else {
      setExpandedChapters((prev) => new Set(prev).add(headerId));
    }
  };

  const rows: DataTableRow[] = [];

  headers.forEach((header) => {
    const isExpanded = expandedChapters.has(header.HeaderID);
    const isLoading = loading.has(header.HeaderID);
    const shabads = chapterShabads[header.HeaderID] || [];

    if (isExpanded) {
      const uniqueAuthors = [...new Set(shabads.map((s) => s.WriterEnglish).filter(Boolean))].join(', ');
      rows.push({
        key: `section-${header.HeaderID}`,
        isSection: true,
        isAccent: true,
        icon: <Icon name="arrow-right-waves-solid" className="sui-icon--sm granth-index__arrow--expanded" />,
        name: header.GurmukhiUni,
        author: uniqueAuthors,
        headerId: header.HeaderID,
      });

      if (isLoading) {
        rows.push({ key: `loading-${header.HeaderID}`, name: 'Loading...', author: '' });
      } else {
        shabads.forEach((shabad, i) => {
          rows.push({
            key: `shabad-${header.HeaderID}-${shabad.ShabadID}-${i}`,
            name: shabad.GurmukhiUni,
            author: shabad.WriterEnglish || '',
            shabadLink: `${ROUTES.AMRIT_KEERTAN}/shabads/${shabad.ShabadID}`,
          });
        });
      }
      // Spacer after expanded section
      rows.push({ key: `spacer-after-${header.HeaderID}`, isSpacer: true });
    } else {
      rows.push({
        key: `collapsed-${header.HeaderID}`,
        isSpacer: true,
        spacerContent: (
          <button
            className="granth-index__collapsed-section"
            onClick={() => toggleChapter(header.HeaderID)}
          >
            <Icon name="arrow-right-waves-solid" className="sui-icon--sm" />
            {header.GurmukhiUni}
          </button>
        ),
      });
    }
  });

  return (
    <DataTable
      columns={columns}
      rows={rows}
      stickyHeader
      onRowClick={(row) => {
        if (row.isSection && row.headerId) {
          toggleChapter(row.headerId as number);
        }
      }}
    />
  );
};

const AmritKeertanIndex: React.FC = () => {
  const url = process.env.AMRIT_KEERTAN_API_URL;
  return (
    <PageLoader url={url}>
      {({ data, loading: isLoading }: { data: { headers: IAmritKeertanHeader[] }, loading: boolean }) =>
        isLoading ? (
          <div className="spinner" />
        ) : (
          <div className="granthIndex">
            <BreadCrumb links={[{ title: TEXTS.URIS.INDEX, url: ROUTES.BANI_INDEX }, { title: 'Amrit Keertan' }]} separator=" → " />
            <AmritKeertanTable headers={data.headers} />
          </div>
        )
      }
    </PageLoader>
  );
};

export default AmritKeertanIndex;
