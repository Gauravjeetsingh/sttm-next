import React from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useIsMobile } from '@sikhi-ui/core';
import { Header } from './Header';
import ShabadHeader from './ShabadHeader';
import Footer from './Footer';
import Banner from './Banner/Banner';
import GenericError, { SachKaur, BalpreetSingh } from './GenericError';
import {
  DEFAULT_PAGE_TITLE,
  LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN,
  TEXTS,
} from '../constants';
import { connect } from 'react-redux';
import throttle from 'lodash.throttle';
import {
  DARK_MODE_CLASS_NAME,
  ONLINE_COLOR,
  OFFLINE_COLOR,
} from '../../../common/constants';
import { ACTIONS, errorEvent } from '../util/analytics';
import {
  setOnlineMode,
  closeSettingsPanel,
  toggleDarkMode,
} from '../features/actions';
import { FloatingActions } from './FloatingActions';
import MultipleShabadsDisplay from './MultipleShabadsDisplay';

import {
  addVisraamClass,
  isShowFullscreenRoute,
  isShowAutoScrollRoute,
  isShowSettingsRoute,
  getQueryParams,
  isFalsy,
} from '../util';
import { AddFavouriteShabadModal, AddToPothiModal } from './Modals';
// import { MobileNavBar } from './MobileNavBar';
import { ROUTES } from '@/routes';

interface LayoutProps {
  title?: string;
  online?: boolean;
  children: React.ReactNode;
  darkMode: boolean;
  autoScrollMode: boolean;
  pathname: string;
  search?: string;
  defaultQuery?: string;
  isHome?: boolean;
  multipleShabads?: any[];
  isModalOpen?: boolean;
  modalOpened?: string;
  setOnlineMode: (online: boolean) => void;
  toggleDarkMode: () => void;
  closeSettingsPanel?: () => void;
  router?: any;
  [key: string]: any;
}

interface LayoutState {
  error: Error | null;
  errorProps?: {
    title: string;
    description: string;
    image: any;
  };
  showScrollToTop: boolean;
}

class Layout extends React.PureComponent<LayoutProps, LayoutState> {
  static defaultProps = {
    isHome: false,
    title: DEFAULT_PAGE_TITLE,
  };

  state: LayoutState = {
    error: null,
    showScrollToTop: false,
  };

  componentDidCatch(error: Error) {
    const newState: Partial<LayoutState> = {
      error,
      errorProps: {
        title: TEXTS.GENERIC_ERROR,
        description: TEXTS.GENERIC_ERROR_DESCRIPTION,
        image: BalpreetSingh,
      },
    };

    switch (error.message) {
      case TEXTS.TIMEOUT_ERROR: {
        newState.errorProps.title = TEXTS.TIMEOUT_ERROR;
        newState.errorProps.description = TEXTS.TIMEOUT_ERROR_DESCRIPTION;
        break;
      }
    }

    this.setState(newState as LayoutState);

    errorEvent({
      action: ACTIONS.GENERIC_ERROR,
      label: JSON.stringify(error),
    });
    // eslint-disable-next-line no-console
    console.error({ error });
  }

