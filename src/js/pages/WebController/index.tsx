import React from 'react';
import cx from 'classnames';
import { OtpInput, PrimaryButton, Box, Icon, useIsMobile } from '@sikhi-ui/core';

import { TEXTS } from '../../constants';
import { pageView, clickEvent, errorEvent, ACTIONS } from '../../util/analytics';
import { ROUTES } from '@/routes';
import SearchInput from './search-input';
import SlideControls from './slide-controls';
import ControllerSearch from './search';
import { Stub } from '../Search/Layout';
import ControllerShabad from '@/pages/WebController/shabad';
import { versesToGurbani } from '@/util';
import ShabadControls from '@/components/ShabadControls';
import { SyncConnectLayout } from '@/components/SyncConnectLayout';

interface ControllerConnectFormProps {
  namespaceString: string;
  errorMessage?: string;
  codeError?: boolean;
  pinError?: boolean;
  onCodeChange: (code: string) => void;
  onSubmit: (code: string, pin: string, e?: React.FormEvent) => void;
}

const ControllerConnectForm: React.FC<ControllerConnectFormProps> = ({ namespaceString, errorMessage, codeError, pinError, onCodeChange, onSubmit }) => {
  const [code, setCode] = React.useState(namespaceString?.replace('-', '') || '');
  const [pin, setPin] = React.useState('');
  const [step, setStep] = React.useState(1);
  const isMobile = useIsMobile();
  const isCodeValid = code.length === 6;
  const isPinValid = pin.length === 4;

  React.useEffect(() => {
    if (namespaceString) {
      setCode(namespaceString.replace('-', '').toUpperCase());
    }
  }, [namespaceString]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (!isCodeValid) return;
      clickEvent({ action: ACTIONS.CONTROLLER_CODE_SUBMITTED });
      setStep(2);
      return;
    }
    if (!isPinValid) return;
    const formattedCode = `${code.slice(0, 3)}-${code.slice(3)}`;
    clickEvent({ action: ACTIONS.CONTROLLER_CONNECT_ATTEMPT, label: formattedCode });
    onSubmit(formattedCode, pin, e);
  };

  return (
    <SyncConnectLayout
      activeTab="controller"
      title={TEXTS.CONTROLLER_TITLE}
      subtitle={step === 2 ? '- Remotely control' : TEXTS.CONTROLLER_SUBTITLE}
      description={TEXTS.CONTROLLER_DESC}
    >
      <form className="sync-form" onSubmit={handleSubmit}>
        <Box variant="warm" className="sync-form__otp-box">
          {step === 2 && (
            <PrimaryButton
              variant="plain"
              mode="icon"
              size="sm"
              className="sync-form__back-btn"
              aria-label="Back"
              onClick={() => { clickEvent({ action: ACTIONS.CONTROLLER_BACK_CLICKED }); setStep(1); }}
            >
              <Icon name="arrow-left" className="sui-icon--base" />
            </PrimaryButton>
          )}
          {step === 1 ? (
            <>
              <p className="sync-form__otp-label">
                Enter your 6 digit code{' '}
                <a
                  className="sync-form__otp-label-hint"
                  href="https://support.khalisfoundation.org/support/solutions"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  (Where to find it?)
                </a>
              </p>
              <OtpInput
                groups={[3, 3]}
                separator=""
                type="alphanumeric"
                size={isMobile ? 'sm' : 'lg'}
                value={code}
                onChange={(v) => { setCode(v.toUpperCase()); onCodeChange(v.toUpperCase()); }}
                aria-label="Controller code"
                className={cx({ 'error-input': codeError })}
                autoFocus
              />
            </>
          ) : (
            <>
              <p className="sync-form__otp-label">Enter your 4 digit PIN</p>
              <OtpInput
                length={4}
                type="numeric"
                size={isMobile ? 'sm' : 'lg'}
                value={pin}
                onChange={setPin}
                aria-label="Controller PIN"
                className={cx({ 'error-input': pinError })}
                autoFocus
              />
            </>
          )}
        </Box>
        {errorMessage && <p className="sync-form-error">{errorMessage}</p>}
        <PrimaryButton
          className="sync-form__connect-btn"
          type="submit"
          shape="rounded-lg"
          size={isMobile ? 'base' : 'lg'}
          disabled={step === 1 ? !isCodeValid : !isPinValid}
          leftIcon={step === 2 ? <Icon name="cast" className={isMobile ? 'sui-icon--sm' : 'sui-icon--base'} /> : undefined}
          rightIcon={step === 1 ? <Icon name="arrow-right-circle-solid" className={isMobile ? 'sui-icon--sm' : 'sui-icon--base'} /> : undefined}
        >
          {step === 1 ? 'Next' : 'Connect'}
        </PrimaryButton>
      </form>
      <PrimaryButton
        variant="link"
        className="sync-form__instructions-link"
        onClick={() => {
          clickEvent({ action: ACTIONS.CONTROLLER_INSTRUCTIONS_CLICKED });
          window.open('https://support.khalisfoundation.org/support/solutions', '_blank');
        }}
      >
        Click here to read step by step Instructions
      </PrimaryButton>
      <p className="sync-form__long-description">
        Control SikhiToTheMax on your computer using your mobile device. Sit anywhere in the Darbar Hall with the sangat or Keertani while still being able to control SikhiToTheMax. Bani Controller adds more flexibility and mobility to project Gurbani on to the big screen.
      </p>
    </SyncConnectLayout>
  );
};
interface WebControllerPageProps {
  namespaceString?: string;
}

