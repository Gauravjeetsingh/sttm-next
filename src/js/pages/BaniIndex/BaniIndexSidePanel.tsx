import React from 'react';
import Link from 'next/link';
import { LabeledImage } from '@sikhi-ui/core';

import { baniLinks } from './index';

// Narrow side-panel version of the Bani Index (the same static granth links
// shown on /index), rendered as a compact vertical list for the shabad-page
// rail.
export const BaniIndexSidePanel: React.FC = () => (
  <aside className="bani-index-side-panel">
    <h2 className="bani-index-side-panel__title">Index</h2>
    <div className="bani-index-side-panel__links">
      {baniLinks.map((link) => (
        <LabeledImage
          key={link.href}
          as={Link}
          href={link.href}
          src={link.src}
          alt={link.title}
          title={link.title}
          shape="rounded-lg"
          size={96}
        />
      ))}
    </div>
  </aside>
);

export default BaniIndexSidePanel;
