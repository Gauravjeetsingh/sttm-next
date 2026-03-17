import React from 'react';

import { RenderShabads } from '../../../components/RenderShabads';
import BreadCrumb from '../../../components/Breadcrumb';
import { TEXTS } from '../../../constants';
import { ROUTES } from '@/routes';

export const AmritKeertanShabads: React.FC = () => {
  const links = [
    {
      url: ROUTES.BANI_INDEX, title: TEXTS.URIS.INDEX,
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
