import React from 'react';
import { buildApiUrl } from '@sttm/banidb';
import {
  PrimaryButton,
  Icon,
  Spinner,
  FatehTabs,
  FatehTabList,
  FatehTab,
  FatehTabPanel,
  Drawer,
  Badge,
  useIsDesktop,
  type GurbaniVerse,
} from '@sikhi-ui/core';
import GurmukhiSearchInput from './gurmukhi-search-input';

import { TEXTS } from '../../constants';
import SearchInput from './search-input';
import { BaniList } from './bani-list';
import { CeremonyPicker } from './ceremony-picker';
import { HistoryList, type HistoryEntry, type HistoryType } from './history-list';
import { FolderGrid } from '@/pages/SundarGutka/FolderGrid';
import ShortcutsList from './shortcuts-list';
import { AnnouncementComposer } from './announcement-composer';
import ControllerSearch, { type SearchPayload } from './search';
import ControllerConnectForm from './ControllerConnectForm';
import ControllerShabad from '@/pages/WebController/shabad';
import { versesToGurbani } from '@/util';
import ControllerPane from './ControllerPane';
import { useControllerSocket } from './use-controller-socket';

const MAX_HISTORY = 50;

interface ControllerVerse extends GurbaniVerse {
  mangalPosition?: string | null;
  [key: string]: unknown;
}

interface ShabadData {
  type?: string;
  verses?: ControllerVerse[];
  highlight?: number;
  homeId?: number;
  ceremonyInfo?: { ceremonyID?: number | string };
  baniInfo?: { baniID?: number | string };
}

interface WebControllerPageProps {
  namespaceString?: string;
}