interface ShabadData {
  type?: string;
  verses?: any[];
  highlight?: any;
  homeId?: any;
  ceremonyInfo?: { ceremonyID?: any };
  baniInfo?: { baniID?: any };
}

const WebControllerPage: React.FC<WebControllerPageProps> = (props) => {
  const [connected, setConnected] = React.useState(false);
  const [namespaceString, setNamespaceString] = React.useState(props.namespaceString || '');
  const [socket, setSocket] = React.useState<any>(null);
  const [controllerPin, setControllerPin] = React.useState(0);
  const [searchData, setSearchData] = React.useState<any>(null);
  const [shabadData, setShabadData] = React.useState<ShabadData | null>(null);
  const [error, setError] = React.useState(false);
  const [pinError, setPinError] = React.useState(false);
  const [codeError, setCodeError] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [desktopSettings, setDesktopSettings] = React.useState<any>({});

  const socketRef = React.useRef<any>(null);
  const connectedRef = React.useRef(false);
  const shabadDataRef = React.useRef<ShabadData | null>(null);

  React.useEffect(() => { connectedRef.current = connected; }, [connected]);
  React.useEffect(() => { shabadDataRef.current = shabadData; }, [shabadData]);

  const finishLoading = () => setLoading(false);

  const handleSearch = (data: any) => {
    setSearchData(data);
    setShabadData(null);
  };

  const handleCeremony = (ceremonyID: any, highlight: any) => {
    const currentCeremony = shabadDataRef.current?.ceremonyInfo?.ceremonyID;
    if (currentCeremony !== ceremonyID) {
      setLoading(true);
      setShabadData(null);
    }
    fetch(`${process.env.CEREMONIES_URL}${ceremonyID}`)
      .then(r => r.json())
      .then((data: any) => {
        if (data) {
          finishLoading();
          const processedData = data;
          processedData.verses = versesToGurbani(data.verses, false as any, 'ceremony');
          processedData.type = 'ceremony';
          processedData.highlight = highlight || processedData.verses[0].verseId;
          processedData.homeId = processedData.verses[0].verseId;
          setSearchData(null);
          setShabadData(processedData);
          setLoading(false);
        }
      });
  };

  const handleBani = (baniID: any, highlight: any, baniLength = 'extralong', mangalPosition = 'above') => {
    const currentBani = shabadDataRef.current?.baniInfo?.baniID;
    if (currentBani !== baniID) {
      setLoading(true);
      setShabadData(null);
    }
    fetch(`${process.env.BANIS_API_URL}/${baniID}`)
      .then(r => r.json())
      .then((data: any) => {
        if (data) {
          const processedData = data;
          processedData.verses = versesToGurbani(data.verses, baniLength as any, mangalPosition);
          processedData.type = 'bani';
          processedData.highlight = highlight || processedData.verses[0].verseId;
          processedData.homeId = processedData.verses[0].verseId;
          setSearchData(null);
          setShabadData(processedData);
          setLoading(false);
        }
      });
  };

  const updateSettings = (settings: any) => {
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
      .then(r => r.json())
      .then(({ data, error: err }) => {
        if (err || data === undefined) {
          errorEvent({ action: ACTIONS.CONTROLLER_CONNECT_FAILED, label: 'code' });
          setError(err);
          setCodeError(true);
          setPinError(false);
          setConnected(false);
          finishLoading();
        } else {
          const { namespaceString: ns } = data;

          if ((window as any).io !== undefined) {
            const newSocket = (window as any).io(`${process.env.SYNC_API_URL}${ns}`);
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

            newSocket.on('data', (d: any) => {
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
                if (d.type === 'shabad') { setSearchData(d); setShabadData(null); }
                if (d.type === 'ceremony') handleCeremony(d.id, d.highlight);
                if (d.type === 'bani') handleBani(d.id, d.highlight, d.baniLength, d.mangalPosition);
                if (d.type === 'settings') setDesktopSettings(d.settings);
              }
            });
          }
        }
      })
      .catch((err: any) => {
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

  if (loading && !connected) return <Stub />;

  return (
    <>
      {connected ? (
          <React.Fragment>
            <SearchInput onSearch={handleSearch} />

            <ShabadControls {...(props as any)}
              isBaniController={true}
              updateSettings={updateSettings}
              desktopSettings={desktopSettings}
            />

            <SlideControls
              socket={socket}
              controllerPin={controllerPin}
              default={(shabadData && shabadData.type === 'ceremony') ? shabadData.ceremonyInfo?.ceremonyID : null}
            />

            {loading && <Stub />}

            {shabadData && (
              <ControllerShabad
                data={shabadData}
                socket={socket}
                controllerPin={controllerPin}
                resultType={shabadData.type}
                highlight={shabadData.highlight}
                homeId={shabadData.homeId}
              />
            )}

            {searchData && (
              <ControllerSearch
                searchData={searchData}
                socket={socket}
                controllerPin={controllerPin}
              />
            )}
          </React.Fragment>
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
