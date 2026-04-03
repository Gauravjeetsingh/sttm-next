import React from 'react';
import Link from 'next/link';
import { Breadcrumb as SuiBreadcrumb } from '@sikhi-ui/core';
import { TEXTS } from '../constants';

interface BreadcrumbLink {
  title: string;
  url?: string;
}

interface BreadCrumbProps {
  links: BreadcrumbLink[];
}

const BreadCrumb: React.FC<BreadCrumbProps> = ({ links }) => (
  <SuiBreadcrumb
    links={[{ title: TEXTS.URIS.HOME, url: '/' }, ...links]}
    linkAs={Link}
  />
);

export default BreadCrumb;