const WebControllerPage: React.FC<WebControllerPageProps> = (props) => {
  const [searchData, setSearchData] = React.useState<SearchPayload | null>(null);
  const [shabadData, setShabadData] = React.useState<ShabadData | null>(null);
  const [banisTabIndex, setBanisTabIndex] = React.useState(0);
  const [banisInnerTabIndex, setBanisInnerTabIndex] = React.useState(0);
  const [mobileTabIndex, setMobileTabIndex] = React.useState(0);
  const [mobileDrawer, setMobileDrawer] = React.useState<
    'banis' | 'ceremonies' | 'pothis' | 'history' | null
  >(null);
  const [drawerBaniQuery, setDrawerBaniQuery] = React.useState('');
  const [isAnnouncementMode, setIsAnnouncementMode] = React.useState(false);
  const [activeAnnouncement, setActiveAnnouncement] = React.useState<string | null>(null);
  const MOBILE_DRAWERS = ['banis', 'ceremonies', 'pothis', 'history'] as const;
  const isTablet = !useIsDesktop();

  const shabadDataRef = React.useRef<ShabadData | null>(null);
  React.useEffect(() => { shabadDataRef.current = shabadData; }, [shabadData]);

  const [historyItems, setHistoryItems] = React.useState<HistoryEntry[]>([]);

  // Refs let the history callbacks emit to the controller socket without
  // depending on socket/controllerPin in their closures (those are set up by
  // useControllerSocket below this block). The refs are populated by effects
  // further down once the hook returns its values.
  const historyEmitRef = React.useRef<
    ((event: string, payload: unknown) => void) | null
  >(null);
  const controllerPinRef = React.useRef(0);

  const addHistoryEntry = React.useCallback(
    (id: number, type: HistoryType, label: string) => {
      setHistoryItems((prev) => {
        const filtered = prev.filter((it) => !(it.id === id && it.type === type));
        const next = [{ id, type, label, addedAt: Date.now() }, ...filtered];
        return next.length > MAX_HISTORY ? next.slice(0, MAX_HISTORY) : next;
      });
      historyEmitRef.current?.('data', {
        host: 'sttm-web',
        type: 'history',
        pin: controllerPinRef.current,
        action: 'add',
        entry: { shabadId: id, label, kind: type },
      });
    },
    []
  );

  const clearHistory = React.useCallback(() => {
    setHistoryItems([]);
    historyEmitRef.current?.('data', {
      host: 'sttm-web',
      type: 'history',
      pin: controllerPinRef.current,
      action: 'clear',
    });
  }, []);

  const presentAnnouncement = React.useCallback((text: string) => {
    historyEmitRef.current?.('data', {
      host: 'sttm-web',
      type: 'text',
      pin: controllerPinRef.current,
      text,
      isGurmukhi: false,
      isAnnouncement: true,
    });
    setActiveAnnouncement(text);
    setIsAnnouncementMode(false);
  }, []);

  const handleIncomingHistory = React.useCallback((message: {
    action: 'sync' | 'add' | 'remove' | 'clear';
    entries?: { shabadId: number; verseId?: number; label: string; kind: HistoryType }[];
    entry?: { shabadId: number; verseId?: number; label: string; kind: HistoryType };
  }) => {
    if (message.action === 'sync' && Array.isArray(message.entries)) {
      const mapped: HistoryEntry[] = message.entries.map((e) => ({
        id: e.shabadId,
        type: e.kind,
        label: e.label,
        addedAt: Date.now(),
      }));
      setHistoryItems(mapped);
      return;
    }
    if (message.action === 'add' && message.entry) {
      const e = message.entry;
      setHistoryItems((prev) => {
        if (prev.some((it) => it.id === e.shabadId && it.type === e.kind)) return prev;
        const next = [
          { id: e.shabadId, type: e.kind, label: e.label, addedAt: Date.now() },
          ...prev,
        ];
        return next.length > MAX_HISTORY ? next.slice(0, MAX_HISTORY) : next;
      });
      return;
    }
    if (message.action === 'remove' && message.entry) {
      const e = message.entry;
      setHistoryItems((prev) =>
        prev.filter((it) => !(it.id === e.shabadId && it.type === e.kind))
      );
      return;
    }
    if (message.action === 'clear') {
      setHistoryItems([]);
    }
  }, []);

  const pickHistoryLabel = (
    data: unknown,
    type: 'shabad' | 'bani' | 'ceremony',
    fallback: string | number,
    preferVerseId?: number
  ): string => {
    if (!data || typeof data !== 'object') return String(fallback);
    const obj = data as Record<string, unknown>;
    const verses = (obj.verses as Array<Record<string, unknown>> | undefined) ?? [];
    const targetVerse =
      (preferVerseId !== undefined &&
        verses.find((v) => Number(v.verseId) === preferVerseId)) ||
      verses[0];
    const nestedVerse =
      (targetVerse?.verse as Record<string, unknown> | undefined) ?? undefined;
    const verseCandidates: unknown[] = [
      nestedVerse?.gurmukhi,
      nestedVerse?.gurmukhiUni,
      targetVerse?.gurmukhi,
      targetVerse?.Gurmukhi,
    ];
    const verseLabel = verseCandidates.find(
      (v) => typeof v === 'string' && (v as string).trim().length > 0
    );
    if (verseLabel) return verseLabel as string;
    const infoKey = type === 'bani' ? 'baniInfo' : type === 'ceremony' ? 'ceremonyInfo' : 'shabadInfo';
    const info = (obj[infoKey] as Record<string, unknown> | undefined) ?? {};
    const infoCandidates: unknown[] = [
      info.shabadName,
      info.gurmukhiUni,
      info.gurmukhi,
      info.title,
      info.baniName,
      info.ceremonyName,
    ];
    const infoLabel = infoCandidates.find(
      (v) => typeof v === 'string' && (v as string).trim().length > 0
    );
    return (infoLabel as string) ?? String(fallback);
  };

  const handleSearch = (data: SearchPayload) => {
    setSearchData(data);
  };

  const handleCeremony = (ceremonyID: number | string, highlight?: number) => {
    setIsAnnouncementMode(false);
    setActiveAnnouncement(null);
    const currentCeremony = shabadDataRef.current?.ceremonyInfo?.ceremonyID;
    // If the same ceremony is already loaded, the call is a verse-change
    // echo from desktop (or a duplicate click). Just nudge the highlight
    // instead of refetching the whole ceremony — refetching races with
    // an in-flight fetch and can blow away the normalized rows.
    if (
      currentCeremony === ceremonyID &&
      (shabadDataRef.current?.verses?.length ?? 0) > 0
    ) {
      if (highlight !== undefined) {
        setShabadData((prev) => (prev ? { ...prev, highlight } : prev));
      }
      return;
    }
    setLoading(true);
    setShabadData(null);
    fetch(`${process.env.CEREMONIES_URL}${ceremonyID}`)
      .then((r) => r.json())
      .then((data: ShabadData & { verses: unknown[] }) => {
        if (!data) {
          setLoading(false);
          return;
        }
        // Normalize a missing/empty verses array so downstream code that
        // reads processedVerses[0] doesn't crash on ceremony id 4 (empty
        // endpoint). The empty list still flows into shabadData so we
        // record the history entry and clear the loading state.
        if (!Array.isArray(data.verses)) {
          (data as { verses: unknown[] }).verses = [];
        }
        // Some ceremonies (e.g. Anand Karaj id 1) interleave description-only
        // rows that have no gurmukhi/unicode content — the title and body
        // live as raw HTML inside translation.en.bdb (e.g. "<h1>Why
        // Laavan?</h1><div>…</div>"). Desktop's Realm-backed loader skips
        // these; the HTTP API surfaces them. Promote the <h1> title into
        // gurmukhi/unicode so the row renders as a section label in the
        // verse list instead of escaped HTML markup.
        const ceremonyInfo = (data as {
          ceremonyInfo?: {
            unicode?: string;
            gurmukhi?: string;
            english?: string;
            en?: string;
            hindi?: string;
            hi?: string;
            ipa?: string;
            ur?: string;
          };
        }).ceremonyInfo;
        const ceremonyTitleUnicode = ceremonyInfo?.unicode;
        const ceremonyTitleGurmukhi = ceremonyInfo?.gurmukhi;
        const ceremonyTitleTransliteration = {
          english: ceremonyInfo?.english ?? ceremonyInfo?.en,
          en: ceremonyInfo?.en ?? ceremonyInfo?.english,
          hindi: ceremonyInfo?.hindi ?? ceremonyInfo?.hi,
          hi: ceremonyInfo?.hi ?? ceremonyInfo?.hindi,
          ipa: ceremonyInfo?.ipa,
          ur: ceremonyInfo?.ur,
        };
        const normalizedApiRows = (data.verses ?? []).map((row: unknown, idx: number) => {
          const r = row as {
            verse?: {
              verse?: { gurmukhi?: unknown; unicode?: unknown };
              translation?: { en?: { bdb?: unknown } };
            };
          };
          const v = r?.verse?.verse;
          if (!v) return row;
          // First row of the ceremony is the title — the verses API returns
          // its gurmukhi but leaves unicode null. Fall back to
          // ceremonyInfo.unicode so the row actually renders under the
          // `unicode={true}` GurbaniVerseList flag.
          if (idx === 0 && v.unicode == null && (ceremonyTitleUnicode || ceremonyTitleGurmukhi)) {
            const rTL = r as {
              verse?: { transliteration?: Record<string, unknown> };
            };
            const currentTransliteration = rTL.verse?.transliteration ?? {};
            return {
              ...r,
              verse: {
                ...r.verse,
                verse: {
                  ...v,
                  unicode: ceremonyTitleUnicode ?? v.gurmukhi ?? '',
                  gurmukhi: v.gurmukhi ?? ceremonyTitleGurmukhi ?? '',
                },
                transliteration: {
                  ...ceremonyTitleTransliteration,
                  ...currentTransliteration,
                },
              },
            };
          }
          if (v.gurmukhi != null || v.unicode != null) return row;
          const html = String(r?.verse?.translation?.en?.bdb ?? '');
          const titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
          const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : '';
          if (!title) return row;
          const body = html
            .replace(/<h1[^>]*>[\s\S]*?<\/h1>/i, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          return {
            ...r,
            // Mark the row as a description-only section label so the
            // verse-click emit can skip it — synthetic verseIds 1/2/3
            // would otherwise land on real verses on the desktop side.
            isDescription: true,
            verse: {
              ...r.verse,
              verse: { gurmukhi: title, unicode: title },
              translation: {
                ...r.verse?.translation,
                en: { ...r.verse?.translation?.en, bdb: body },
              },
            },
          };
        });
        const processedVerses = versesToGurbani(normalizedApiRows, '', 'ceremony') as ControllerVerse[];
        const processed: ShabadData = {
          ...data,
          type: 'ceremony',
          verses: processedVerses,
          highlight: highlight ?? processedVerses[0]?.verseId,
          homeId: processedVerses[0]?.verseId,
        };
        setSearchData(null);
        setShabadData(processed);
        setLoading(false);
        addHistoryEntry(
          Number(ceremonyID),
          'ceremony',
          pickHistoryLabel(data, 'ceremony', ceremonyID)
        );
      });
  };

  const handleShabad = (shabadId: number | string, highlight?: number, homeId?: number) => {
    setIsAnnouncementMode(false);
    setActiveAnnouncement(null);
    setLoading(true);
    const url = encodeURI(buildApiUrl({ id: Number(shabadId), API_URL: process.env.API_URL }));
    fetch(url)
      .then((r) => r.json())
      .then((data: ShabadData) => {
        if (!data) return;
        const firstVerseId = data.verses?.[0]?.verseId;
        const processed: ShabadData = {
          ...data,
          type: 'shabad',
          highlight: highlight ?? firstVerseId,
          homeId: homeId ?? highlight ?? firstVerseId,
        };
        setShabadData(processed);
        setLoading(false);
        addHistoryEntry(
          Number(shabadId),
          'shabad',
          pickHistoryLabel(data, 'shabad', shabadId, highlight)
        );
      })
      .catch(() => setLoading(false));
  };

  const handleBani = (
    baniID: number | string,
    highlight?: number,
    baniLength = 'extralong',
    mangalPosition = 'above'
  ) => {
    setIsAnnouncementMode(false);
    setActiveAnnouncement(null);
    const currentBani = shabadDataRef.current?.baniInfo?.baniID;
    // Same-bani re-trigger (desktop verse echo or duplicate click) — only
    // move the highlight, don't refetch.
    if (
      currentBani === baniID &&
      (shabadDataRef.current?.verses?.length ?? 0) > 0
    ) {
      if (highlight !== undefined) {
        setShabadData((prev) => (prev ? { ...prev, highlight } : prev));
      }
      return;
    }
    setLoading(true);
    setShabadData(null);
    fetch(`${process.env.BANIS_API_URL}/${baniID}`)
      .then((r) => r.json())
      .then((data: ShabadData & { verses: unknown[] }) => {
        if (!data) return;
        const processedVerses = versesToGurbani(data.verses, baniLength, mangalPosition) as ControllerVerse[];
        const processed: ShabadData = {
          ...data,
          type: 'bani',
          verses: processedVerses,
          highlight: highlight ?? processedVerses[0]?.verseId,
          homeId: processedVerses[0]?.verseId,
        };
        setSearchData(null);
        setShabadData(processed);
        setLoading(false);
        addHistoryEntry(
          Number(baniID),
          'bani',
          pickHistoryLabel(data, 'bani', baniID)
        );
      });
  };

  const {
    socket,
    connected,
    namespaceString,
    setNamespaceString,
    loading,
    setLoading,
    pinError,
    codeError,
    error,
    desktopSettings,
    controllerPin,
    connect: handleSubmit,
  } = useControllerSocket({
    initialNamespace: props.namespaceString,
    onShabad: handleShabad,
    onCeremony: handleCeremony,
    onBani: handleBani,
    onHistory: handleIncomingHistory,
    onDisconnect: () => {
      setShabadData(null);
      setSearchData(null);
      // Reset local history without emitting — we don't want disconnecting from
      // the controller to wipe the operator's desktop history. Skip the
      // public clearHistory to bypass its emit side-effect.
      setHistoryItems([]);
    },
  });

  React.useEffect(() => {
    historyEmitRef.current = socket ? socket.emit.bind(socket) : null;
  }, [socket]);

  React.useEffect(() => {
    controllerPinRef.current = controllerPin;
  }, [controllerPin]);

  const updateSettings = (settings: Record<string, unknown>) => {
    socket?.emit('data', {
      host: 'sttm-web',
      pin: controllerPin,
      type: 'settings',
      settings,
    });
  };

  let errorMessage: string | undefined;
  if (error) {
    errorMessage = (pinError && TEXTS.CONTROLLER_ERROR('pin')) ||
      (codeError && TEXTS.CONTROLLER_ERROR('code')) ||
      TEXTS.CONTROLLER_ERROR();
  }

  if (loading && !connected) return (
    <div className="controller-loading">
      <Spinner />
    </div>
  );

  const activeVerse =
    shabadData?.verses?.find((v) => v.verseId === shabadData?.highlight) ??
    shabadData?.verses?.[0];

  const goHome = () => {
    const homeVerseId = shabadData?.homeId ?? shabadData?.verses?.[0]?.verseId;
    if (homeVerseId === undefined || !shabadData) return;
    const verse = shabadData.verses?.find((v) => v.verseId === homeVerseId);
    if (!verse) return;
    socket?.emit('data', {
      host: 'sttm-web',
      type: shabadData.type,
      pin: controllerPin,
      ceremonyId: shabadData.ceremonyInfo?.ceremonyID ?? null,
      baniId: shabadData.baniInfo?.baniID ?? null,
      shabadId: verse.shabadId,
      verseId: homeVerseId,
    });
    setShabadData((prev) => (prev ? { ...prev, highlight: homeVerseId } : prev));
  };

  const goToVerseAtOffset = (offset: number) => {
    if (!shabadData?.verses?.length) return;
    const verses = shabadData.verses;
    const currentIdx = Math.max(
      verses.findIndex((v) => v.verseId === shabadData.highlight),
      0
    );
    const nextIdx = Math.min(Math.max(currentIdx + offset, 0), verses.length - 1);
    if (nextIdx === currentIdx) return;
    const verse = verses[nextIdx];
    socket?.emit('data', {
      host: 'sttm-web',
      type: shabadData.type,
      pin: controllerPin,
      ceremonyId: shabadData.ceremonyInfo?.ceremonyID ?? null,
      baniId: shabadData.baniInfo?.baniID ?? null,
      shabadId: verse.shabadId,
      verseId: verse.verseId,
      lineCount: nextIdx + 1,
    });
    setShabadData((prev) =>
      prev ? { ...prev, highlight: verse.verseId } : prev
    );
  };

  const goPrev = () => goToVerseAtOffset(-1);
  const goNext = () => goToVerseAtOffset(1);

  return (
    <>
      {connected ? (
        isTablet ? (
          <div className="controller-mobile-layout">
            <ControllerPane
              shabadData={shabadData}
              desktopSettings={desktopSettings}
              updateSettings={updateSettings}
              shabadControlsProps={props as unknown as Record<string, unknown>}
              fontSize={1.5}
              className="controller-mobile-layout__pane"
              activeAnnouncement={activeAnnouncement}
              compactIcon
            />

            <div className="controller-mobile-layout__controls">
              <PrimaryButton
                variant="muted"
                mode="icon"
                size="sm"
                shape="circle"
                aria-label="Previous verse"
                onClick={goPrev}
              >
                <Icon name="skip-back" className="sui-icon--sm" />
              </PrimaryButton>
              <PrimaryButton
                variant="muted"
                mode="icon"
                size="sm"
                shape="circle"
                aria-label="Home verse"
                onClick={goHome}
              >
                <Icon name="home" className="sui-icon--sm" />
              </PrimaryButton>
              <PrimaryButton
                variant="muted"
                mode="icon"
                size="sm"
                shape="circle"
                aria-label="Next verse"
                onClick={goNext}
              >
                <Icon name="skip-forward" className="sui-icon--sm" />
              </PrimaryButton>
            </div>

            <FatehTabs
              index={mobileTabIndex}
              onChange={setMobileTabIndex}
              className="controller-mobile-layout__tabs"
            >
              <FatehTabList variant="boxed">
                <FatehTab>Current Shabad</FatehTab>
                <FatehTab>New Shabad</FatehTab>
              </FatehTabList>
              <FatehTabPanel>
                <div className="controller-mobile-layout__current-shabad">
                  <Badge
                    variant="amber"
                    shape="pill"
                    className="controller-content--header__title"
                  >
                    <Icon name="home" className="sui-icon--sm" />
                    <span className="controller-content--header__shabad-title">
                      {activeVerse?.verse?.unicode || ''}
                    </span>
                  </Badge>
                  <div className="controller-mobile-layout__list">
                    {isAnnouncementMode ? (
                      <AnnouncementComposer onPresent={presentAnnouncement} />
                    ) : loading ? (
                      <div className="controller-loading controller-loading--inline">
                        <Spinner />
                      </div>
                    ) : (
                      shabadData && shabadData.verses && (
                        <ControllerShabad
                          data={{
                            verses: shabadData.verses,
                            ceremonyInfo: shabadData.ceremonyInfo,
                            baniInfo: shabadData.baniInfo,
                          }}
                          socket={socket}
                          controllerPin={controllerPin}
                          resultType={shabadData.type ?? 'shabad'}
                          highlight={shabadData.highlight}
                          homeId={shabadData.homeId}
                          onActiveVerseChange={(verseId) =>
                            setShabadData((prev) => (prev ? { ...prev, highlight: verseId } : prev))
                          }
                        />
                      )
                    )}
                  </div>
                  <ShortcutsList
                    socket={socket}
                    controllerPin={controllerPin}
                    compact
                    isAnnouncementMode={isAnnouncementMode || activeAnnouncement !== null}
                    onAnnouncementToggle={() => {
                      setActiveAnnouncement(null);
                      setIsAnnouncementMode((v) => !v);
                    }}
                    onShowAnnouncement={(text) => {
                      setIsAnnouncementMode(false);
                      setActiveAnnouncement(text);
                    }}
                    onProjectShabad={(shabadId, verseId) => handleShabad(shabadId, verseId)}
                    onProjectBani={(baniId) => handleBani(baniId, undefined)}
                    onProjectCeremony={(ceremonyId, verseId) => handleCeremony(ceremonyId, verseId)}
                  />
                </div>
              </FatehTabPanel>
              <FatehTabPanel>
                <div className="controller-mobile-layout__new-shabad">
                  <SearchInput onSearch={handleSearch} plain density="compact" />
                  {searchData && (
                    <ControllerSearch
                      searchData={searchData}
                      socket={socket}
                      controllerPin={controllerPin}
                      onShabadOpen={handleShabad}
                    />
                  )}
                  <FatehTabs
                    index={-1}
                    onChange={(i: number) => setMobileDrawer(MOBILE_DRAWERS[i] ?? null)}
                    className="controller-banis-tabs controller-mobile-layout__bottom-tabs"
                  >
                    <FatehTabList variant="pilled">
                      <FatehTab>Banis</FatehTab>
                      <FatehTab>Ceremonies</FatehTab>
                      <FatehTab>My Pothis</FatehTab>
                      <FatehTab>History</FatehTab>
                    </FatehTabList>
                  </FatehTabs>
                </div>
              </FatehTabPanel>
            </FatehTabs>

            <Drawer
              isOpen={mobileDrawer !== null}
              onClose={() => setMobileDrawer(null)}
              side="bottom"
              size="full"
              variant="frost"
              backdrop={false}
              className="controller-mobile-drawer"
              headerLeft={
                <PrimaryButton
                  variant="muted"
                  size="sm"
                  shape="circle"
                  leftIcon={<Icon name="left-arrow" className="sui-icon--sm" />}
                  onClick={() => setMobileDrawer(null)}
                >
                  Back to Shabad Player
                </PrimaryButton>
              }
            >
              {mobileDrawer === 'banis' && (
                <>
                  <GurmukhiSearchInput
                    className="controller-mobile-drawer__search-wrap"
                    inputClassName="controller-mobile-drawer__search"
                    placeholder="Search banis..."
                    shape="rounded-lg"
                    value={drawerBaniQuery}
                    onChange={setDrawerBaniQuery}
                  />
                  <FatehTabs
                    index={banisInnerTabIndex}
                    onChange={setBanisInnerTabIndex}
                    className="controller-banis-inner-tabs"
                  >
                    <FatehTabList variant="boxed">
                      <FatehTab>All Banis</FatehTab>
                      <FatehTab>Folders (Pothis)</FatehTab>
                    </FatehTabList>
                    <FatehTabPanel>
                      <BaniList
                        socket={socket}
                        controllerPin={controllerPin}
                        query={drawerBaniQuery}
                        hideSearch
                        onBaniSelect={(id) => {
                          handleBani(id, undefined);
                          setMobileDrawer(null);
                        }}
                      />
                    </FatehTabPanel>
                    <FatehTabPanel>
                      <FolderGrid
                        className="controller-folder-grid"
                        onBaniClick={(id) => {
                          handleBani(id, undefined);
                          setMobileDrawer(null);
                        }}
                      />
                    </FatehTabPanel>
                  </FatehTabs>
                </>
              )}
              {mobileDrawer === 'ceremonies' && (
                <CeremonyPicker
                  socket={socket}
                  controllerPin={controllerPin}
                  onCeremonySelect={(id) => {
                    handleCeremony(id, undefined);
                    setMobileDrawer(null);
                  }}
                />
              )}
              {mobileDrawer === 'pothis' && <div>My Pothis coming soon</div>}
              {mobileDrawer === 'history' && (
                <HistoryList
                  items={historyItems}
                  socket={socket}
                  controllerPin={controllerPin}
                  onShabadOpen={(id) => handleShabad(id)}
                  onBaniSelect={(id) => handleBani(id, undefined)}
                  onCeremonySelect={(id) => handleCeremony(id, undefined)}
                  onClose={() => setMobileDrawer(null)}
                />
              )}
            </Drawer>
          </div>
        ) : (
          <div className="controller-layout">
            <div className="controller controller--split controller--shabad">
              <ControllerPane
                shabadData={shabadData}
                desktopSettings={desktopSettings}
                updateSettings={updateSettings}
                shabadControlsProps={props as unknown as Record<string, unknown>}
                fontSize={2}
                className="controller-shabad-pane"
                activeAnnouncement={activeAnnouncement}
              />

              <div className="controller-content controller-content--info">
                <div className="controller-content--header">
                  {isAnnouncementMode ? (
                    <PrimaryButton
                      variant="ghost"
                      size="sm"
                      shape="rounded-lg"
                      className="controller-content--header__back-btn"
                      leftIcon={<Icon name="left-arrow" className="sui-icon--sm" />}
                      onClick={() => setIsAnnouncementMode(false)}
                    >
                      Back to shabad
                    </PrimaryButton>
                  ) : (
                    <>
                      <Badge
                        variant="amber"
                        shape="pill"
                        className="controller-content--header__title"
                      >
                        <Icon name="home" className="sui-icon--sm" />
                        <span className="controller-content--header__shabad-title">
                          {activeVerse?.verse?.unicode || ''}
                        </span>
                      </Badge>
                      <div className="controller-content--header__actions">
                        <PrimaryButton
                          variant="plain"
                          mode="icon"
                          size="xs"
                          aria-label="Previous verse"
                          onClick={goPrev}
                        >
                          <Icon name="skip-back" className="sui-icon--sm" />
                        </PrimaryButton>
                        <PrimaryButton
                          variant="plain"
                          mode="icon"
                          size="xs"
                          aria-label="Home verse"
                          onClick={goHome}
                        >
                          <Icon name="home" className="sui-icon--sm" />
                        </PrimaryButton>
                        <PrimaryButton
                          variant="plain"
                          mode="icon"
                          size="xs"
                          aria-label="Next verse"
                          onClick={goNext}
                        >
                          <Icon name="skip-forward" className="sui-icon--sm" />
                        </PrimaryButton>
                      </div>
                    </>
                  )}
                </div>
                <div className="controller-content--list">
                  {isAnnouncementMode ? (
                    <AnnouncementComposer onPresent={presentAnnouncement} />
                  ) : loading ? (
                    <div className="controller-loading controller-loading--inline">
                      <Spinner />
                    </div>
                  ) : (
                    shabadData && shabadData.verses && (
                      <ControllerShabad
                        data={{
                          verses: shabadData.verses,
                          ceremonyInfo: shabadData.ceremonyInfo,
                          baniInfo: shabadData.baniInfo,
                        }}
                        socket={socket}
                        controllerPin={controllerPin}
                        resultType={shabadData.type ?? 'shabad'}
                        highlight={shabadData.highlight}
                        homeId={shabadData.homeId}
                        onActiveVerseChange={(verseId) =>
                          setShabadData((prev) => (prev ? { ...prev, highlight: verseId } : prev))
                        }
                      />
                    )
                  )}
                </div>
                <div className="controller-content controller-content--shortcuts">
                  <ShortcutsList
                    socket={socket}
                    controllerPin={controllerPin}
                    isAnnouncementMode={isAnnouncementMode || activeAnnouncement !== null}
                    onAnnouncementToggle={() => {
                      // Open composer (clears any displayed announcement) if not already in it; else close.
                      setActiveAnnouncement(null);
                      setIsAnnouncementMode((v) => !v);
                    }}
                    onShowAnnouncement={(text) => {
                      setIsAnnouncementMode(false);
                      setActiveAnnouncement(text);
                    }}
                    onProjectShabad={(shabadId, verseId) => handleShabad(shabadId, verseId)}
                    onProjectBani={(baniId) => handleBani(baniId, undefined)}
                    onProjectCeremony={(ceremonyId, verseId) => handleCeremony(ceremonyId, verseId)}
                  />
                </div>
              </div>
            </div>

            <div className="controller-layout__right">
              <div className="controller controller--search">
                <div className="controller-search__input">
                  <SearchInput onSearch={handleSearch} density="compact" />
                </div>
                <div className="controller-search__results">
                  {searchData && (
                    <ControllerSearch
                      searchData={searchData}
                      socket={socket}
                      controllerPin={controllerPin}
                      onShabadOpen={handleShabad}
                    />
                  )}
                </div>
              </div>

              <div className="controller controller--banis">
                <FatehTabs index={banisTabIndex} onChange={setBanisTabIndex} className="controller-banis-tabs">
                  <FatehTabList variant="pilled">
                    <FatehTab>Banis</FatehTab>
                    <FatehTab>Ceremonies</FatehTab>
                    <FatehTab>My Pothis</FatehTab>
                    <FatehTab>History</FatehTab>
                  </FatehTabList>
                  <FatehTabPanel>
                    <FatehTabs
                      index={banisInnerTabIndex}
                      onChange={setBanisInnerTabIndex}
                      className="controller-banis-inner-tabs"
                    >
                      <FatehTabList variant="boxed">
                        <FatehTab>All Banis</FatehTab>
                        <FatehTab>Folders (Pothis)</FatehTab>
                      </FatehTabList>
                      <FatehTabPanel>
                        <BaniList
                          socket={socket}
                          controllerPin={controllerPin}
                          onBaniSelect={(id) => handleBani(id, undefined)}
                        />
                      </FatehTabPanel>
                      <FatehTabPanel>
                        <FolderGrid
                          className="controller-folder-grid"
                          onBaniClick={(id) => handleBani(id, undefined)}
                        />
                      </FatehTabPanel>
                    </FatehTabs>
                  </FatehTabPanel>
                  <FatehTabPanel>
                    <CeremonyPicker
                      socket={socket}
                      controllerPin={controllerPin}
                      onCeremonySelect={(id) => handleCeremony(id, undefined)}
                    />
                  </FatehTabPanel>
                  <FatehTabPanel>My Pothis coming soon</FatehTabPanel>
                  <FatehTabPanel>
                    <HistoryList
                      items={historyItems}
                      socket={socket}
                      controllerPin={controllerPin}
                      onShabadOpen={(id) => handleShabad(id)}
                      onBaniSelect={(id) => handleBani(id, undefined)}
                      onCeremonySelect={(id) => handleCeremony(id, undefined)}
                    />
                  </FatehTabPanel>
                </FatehTabs>
              </div>
            </div>
          </div>
        )
      ) : (
        <ControllerConnectForm
          namespaceString={namespaceString}
          errorMessage={errorMessage}
          codeError={codeError}
          pinError={pinError}
          onCodeChange={(code) => setNamespaceString(code)}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
};

export default WebControllerPage;
