'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Icon, PrimaryButton } from '@khalisfoundation/sikhi-ui';

import { HOMEPAGE_BACKGROUNDS, getHomepageBackgroundByKey } from '@/constants/homepage-backgrounds';
import {
  CUSTOM_BG_IDB_KEY,
  clearHomepageBackground,
  setCustomHomepageBackground,
  setPredefinedHomepageBackground,
} from '@/features/homepageBackground/homepageBackgroundSlice';
import type { HomepageBackgroundState } from '@/features/homepageBackground/homepageBackgroundSlice';
import { showToast } from '@/util';
import { deleteBlob, getBlob, setBlob } from './idb-store';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB — IDB easily handles this; raised from the localStorage-era 10 MB cap.

/**
 * Floating-action button on the home page that opens a popup for
 * choosing the homepage background (6 predefined options + custom
 * upload + remove). Selection persists via redux-persist; custom
 * blobs live in IndexedDB so we can keep the original file bytes.
 */
const HomepageBackgroundFab: React.FC = () => {
  const dispatch = useDispatch();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const [isOpen, setOpen] = useState(false);
  const background = useSelector(
    (state: { homepageBackground?: HomepageBackgroundState }) =>
      state.homepageBackground ?? { type: 'default', value: '' },
  );

  // Dismiss on outside click / Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (popupRef.current?.contains(target)) return;
      if (fabRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const handlePredefinedClick = (key: string) => {
    dispatch(setPredefinedHomepageBackground(key));
    setOpen(false);
  };

  const handleRemove = async () => {
    // Best-effort cleanup of the blob — even if it fails we still
    // clear the Redux state so the user sees the change immediately.
    try {
      await deleteBlob(CUSTOM_BG_IDB_KEY);
    } catch (err) {
      console.error('Failed to delete custom background blob:', err);
    }
    dispatch(clearHomepageBackground());
    setOpen(false);
  };

  const handleAddYourOwn = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      showToast('Unsupported image format. Use JPG, PNG, WebP, or GIF.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      showToast('Image is too large. Pick a file under 25 MB.');
      return;
    }
    try {
      // Store the raw file blob — IDB handles binary natively, so we
      // skip the data-URL conversion and the JPEG re-encode that the
      // localStorage path used to need.
      await setBlob(CUSTOM_BG_IDB_KEY, file);
      dispatch(setCustomHomepageBackground(CUSTOM_BG_IDB_KEY));
      setOpen(false);
    } catch (err) {
      console.error('Failed to save background image:', err);
      showToast("Couldn't save that image. Try a different one.");
    }
  };

  const activeKey = background.type === 'predefined' ? background.value : '';

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        className={`homepage-bg-fab${isOpen ? ' homepage-bg-fab--hidden' : ''}`}
        aria-label="Change background"
        aria-expanded={isOpen}
        aria-hidden={isOpen}
        tabIndex={isOpen ? -1 : 0}
        onClick={() => setOpen(true)}
      >
        <Icon name="landscape" size={36} />
      </button>

      <div
        ref={popupRef}
        className={`homepage-bg-popup${isOpen ? ' homepage-bg-popup--open' : ''}`}
        role="dialog"
        aria-label="Background image picker"
        aria-hidden={!isOpen}
      >
          <button
            type="button"
            className="homepage-bg-popup__close"
            aria-label="Close"
            onClick={() => setOpen(false)}
          >
            <Icon name="x-circle-solid" size={24} />
          </button>

          <div className="homepage-bg-popup__grid">
            {HOMEPAGE_BACKGROUNDS.map((bg) => (
              <button
                key={bg.key}
                type="button"
                className={`homepage-bg-popup__tile${
                  activeKey === bg.key ? ' homepage-bg-popup__tile--active' : ''
                }`}
                aria-label={`Use ${bg.label} background`}
                aria-pressed={activeKey === bg.key}
                style={{ backgroundImage: `url(${bg.src})` }}
                onClick={() => handlePredefinedClick(bg.key)}
              />
            ))}
          </div>

          <div className="homepage-bg-popup__actions">
            <PrimaryButton
              variant="link"
              size="sm"
              className="homepage-bg-popup__remove-btn"
              onClick={handleRemove}
            >
              <Icon name="x" size={16} />
              <span>Remove image</span>
            </PrimaryButton>
            <PrimaryButton
              variant="cloudy"
              shape="circle"
              size="sm"
              onClick={handleAddYourOwn}
            >
              <Icon name="plus" size={16} />
              <span>Add your own</span>
            </PrimaryButton>
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_TYPES.join(',')}
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>
        </div>
    </>
  );
};

/**
 * Side-effect-only companion: writes the active background URL onto
 * the documentElement as a CSS custom property (`--homepage-bg`) so
 * SCSS can consume it. Mount once on the home page (next to the FAB).
 *
 * Custom backgrounds resolve asynchronously — the blob is read from
 * IDB on mount and turned into an Object URL. The URL is revoked when
 * the effect re-runs or the component unmounts so we don't leak.
 */
export const HomepageBackgroundEffect: React.FC = () => {
  const dispatch = useDispatch();
  const background = useSelector(
    (state: { homepageBackground?: HomepageBackgroundState }) =>
      state.homepageBackground ?? { type: 'default', value: '' },
  );

  useEffect(() => {
    const root = document.documentElement;
    let cancelled = false;
    let createdObjectUrl: string | null = null;

    const apply = (bg: string) => {
      if (cancelled) return;
      if (bg) {
        root.style.setProperty('--homepage-bg', bg);
        document.body.classList.add('has-homepage-bg');
      } else {
        root.style.removeProperty('--homepage-bg');
        document.body.classList.remove('has-homepage-bg');
      }
    };

    if (background.type === 'predefined') {
      const found = getHomepageBackgroundByKey(background.value);
      apply(found ? `url(${found.src})` : '');
    } else if (background.type === 'custom' && background.value) {
      // Async path: pull blob from IDB → mint Object URL → set CSS var.
      getBlob(background.value)
        .then((blob) => {
          if (cancelled) return;
          if (!blob) {
            // Blob is gone (browser data cleared, switched profiles,
            // etc.) — drop the dangling pointer so the next paint
            // doesn't keep trying.
            dispatch(clearHomepageBackground());
            apply('');
            return;
          }
          createdObjectUrl = URL.createObjectURL(blob);
          apply(`url(${createdObjectUrl})`);
        })
        .catch((err) => {
          console.error('Failed to load custom background:', err);
          apply('');
        });
    } else {
      apply('');
    }

    return () => {
      cancelled = true;
      if (createdObjectUrl) URL.revokeObjectURL(createdObjectUrl);
      // Strip on unmount so the background only applies on the home page.
      root.style.removeProperty('--homepage-bg');
      document.body.classList.remove('has-homepage-bg');
    };
  }, [background.type, background.value, dispatch]);

  return null;
};

export default HomepageBackgroundFab;
