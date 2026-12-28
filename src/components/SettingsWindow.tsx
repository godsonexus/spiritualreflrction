import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Feather,
  Globe,
  Image as ImageIcon,
  LogIn,
  LogOut,
  Moon,
  Palette,
  Shield,
  Sun,
  Trash2,
  Type,
  Upload,
  Volume2,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  AppLanguage,
  BibleVersionId,
  DateDisplayStyle,
  FontScale,
  SoundModeId,
  UserPreferences,
} from '../types/calender';
import { DATE_STYLE_OPTIONS } from './HeroDateDisplay';
import { LanguageFlag } from './LanguageFlag';
import { LANGUAGE_OPTIONS } from '../data/i18n';
import { getUiText } from '../data/i18nUi';
import {
  BIBLE_VERSION_OPTIONS,
  CLOCK_STYLE_OPTIONS,
  FONT_FAMILY_OPTIONS,
} from '../data/preferencesMeta';
import {
  HUMAN_VOICE_OPTIONS,
  SOUND_MODE_OPTIONS,
  playSacredChime,
  setPreferredSacredVoice,
  speakSacredText,
  stopSacredSpeech,
} from '../utils/soundSanctuary';
import {
  BACKGROUND_THEMES,
  COLOR_PALETTES,
  COLOR_THEME_PRESETS,
  compressImageFileToDataUrl,
} from '../data/themePresets';

export type SettingsFocusSection =
  | 'all'
  | 'theme'
  | 'clock'
  | 'date'
  | 'font'
  | 'articleFont'
  | 'articleLanguage'
  | 'sound'
  | 'bible';

interface SettingsWindowProps {
  focusSection?: SettingsFocusSection;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  firebaseUser: User | null;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenAdmin: () => void;
  onOpenBible: () => void;
  onSendTestNotification: () => void;
}

const LANGUAGES: Array<{ code: AppLanguage; label: string }> = LANGUAGE_OPTIONS.map((l) => ({
  code: l.code,
  label: l.englishName === l.nativeName ? l.englishName : `${l.englishName} (${l.nativeName})`,
}));

const ARTICLE_LANGUAGES: Array<{ code: AppLanguage; label: string }> = [
  ...LANGUAGES,
  { code: 'la', label: 'Latin (Lingua Latina)' },
];

interface LanguageSelectProps {
  ariaLabel: string;
  value: AppLanguage;
  options: Array<{ code: AppLanguage; label: string }>;
  onChange: (code: AppLanguage) => void;
}

