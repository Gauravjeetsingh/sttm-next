'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { Divider, Icon, PrimaryButton } from '@sikhi-ui/core';
import { buildApiUrl } from '@sttm/banidb';

import { ROUTES } from '@/routes';
import { removePothiFolder } from '@/features/pothi/pothiSlice';
import type { PothiFolder } from '@/features/pothi/pothiSlice';
import { versesToGurbani } from '@/util/gurbani/verses-to-gurbani';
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

// Single bani response from the banis API.
interface BaniSection {
  baniInfo: any;
  verses: any[];
}

const MyPothiFolder: React.FC<Props> = ({ folderId }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const folder = useSelector((state: any) =>
    (state.pothi?.folders ?? []).find((f: PothiFolder) => f.id === folderId),
  ) as PothiFolder | undefined;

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

  const [shabadSections, setShabadSections] = useState<ShabadSection[] | null>(null);
  const [baniSections, setBaniSections] = useState<BaniSection[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch all shabads in one multi-shabad call, all banis in parallel.
  // Renders progressively — whichever resolves first paints first.
  useEffect(() => {
    if (!folder) return;
    setShabadSections(null);
    setBaniSections(null);
    setError(null);

    let cancelled = false;

    if (folder.shabads.length > 0) {
      const ids = folder.shabads.map((s) => s.shabadId).join(',');
      const url = encodeURI(
        buildApiUrl({ id: ids as unknown as number, API_URL: process.env.API_URL }),
      );
      fetch(url)
        .then((r) => r.json())
        .then((data) => {
          if (cancelled) return;
          // Single-shabad responses lack `shabads`; wrap them so the
          // render loop is uniform.
          if (data?.shabads) {
            setShabadSections(data.shabads);
          } else if (data?.shabadInfo && data?.verses) {
            setShabadSections([{
              shabadInfo: data.shabadInfo,
              navigation: data.navigation,
              verses: data.verses,
            }]);
          } else {
            setShabadSections([]);
          }
        })
        .catch(() => {
          if (cancelled) return;
          setError('Failed to load shabads.');
          setShabadSections([]);
        });
    } else {
      setShabadSections([]);
    }

    if (folder.banis.length > 0) {
      Promise.all(
        folder.banis.map((b) =>
          fetch(`${process.env.BANIS_API_URL}/${b.baaniId}`).then((r) => r.json()),
        ),
      )
        .then((results) => {
          if (cancelled) return;
          setBaniSections(
            results.map((data) => ({
              baniInfo: data.baniInfo,
              verses: data.verses ?? [],
            })),
          );
        })
        .catch(() => {
          if (cancelled) return;
          setError((prev) => prev ?? 'Failed to load banis.');
          setBaniSections([]);
        });
    } else {
      setBaniSections([]);
    }

    return () => {
      cancelled = true;
    };
  }, [folder?.id, folder?.shabads.length, folder?.banis.length]);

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

  const isLoading =
    (folder.shabads.length > 0 && shabadSections === null) ||
    (folder.banis.length > 0 && baniSections === null);
  const isEmpty = folder.shabads.length === 0 && folder.banis.length === 0;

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
  };

  return (
    <div className="my-pothi-reader">
      <header className="my-pothi-reader__header">
        <div>
          <Link href={ROUTES.MY_POTHI} className="my-pothi__back">
            <Icon name="arrow-left" size={14} />
            <span>All Pothis</span>
          </Link>
          <h1 className="my-pothi__title">{folder.name}</h1>
          <p className="my-pothi__subtitle">
            {folder.shabads.length} shabad{folder.shabads.length === 1 ? '' : 's'} ·{' '}
            {folder.banis.length} bani{folder.banis.length === 1 ? '' : 's'}
          </p>
        </div>
        <PrimaryButton
          variant="outline"
          size="base"
          onClick={() => {
            if (confirm(`Delete Pothi "${folder.name}"? This can't be undone.`)) {
              dispatch(removePothiFolder(folder.id));
              router.push(ROUTES.MY_POTHI);
            }
          }}
        >
          <Icon name="x" size={18} />
          <span>Delete Pothi</span>
        </PrimaryButton>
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
        <>
          {shabadSections && shabadSections.length > 0 && (
            <section className="my-pothi-reader__section">
              {shabadSections.map((section, idx) => {
                const highlightId = folder.shabads[idx]?.verseId;
                return (
                  <React.Fragment key={`shabad-${idx}`}>
                    {idx > 0 && (
                      <Divider
                        variant="dashed"
                        className="my-pothi-reader__item-divider"
                      />
                    )}
                    <article className="my-pothi-reader__item">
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
                            highlight={highlightId}
                            isSundarGutkaRoute={false}
                            isParagraphMode={false}
                            isReadingMode={readingMode}
                          />
                        </div>
                      </div>
                    </article>
                  </React.Fragment>
                );
              })}
            </section>
          )}

          {/* Strong visual break between the two content types when both exist. */}
          {shabadSections && shabadSections.length > 0 &&
            baniSections && baniSections.length > 0 && (
              <div className="my-pothi-reader__group-divider">
                <Divider variant="gradient" />
                <span className="my-pothi-reader__group-divider-label">Banis</span>
                <Divider variant="gradient" />
              </div>
            )}

          {baniSections && baniSections.length > 0 && (
            <section className="my-pothi-reader__section">
              {baniSections.map((section, idx) => {
                const name =
                  section.baniInfo?.baniName ||
                  folder.banis[idx]?.title ||
                  'Bani';
                return (
                  <React.Fragment key={`bani-${idx}`}>
                    {idx > 0 && (
                      <Divider
                        variant="dashed"
                        className="my-pothi-reader__item-divider"
                      />
                    )}
                    <article className="my-pothi-reader__item">
                      <div id="metadata" className="metadata-shabad my-pothi-reader__bani-meta">
                        <div className="meta">
                          <h2 className="my-pothi-reader__bani-name">{name}</h2>
                        </div>
                      </div>
                      <div id="shabad" className="shabad display display-shabad">
                        <div className="shabad-container">
                          <Baani
                            {...baniProps}
                            isScroll={false}
                            gurbani={versesToGurbani(
                              section.verses.filter(
                                (v: any) => v?.mangalPosition !== 'above',
                              ),
                            )}
                            isSundarGutkaRoute={true}
                            isParagraphMode={false}
                            isReadingMode={readingMode}
                          />
                        </div>
                      </div>
                    </article>
                  </React.Fragment>
                );
              })}
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default MyPothiFolder;
