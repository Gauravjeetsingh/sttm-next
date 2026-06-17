'use client';

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Drawer, Icon, PrimaryButton, useIsMobile } from '@sikhi-ui/core';
import { setPothiTocOpen } from '@/features/actions';
import type { PothiItem } from '@/features/pothi/pothiSlice';

// Shared anchor-id scheme. Reader pages tag each rendered item's
// `<article id={tocId(item.id)}>` so the drawer can scroll to it.
export const tocId = (id: string) => `toc-${id}`;

interface Props {
  items: PothiItem[];
}

/**
 * Table of Contents drawer shared by the private (MyPothiFolder) and public
 * (PublicPothiFolder) pothi readers. The open/close flag (`isPothiTocOpen`)
 * is global so the FloatingActions toggle button can drive it from anywhere;
 * this drawer just reacts to it and scrolls to the chosen item.
 *
 * Renders nothing for single-item pothis (there's nothing to navigate), but
 * keeps the reset-on-unmount effect so a stale-open flag never bleeds into
 * the next page.
 */
export const PothiToc: React.FC<Props> = ({ items }) => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const isTocOpen = useSelector(
    (state: { isPothiTocOpen?: boolean }) => state.isPothiTocOpen ?? false,
  );
  const closeToc = () => dispatch(setPothiTocOpen(false));

  useEffect(() => {
    return () => {
      dispatch(setPothiTocOpen(false));
    };
  }, [dispatch]);

  const handleTocJump = (id: string) => {
    const el = document.getElementById(tocId(id));
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    closeToc();
  };

  if (items.length <= 1) return null;

  return (
    <Drawer
      isOpen={isTocOpen}
      onClose={closeToc}
      side="right"
      size={isMobile ? 'full' : 'sm'}
      backdrop={isMobile}
      className="my-pothi-reader__toc-drawer"
      headerLeft={
        <span className="my-pothi-reader__toc-title">
          Contents
          <span className="my-pothi-reader__toc-count">({items.length})</span>
        </span>
      }
      headerRight={
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="sm"
          aria-label="Close Table of Contents"
          onClick={closeToc}
        >
          <Icon name="x" size={18} />
        </PrimaryButton>
      }
    >
      <ol id="my-pothi-toc-list" className="my-pothi-reader__toc-list">
        {items.map((item, idx) => {
          const label =
            item.title ||
            (item.type === 'shabad'
              ? `Shabad ${item.shabadId}`
              : `Bani ${item.baaniId}`);
          return (
            <li key={item.id} className="my-pothi-reader__toc-item">
              <button
                type="button"
                className="my-pothi-reader__toc-link"
                onClick={() => handleTocJump(item.id)}
              >
                <span className="my-pothi-reader__toc-index">{idx + 1}.</span>
                <span
                  className={`my-pothi-reader__toc-badge my-pothi-reader__toc-badge--${item.type}`}
                >
                  {item.type === 'shabad' ? 'Shabad' : 'Bani'}
                </span>
                <span className="my-pothi-reader__toc-label">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </Drawer>
  );
};

export default PothiToc;
