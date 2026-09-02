import React from 'react';
import Link from 'next/link';
import { Breadcrumb as SuiBreadcrumb } from '@khalisfoundation/sikhi-ui';
import { TEXTS } from '../constants';

interface BreadcrumbLink {
  title: string;
  url?: string;
}

interface BreadCrumbProps {
  links: BreadcrumbLink[];
  separator?: React.ReactNode;
}

const BreadCrumb: React.FC<BreadCrumbProps> = ({ links, separator }) => (
  <SuiBreadcrumb
    links={[{ title: TEXTS.URIS.HOME, url: '/' }, ...links]}
    linkAs={Link}
    {...(separator ? { separator } : {})}
  />
);

export default BreadCrumb;
