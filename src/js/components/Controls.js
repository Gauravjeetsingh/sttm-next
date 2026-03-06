import React, { useRef, useMemo } from 'react';
import { connect, useDispatch } from 'react-redux';
import { Icon, Toolbar } from '@sikhi-ui/core';
import ControlsSettings from '../components/ControlsSettings/ControlsSettings';

import { showToast, copyToClipboard, shortenURL, multiviewFormattedShabad } from '../util';
import { isFalsy } from '../util/misc';
import { TEXTS } from '../constants';
import { clickEvent, ACTIONS } from '../util/analytics';
import { useMultiView, useFavourite, useGetUser } from '@/hooks';
import WhatsAppIcon from './Icons/WhatsApp';
import {
  setGurbaniVerses,
  setModalOpen,
  setSgBaaniLength,
  setFontSize,
  setTranslationFontSize,
  setTransliterationFontSize,
  setLineHeight,
  setTranslationLanguages,
  setSteekLanguages,
  setEnglishTranslationLanguages,
  setHindiTranslationLanguages,
  setTransliterationLanguages,
  setLarivaarAssistStrength,
  setSplitView,
  setReadingMode,
  setSehajPaathMode,
  resetDisplayOptions,
  resetFontOptions,
  toggleAdvancedOptions,
  toggleLarivaarAssistOption,
  toggleLarivaarOption,
  toggleTranslationOptions,
  toggleTransliterationOptions,
  toggleSettingsPanel,
  toggleKeyboardShortcutsPanel,
  toggleSplitViewOption,
  toggleDarkMode,
  toggleSehajPaathMode,
  toggleAutoScrollMode,
  toggleParagraphMode,
  toggleReadingMode,
  toggleVisraams,
  toggleMahaanKoshTooltip,
  setVisraamSource,
  setVisraamStyle,
  changeFont,
  toggleCenterAlignOption,
  closeSettingsPanel,
  closeMultiViewPanel,
  closePinSettings,
  toggleCartoonifiedPages,
  toggleShabadAudioPlayer,
  setMultiViewPanel,
} from '@/features/actions';

export const supportedMedia = ['addShabad', 'multiView', 'random', 'settings', 'print', 'copyAll', 'embed', 'copy'];

