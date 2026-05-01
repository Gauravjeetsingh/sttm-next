import React from 'react';
import { buildApiUrl } from '@sttm/banidb';
import {
  PrimaryButton,
  PrimaryInput,
  Icon,
  Spinner,
  FatehTabs,
  FatehTabList,
  FatehTab,
  FatehTabPanel,
  Drawer,
  useIsDesktop,
  type GurbaniVerse,
} from '@sikhi-ui/core';

import { TEXTS } from '../../constants';
import SearchInput from './search-input';
import { BaniList } from './bani-list';
import ShortcutsList from './shortcuts-list';
import ControllerSearch, { type SearchPayload } from './search';
import ControllerConnectForm from './ControllerConnectForm';
import ControllerShabad from '@/pages/WebController/shabad';
import { versesToGurbani } from '@/util';
import ControllerPane from './ControllerPane';
import { useControllerSocket } from './use-controller-socket';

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
  const MOBILE_DRAWERS = ['banis', 'ceremonies', 'pothis', 'history'] as const;
  const isTablet = !useIsDesktop();

  const shabadDataRef = React.useRef<ShabadData | null>(null);
  React.useEffect(() => { shabadDataRef.current = shabadData; }, [shabadData]);

  const handleSearch = (data: SearchPayload) => {
    setSearchData(data);
  };

  const handleCeremony = (ceremonyID: number | string, highlight?: number) => {
    const currentCeremony = shabadDataRef.current?.ceremonyInfo?.ceremonyID;
    if (currentCeremony !== ceremonyID) {
      setLoading(true);
      setShabadData(null);
    }
    fetch(`${process.env.CEREMONIES_URL}${ceremonyID}`)
      .then((r) => r.json())
      .then((data: ShabadData & { verses: unknown[] }) => {
        if (!data) return;
        const processedVerses = versesToGurbani(data.verses, '', 'ceremony') as ControllerVerse[];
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
      });
  };

  const handleShabad = (shabadId: number | string, highlight?: number, homeId?: number) => {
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
      })
      .catch(() => setLoading(false));
  };

  const handleBani = (
    baniID: number | string,
    highlight?: number,
    baniLength = 'extralong',
    mangalPosition = 'above'
  ) => {
    const currentBani = shabadDataRef.current?.baniInfo?.baniID;
    if (currentBani !== baniID) {
      setLoading(true);
      setShabadData(null);
    }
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
    onDisconnect: () => {
      setShabadData(null);
      setSearchData(null);
    },
  });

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
              compactIcon
            />

            <div className="controller-mobile-layout__controls">
              <PrimaryButton variant="muted" mode="icon" size="sm" shape="circle" aria-label="Previous shabad">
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
              <PrimaryButton variant="muted" mode="icon" size="sm" shape="circle" aria-label="Next shabad">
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
                  <div className="controller-content--header__title">
                    <Icon name="home" className="sui-icon--sm" />
                    <span className="controller-content--header__shabad-title">
                      {activeVerse?.verse?.unicode || ''}
                    </span>
                  </div>
                  <div className="controller-mobile-layout__list">
                    {loading ? (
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
                  <ShortcutsList socket={socket} controllerPin={controllerPin} compact />
                </div>
              </FatehTabPanel>
              <FatehTabPanel>
                <div className="controller-mobile-layout__new-shabad">
                  <SearchInput onSearch={handleSearch} plain />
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
                  <PrimaryInput
                    className="controller-mobile-drawer__search"
                    placeholder="Search banis..."
                    shape="circle"
                    value={drawerBaniQuery}
                    onChange={(e) => setDrawerBaniQuery(e.target.value)}
                    rightActions={
                      <Icon name="search" className="sui-icon--sm" />
                    }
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
                    <FatehTabPanel>Folders (Pothis) coming soon</FatehTabPanel>
                  </FatehTabs>
                </>
              )}
              {mobileDrawer === 'ceremonies' && <div>Ceremonies coming soon</div>}
              {mobileDrawer === 'pothis' && <div>My Pothis coming soon</div>}
              {mobileDrawer === 'history' && <div>History coming soon</div>}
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
              />

              <div className="controller-content controller-content--info">
                <div className="controller-content--header">
                  <div className="controller-content--header__title">
                    <Icon name="home" className="sui-icon--sm" />
                    <span className="controller-content--header__shabad-title">
                      {activeVerse?.verse?.unicode || ''}
                    </span>
                  </div>
                  <div className="controller-content--header__actions">
                    <PrimaryButton
                      variant="plain"
                      mode="icon"
                      size="xs"
                      aria-label="Previous shabad"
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
                      aria-label="Next shabad"
                    >
                      <Icon name="skip-forward" className="sui-icon--sm" />
                    </PrimaryButton>
                  </div>
                </div>
                <div className="controller-content--list">
                  {loading ? (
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
                  <ShortcutsList socket={socket} controllerPin={controllerPin} />
                </div>
              </div>
            </div>

            <div className="controller-layout__right">
              <div className="controller controller--search">
                <div className="controller-search__input">
                  <SearchInput onSearch={handleSearch} />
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
                      <FatehTabPanel>Folders (Pothis) coming soon</FatehTabPanel>
                    </FatehTabs>
                  </FatehTabPanel>
                  <FatehTabPanel>Ceremonies coming soon</FatehTabPanel>
                  <FatehTabPanel>My Pothis coming soon</FatehTabPanel>
                  <FatehTabPanel>History coming soon</FatehTabPanel>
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