const LanguageSelect: React.FC<LanguageSelectProps> = ({
  ariaLabel,
  value,
  options,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = options.find((opt) => opt.code === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm text-slate-900 dark:text-slate-100 flex items-center justify-between gap-2 cursor-pointer transition-colors hover:border-[rgba(var(--accent-rgb),0.45)]"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <LanguageFlag code={selected.code} className="w-5 h-3.5" />
          <span className="truncate">{selected.label}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 opacity-60 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 mt-1.5 max-h-60 overflow-y-auto rounded-2xl glass-window p-1.5 z-50 shadow-2xl border border-slate-900/15 dark:border-white/15 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl"
        >
          {options.map((opt) => {
            const isSelected = opt.code === selected.code;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.code);
                  setOpen(false);
                }}
                className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'btn-theme-active font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/[0.06]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <LanguageFlag code={opt.code} className="w-5 h-3.5" />
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 accent-text shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const SettingsWindow: React.FC<SettingsWindowProps> = ({
  focusSection = 'all',
  preferences,
  onUpdatePreferences,
  firebaseUser,
  onSignInGoogle,
  onSignOut,
  onOpenAdmin,
  onOpenBible,
  onSendTestNotification,
}) => {
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported',
  );
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [testingVoice, setTestingVoice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      stopSacredSpeech();
    };
  }, []);

  useEffect(() => {
    if (!focusSection || focusSection === 'all') return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`settings-${focusSection}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focusSection]);

  const requestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifStatus('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      onUpdatePreferences({ notificationsEnabled: true });
      onSendTestNotification();
    }
  };

  const handleMobilePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a valid image file from your device.');
      return;
    }

    setPhotoError('');
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1600, 0.8);
      onUpdatePreferences({
        backgroundTheme: 'custom',
        customBackgroundUrl: dataUrl,
      });
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const backdropPercent = Math.round((preferences.backgroundOpacity ?? 0.75) * 100);

  const sectionClass = (id: SettingsFocusSection) =>
    `rounded-2xl border p-4 space-y-4 transition-colors ${
      focusSection === id
        ? 'theme-accent-surface ring-1 ring-[rgba(var(--accent-rgb),0.35)]'
        : 'border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03]'
    }`;

  return (
    <div className="space-y-6">
      {/* Sacred Background Themes (Jesus, Mary, Sanctuary, Mobile Phone Gallery) */}
      <div id="settings-theme" className={sectionClass('theme')}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 accent-text" /> Background Theme & Sacred Art
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Select Jesus, Virgin Mary, Rome Sanctuary, or upload any photo from your mobile phone.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleMobilePhotoSelect}
              className="hidden"
              aria-label="Choose background image from phone or device"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              className="btn-theme-primary h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5 accent-text" />
              {uploadingPhoto ? 'Processing...' : 'Choose from Phone'}
            </button>
          </div>
        </div>

        {photoError && <p className="text-xs text-rose-500 dark:text-rose-300">{photoError}</p>}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {BACKGROUND_THEMES.map((theme) => {
            const isSelected = preferences.backgroundTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onUpdatePreferences({ backgroundTheme: theme.id })}
                className={`group relative rounded-xl overflow-hidden border text-left transition-all cursor-pointer min-h-[92px] flex flex-col justify-end ${
                  isSelected
                    ? 'border-[rgba(var(--accent-rgb),0.85)] ring-2 ring-[rgba(var(--accent-rgb),0.38)]'
                    : 'border-slate-900/10 dark:border-white/10 hover:border-[rgba(var(--accent-rgb),0.5)]'
                }`}
              >
                {theme.imageUrl ? (
                  <img
                    src={theme.imageUrl}
                    alt={theme.name}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 25%, rgba(var(--accent-rgb), 0.28), rgba(7, 11, 24, 0.96) 72%)',
                    }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
                <div className="relative z-10 p-2.5 flex items-end justify-between gap-1.5">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{theme.name}</div>
                    <div className="text-[10px] text-slate-300 truncate">{theme.subtitle}</div>
                  </div>
                  {isSelected && (
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--accent-hex)',
                        color: 'rgb(var(--accent-on-rgb))',
                      }}
                    >
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          {/* Mobile Device / Custom Upload Card */}
          <div
            className={`relative rounded-xl overflow-hidden border min-h-[92px] flex flex-col justify-end ${
              preferences.backgroundTheme === 'custom' && preferences.customBackgroundUrl
                ? 'border-[rgba(var(--accent-rgb),0.85)] ring-2 ring-[rgba(var(--accent-rgb),0.38)]'
                : 'border-dashed border-slate-900/20 dark:border-white/20 bg-slate-100/60 dark:bg-white/[0.02]'
            }`}
          >
            {preferences.customBackgroundUrl ? (
              <>
                <img
                  src={preferences.customBackgroundUrl}
                  alt="Custom device background"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />
                <div className="relative z-10 p-2.5 flex items-end justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdatePreferences({ backgroundTheme: 'custom' })}
                    className="min-w-0 text-left flex-1 cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-white truncate">My Phone Photo</div>
                    <div className="text-[10px] text-slate-300 truncate">
                      {preferences.backgroundTheme === 'custom' ? 'Active backdrop' : 'Tap to activate'}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePreferences({
                        customBackgroundUrl: '',
                        backgroundTheme:
                          preferences.backgroundTheme === 'custom'
                            ? 'sanctuary'
                            : preferences.backgroundTheme,
                      })
                    }
                    title="Remove custom photo"
                    aria-label="Remove custom photo"
                    className="w-6 h-6 rounded-lg bg-black/60 text-rose-200 hover:bg-rose-500/80 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-full min-h-[92px] p-2.5 flex flex-col items-center justify-center text-center gap-1 cursor-pointer hover:bg-[rgba(var(--accent-rgb),0.1)] transition-colors"
              >
                <Upload className="w-4 h-4 accent-text" />
                <span className="text-xs font-semibold text-slate-800 dark:text-amber-50">
                  Phone Gallery
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  Tap to upload photo
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Backdrop Visibility Slider */}
        <div className="pt-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              Background Image Visibility
            </span>
            <span className="font-mono-tabular accent-text font-semibold">{backdropPercent}%</span>
          </div>
          <input
            type="range"
            min={15}
            max={75}
            step={5}
            value={backdropPercent}
            onChange={(e) =>
              onUpdatePreferences({ backgroundOpacity: Number(e.target.value) / 100 })
            }
            aria-label="Background image visibility"
            className="w-full accent-amber-300 cursor-pointer"
          />
        </div>
      </div>

      {/* Full Color Palette Themes + Mode & Accent */}
      <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 accent-text" /> Color Palette Themes
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Choose a complete surface & canvas color palette, or customize your own hue.
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onUpdatePreferences({
                  theme: 'dark',
                  colorTheme:
                    preferences.colorTheme === 'custom'
                      ? 'custom'
                      : preferences.theme === 'light'
                        ? 'midnight'
                        : preferences.colorTheme || 'midnight',
                })
              }
              className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                preferences.theme === 'dark' ? 'btn-theme-active' : 'btn-theme-glass'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Dark
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdatePreferences({
                  theme: 'light',
                  colorTheme:
                    preferences.colorTheme === 'custom'
                      ? 'custom'
                      : preferences.theme === 'dark'
                        ? 'sanctuary_light'
                        : preferences.colorTheme || 'sanctuary_light',
                })
              }
              className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                preferences.theme === 'light' ? 'btn-theme-active' : 'btn-theme-glass'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light
            </button>
          </div>
        </div>

        {/* Visual Full-App Color Theme Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {COLOR_THEME_PRESETS.map((preset) => {
            const activeColorTheme =
              preferences.colorTheme ||
              (preferences.theme === 'light' ? 'sanctuary_light' : 'midnight');
            const isSelected = activeColorTheme === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onUpdatePreferences({
                    colorTheme: preset.id,
                    theme: preset.mode,
                    accentColor: preset.accentColor,
                  })
                }
                className={`rounded-xl p-2.5 text-left cursor-pointer flex items-center gap-2.5 ${
                  isSelected
                    ? 'btn-theme-active ring-2 ring-[rgba(var(--accent-rgb),0.35)]'
                    : 'btn-theme-glass'
                }`}
              >
                <span
                  className="w-8 h-8 rounded-lg border border-black/20 dark:border-white/20 shrink-0 relative overflow-hidden shadow-inner"
                  style={{
                    background: `linear-gradient(135deg, ${preset.canvasHex} 0%, ${preset.surfaceHex} 65%, ${preset.accentHex} 100%)`,
                  }}
                >
                  <span
                    className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-black/25"
                    style={{ backgroundColor: preset.accentHex }}
                  />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-amber-50 truncate">
                    {preset.label}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {preset.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Theme Color + Border Glow Palette */}
        <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 flex items-center justify-between gap-3 rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] px-3 py-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-amber-50">
                Custom Theme Color
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                Tint background & glass panels
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer shrink-0">
              <input
                type="color"
                aria-label="Choose custom theme color"
                value={preferences.customThemeHex || '#122b57'}
                onChange={(e) =>
                  onUpdatePreferences({
                    colorTheme: 'custom',
                    customThemeHex: e.target.value,
                    accentColor: 'custom',
                    customAccentHex: e.target.value,
                  })
                }
                className="w-8 h-8 rounded-lg border-0 bg-transparent p-0 cursor-pointer"
              />
              <span className="font-mono-tabular text-[11px] uppercase text-slate-600 dark:text-slate-300">
                {preferences.customThemeHex || '#122B57'}
              </span>
            </label>
          </div>

          <div className="md:col-span-7 space-y-1.5">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Accent & Window Border Glow
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_PALETTES.map((palette) => {
                const selected = preferences.accentColor === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    onClick={() => onUpdatePreferences({ accentColor: palette.id })}
                    className={`px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      selected ? 'btn-theme-active font-semibold' : 'btn-theme-glass'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: palette.hex }}
                    />
                    <span>{palette.label}</span>
                  </button>
                );
              })}
              <label
                className={`px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  preferences.accentColor === 'custom'
                    ? 'btn-theme-active font-semibold'
                    : 'btn-theme-glass'
                }`}
              >
                <input
                  type="color"
                  aria-label="Pick custom accent color"
                  value={preferences.customAccentHex || '#e5c17a'}
                  onChange={(e) =>
                    onUpdatePreferences({
                      accentColor: 'custom',
                      customAccentHex: e.target.value,
                    })
                  }
                  className="w-4 h-4 rounded border-0 bg-transparent p-0 cursor-pointer"
                />
                <span>Custom Glow</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Date Display Style */}
      <div id="settings-date" className={sectionClass('date')}>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 accent-text" /> Today&apos;s Date Style
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Choose how today&apos;s date appears on the Home dashboard. You can also switch directly above the date.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {DATE_STYLE_OPTIONS.map((opt) => {
            const activeStyle: DateDisplayStyle = preferences.dateStyle || 'editorial';
            const isSelected = activeStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdatePreferences({ dateStyle: opt.id })}
                className={`rounded-xl p-2.5 text-left cursor-pointer flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'btn-theme-active ring-2 ring-[rgba(var(--accent-rgb),0.35)]'
                    : 'btn-theme-glass'
                }`}
              >
                <div className="h-10 flex items-center justify-center rounded-lg bg-slate-900/[0.04] dark:bg-white/[0.04] px-2">
                  {opt.id === 'editorial' && (
                    <span className="font-display text-2xl font-semibold text-slate-900 dark:text-amber-50">
                      11
                    </span>
                  )}
                  {opt.id === 'horology' && (
                    <span className="font-sans text-lg font-bold tracking-tighter text-slate-900 dark:text-amber-50 flex items-center gap-1.5">
                      <span>11</span>
                      <span className="w-px h-4 bg-amber-400/60" />
                      <span className="text-[9px] font-semibold tracking-widest accent-text">FRI</span>
                    </span>
                  )}
                  {opt.id === 'roman' && (
                    <span className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50">
                      XI · XII
                    </span>
                  )}
                  {opt.id === 'framed' && (
                    <span className="px-2 py-0.5 rounded border border-[rgba(var(--accent-rgb),0.55)] bg-[rgba(var(--accent-rgb),0.15)] font-display text-base font-bold text-slate-900 dark:text-amber-50">
                      DEC 11
                    </span>
                  )}
                  {opt.id === 'minimal' && (
                    <span className="font-sans text-xl font-normal text-slate-800 dark:text-white">
                      11
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-amber-50 truncate">
                    {opt.shortLabel}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight line-clamp-2">
                    {opt.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* App Interface Font & Reading Size */}
      <div id="settings-font" className={sectionClass('font')}>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 accent-text" /> Change Font & Reading Size
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Select the primary interface typeface and text scale used across Spiritual Calendar.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {FONT_FAMILY_OPTIONS.map((opt) => {
            const selected = (preferences.appFont || 'jakarta') === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdatePreferences({ appFont: opt.id })}
                style={{ fontFamily: opt.cssFamily }}
                className={`rounded-xl p-3 text-left cursor-pointer ${
                  selected
                    ? 'btn-theme-active ring-2 ring-[rgba(var(--accent-rgb),0.35)]'
                    : 'btn-theme-glass'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-amber-50 truncate">
                  {opt.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {opt.preview}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-slate-400 shrink-0" />
          {(['small', 'medium', 'large'] as FontScale[]).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onUpdatePreferences({ fontSize: sz })}
              className={`flex-1 h-9 rounded-xl text-xs font-semibold capitalize cursor-pointer whitespace-nowrap ${
                preferences.fontSize === sz ? 'btn-theme-active' : 'btn-theme-glass'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Article Font & Article Language */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div id="settings-articleFont" className={sectionClass('articleFont')}>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Feather className="w-3.5 h-3.5 accent-text" /> Article Reading Font
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Choose the typography for Articles, Magazine, and Fr. Triest & René Stockman biographies.
            </p>
          </div>
          <div className="space-y-2">
            {FONT_FAMILY_OPTIONS.map((opt) => {
              const selected = (preferences.articleFont || 'eb_garamond') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ articleFont: opt.id })}
                  style={{ fontFamily: opt.cssFamily }}
                  className={`w-full rounded-xl px-3 py-2 text-left flex items-center justify-between gap-2 cursor-pointer ${
                    selected ? 'btn-theme-active' : 'btn-theme-glass'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Deus Caritas Est — God is Love
                    </div>
                  </div>
                  {selected && <Check className="w-4 h-4 accent-text shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        <div id="settings-articleLanguage" className={sectionClass('articleLanguage')}>
          <div className="space-y-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 accent-text" /> Article & App Languages
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Set your preferred language for Articles & Magazine, plus the main interface language.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {getUiText(preferences.language).settings.articleLangLabel}
              </label>
              <LanguageSelect
                ariaLabel="Article language selection"
                value={preferences.articleLanguage || preferences.language}
                options={ARTICLE_LANGUAGES}
                onChange={(nextLang) => onUpdatePreferences({ articleLanguage: nextLang })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {getUiText(preferences.language).settings.primaryLangLabel}
              </label>
              <LanguageSelect
                ariaLabel="Language selection"
                value={preferences.language}
                options={LANGUAGES}
                onChange={(nextLang) =>
                  onUpdatePreferences({ language: nextLang, articleLanguage: nextLang })
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Clock Style & Calendar */}
      <div id="settings-clock" className={sectionClass('clock')}>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 accent-text" /> {getUiText(preferences.language).settings.clockHeading}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {getUiText(preferences.language).settings.clockSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CLOCK_STYLE_OPTIONS.map((style) => {
            const selected = (preferences.clockStyle || 'cathedral') === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onUpdatePreferences({ clockStyle: style.id })}
                className={`rounded-xl p-3 text-left flex flex-col gap-2 cursor-pointer ${
                  selected
                    ? 'btn-theme-active ring-2 ring-[rgba(var(--accent-rgb),0.35)]'
                    : 'btn-theme-glass'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center shadow-inner"
                    style={{ background: style.dialBg }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: style.handColor }}
                    />
                  </span>
                  {selected && <Check className="w-4 h-4 accent-text" />}
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-amber-50">
                    {style.label}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight line-clamp-2 mt-0.5">
                    {style.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-900/10 dark:border-white/10">
          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span>24-Hour Digital Readout</span>
            <input
              type="checkbox"
              checked={preferences.clock24h}
              onChange={(e) => onUpdatePreferences({ clock24h: e.target.checked })}
              className="w-4 h-4 accent-amber-300"
            />
          </label>
          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span>Show Moving Second Hand</span>
            <input
              type="checkbox"
              checked={preferences.showSeconds}
              onChange={(e) => onUpdatePreferences({ showSeconds: e.target.checked })}
              className="w-4 h-4 accent-amber-300"
            />
          </label>
          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span>Start Calendar Week on Monday</span>
            <input
              type="checkbox"
              checked={preferences.weekStartsMonday}
              onChange={(e) => onUpdatePreferences({ weekStartsMonday: e.target.checked })}
              className="w-4 h-4 accent-amber-300"
            />
          </label>
          <div className="flex items-center justify-between text-sm">
            <span>Watch Numerals</span>
            <select
              value={preferences.clockNumerals}
              onChange={(e) =>
                onUpdatePreferences({
                  clockNumerals: e.target.value as UserPreferences['clockNumerals'],
                })
              }
              className="h-8 px-2 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            >
              <option value="roman">Roman (XII)</option>
              <option value="arabic">Arabic (12)</option>
              <option value="minimal">Minimalist</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sound Mode & Daily Prayer Reminders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div id="settings-sound" className={sectionClass('sound')}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 accent-text" /> Sound Mode & Audio
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  playSacredChime(preferences.soundMode || 'all', preferences.soundEnabled, true)
                }
                className="btn-theme-primary h-7 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap"
              >
                Test Chime
              </button>
              <button
                type="button"
                onClick={() => {
                  if (testingVoice) {
                    stopSacredSpeech();
                    setTestingVoice(false);
                    return;
                  }
                  setTestingVoice(true);
                  const started = speakSacredText(
                    'Peace be with you. Deus Caritas Est. May grace, mercy, and peace remain with you today.',
                    preferences.language,
                    preferences.soundMode || 'all',
                    () => setTestingVoice(false),
                    { voice: preferences.voiceName || 'Charon' },
                  );
                  if (!started) setTestingVoice(false);
                }}
                className={`${testingVoice ? 'btn-theme-active' : 'btn-theme-glass'} h-7 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap`}
              >
                {testingVoice ? 'Stop Voice' : 'Test Voice'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {SOUND_MODE_OPTIONS.map((opt) => {
              const activeMode: SoundModeId =
                preferences.soundMode || (preferences.soundEnabled ? 'all' : 'silent');
              const selected = activeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({
                      soundMode: opt.id,
                      soundEnabled: opt.id !== 'silent',
                    })
                  }
                  className={`rounded-xl p-2.5 text-left cursor-pointer ${
                    selected
                      ? 'btn-theme-active ring-1 ring-[rgba(var(--accent-rgb),0.35)]'
                      : 'btn-theme-glass'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-amber-50">
                    {opt.label}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    {opt.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Human Narrator Voice
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {HUMAN_VOICE_OPTIONS.map((voiceOpt) => {
                const activeVoice = preferences.voiceName || 'Charon';
                const isSelected = activeVoice === voiceOpt.id;
                return (
                  <button
                    key={voiceOpt.id}
                    type="button"
                    onClick={() => {
                      setPreferredSacredVoice(voiceOpt.id);
                      onUpdatePreferences({ voiceName: voiceOpt.id });
                    }}
                    className={`rounded-xl px-2.5 py-2 text-left cursor-pointer transition-colors ${
                      isSelected
                        ? 'btn-theme-active ring-1 ring-[rgba(var(--accent-rgb),0.35)]'
                        : 'btn-theme-glass'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-amber-50">
                      {voiceOpt.label}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                      {voiceOpt.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Notifications & Daily Prayer Reminders */}
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" /> Daily Prayer Reminders
            </h3>
            <button
              type="button"
              onClick={requestNotifications}
              className="text-xs font-semibold accent-text hover:underline cursor-pointer"
            >
              {notifStatus === 'granted' ? 'Send Test Reminder' : 'Enable Notifications'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Morning & Readings</span>
              <input
                type="time"
                value={preferences.morningReminder}
                onChange={(e) => onUpdatePreferences({ morningReminder: e.target.value })}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 font-mono-tabular"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Holy Rosary</span>
              <input
                type="time"
                value={preferences.rosaryReminder}
                onChange={(e) => onUpdatePreferences({ rosaryReminder: e.target.value })}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 font-mono-tabular"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Daily Novena</span>
              <input
                type="time"
                value={preferences.novenaReminder}
                onChange={(e) => onUpdatePreferences({ novenaReminder: e.target.value })}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 font-mono-tabular"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Evening Reflection</span>
              <input
                type="time"
                value={preferences.eveningReminder}
                onChange={(e) => onUpdatePreferences({ eveningReminder: e.target.value })}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 font-mono-tabular"
              />
            </label>
          </div>
          <label className="flex items-center justify-between text-xs cursor-pointer pt-1">
            <span>Notify on Catholic Solemnities & Feast Days</span>
            <input
              type="checkbox"
              checked={preferences.feastReminders}
              onChange={(e) => onUpdatePreferences({ feastReminders: e.target.checked })}
              className="w-4 h-4 accent-amber-300"
            />
          </label>
        </div>
      </div>

      {/* Catholic Bible Version Selector */}
      <div id="settings-bible" className={sectionClass('bible')}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 accent-text" /> Catholic Bible Version (73 Books)
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Choose the default Scripture rendering inside the 73-Book Catholic Bible Library.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBible}
            className="btn-theme-primary h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 accent-text" /> Open Bible Now
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {BIBLE_VERSION_OPTIONS.map((ver) => {
            const activeVer: BibleVersionId = preferences.bibleVersion || 'drb';
            const selected = activeVer === ver.id;
            return (
              <button
                key={ver.id}
                type="button"
                onClick={() => onUpdatePreferences({ bibleVersion: ver.id })}
                className={`rounded-xl p-3 text-left flex flex-col justify-between gap-1 cursor-pointer ${
                  selected
                    ? 'btn-theme-active ring-2 ring-[rgba(var(--accent-rgb),0.35)]'
                    : 'btn-theme-glass'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-slate-900 dark:text-amber-50">
                    {ver.shortName}
                  </span>
                  {selected && <Check className="w-3.5 h-3.5 accent-text shrink-0" />}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                  {ver.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Account, Privacy, Bible & Administrator Access */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Account & Cloud Sync
          </h3>
          {firebaseUser ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {firebaseUser.photoURL && (
                  <img
                    src={firebaseUser.photoURL}
                    alt={firebaseUser.displayName || 'User'}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full border border-[rgba(var(--accent-rgb),0.45)]"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{firebaseUser.displayName || 'Faithful Pilgrim'}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {firebaseUser.email}
                  </p>
                  {!firebaseUser.emailVerified && (
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      className="text-[11px] font-semibold text-amber-600 dark:text-amber-300 hover:underline mt-0.5 cursor-pointer"
                    >
                      Verify email to enable cloud sync →
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  className="btn-theme-glass h-10 px-3.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Account
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="btn-theme-glass h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Sign in with your email and password or Google account to synchronize your personal calendar events, Rosary progress, Novena intentions, and Bible bookmarks across devices.
              </p>
              <button
                type="button"
                onClick={onSignInGoogle}
                className="btn-theme-solid h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" /> Sign In or Create Account
              </button>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Spiritual Tools & Administration
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenBible}
              className="btn-theme-glass h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 accent-text" /> Open 73-Book Bible
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="btn-theme-primary h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Shield className="w-4 h-4 accent-text" /> Administrator Login
            </button>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Private intentions, bookmarks, and preferences remain strictly private to your account.
          </p>
        </div>
      </div>

      {/* About Spiritual Calendar & Brothers of Charity in Rome */}
      <div className="rounded-2xl overflow-hidden border border-slate-900/10 dark:border-white/10 grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 relative min-h-[160px]">
          <img
            src="/src/assets/images/rome_cloister_twilight_1796991448478.jpg"
            alt="Roman stone cloister arches at twilight"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
        </div>
        <div className="md:col-span-7 p-5 bg-white/70 dark:bg-white/[0.03] space-y-2 flex flex-col justify-center">
          <div className="text-[11px] uppercase tracking-widest accent-text font-semibold">
            About Spiritual Calendar · Deus Caritas Est
          </div>
          <h4 className="font-display text-2xl font-semibold text-slate-900 dark:text-amber-50">
            Catholic Spiritual Companion · Rome Heritage
          </h4>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Inspired by the Catholic tradition and the Congregation of the Brothers of Charity in Rome, Spiritual Calendar unites the universal liturgical year, complete 73-book Sacred Scripture, the Holy Rosary, and nine-day Novenas within a calm, luminous sanctuary.
          </p>
          <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 pt-1">
            Spiritual Calendar · Complete 73-Book Catholic Canon
          </div>
        </div>
      </div>
    </div>
  );
};
