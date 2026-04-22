import React from 'react';
import cx from 'classnames';

interface PageProps extends React.HTMLAttributes<HTMLDivElement> {
  page: number | string;
  active?: boolean;
}

const Page: React.FC<PageProps> = ({ page, active, ...rest }) => (
  <div
    className={cx('searchPaginationItem', {
      searchPaginationItemActive: active,
    })}
    {...rest}
  >
    {page}
  </div>
);

export default Page;
