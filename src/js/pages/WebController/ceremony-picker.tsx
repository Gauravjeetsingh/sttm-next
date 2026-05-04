import React, { useState } from 'react';
import { useCeremonies, type Ceremony } from './use-ceremonies';

interface ThemeInfo {
  key: string;
  name: string;
  backgroundColor: string;
  color: string;
  backgroundImage?: string;
}

const VISIBLE_IDS: number[] = [1, 3, 5];
const RAAGMALA_MAP: Record<number, number> = { 5: 6 };

// Per-ceremony token → theme tile
// Backgrounds reference sttm-desktop's assets which we don't bundle here, so
// the tiles fall back to the solid backgroundColor when the image is missing.
const CEREMONY_THEMES: Record<string, ThemeInfo> = {
  anandkaraj: {
    key: 'floral',
    name: 'FLORAL',
    backgroundColor: '#ffd3e0',
    color: '#440a1d',
    backgroundImage: 'thumbnails/floral-bg.jpg',
  },
  anand: {
    key: 'a-new-day',
    name: 'A NEW DAY',
    backgroundColor: '#7ccfff',
    color: '#0e2654',
    backgroundImage: 'thumbnails/clouds.jpg',
  },
  akbhog: {
    key: 'khalsa-gold',
    name: 'KHALSA GOLD',
    backgroundColor: '#ffda39',
    color: '#ffffff',
    backgroundImage: 'thumbnails/golden.jpg',
  },
};

const LIGHT_THEME: ThemeInfo = {
  key: 'light-theme',
  name: 'LIGHT',
  backgroundColor: '#ffffff',
  color: '#000000',
};

const CURRENT_THEME: ThemeInfo = {
  key: 'current',
  name: 'CURRENT THEME',
  backgroundColor: '#1139790A',
  color: '#113979',
};

interface ThemeTileProps {
  theme: ThemeInfo;
  label: string;
  onClick: () => void;
}

const ThemeTile: React.FC<ThemeTileProps> = ({ theme, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="ceremony-tile"
    style={{
      backgroundColor: theme.backgroundColor,
      color: theme.color,
    }}
    data-theme={theme.key}
  >
    <span>{label}</span>
  </button>
);

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const Checkbox: React.FC<CheckboxProps> = ({ label, checked, onChange }) => (
  <label className="ceremony-checkbox">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
    <span>{label}</span>
  </label>
);

interface CeremonyPickerProps {
  socket: { emit: (event: string, payload: unknown) => void } | null;
  controllerPin: number;
  onCeremonySelect?: (ceremonyId: number, themeKey?: string) => void;
}

export const CeremonyPicker: React.FC<CeremonyPickerProps> = ({
  socket,
  controllerPin,
  onCeremonySelect,
}) => {
  const { ceremonies, isLoading } = useCeremonies();
  const [englishByToken, setEnglishByToken] = useState<Record<string, boolean>>({});
  const [raagmala, setRaagmala] = useState(true);

  if (isLoading) return <div className="spinner" />;

  const visible: Ceremony[] = (ceremonies ?? [])
    .filter((c) => VISIBLE_IDS.includes(c.ID));

  const sendCeremony = (ceremony: Ceremony, theme: ThemeInfo) => {
    let ceremonyId = ceremony.ID;
    if (ceremony.ID === 5 && !raagmala) {
      ceremonyId = RAAGMALA_MAP[5];
    }
    socket?.emit('data', {
      host: 'sttm-web',
      type: 'ceremony',
      ceremonyId,
      theme: theme.key,
      english: englishByToken[ceremony.token] ?? false,
      pin: controllerPin,
    });
    onCeremonySelect?.(ceremonyId, theme.key);
  };

  return (
    <div className="ceremony-picker">
      {visible.map((ceremony) => {
        const ceremonyTheme = CEREMONY_THEMES[ceremony.token] ?? LIGHT_THEME;
        const showEnglishToggle = ceremony.ID === 1;
        const showRaagmalaToggle = ceremony.ID === 5;

        return (
          <section className="ceremony-card" key={ceremony.token}>
            <header className="ceremony-card__header gurbani-font">
              {ceremony.gurmukhiUni}
            </header>

            {(showEnglishToggle || showRaagmalaToggle) && (
              <div className="ceremony-card__options">
                {showEnglishToggle && (
                  <Checkbox
                    label="English Explanations"
                    checked={englishByToken[ceremony.token] ?? false}
                    onChange={(next) =>
                      setEnglishByToken((prev) => ({ ...prev, [ceremony.token]: next }))
                    }
                  />
                )}
                {showRaagmalaToggle && (
                  <Checkbox label="Raagmala" checked={raagmala} onChange={setRaagmala} />
                )}
              </div>
            )}

            <div className="ceremony-card__themes">
              <p className="ceremony-card__themes-header">Choose theme</p>
              <div className="ceremony-card__tiles">
                <ThemeTile
                  theme={LIGHT_THEME}
                  label="LIGHT"
                  onClick={() => sendCeremony(ceremony, LIGHT_THEME)}
                />
                <ThemeTile
                  theme={ceremonyTheme}
                  label={ceremonyTheme.name}
                  onClick={() => sendCeremony(ceremony, ceremonyTheme)}
                />
                <ThemeTile
                  theme={CURRENT_THEME}
                  label="CURRENT THEME"
                  onClick={() => sendCeremony(ceremony, CURRENT_THEME)}
                />
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default CeremonyPicker;
