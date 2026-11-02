import React, { useEffect } from 'react';
import Link from 'next/link';
import { LabeledImage } from '@khalisfoundation/sikhi-ui';
import BreadCrumb from '@/components/Breadcrumb';
import { pageView } from '../../util/analytics';
import { TEXTS } from '../../constants';
import { ROUTES } from '@/routes';

export const baniLinks = [
  { href: `${ROUTES.BANI_INDEX}/sri-guru-granth-sahib`, src: '/assets/images/sggs-icon-sm.png', title: 'Sri Guru Granth Sahib Ji' },
  { href: `${ROUTES.BANI_INDEX}/sri-dasam-granth-sahib`, src: '/assets/images/sdgs-icon-sm.png', title: 'Sri Dasam Granth Sahib' },
  { href: `${ROUTES.BANI_INDEX}/bhai-gurdas-vaaran`, src: '/assets/images/bgv-icon-sm.jpg', title: 'Bhai Gurdas Ji Vaaran' },
  { href: `${ROUTES.BANI_INDEX}/bhai-nand-lal-vaaran`, src: '/assets/images/bnl-icon-sm.png', title: 'Bhai Nand Lal Ji Vaaran' },
  { href: `${ROUTES.BANI_INDEX}/amrit-keertan`, src: '/assets/images/ak-icon-sm.png', title: 'Amrit Keertan' },
];

export const BaniIndex: React.FC = () => {
  useEffect(() => {
    pageView(ROUTES.BANI_INDEX);
  }, []);

  return (
    <div className="bani-index-links">
      <BreadCrumb links={[{ title: TEXTS.URIS.INDEX }]} />
      {baniLinks.map((link) => (
        <LabeledImage
          key={link.href}
          as={Link}
          href={link.href}
          src={link.src}
          alt={link.title}
          title={link.title}
          shape="rounded-2xl"
          size={240}
        />
      ))}
    </div>
  );
};

export default BaniIndex;
