import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { buildApiUrl } from '@sttm/banidb';
import {
  PrimaryButton,
  Icon,
  Spinner,
  FatehTabs,
  FatehTabList,
  FatehTab,
  FatehTabPanel,
  useIsDesktop,
  type GurbaniVerse,
} from '@sikhi-ui/core';

import { TEXTS } from '../../constants';
import { pageView, clickEvent, errorEvent, ACTIONS } from '../../util/analytics';
import { ROUTES } from '@/routes';
import {
  setControllerNamespace,
  resetController,
  clearControllerDisconnect,
} from '@/features/controller/controllerSlice';
import SearchInput from './search-input';
import { BaniList } from './bani-list';
import ShortcutsList from './shortcuts-list';
import ControllerSearch, { type SearchPayload } from './search';
import ControllerConnectForm from './ControllerConnectForm';
import ControllerShabad from '@/pages/WebController/shabad';
import { versesToGurbani } from '@/util';
import ControllerPane from './ControllerPane';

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

interface ControllerSocket {
  emit: (event: string, payload: unknown) => void;
  on: (event: string, cb: (data: SocketMessage) => void) => void;
}

interface SocketWindow {
  io?: (url: string) => ControllerSocket;
}

interface SocketMessage {
  type?: string;
  host?: string;
  success?: boolean;
  verseChange?: boolean;
  homeId?: number;
  highlight?: number;
  id?: number | string;
  baniLength?: string;
  mangalPosition?: string;
  settings?: Record<string, unknown>;
}

interface JoinResponse {
  data?: { namespaceString?: string };
  error?: unknown;
}

interface WebControllerPageProps {
  namespaceString?: string;
}

const WebControllerPage: React.FC<WebControllerPageProps> = (props) => {
  const dispatch = useDispatch();
  const [connected, setConnected] = React.useState(false);
  const [namespaceString, setNamespaceString] = React.useState(props.namespaceString || '');

  useEffect(() => {
    dispatch(connected && namespaceString ? setControllerNamespace(namespaceString) : resetController());
  }, [connected, namespaceString, dispatch]);

  useEffect(() => () => { dispatch(resetController()); }, [dispatch]);
  const [socket, setSocket] = React.useState<ControllerSocket | null>(null);
  const [controllerPin, setControllerPin] = React.useState(0);
  const [searchData, setSearchData] = React.useState<SearchPayload | null>(null);
  const [shabadData, setShabadData] = React.useState<ShabadData | null>(null);
  const [error, setError] = React.useState<unknown>(false);
  const [pinError, setPinError] = React.useState(false);
  const [codeError, setCodeError] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [desktopSettings, setDesktopSettings] = React.useState<Record<string, unknown> | null>({});
  const [banisTabIndex, setBanisTabIndex] = React.useState(0);
  const [banisInnerTabIndex, setBanisInnerTabIndex] = React.useState(0);
  const [mobileTabIndex, setMobileTabIndex] = React.useState(0);
  const isTablet = !useIsDesktop();

  const socketRef = React.useRef<ControllerSocket | null>(null);
  const connectedRef = React.useRef(false);
  const shabadDataRef = React.useRef<ShabadData | null>(null);

  React.useEffect(() => { connectedRef.current = connected; }, [connected]);
  React.useEffect(() => { shabadDataRef.current = shabadData; }, [shabadData]);

  const disconnectRequested = useSelector(
    (state: { controller?: { disconnectRequested?: boolean } }) =>
      Boolean(state.controller?.disconnectRequested)
  );

  React.useEffect(() => {
    if (!disconnectRequested) return;
    const sock = socketRef.current as unknown as { close?: () => void; disconnect?: () => void } | null;
    sock?.disconnect?.();
    sock?.close?.();
    socketRef.current = null;
    setSocket(null);
    setConnected(false);
    setNamespaceString('');
    setShabadData(null);
    setSearchData(null);
    dispatch(resetController());
    dispatch(clearControllerDisconnect());
  }, [disconnectRequested, dispatch]);

  const finishLoading = () => setLoading(false);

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
        finishLoading();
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

  const updateSettings = (settings: Record<string, unknown>) => {
    socket?.emit('data', {
      host: 'sttm-web',
      pin: controllerPin,
      type: 'settings',
      settings,
    });
  };

  const handleSubmit = (code: string, pin: string) => {
    setLoading(true);
    fetch(`${process.env.SYNC_API_URL}sync/join/${code}`)
      .then((r) => r.json())
      .then(({ data, error: err }: JoinResponse) => {
        if (err || data === undefined) {
          errorEvent({ action: ACTIONS.CONTROLLER_CONNECT_FAILED, label: 'code' });
          setError(err);
          setCodeError(true);
          setPinError(false);
          setConnected(false);
          finishLoading();
          return;
        }

        const ns = data.namespaceString;
        const ioFactory = (window as unknown as SocketWindow).io;
        if (!ns || typeof ioFactory !== 'function') return;

        const newSocket = ioFactory(`${process.env.SYNC_API_URL}${ns}`);
        socketRef.current = newSocket;

        newSocket.emit('data', {
          host: 'sttm-web',
          type: 'request-control',
          pin,
        });

        newSocket.on('close', () => {
          setConnected(false);
          setError(false);
          setNamespaceString('');
          setSocket(null);
        });

        newSocket.on('data', (d) => {
          if (d.type === 'response-control') {
            if (d.success) {
              clickEvent({ action: ACTIONS.CONTROLLER_CONNECTED, label: ns });
              setConnected(true);
              setNamespaceString(ns);
              setControllerPin(parseInt(pin, 10));
              setSocket(newSocket);
              setPinError(false);
              setCodeError(false);
              setDesktopSettings(d.settings || null);
              finishLoading();
            } else {
              errorEvent({ action: ACTIONS.CONTROLLER_CONNECT_FAILED, label: 'pin' });
              setConnected(false);
              setError(true);
              setPinError(true);
              setCodeError(false);
              finishLoading();
            }
          } else if (!d.verseChange && d.host !== 'sttm-web') {
            if (d.type === 'shabad' && d.id !== undefined) handleShabad(d.id, d.highlight, d.homeId);
            if (d.type === 'ceremony' && d.id !== undefined) handleCeremony(d.id, d.highlight);
            if (d.type === 'bani' && d.id !== undefined) handleBani(d.id, d.highlight, d.baniLength, d.mangalPosition);
            if (d.type === 'settings' && d.settings) setDesktopSettings(d.settings);
          }
        });
      })
      .catch((err: unknown) => {
        errorEvent({ action: ACTIONS.CONTROLLER_CONNECT_FAILED, label: 'network' });
        setError(err);
        setPinError(false);
        setCodeError(false);
        setConnected(false);
        finishLoading();
      });
  };

  React.useEffect(() => {
    pageView(ROUTES.CONTROLLER);
    const src = `${process.env.SYNC_API_URL}socket.io/socket.io.js`;
    if (document.querySelector(`script[src="${src}"]`) === null) {
      const script = document.createElement('script');
      script.src = src;
      document.body.appendChild(script);
    }
    const alertOnExit = (e: BeforeUnloadEvent) => {
      if (connectedRef.current) {
        return (e.returnValue = TEXTS.SYNC_DISCONNECT);
      }
      return null;
    };
    window.addEventListener('beforeunload', alertOnExit);
    return () => window.removeEventListener('beforeunload', alertOnExit);
  }, []);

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
                    index={banisTabIndex}
                    onChange={setBanisTabIndex}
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