const Controls = (props) => {
  const { showSettingsPanel, showPinSettings, highlight, gurbani, onCopyAllClick, onEmbedClick } = props;
  const settingsRef = useRef(null);
  const dispatch = useDispatch();

  const {
    showMultiViewPanel,
    toggleMultiView,
    addShabadToMultiView,
    removeShabadFromMultiView,
    isShabadInMultiView,
  } = useMultiView();

  const formattedShabad = useMemo(() => {
    if (!isFalsy(gurbani) && gurbani.length) {
      const selectedShabad = highlight
        ? (gurbani?.find(({ verseId }) => verseId === highlight) ?? gurbani[0])
        : gurbani[0];
      return multiviewFormattedShabad(selectedShabad);
    }
    return null;
  }, [highlight, gurbani]);

  const { user } = useGetUser();
  const { isFavourite, removeFavourite } = useFavourite(formattedShabad?.shabadId);
  const isUserFavourite = user && isFavourite;

  const handleFavouriteClick = () => {
    if (!formattedShabad) return;
    if (isUserFavourite) {
      removeFavourite.mutate(formattedShabad.shabadId);
    } else {
      dispatch(setGurbaniVerses(gurbani));
      dispatch(setModalOpen('addFavoriteShabad'));
    }
  };

  const isInMultiView = formattedShabad ? isShabadInMultiView(formattedShabad.verseId) : false;

  const handleToggleMultiViewShabad = () => {
    if (!formattedShabad) return;
    if (isInMultiView) {
      removeShabadFromMultiView(formattedShabad.verseId);
    } else {
      addShabadToMultiView(formattedShabad);
    }
  };

  return (
    <>
      <Toolbar>
        <Toolbar.Item
          icon={<Icon name="list" size={24} />}
          label="Translations"
          onClick={() => props.toggleTranslationOptions()}
        />
        <Toolbar.Item
          icon={<Icon name="cog" size={24} />}
          label="Size & Font"
          onClick={() => props.toggleSettingsPanel()}
        />
        <Toolbar.Item
          icon={<Icon name="repeat" size={24} />}
          label="Larivaar"
          onClick={() => props.toggleLarivaarOption()}
        />
        <Toolbar.Item
          icon={<Icon name="star" size={24} />}
          label="Vishraam"
          onClick={() => props.toggleVisraams()}
        />
        <Toolbar.Item
          icon={<Icon name="headphones" size={24} />}
          label="Audio On"
          onClick={() => props.toggleShabadAudioPlayer()}
        />
        <Toolbar.Item
          icon={<Icon name="printer" size={24} />}
          label="Print"
          onClick={() => window.print()}
        />
        <Toolbar.Item
          icon={<Icon name="copy" size={24} />}
          label="Copy"
          onClick={onCopyAllClick}
        />
        {typeof window !== 'undefined' && 'share' in window.navigator && (
          <Toolbar.Item
            icon={<Icon name="share" size={24} />}
            label="Share"
            onClick={() => {
              clickEvent({ action: ACTIONS.SHARE, label: 'web-share' });
              navigator.share({
                title: document.title,
                description: document.querySelector('meta[name="description"]')?.getAttribute('content'),
                url: shortenURL(),
              });
            }}
          />
        )}
        {typeof window !== 'undefined' && 'share' in window.navigator && (
          <Toolbar.Item
            icon={<WhatsAppIcon width={24} height={24} />}
            label="WhatsApp"
            onClick={() => {
              clickEvent({ action: ACTIONS.SHARE, label: 'whatsapp' });
              window.open(
                `whatsapp://send?text=${encodeURIComponent(shortenURL())}%20${encodeURIComponent(document.title)}`
              );
            }}
          />
        )}
        <Toolbar.Item
          icon={<Icon name="copy" size={24} />}
          label="URL Copy"
          onClick={() =>
            copyToClipboard(shortenURL())
              .then(() => showToast(TEXTS.LINK_COPIED))
              .then(() => clickEvent({ action: ACTIONS.COPY_SHORT_URL, label: shortenURL() }))
              .catch(() => showToast(TEXTS.COPY_FAILURE))
          }
        />
        <Toolbar.Item
          icon={<Icon name="list" size={24} />}
          label="Embed"
          onClick={onEmbedClick}
        />
        <Toolbar.Item
          icon={<Icon name={isInMultiView ? "x-circle-solid" : "plus-circle"} size={24} />}
          label={isInMultiView ? "Remove Multi" : "Add to Multi"}
          onClick={handleToggleMultiViewShabad}
        />
        <Toolbar.Item
          icon={<Icon name="panel-right-close" size={24} />}
          label="Multi View"
          onClick={toggleMultiView}
        />
        {user && (
          <Toolbar.Item
            icon={<Icon name="heart-solid" size={24} />}
            label={isUserFavourite ? "Unfavourite" : "Favourite"}
            onClick={handleFavouriteClick}
          />
        )}
        <Toolbar.Item
          icon={<Icon name="random" size={24} />}
          label="Random"
          onClick={() => { window.location.href = '/random'; }}
        />
        <Toolbar.Item
          icon={<Icon name="cog-four" size={24} />}
          label="All Options"
          onClick={() => props.toggleSettingsPanel()}
        />
      </Toolbar>
      <div
        ref={!showPinSettings ? settingsRef : undefined}
        className={`settings-panel ${showSettingsPanel ? 'settings-show' : ''}`}
      >
        {showSettingsPanel && (
          <ControlsSettings settingsRef={!showPinSettings ? settingsRef : undefined} {...props} />
        )}
      </div>
    </>
  );
};

// TODO: Take exactly what we need.
const mapStateToProps = (state) => state;

const mapDispatchToProps = {
  setFontSize,
  setTranslationFontSize,
  setTransliterationFontSize,
  setTranslationLanguages,
  setTransliterationLanguages,
  setSteekLanguages,
  setEnglishTranslationLanguages,
  setHindiTranslationLanguages,
  setLarivaarAssistStrength,
  setSgBaaniLength,
  setSplitView,
  setReadingMode,
  setSehajPaathMode,
  resetDisplayOptions,
  resetFontOptions,
  toggleAdvancedOptions,
  toggleLarivaarAssistOption,
  toggleLarivaarOption,
  toggleTranslationOptions,
  toggleTransliterationOptions,
  toggleSettingsPanel,
  toggleKeyboardShortcutsPanel,
  toggleSplitViewOption,
  toggleParagraphMode,
  toggleReadingMode,
  toggleSehajPaathMode,
  toggleDarkMode,
  toggleAutoScrollMode,
  toggleVisraams,
  toggleMahaanKoshTooltip,
  setLineHeight,
  setVisraamSource,
  setVisraamStyle,
  changeFont,
  toggleCenterAlignOption,
  closeSettingsPanel,
  closeMultiViewPanel,
  closePinSettings,
  toggleCartoonifiedPages,
  toggleShabadAudioPlayer,
  setMultiViewPanel,
};

// TODO: Connect individual components instead of all controls.
export default connect(mapStateToProps, mapDispatchToProps)(Controls);
