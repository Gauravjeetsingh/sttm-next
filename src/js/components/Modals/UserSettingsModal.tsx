'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Dialog, PrimaryButton, PrimaryInput, Icon, CloseButton } from '@sikhi-ui/core';

import { showToast } from '@/util';
import { IUser } from '@/types/user';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_SIZE = 5 * 1024 * 1024; // 5MB source
const AVATAR_MAX_DIM = 256; // downscaled square-ish before storing

// Downscale to a small JPEG data URL so it fits the localStorage quota
// (a raw multi-MB image base64-encoded would blow the ~5MB per-origin budget).
const downscaleToDataUrl = (src: string): Promise<string> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, AVATAR_MAX_DIM / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(src);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => reject(new Error('image decode failed'));
    img.src = src;
  });

interface UserSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: IUser;
  /** Persisted display-name override (falls back to the user's name). */
  displayName: string;
  /** Persisted avatar (data URL). */
  avatar: string;
  onSave: (next: { displayName: string; avatar: string }) => void;
  /** Where "Change password" sends the user (external Khalis account). */
  changePasswordUrl: string;
}

// Profile management modal opened from the top-nav avatar dropdown. Display
// name + avatar are persisted client-side (no server profile API exists yet);
// password is managed externally via Khalis SSO.
export const UserSettingsModal: React.FC<UserSettingsModalProps> = ({
  isOpen,
  onClose,
  user,
  displayName,
  avatar,
  onSave,
  changePasswordUrl,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fallbackName = [user?.firstname, user?.lastname].filter(Boolean).join(' ');
  const [nameDraft, setNameDraft] = useState(displayName || fallbackName);
  const [avatarDraft, setAvatarDraft] = useState(avatar);

  // Reset the drafts to the persisted values each time the modal opens.
  useEffect(() => {
    if (isOpen) {
      setNameDraft(displayName || fallbackName);
      setAvatarDraft(avatar);
    }
  }, [isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      showToast('Please choose a JPG, PNG or WebP image.');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      showToast('Image must be under 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      downscaleToDataUrl(String(reader.result))
        .then((dataUrl) => setAvatarDraft(dataUrl))
        .catch(() => showToast('Could not read that image.'));
    };
    reader.onerror = () => showToast('Could not read that image.');
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ displayName: nameDraft.trim(), avatar: avatarDraft });
    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      variant="glass"
      className="user-settings-modal"
      headerLeft={<h3 className="user-settings-modal__title">User Settings</h3>}
      headerRight={<CloseButton label="Close settings" onClick={onClose} />}
    >
      <form className="user-settings-modal__form" onSubmit={handleSave}>
        <div className="user-settings-modal__avatar-row">
          <PrimaryButton
            type="button"
            variant="light"
            shape="circle"
            mode={avatarDraft ? 'image' : 'icon'}
            className="user-settings-modal__avatar"
            aria-label="Change profile photo"
            onClick={() => fileInputRef.current?.click()}
            {...(avatarDraft ? { imageSrc: avatarDraft, imageAlt: 'Profile' } : {})}
          >
            {!avatarDraft && <Icon name="user" className="sui-icon--lg" />}
          </PrimaryButton>
          <div className="user-settings-modal__avatar-actions">
            <PrimaryButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Change photo
            </PrimaryButton>
            {avatarDraft && (
              <PrimaryButton type="button" variant="plain" size="sm" onClick={() => setAvatarDraft('')}>
                Remove
              </PrimaryButton>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        <label className="user-settings-modal__field">
          <span className="user-settings-modal__label">Display name</span>
          <PrimaryInput
            shape="rounded-md"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder="Your name"
            maxLength={60}
          />
        </label>

        <div className="user-settings-modal__field">
          <span className="user-settings-modal__label">Password</span>
          <PrimaryButton
            type="button"
            variant="outline"
            size="sm"
            className="user-settings-modal__self-start"
            onClick={() => {
              if (changePasswordUrl) window.location.href = changePasswordUrl;
            }}
          >
            Change password
          </PrimaryButton>
          <span className="user-settings-modal__hint">
            Managed through your Khalis account.
          </span>
        </div>

        <div className="user-settings-modal__actions">
          <PrimaryButton type="button" variant="outline" onClick={onClose}>
            Cancel
          </PrimaryButton>
          <PrimaryButton type="submit" variant="default">
            Save
          </PrimaryButton>
        </div>
      </form>
    </Dialog>
  );
};
