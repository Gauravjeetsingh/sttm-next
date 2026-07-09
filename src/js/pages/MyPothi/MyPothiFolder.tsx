'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { Divider, Icon, PrimaryButton } from '@sikhi-ui/core';
import { buildApiUrl } from '@sttm/banidb';

import { ROUTES } from '@/routes';
import { PothiToc, tocId } from '@/components/PothiToc';
import type { PothiFolder, PothiItem } from '@/features/pothi/pothiSlice';
import type { Folder as SgFolder, FoldersState } from '@/features/folders/foldersSlice';

type UnifiedFolder = PothiFolder | SgFolder;
import Meta from '@/components/Meta';
import Baani from '@/components/Baani';

interface Props {
  folderId: string;
}

// Single shabad section returned by the multi-shabad API.
interface ShabadSection {
  shabadInfo: any;
  navigation?: any;
  verses: any[];
}

const MyPothiFolder: React.FC<Props> = ({ folderId }) => {
  const router = useRouter();
  // Folder lookup spans BOTH slices — MyPothi-owned (pothi slice) and
  // Sundar Gutka (folders slice) — so opening "the whole Pothi" works
  // for either source.
  const pothiFolder = useSelector(
    (state: any) =>
      (state.pothi?.folders ?? []).find((f: PothiFolder) => f.id === folderId) ??
      null,
  ) as PothiFolder | null;
  const sgFolder = useSelector(
    (state: { folders?: FoldersState }) =>
      state.folders?.folders?.find((f) => f.id === folderId) ?? null,
  ) as SgFolder | null;
  const folder: UnifiedFolder | undefined = pothiFolder ?? sgFolder ?? undefined;

  const items = useMemo<PothiItem[]>(
    () => (folder?.items as PothiItem[]) ?? [],
    [folder],
  );
  const shabadItems = useMemo(
    () => items.filter((i): i is Extract<PothiItem, { type: 'shabad' }> => i.type === 'shabad'),
    [items],
  );
  const baniItems = useMemo(
    () => items.filter((i): i is Extract<PothiItem, { type: 'bani' }> => i.type === 'bani'),
    [items],
  );

  // Display settings — same Redux signals ListOfShabads consumes so
  // the rendered shabads/banis pick up the user's reading prefs.
  const splitView = useSelector((state: any) => state.splitView);
  const translationLanguages = useSelector((state: any) => state.translationLanguages);
  const transliterationLanguages = useSelector((state: any) => state.transliterationLanguages);
  const steekLanguages = useSelector((state: any) => state.steekLanguages);
  const englishTranslationLanguages = useSelector((state: any) => state.englishTranslationLanguages);
  const hindiTranslationLanguages = useSelector((state: any) => state.hindiTranslationLanguages);
  const larivaarAssist = useSelector((state: any) => state.larivaarAssist);
  const larivaar = useSelector((state: any) => state.larivaar);
  const unicode = useSelector((state: any) => state.unicode);
  const fontSize = useSelector((state: any) => state.fontSize);
  const lineHeight = useSelector((state: any) => state.lineHeight);
  const transliterationFontSize = useSelector((state: any) => state.transliterationFontSize);
  const translationFontSize = useSelector((state: any) => state.translationFontSize);
  const fontFamily = useSelector((state: any) => state.fontFamily);
  const centerAlignGurbani = useSelector((state: any) => state.centerAlignGurbani);
  const readingMode = useSelector((state: any) => state.readingMode);
  const visraams = useSelector((state: any) => state.visraams);
  const visraamStyle = useSelector((state: any) => state.visraamStyle);
  const sgBaaniLength = useSelector((state: any) => state.sgBaaniLength);
  const fullScreenMode = useSelector((state: any) => state.fullScreenMode);

  // Fetched payloads are keyed by id (shabadId for shabads, baaniId for
  // banis) so the render loop can interleave them in stored item order
  // without keeping arrays in sync.
  const [shabadsById, setShabadsById] = useState<Record<string, ShabadSection> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const shabadCount = shabadItems.length;
  const baniCount = baniItems.length;

  useEffect(() => {
    if (!folder) return;
    setShabadsById(null);
    setError(null);

    let cancelled = false;

    if (shabadCount > 0) {
      const ids = shabadItems.map((s) => s.shabadId).join(',');
      const url = encodeURI(
        buildApiUrl({ id: ids as unknown as number, API_URL: process.env.API_URL }),
      );
      fetch(url)
        .then((r) => r.json())
        .then((data) => {
          if (cancelled) return;
          const map: Record<string, ShabadSection> = {};
          if (Array.isArray(data?.shabads)) {
            for (const s of data.shabads) {
              const sid = String(s?.shabadInfo?.shabadId ?? s?.shabadId);
              if (sid) map[sid] = {
                shabadInfo: s.shabadInfo,
                navigation: s.navigation,
                verses: s.verses,
              };
            }
          } else if (data?.shabadInfo && data?.verses) {
            const sid = String(data.shabadInfo.shabadId ?? shabadItems[0]?.shabadId);
            map[sid] = {
              shabadInfo: data.shabadInfo,
              navigation: data.navigation,
              verses: data.verses,
            };
          }
          setShabadsById(map);
        })
        .catch(() => {
          if (cancelled) return;
          setError('Failed to load shabads.');
          setShabadsById({});
        });
    } else {
      setShabadsById({});
    }

    // Banis are shown as name-only entries in the reader (no inline verses),
    // so we deliberately don't fetch bani verses here — no API call for banis
    // on the pothi page.

    return () => {
      cancelled = true;
    };
  }, [folder?.id, shabadCount, baniCount]);

  if (!folder) {
    return (
      <div className="my-pothi">
        <header className="my-pothi__header">
          <div>
            <h1 className="my-pothi__title">Pothi not found</h1>
            <p className="my-pothi__subtitle">
              This Pothi may have been deleted, or the link is incorrect.
            </p>
          </div>
          <PrimaryButton
            variant="default"
            size="base"
            onClick={() => router.push(ROUTES.MY_POTHI)}
          >
            <Icon name="arrow-left" size={18} />
            <span>Back to Pothis</span>
          </PrimaryButton>
        </header>
      </div>
    );
  }

  const isLoading = shabadCount > 0 && shabadsById === null;
  const isEmpty = items.length === 0;

  const baniProps = {
    type: 'shabad' as const,
    splitView,
    translationLanguages,
    transliterationLanguages,
    steekLanguages,
    englishTranslationLanguages,
    hindiTranslationLanguages,
    larivaarAssist,
    larivaar,
    unicode,
    fontSize,
    lineHeight,
    transliterationFontSize,
    translationFontSize,
    fontFamily,
    centerAlignGurbani,
    visraams,
    visraamStyle,
    sgBaaniLength,
    showFullScreen: fullScreenMode,
  };

  return (
    <div className="my-pothi-reader">
      <header className="my-pothi-reader__header">
        <Link href={ROUTES.MY_POTHI} className="my-pothi__back">
          <Icon name="arrow-left" size={14} />
          <span>All Pothis</span>
        </Link>
        <div className="my-pothi-reader__title-row">
          <h1 className="my-pothi__title">{folder.name}</h1>
          <span className="my-pothi__subtitle">
            {shabadCount} shabad{shabadCount === 1 ? '' : 's'} ·{' '}
            {baniCount} bani{baniCount === 1 ? '' : 's'}
          </span>
        </div>
      </header>

      {isEmpty && (
        <div className="my-pothi__empty">
          <h3>Nothing in this Pothi yet</h3>
          <p>Add shabads or banis to start reading.</p>
        </div>
      )}

      {isLoading && !isEmpty && <div className="spinner" />}

      {error && <p className="my-pothi-reader__error">{error}</p>}

      {!isLoading && !isEmpty && (
        <section className="my-pothi-reader__section">
          {items.map((item, idx) => {
            const divider = idx > 0 && (
              <Divider
                key={`div-${item.id}`}
                variant="fade"
                className="my-pothi-reader__item-divider"
              />
            );

            if (item.type === 'shabad') {
              const section = shabadsById?.[String(item.shabadId)];
              if (!section) return divider;
              return (
                <React.Fragment key={item.id}>
                  {divider}
                  <article
                    id={tocId(item.id)}
                    className="my-pothi-reader__item"
                  >
                    <Meta
                      isArrowsHidden={true}
                      isUnicode={unicode}
                      info={section.shabadInfo}
                      nav={section.navigation}
                      type="shabad"
                      translationLanguages={translationLanguages}
                      transliterationLanguages={transliterationLanguages}
                    />
                    <div id="shabad" className="shabad display display-shabad">
                      <div className="shabad-container">
                        <Baani
                          {...baniProps}
                          isScroll={false}
                          gurbani={section.verses}
                          highlight={item.verseId}
                          isSundarGutkaRoute={false}
                          isParagraphMode={false}
                          isReadingMode={readingMode}
                        />
                      </div>
                    </div>
                  </article>
                </React.Fragment>
              );
            }

            // Banis are shown as a name-only entry (no inline verses / no API
            // fetch for their content).
            const name = item.name || item.title || 'Bani';
            return (
              <React.Fragment key={item.id}>
                {divider}
                <article
                  id={tocId(item.id)}
                  className="my-pothi-reader__item"
                >
                  <div id="metadata" className="metadata-shabad my-pothi-reader__bani-meta">
                    <div className="meta">
                      <h2 className="my-pothi-reader__bani-name">{name}</h2>
                    </div>
                  </div>
                </article>
              </React.Fragment>
            );
          })}
        </section>
      )}

      {!isLoading && !isEmpty && <PothiToc items={items} />}
    </div>
  );
};

export default MyPothiFolder;
