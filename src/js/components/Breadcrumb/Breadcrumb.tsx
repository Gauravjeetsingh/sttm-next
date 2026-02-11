import React from 'react';
import { Link } from 'react-router-dom';
import { TEXTS } from '../../constants';

interface BreadcrumbLink {
  title: string;
  url: string;
}

interface BreadCrumbProps {
  links: BreadcrumbLink[];
}

const BreadCrumb: React.FC<BreadCrumbProps> = ({ links }) => (
  <h4 className="breadcrumb">
    {[{ title: TEXTS.URIS.HOME, url: '/' }]
      .concat(links)
      .map(({ url, title }, index, { length }) =>
        index < length - 1 ? (
          <React.Fragment key={index}>
            <Link to={url}>{title}</Link>
            {' › '}
          </React.Fragment>
        ) : (
          <span key={`breadcrumbLast${index}`} className="breadcrumbLast">{title}</span>
        )
      )}
  </h4>
);

export default BreadCrumb;