  render() {
    const {
      online,
      children,
      isHome = false,
      autoScrollMode,
      pathname = '/',
      search = '',
      ...props
    } = this.props;

    const isShowFullScreen = isShowFullscreenRoute(pathname);
    const isShowAutoScroll = isShowAutoScrollRoute(pathname) && autoScrollMode;
    const isShowSettings = isShowSettingsRoute(pathname);

    if (window !== undefined) {
      const $metaColor = document.querySelector('meta[name="theme-color"]');

      if ($metaColor) {
        $metaColor.setAttribute(
          'content',
          online ? ONLINE_COLOR : OFFLINE_COLOR
        );
      }
    }

    const isAddFavoriteShabadModalOpen =
      props.modalOpened === 'addFavoriteShabad';
    const isAddToPothiModalOpen = props.modalOpened === 'addToPothi';

    return online || pathname !== '/' ? (
      <div className="layout">
        <Banner
          banner={{
            message:
              'Help Us Build the Future of SikhiToTheMax! Every donation doubled - dvnetwork.org/sikhitothemax',
            link: 'dvnetwork.org/sikhitothemax',
            label: 'Donate now',
            type: '3',
            disabled: true,
          }}
        />
        {isAddFavoriteShabadModalOpen && (
          <AddFavouriteShabadModal isModalOpen={isAddFavoriteShabadModalOpen} />
        )}
        {isAddToPothiModalOpen && (
          <AddToPothiModal isModalOpen={isAddToPothiModalOpen} />
        )}
        <div className="layout__main">
          {/* Mobile shabad-viewer pages get a dedicated header; desktop and all
              other pages keep the global Header. */}
          {isShowFullScreen && this.props.isMobile ? (
            <ShabadHeader />
          ) : (
            <Header
              isHome={isHome}
              defaultQuery={this.props.defaultQuery}
              {...props}
            />
          )}

          {this.state.error ? (
            <GenericError {...this.state.errorProps} />
          ) : (
            children
          )}
        </div>
        <MultipleShabadsDisplay />

        <FloatingActions
          isShowAutoScroll={isShowAutoScroll}
          isShowFullScreen={isShowFullScreen}
          isShowScrollToTop={this.state.showScrollToTop}
          isShowSettings={isShowSettings}
        />

        {/* <MobileNavBar /> */}
        <Footer />
      </div>
    ) : (
      <>
        <GenericError
          title={TEXTS.OFFLINE}
          description={TEXTS.OFFLINE_DESCRIPTION}
          image={SachKaur}
        />
        {/* <MobileNavBar /> */}
        <Footer />
      </>
    );
  }

  updateTheme() {
    document.body.classList[this.props.darkMode ? 'add' : 'remove'](
      DARK_MODE_CLASS_NAME
    );
  }

  processAuth() {
    const { search, router } = this.props;
    const { token, logout } = getQueryParams(search);
    // @TODO: use redux to control state of session user
    if (!isFalsy(token)) {
      window.localStorage.setItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN, token);
      router.push('/');
    }
    // @TODO: use redux to remove user sesssion
    if (logout === 'success') {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
      router.push('/');
    }
    return;
  }

  componentDidMount() {
    if (
      this.props.pathname !== ROUTES.HUKAMNAMA &&
      this.props.pathname !== ROUTES.SHABAD &&
      this.props.pathname !== ROUTES.SEARCH
    ) {
      this.props.closeSettingsPanel();
    }
    this.processAuth();
    window.addEventListener('online', this.onOnline);
    window.addEventListener('offline', this.onOffline);
    window.addEventListener('scroll', this.onScroll, { passive: true });

    document.title = this.props.title;
    this.updateTheme();
    addVisraamClass();

  }

  componentWillUnmount() {
    window.removeEventListener('online', this.onOnline);
    window.removeEventListener('offline', this.onOffline);
    window.removeEventListener('scroll', this.onScroll);
  }

  onScroll = throttle(() => {
    this.setState(({ showScrollToTop }) => {
      let newValue = showScrollToTop;
      if (window.scrollY > window.innerHeight / 2) {
        newValue = true;
      } else {
        newValue = false;
      }

      return newValue === showScrollToTop
        ? null
        : { showScrollToTop: newValue };
    });
  }, 500);

  onOnline = () => this.props.setOnlineMode(true);

  onOffline = () => this.props.setOnlineMode(false);

  componentDidUpdate(prevProps: LayoutProps, prevState: LayoutState) {
    if (prevProps.darkMode !== this.props.darkMode) {
      this.updateTheme();
    }

    if (prevState.error !== null && this.state.error !== null) {
      this.setState({ error: null });
    }
  }

}

const ConnectedLayout = connect(
  ({
    online,
    darkMode,
    autoScrollMode,
    modalOpened,
  }: any) => ({
    online,
    darkMode,
    autoScrollMode,
    modalOpened,
  }),
  {
    toggleDarkMode,
    setOnlineMode,
    closeSettingsPanel,
  }
)(Layout);

interface LayoutWithRouterProps {
  [key: string]: any;
}

const LayoutWithRouter: React.FC<LayoutWithRouterProps> = (props) => {
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const searchParams = useSearchParams();
  const search = searchParams.toString() ? `?${searchParams.toString()}` : '';
  return <ConnectedLayout {...props} router={router} pathname={pathname} search={search} isMobile={isMobile} />;
};

export default LayoutWithRouter;
