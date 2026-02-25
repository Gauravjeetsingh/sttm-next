import React from 'react';

import { RenderShabads } from '../../../components/RenderShabads';
import BreadCrumb from '../../../components/Breadcrumb';
import { TEXTS } from '../../../constants';

export const AmritKeertanShabads: React.FC = () => {
  const links = [
    {
      url: '/index', title: TEXTS.URIS.INDEX,
    }, {
      title: TEXTS.URIS.AMRIT_KEERTAN
    }
  ]
  return (
    <div className="amritKeertanShabads row">
      <BreadCrumb links={links} />
      <RenderShabads />
    </div>
  )
}
