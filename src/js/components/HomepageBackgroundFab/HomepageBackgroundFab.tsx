'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Icon, PrimaryButton } from '@sikhi-ui/core';

import { HOMEPAGE_BACKGROUNDS, getHomepageBackgroundByKey } from '@/constants/homepage-backgrounds';
import {
  clearHomepageBackground,
  setCustomHomepageBackground,
  setPredefinedHomepageBackground,
} from '@/features/homepageBackground/homepageBackgroundSlice';
import type { HomepageBackgroundState } from '@/features/homepageBackground/homepageBackgroundSlice';
import { showToast } from '@/util';
import { downscaleImage } from './downscale-image';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/**
 * Floating-action button on the home page that opens a popup for
 * choosing the homepage background (6 predefined options + custom
 * upload + remove). Persists via redux-persist (state.homepageBackground).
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

  const handleRemove = () => {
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
      showToast('Image is too large. Pick a file under 10 MB.');
      return;
    }
    try {
      const dataUrl = await downscaleImage(file);
      dispatch(setCustomHomepageBackground(dataUrl));
      setOpen(false);
    } catch (err) {
      console.error('Failed to process background image:', err);
      showToast("Couldn't read that image. Try a different one.");
    }
  };

  const activeKey = background.type === 'predefined' ? background.value : '';

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        className="homepage-bg-fab"
        aria-label={isOpen ? 'Close background picker' : 'Change background'}
        aria-expanded={isOpen}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="cog-four" size={22} />
      </button>

      {isOpen && (
        <div ref={popupRef} className="homepage-bg-popup" role="dialog" aria-label="Background image picker">
          <div className="homepage-bg-popup__header">
            <h3 className="homepage-bg-popup__title">Background</h3>
            <PrimaryButton
              variant="plain"
              mode="icon"
              size="sm"
              aria-label="Close"
              onClick={() => setOpen(false)}
            >
              <Icon name="x" size={18} />
            </PrimaryButton>
          </div>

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
            <PrimaryButton variant="outline" size="sm" onClick={handleRemove}>
              <Icon name="x" size={16} />
              <span>Remove image</span>
            </PrimaryButton>
            <PrimaryButton variant="default" size="sm" onClick={handleAddYourOwn}>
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
      )}
    </>
  );
};

/**
 * Side-effect-only companion: writes the active background URL onto
 * the documentElement as a CSS custom property (`--homepage-bg`) so
 * SCSS can consume it. Mount once on the home page (next to the FAB).
 */
export const HomepageBackgroundEffect: React.FC = () => {
  const background = useSelector(
    (state: { homepageBackground?: HomepageBackgroundState }) =>
      state.homepageBackground ?? { type: 'default', value: '' },
  );

  useEffect(() => {
    const root = document.documentElement;
    let bg = '';
    if (background.type === 'predefined') {
      const found = getHomepageBackgroundByKey(background.value);
      if (found) bg = `url(${found.src})`;
    } else if (background.type === 'custom' && background.value) {
      bg = `url(${background.value})`;
    }
    if (bg) {
      root.style.setProperty('--homepage-bg', bg);
      document.body.classList.add('has-homepage-bg');
    } else {
      root.style.removeProperty('--homepage-bg');
      document.body.classList.remove('has-homepage-bg');
    }
    return () => {
      // Strip on unmount so the background only applies on the home page.
      root.style.removeProperty('--homepage-bg');
      document.body.classList.remove('has-homepage-bg');
    };
  }, [background.type, background.value]);

  return null;
};

export default HomepageBackgroundFab;
