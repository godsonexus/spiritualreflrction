import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Clock,
  Clock3,
  Compass,
  Download,
  Edit3,
  Feather,
  FileText,
  Flame,
  Globe,
  HandHeart,
  HeartHandshake,
  Image as ImageIcon,
  Library,
  LogIn,
  MoreVertical,
  Newspaper,
  Palette,
  Settings as SettingsIcon,
  Share2,
  Shield,
  Sparkles,
  Square,
  Type,
  User as UserIcon,
  Users,
  Volume2,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  logOutFirebase,
  OperationType,
} from './firebase';
import {
  ArticleComment,
  ArticleItem,
  BibleNote,
  BibleVersionId,
  BrandingConfig,
  DailyLiturgyPackage,
  FloatingWindowState,
  GalleryItem,
  MagazineIssue,
  NovenaDefinition,
  NovenaProgressRecord,
  OfficialEvent,
  PersonalEvent,
  PrayerIntention,
  PrayerItem,
  TriestItem,
  UserPreferences,
  WindowId,
} from './types/calender';
import { MysterySetKey } from './data/rosaryData';
import { BUILTIN_NOVENAS } from './data/novenasData';
import { LANGUAGE_OPTIONS, getTranslations } from './data/i18n';
import { getUiText } from './data/i18nUi';
import { translatePayload } from './utils/translateContent';
import { stripImagesForSummary } from './utils/articleMedia';
import {
  setPreferredSacredVoice,
  speakSacredText,
  stopSacredSpeech,
} from './utils/soundSanctuary';
import {
  buildAccentCssVars,
  buildThemeCssVars,
  resolveBackgroundImageUrl,
} from './data/themePresets';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  DEFAULT_FR_TRIEST_PHOTO,
  DEFAULT_HEADER_BG_PHOTO,
  DEFAULT_HEADER_BG_PHOTO_ALT,
  LogoEmblem,
} from './components/LogoEmblem';
import { LanguageFlag } from './components/LanguageFlag';
import { DEFAULT_DAILY_QUOTE, HeroDateDisplay } from './components/HeroDateDisplay';
import { AnalogClock } from './components/AnalogClock';
import { HomeClockWindow } from './components/HomeClockWindow';
import { FloatingWindow } from './components/FloatingWindow';
import { FloatingDock, DockItemId } from './components/FloatingDock';
import { MonthlyCalendar } from './components/MonthlyCalendar';
import { RosaryCenter } from './components/RosaryCenter';
import { NovenaCenter } from './components/NovenaCenter';
import { ArticlesCenter } from './components/ArticlesCenter';
import { MediaCenter } from './components/MediaCenter';
import type { MediaItem } from './data/mediaData';
import type { SaveMediaInput } from './components/AdminMediaManager';
import { BibleLibrary } from './components/BibleLibrary';
import { SettingsFocusSection, SettingsWindow } from './components/SettingsWindow';
import { AdminDashboard, AdminDashboardTab } from './components/AdminDashboard';
import { ScripturePassage } from './components/ScripturePassage';
import { PrayersCenter } from './components/PrayersCenter';
import { GalleryCenter } from './components/GalleryCenter';
import { ReneStockmanWindow } from './components/ReneStockmanWindow';
import { BooksWindow } from './components/BooksWindow';
import { FrTriestWindow } from './components/FrTriestWindow';
import { FrTriestDailyPanel } from './components/FrTriestDailyPanel';
import { FrTriest365Window } from './components/FrTriest365Window';
import { getFrTriestEntryForDate } from './data/frTriestDaily';
import { BrothersOfCharityWindow } from './components/BrothersOfCharityWindow';
import { MagazineWindow } from './components/MagazineWindow';
import { DownloadCenter, ShareCenter } from './components/ShareDownloadWindows';
import { AuthWindow } from './components/AuthWindow';

function toIsoDateString(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return '';
}

function getOrCreateReaderId(): string {
  try {
    const existing = localStorage.getItem('calender_reader_id');
    if (existing && /^[a-zA-Z0-9_-]{4,80}$/.test(existing)) return existing;
    const created = `rdr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('calender_reader_id', created);
    return created;
  } catch {
    return `rdr_${Date.now()}`;
  }
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const normalizeBrandName = (name?: string): string => {
  const trimmed = (name || '').trim();
  if (!trimmed || /^spiritual\s+calendar$/i.test(trimmed)) {
    return 'Spiritual Reflections';
  }
  return trimmed;
};

const DEFAULT_BRANDING: BrandingConfig = {
  brandName: 'Spiritual Reflections',
  logoDataUrl: '',
  logoScale: 1,
  logoOffsetX: 0,
  logoOffsetY: 0,
  logoShape: 'circle',
  accentColor: 'champagne',
  dailyQuote: DEFAULT_DAILY_QUOTE,
  headerBgDataUrl: '',
  headerBgOffsetY: 38,
};

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  colorTheme: 'midnight',
  customThemeHex: '#122b57',
  accentColor: 'champagne',
  customAccentHex: '#e5c17a',
  backgroundTheme: 'mary',
  customBackgroundUrl: '',
  backgroundOpacity: 0.75,
  dateStyle: 'horology',
  clockStyle: 'cathedral',
  language: 'en',
  articleLanguage: 'en',
  fontSize: 'medium',
  appFont: 'jakarta',
  articleFont: 'eb_garamond',
  soundMode: 'all',
  voiceName: 'Charon',
  bibleVersion: 'drb',
  clock24h: false,
  showSeconds: true,
  clockNumerals: 'roman',
  weekStartsMonday: false,
  soundEnabled: true,
  notificationsEnabled: false,
  morningReminder: '07:00',
  eveningReminder: '21:00',
  rosaryReminder: '18:00',
  novenaReminder: '09:00',
  feastReminders: true,
};

const FIRESTORE_ALLOWED_LANGUAGES = new Set(['en', 'fr', 'it', 'zh', 'sw', 'nl', 'de', 'es', 'la']);
const FIRESTORE_ALLOWED_ARTICLE_LANGUAGES = new Set(['en', 'fr', 'it', 'zh', 'sw', 'nl', 'de', 'es', 'la']);
const FIRESTORE_ALLOWED_ACCENTS = new Set([
  'champagne',
  'silver',
  'crimson',
  'emerald',
  'violet',
  'azure',
  'rose',
  'custom',
]);
const SEEN_ARTICLES_STORAGE_KEY = 'calender_seen_article_ids_v1';
const COMMENT_TOKENS_STORAGE_KEY = 'calender_comment_tokens_v1';

function readCommentDeleteToken(commentId: string): string {
  try {
    const raw = localStorage.getItem(COMMENT_TOKENS_STORAGE_KEY);
    if (!raw) return '';
    const map = JSON.parse(raw) as Record<string, string>;
    return typeof map[commentId] === 'string' ? map[commentId] : '';
  } catch {
    return '';
  }
}

function saveCommentDeleteToken(commentId: string, token: string): void {
  if (!commentId || !token) return;
  try {
    const raw = localStorage.getItem(COMMENT_TOKENS_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[commentId] = token;
    const keys = Object.keys(map);
    if (keys.length > 200) {
      keys.slice(0, keys.length - 200).forEach((k) => delete map[k]);
    }
    localStorage.setItem(COMMENT_TOKENS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function getDefaultWindowGeometry(id: WindowId, vw: number, vh: number) {
  const maxAvailW = Math.max(320, vw - 64);
  const maxAvailH = Math.max(360, vh - 150);
  const isSlightlyCompact = id === 'share' || id === 'download' || id === 'auth' || id === 'triest365';
  const targetW = isSlightlyCompact ? 880 : 1040;
  const targetH = isSlightlyCompact ? 600 : 660;
  const width = Math.min(targetW, maxAvailW);
  const height = Math.min(targetH, maxAvailH);
  const x = Math.max(16, Math.round((vw - width) / 2));
  const y = Math.max(24, Math.min(54, Math.round((vh - height - 84) / 2)));
  return { x, y, width, height };
}

function createInitialWindows(): Record<WindowId, FloatingWindowState> {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 820;
  const make = (id: WindowId, title: string, zIndex: number): FloatingWindowState => ({
    id,
    title,
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex,
    ...getDefaultWindowGeometry(id, vw, vh),
  });
  return {
    home: make('home', 'Home Clock · Hora Sancta', 20),
    calendar: make('calendar', 'Liturgical Calendar', 21),
    triest365: make('triest365', '365 · Fr Triest Daily Words', 21),
    rosary: make('rosary', 'Holy Rosary Sanctuary', 22),
    novena: make('novena', 'Novena Center', 23),
    articles: make('articles', 'Pastoral & Spiritual Articles', 24),
    bible: make('bible', 'Catholic Bible Library (73 Books)', 25),
    settings: make('settings', 'Spiritual Reflections Settings', 26),
    admin: make('admin', 'Administrator Control Panel', 27),
    prayers: make('prayers', 'Catholic Prayers & Common Prayers', 28),
    gallery: make('gallery', 'Sacred Art & Heritage Gallery', 29),
    triest: make('triest', 'Fr. Peter Joseph Triest · Founder Archive', 30),
    stockman: make('stockman', 'Bro. René Stockman · Biography', 31),
    books: make('books', 'Books · Bro. René Stockman', 31),
    brothers: make('brothers', 'Brothers of Charity · Charism & Heritage', 32),
    magazine: make('magazine', 'Deus Caritas Est · Spiritual Magazine', 33),
    share: make('share', 'Share Spiritual Reflections', 34),
    download: make('download', 'Download Readings & Prayers', 35),
    auth: make('auth', 'Sign In · Spiritual Reflections', 36),
    media: make('media', 'Media Studio · Videos, Reels & Photos', 37),
  };
}

function CalenderAppInner() {
  const [todayDateKey, setTodayDateKey] = useState<string>(() => getLocalDateKey());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => getLocalDateKey());

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authRefreshTick, setAuthRefreshTick] = useState<number>(0);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState<boolean>(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [branding, setBranding] = useState<BrandingConfig>(() => {
    try {
      const saved = localStorage.getItem('calender_branding');
      if (!saved) return DEFAULT_BRANDING;
      const parsed = JSON.parse(saved) as Partial<BrandingConfig>;
      return {
        ...DEFAULT_BRANDING,
        ...parsed,
        brandName: normalizeBrandName(parsed.brandName),
      };
    } catch {
      return DEFAULT_BRANDING;
    }
  });

  const appliedMidnightDefaultRef = useRef<boolean>(false);
  const appliedWatchDateDefaultRef = useRef<boolean>(false);

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem('calender_preferences');
      const parsed = saved ? JSON.parse(saved) : null;
      const migratedMidnight = localStorage.getItem('calender_midnight_default_v1') === '1';
      const migratedOpacity75 = localStorage.getItem('calender_bg_opacity_75_v1') === '1';
      const migratedWatchDate = localStorage.getItem('calender_date_style_watch_v1') === '1';
      const migratedMaryBg = localStorage.getItem('calender_bg_mary_default_v1') === '1';
      if (!migratedMidnight || !migratedOpacity75 || !migratedWatchDate || !migratedMaryBg) {
        if (!migratedMidnight) {
          appliedMidnightDefaultRef.current = true;
        }
        if (!migratedWatchDate) {
          appliedWatchDateDefaultRef.current = true;
        }
        const shouldSwitchToMaryBg =
          !migratedMaryBg &&
          (!parsed || !parsed.backgroundTheme || parsed.backgroundTheme === 'sanctuary');
        const migrated: UserPreferences = {
          ...DEFAULT_PREFERENCES,
          ...(parsed || {}),
          ...(!migratedMidnight
            ? {
                theme: 'dark' as const,
                colorTheme: 'midnight' as const,
                accentColor: 'champagne' as const,
                customAccentHex: '#e5c17a',
              }
            : {}),
          ...(!migratedOpacity75 ? { backgroundOpacity: 0.75 } : {}),
          ...(!migratedWatchDate ? { dateStyle: 'horology' as const } : {}),
          ...(shouldSwitchToMaryBg ? { backgroundTheme: 'mary' as const } : {}),
        };
        localStorage.setItem('calender_preferences', JSON.stringify(migrated));
        localStorage.setItem('calender_midnight_default_v1', '1');
        localStorage.setItem('calender_bg_opacity_75_v1', '1');
        localStorage.setItem('calender_date_style_watch_v1', '1');
        localStorage.setItem('calender_bg_mary_default_v1', '1');
        return migrated;
      }
      return parsed ? { ...DEFAULT_PREFERENCES, ...parsed } : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  });

  const [baseLiturgy, setBaseLiturgy] = useState<DailyLiturgyPackage | null>(null);
  const [translatedLiturgy, setTranslatedLiturgy] = useState<DailyLiturgyPackage | null>(null);
  const [translatingLiturgy, setTranslatingLiturgy] = useState<boolean>(false);
  const [liturgyTranslateError, setLiturgyTranslateError] = useState<string>('');
  const [liturgyRetryTick, setLiturgyRetryTick] = useState<number>(0);
  const [loadingLiturgy, setLoadingLiturgy] = useState<boolean>(true);
  const [readingSpeaking, setReadingSpeaking] = useState<boolean>(false);
  const [bibleJumpRef, setBibleJumpRef] = useState<string>('');
  const [langMenuOpen, setLangMenuOpen] = useState<boolean>(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const [moreMenuOpen, setMoreMenuOpen] = useState<boolean>(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const homeScrollRef = useRef<HTMLDivElement>(null);
  const [scrollFade, setScrollFade] = useState<{ top: boolean; bottom: boolean }>({
    top: false,
    bottom: true,
  });

  const updateScrollFade = useCallback(() => {
    const el = homeScrollRef.current;
    if (!el) return;
    const top = el.scrollTop > 4;
    const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 4;
    setScrollFade((prev) =>
      prev.top === top && prev.bottom === bottom ? prev : { top, bottom }
    );
  }, []);

  useEffect(() => {
    updateScrollFade();
    const el = homeScrollRef.current;
    if (!el) return;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollFade) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateScrollFade);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateScrollFade);
    };
  }, [updateScrollFade]);
  const [prayersInitialTab, setPrayersInitialTab] = useState<'all' | 'common'>('all');
  const [settingsFocusSection, setSettingsFocusSection] = useState<SettingsFocusSection>('all');
  const [adminInitialTab, setAdminInitialTab] = useState<AdminDashboardTab>('daily');

  const [officialEvents, setOfficialEvents] = useState<OfficialEvent[]>([]);
  const [customNovenas, setCustomNovenas] = useState<NovenaDefinition[]>([]);
  const [prayers, setPrayers] = useState<PrayerItem[]>([]);
  const [personalEvents, setPersonalEvents] = useState<PersonalEvent[]>(() => {
    try {
      const s = localStorage.getItem('calender_personal_events');
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  });
  const [novenaProgressMap, setNovenaProgressMap] = useState<Record<string, NovenaProgressRecord>>(() => {
    try {
      const s = localStorage.getItem('calender_novena_progress');
      return s ? JSON.parse(s) : {};
    } catch {
      return {};
    }
  });
  const [rosaryState, setRosaryState] = useState<{
    mysterySet?: MysterySetKey;
    currentStepIndex: number;
    completedCount: number;
  }>(() => {
    try {
      const s = localStorage.getItem('calender_rosary_progress');
      return s ? JSON.parse(s) : { currentStepIndex: 0, completedCount: 0 };
    } catch {
      return { currentStepIndex: 0, completedCount: 0 };
    }
  });
  const [bibleNotes, setBibleNotes] = useState<BibleNote[]>(() => {
    try {
      const s = localStorage.getItem('calender_bible_notes');
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  });
  const [intentions, setIntentions] = useState<PrayerIntention[]>(() => {
    try {
      const s = localStorage.getItem('calender_intentions');
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState<Array<{ uid: string; email: string; displayName: string }>>([]);
  const [adminAccounts, setAdminAccounts] = useState<Array<{ uid: string; email: string; displayName: string; role: string }>>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [seenArticleIds, setSeenArticleIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SEEN_ARTICLES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  });
  const [triestItems, setTriestItems] = useState<TriestItem[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [magazineIssues, setMagazineIssues] = useState<MagazineIssue[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [commentsByArticle, setCommentsByArticle] = useState<Record<string, ArticleComment[]>>({});
  const [likedArticleIds, setLikedArticleIds] = useState<Record<string, boolean>>({});
  const [readerClientId] = useState<string>(() => getOrCreateReaderId());

  const [windows, setWindows] = useState<Record<WindowId, FloatingWindowState>>(createInitialWindows);
  const [activeSection, setActiveSection] = useState<'home' | WindowId>('home');
  const topZRef = useRef<number>(40);
  const [toast, setToast] = useState<string>('');
  const [newIntentionTitle, setNewIntentionTitle] = useState<string>('');
  const lastNotifiedMinuteRef = useRef<string>('');
  const [headerBgIndex, setHeaderBgIndex] = useState<0 | 1>(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const timer = window.setInterval(() => {
      setHeaderBgIndex((prev) => (prev === 0 ? 1 : 0));
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }, []);

  useEffect(() => {
    setPreferredSacredVoice(preferences.voiceName || 'Charon');
  }, [preferences.voiceName]);

  useEffect(() => {
    stopSacredSpeech();
    setReadingSpeaking(false);
  }, [selectedDateKey, preferences.language]);

  useEffect(() => {
    const handleVoiceError = (evt: Event) => {
      const detail = (evt as CustomEvent<{ message?: string }>).detail;
      if (detail?.message) {
        showToast(detail.message);
      }
    };
    window.addEventListener('sacred-voice-error', handleVoiceError);
    return () => window.removeEventListener('sacred-voice-error', handleVoiceError);
  }, [showToast]);

  // Sync HTML theme, full color palette theme surfaces, accent palette, and font-size classes
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const themeVars = buildThemeCssVars(
      preferences.colorTheme,
      preferences.theme,
      preferences.customThemeHex,
    );
    Object.entries(themeVars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    const activeAccent = preferences.accentColor || branding.accentColor || 'champagne';
    root.setAttribute('data-accent', activeAccent);
    const accentVarKeys = [
      '--accent-hex',
      '--accent-rgb',
      '--accent-soft-rgb',
      '--accent-deep-rgb',
      '--accent-ink-deep-rgb',
      '--accent-on-rgb',
    ];
    if (activeAccent === 'custom' && preferences.customAccentHex) {
      const accentVars = buildAccentCssVars(preferences.customAccentHex);
      Object.entries(accentVars).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    } else {
      accentVarKeys.forEach((key) => root.style.removeProperty(key));
    }

    root.setAttribute('data-app-font', preferences.appFont || 'jakarta');
    root.setAttribute('data-article-font', preferences.articleFont || 'eb_garamond');
    root.classList.remove('font-size-small', 'font-size-medium', 'font-size-large');
    root.classList.add(`font-size-${preferences.fontSize}`);
    try {
      localStorage.setItem('calender_preferences', JSON.stringify(preferences));
    } catch {
      // Ignore storage quota warnings on extremely tight mobile quotas
    }
  }, [preferences, branding.accentColor]);

  // Automatic real-time date midnight rollover check
  useEffect(() => {
    const timer = window.setInterval(() => {
      const currentKey = getLocalDateKey();
      if (currentKey !== todayDateKey) {
        setTodayDateKey(currentKey);
        setSelectedDateKey(currentKey);
      }

      // Check scheduled prayer reminders
      if (preferences.notificationsEnabled && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        const now = new Date();
        const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        if (lastNotifiedMinuteRef.current !== hhmm) {
          lastNotifiedMinuteRef.current = hhmm;
          if (hhmm === preferences.morningReminder) {
            new Notification('Spiritual Reflections · Morning Prayer & Daily Readings', { body: 'Your daily Catholic Scripture readings and reflection are ready.' });
          } else if (hhmm === preferences.rosaryReminder) {
            new Notification('Spiritual Reflections · Holy Rosary Reminder', { body: 'Pause for peace and pray today’s Mysteries of the Holy Rosary.' });
          } else if (hhmm === preferences.novenaReminder) {
            new Notification('Spiritual Reflections · Daily Novena Reminder', { body: 'Continue your nine-day Novena prayer intention today.' });
          } else if (hhmm === preferences.eveningReminder) {
            new Notification('Spiritual Reflections · Evening Reflection', { body: 'Conclude the day in gratitude with today’s spiritual reflection.' });
          }
        }
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [todayDateKey, preferences]);

  const hydrateAuthUser = useCallback(async (user: User | null) => {
    setFirebaseUser(user);
    setAuthReady(true);

    if (!user) {
      setIsFirebaseAdmin(false);
      return;
    }

    // Check Admin RBAC status
    let adminFlag = user.email === BOOTSTRAP_ADMIN_EMAIL && user.emailVerified;
    if (!adminFlag && user.emailVerified) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        if (adminSnap.exists()) adminFlag = true;
      } catch {
        // non-admin user
      }
    }
    setIsFirebaseAdmin(adminFlag);

    // Ensure user profile doc exists in Firestore (requires verified email per security rules)
    if (!user.emailVerified) return;
    try {
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const firestoreSafeAccent = FIRESTORE_ALLOWED_ACCENTS.has(preferences.accentColor)
          ? preferences.accentColor
          : 'champagne';
        const firestoreSafeLanguage = FIRESTORE_ALLOWED_LANGUAGES.has(preferences.language)
          ? preferences.language
          : 'en';
        const firestoreSafeArticleLang = FIRESTORE_ALLOWED_ARTICLE_LANGUAGES.has(
          preferences.articleLanguage || 'en',
        )
          ? preferences.articleLanguage || 'en'
          : 'en';
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || 'Faithful Pilgrim',
          photoURL: user.photoURL || '',
          theme: preferences.theme,
          accentColor: firestoreSafeAccent,
          language: firestoreSafeLanguage,
          fontSize: preferences.fontSize,
          dateStyle: preferences.dateStyle || 'horology',
          clockStyle: preferences.clockStyle || 'cathedral',
          appFont: preferences.appFont || 'jakarta',
          articleFont: preferences.articleFont || 'eb_garamond',
          articleLanguage: firestoreSafeArticleLang,
          soundMode: preferences.soundMode || 'all',
          bibleVersion: preferences.bibleVersion || 'drb',
          clock24h: preferences.clock24h,
          showSeconds: preferences.showSeconds,
          soundEnabled: preferences.soundEnabled,
          notificationsEnabled: preferences.notificationsEnabled,
          morningReminder: preferences.morningReminder,
          eveningReminder: preferences.eveningReminder,
          rosaryReminder: preferences.rosaryReminder,
          novenaReminder: preferences.novenaReminder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const data = snap.data();
        const shouldEnforceMidnightOnce = appliedMidnightDefaultRef.current;
        const shouldEnforceWatchDateOnce = appliedWatchDateDefaultRef.current;
        appliedMidnightDefaultRef.current = false;
        appliedWatchDateDefaultRef.current = false;
        setPreferences((prev) => ({
          ...prev,
          theme: shouldEnforceMidnightOnce ? 'dark' : data.theme || prev.theme,
          colorTheme: shouldEnforceMidnightOnce ? 'midnight' : prev.colorTheme,
          accentColor: shouldEnforceMidnightOnce ? 'champagne' : data.accentColor || prev.accentColor,
          language: data.language || prev.language,
          fontSize: data.fontSize || prev.fontSize,
          dateStyle: shouldEnforceWatchDateOnce ? 'horology' : data.dateStyle || prev.dateStyle,
          clockStyle: data.clockStyle || prev.clockStyle,
          appFont: data.appFont || prev.appFont,
          articleFont: data.articleFont || prev.articleFont,
          articleLanguage: data.articleLanguage || prev.articleLanguage,
          soundMode: data.soundMode || prev.soundMode,
          bibleVersion: data.bibleVersion || prev.bibleVersion,
          clock24h: data.clock24h ?? prev.clock24h,
          showSeconds: data.showSeconds ?? prev.showSeconds,
          soundEnabled: data.soundEnabled ?? prev.soundEnabled,
          notificationsEnabled: data.notificationsEnabled ?? prev.notificationsEnabled,
        }));
      }
    } catch (err) {
      console.warn('User profile sync skipped:', err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Firebase Auth listener + profile sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      await hydrateAuthUser(user);
    });
    return unsub;
  }, [hydrateAuthUser]);

  // Load public branding, events, novenas, prayers, and articles from Express vault + Firestore
  useEffect(() => {
    fetch('/api/public/vault', {
      headers: {
        ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
        'x-client-id': firebaseUser?.uid || readerClientId,
      },
    })
      .then((r) => r.json())
      .then((vault) => {
        if (vault.branding) {
          setBranding((prev) => {
            const next: BrandingConfig = {
              ...prev,
              ...vault.branding,
              brandName: normalizeBrandName(vault.branding.brandName ?? prev.brandName),
              dailyQuote:
                vault.branding.dailyQuote !== undefined ? vault.branding.dailyQuote : prev.dailyQuote,
            };
            localStorage.setItem('calender_branding', JSON.stringify(next));
            return next;
          });
        }
        if (Array.isArray(vault.officialEvents)) setOfficialEvents(vault.officialEvents);
        if (Array.isArray(vault.customNovenas)) setCustomNovenas(vault.customNovenas);
        if (Array.isArray(vault.customPrayers)) setPrayers(vault.customPrayers);
        if (Array.isArray(vault.articles)) {
          const vaultList: ArticleItem[] = vault.articles.map((a: ArticleItem) => ({
            ...a,
            source: 'vault',
          }));
          setArticles((prev) => {
            const merged = new Map<string, ArticleItem>();
            prev.forEach((item) => merged.set(item.id, item));
            vaultList.forEach((item) => {
              const existing = merged.get(item.id);
              merged.set(item.id, existing
                ? {
                    ...item,
                    ...existing,
                    comments: item.comments || existing.comments,
                    likedByClientIds: item.likedByClientIds || existing.likedByClientIds,
                    source: existing.source === 'firestore' || existing.source === 'both' ? 'both' : 'vault',
                  }
                : item);
            });
            return Array.from(merged.values()).sort((a, b) =>
              (b.createdAt || '').localeCompare(a.createdAt || ''),
            );
          });
        }
        if (Array.isArray(vault.triestItems)) {
          const vaultList: TriestItem[] = vault.triestItems.map((item: TriestItem) => ({
            ...item,
            source: 'vault',
          }));
          setTriestItems((prev) => {
            const merged = new Map(prev.map((item) => [item.id, item]));
            vaultList.forEach((item) => merged.set(item.id, item));
            return Array.from(merged.values()).sort((a, b) =>
              (b.createdAt || '').localeCompare(a.createdAt || ''),
            );
          });
        }
        if (Array.isArray(vault.galleryItems)) {
          const vaultList: GalleryItem[] = vault.galleryItems.map((item: GalleryItem) => ({
            ...item,
            source: 'vault',
          }));
          setGalleryItems((prev) => {
            const merged = new Map(prev.map((item) => [item.id, item]));
            vaultList.forEach((item) => merged.set(item.id, item));
            return Array.from(merged.values()).sort((a, b) =>
              (b.createdAt || '').localeCompare(a.createdAt || ''),
            );
          });
        }
        if (Array.isArray(vault.magazineIssues)) {
          const vaultList: MagazineIssue[] = vault.magazineIssues.map((item: MagazineIssue) => ({
            ...item,
            source: 'vault',
          }));
          setMagazineIssues((prev) => {
            const merged = new Map(prev.map((item) => [item.id, item]));
            vaultList.forEach((item) => merged.set(item.id, item));
            return Array.from(merged.values()).sort((a, b) =>
              (b.createdAt || '').localeCompare(a.createdAt || ''),
            );
          });
        }
        if (Array.isArray(vault.mediaItems)) {
          const vaultList: MediaItem[] = vault.mediaItems.map((item: MediaItem) => ({
            ...item,
            source: 'vault',
          }));
          setMediaItems((prev) => {
            const merged = new Map<string, MediaItem>();
            prev.forEach((item) => merged.set(item.id, item));
            vaultList.forEach((item) => {
              const existing = merged.get(item.id);
              merged.set(
                item.id,
                existing
                  ? {
                      ...item,
                      ...existing,
                      source: existing.source === 'firestore' || existing.source === 'both' ? 'both' : 'vault',
                    }
                  : item,
              );
            });
            return Array.from(merged.values()).sort((a, b) =>
              (b.createdAt || '').localeCompare(a.createdAt || ''),
            );
          });
        }
      })
      .catch(() => {});

    // Also read Firestore public branding & published catalog
    getDoc(doc(db, 'appConfig', 'branding'))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data() as Partial<BrandingConfig>;
          setBranding((prev) => {
            const next: BrandingConfig = {
              ...prev,
              ...d,
              brandName: normalizeBrandName(d.brandName ?? prev.brandName),
              dailyQuote: d.dailyQuote !== undefined ? d.dailyQuote : prev.dailyQuote,
            };
            localStorage.setItem('calender_branding', JSON.stringify(next));
            return next;
          });
        }
      })
      .catch(() => {});

    getDocs(query(collection(db, 'officialEvents'), where('published', '==', true), limit(50)))
      .then((snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OfficialEvent, 'id'>) }));
          setOfficialEvents((prev) => {
            const merged = new Map(prev.map((item) => [item.id, item]));
            list.forEach((item) => merged.set(item.id, item));
            return Array.from(merged.values());
          });
        }
      })
      .catch(() => {});

    getDocs(query(collection(db, 'novenas'), where('published', '==', true), limit(30)))
      .then((snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ ...(d.data() as NovenaDefinition), id: d.id, isCustom: true }));
          setCustomNovenas((prev) => {
            const merged = new Map(prev.map((item) => [item.id, item]));
            list.forEach((item) => merged.set(item.id, item));
            return Array.from(merged.values());
          });
        }
      })
      .catch(() => {});

    getDocs(query(collection(db, 'prayers'), where('published', '==', true), limit(50)))
      .then((snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PrayerItem, 'id'>) }));
          setPrayers((prev) => {
            const merged = new Map(prev.map((item) => [item.id, item]));
            list.forEach((item) => merged.set(item.id, item));
            return Array.from(merged.values());
          });
        }
      })
      .catch(() => {});

    // Articles are synced in real time via a dedicated onSnapshot effect below.

    const triestQuery = isFirebaseAdmin
      ? query(collection(db, 'triestItems'), limit(60))
      : query(collection(db, 'triestItems'), where('published', '==', true), limit(60));

    getDocs(triestQuery)
      .then((snap) => {
        const fsList: TriestItem[] = snap.docs.map((d) => {
          const raw = d.data();
          const kind = ['writing', 'biography', 'prayer'].includes(String(raw.kind))
            ? (raw.kind as TriestItem['kind'])
            : 'writing';
          return {
            id: d.id,
            kind,
            title: String(raw.title || ''),
            subtitle: raw.subtitle ? String(raw.subtitle) : '',
            periodOrSource: raw.periodOrSource ? String(raw.periodOrSource) : '',
            content: String(raw.content || ''),
            published: raw.published !== false,
            createdBy: raw.createdBy ? String(raw.createdBy) : undefined,
            createdAt: toIsoDateString(raw.createdAt),
            updatedAt: toIsoDateString(raw.updatedAt),
            source: 'firestore',
          };
        });
        setTriestItems((prev) => {
          const merged = new Map<string, TriestItem>();
          prev.forEach((item) => merged.set(item.id, item));
          fsList.forEach((item) => {
            const existing = merged.get(item.id);
            merged.set(
              item.id,
              existing
                ? {
                    ...existing,
                    ...item,
                    source: existing.source === 'vault' || existing.source === 'both' ? 'both' : 'firestore',
                  }
                : item,
            );
          });
          return Array.from(merged.values()).sort((a, b) =>
            (b.createdAt || '').localeCompare(a.createdAt || ''),
          );
        });
      })
      .catch(() => {});

    const galleryQuery = isFirebaseAdmin
      ? query(collection(db, 'galleryItems'), limit(60))
      : query(collection(db, 'galleryItems'), where('published', '==', true), limit(60));

    getDocs(galleryQuery)
      .then((snap) => {
        const fsList: GalleryItem[] = snap.docs.map((d) => {
          const raw = d.data();
          return {
            id: d.id,
            title: String(raw.title || ''),
            caption: raw.caption ? String(raw.caption) : '',
            category: String(raw.category || 'Sanctuary'),
            imageUrl: String(raw.imageUrl || ''),
            published: raw.published !== false,
            createdBy: raw.createdBy ? String(raw.createdBy) : undefined,
            createdAt: toIsoDateString(raw.createdAt),
            updatedAt: toIsoDateString(raw.updatedAt),
            source: 'firestore',
          };
        });
        setGalleryItems((prev) => {
          const merged = new Map<string, GalleryItem>();
          prev.forEach((item) => merged.set(item.id, item));
          fsList.forEach((item) => {
            const existing = merged.get(item.id);
            merged.set(
              item.id,
              existing
                ? {
                    ...existing,
                    ...item,
                    source: existing.source === 'vault' || existing.source === 'both' ? 'both' : 'firestore',
                  }
                : item,
            );
          });
          return Array.from(merged.values()).sort((a, b) =>
            (b.createdAt || '').localeCompare(a.createdAt || ''),
          );
        });
      })
      .catch(() => {});

    const magazineQuery = isFirebaseAdmin
      ? query(collection(db, 'magazineIssues'), limit(40))
      : query(collection(db, 'magazineIssues'), where('published', '==', true), limit(40));

    getDocs(magazineQuery)
      .then((snap) => {
        const fsList: MagazineIssue[] = snap.docs.map((d) => {
          const raw = d.data();
          return {
            id: d.id,
            issueNumber: String(raw.issueNumber || 'Issue I'),
            title: String(raw.title || ''),
            subtitle: raw.subtitle ? String(raw.subtitle) : '',
            themeQuote: raw.themeQuote ? String(raw.themeQuote) : '',
            editorialNote: String(raw.editorialNote || ''),
            leadTitle: String(raw.leadTitle || ''),
            leadAuthor: String(raw.leadAuthor || 'Brothers of Charity'),
            leadContent: String(raw.leadContent || ''),
            coverImageUrl: raw.coverImageUrl ? String(raw.coverImageUrl) : '',
            published: raw.published !== false,
            createdBy: raw.createdBy ? String(raw.createdBy) : undefined,
            createdAt: toIsoDateString(raw.createdAt),
            updatedAt: toIsoDateString(raw.updatedAt),
            source: 'firestore',
          };
        });
        setMagazineIssues((prev) => {
          const merged = new Map<string, MagazineIssue>();
          prev.forEach((item) => merged.set(item.id, item));
          fsList.forEach((item) => {
            const existing = merged.get(item.id);
            merged.set(
              item.id,
              existing
                ? {
                    ...existing,
                    ...item,
                    source: existing.source === 'vault' || existing.source === 'both' ? 'both' : 'firestore',
                  }
                : item,
            );
          });
          return Array.from(merged.values()).sort((a, b) =>
            (b.createdAt || '').localeCompare(a.createdAt || ''),
          );
        });
      })
      .catch(() => {});

    const mediaQuery = isFirebaseAdmin
      ? query(collection(db, 'mediaItems'), limit(60))
      : query(collection(db, 'mediaItems'), where('published', '==', true), limit(60));

    getDocs(mediaQuery)
      .then((snap) => {
        const fsList: MediaItem[] = snap.docs.map((d) => {
          const raw = d.data();
          const rawKind = String(raw.kind || 'video');
          const kind: MediaItem['kind'] =
            rawKind === 'reel' || rawKind === 'photo' || rawKind === 'audio' ? rawKind : 'video';
          return {
            id: d.id,
            kind,
            title: String(raw.title || ''),
            description: String(raw.description || ''),
            category: String(raw.category || 'Spiritual Reflections'),
            creatorName: String(raw.creatorName || 'Bro. René Stockman'),
            mediaUrl: String(raw.mediaUrl || ''),
            thumbnailUrl: raw.thumbnailUrl ? String(raw.thumbnailUrl) : '',
            duration: raw.duration ? String(raw.duration) : '',
            likesCount: Number(raw.likesCount || 0),
            commentsCount: Number(raw.commentsCount || 0),
            sharesCount: Number(raw.sharesCount || 0),
            published: raw.published !== false,
            createdBy: raw.createdBy ? String(raw.createdBy) : undefined,
            createdAt: toIsoDateString(raw.createdAt),
            updatedAt: toIsoDateString(raw.updatedAt),
            source: 'firestore',
          };
        });
        setMediaItems((prev) => {
          const merged = new Map<string, MediaItem>();
          prev.forEach((item) => merged.set(item.id, item));
          fsList.forEach((item) => {
            const existing = merged.get(item.id);
            merged.set(
              item.id,
              existing
                ? {
                    ...existing,
                    ...item,
                    source: existing.source === 'vault' || existing.source === 'both' ? 'both' : 'firestore',
                  }
                : item,
            );
          });
          return Array.from(merged.values()).sort((a, b) =>
            (b.createdAt || '').localeCompare(a.createdAt || ''),
          );
        });
      })
      .catch(() => {});
  }, [adminToken, isFirebaseAdmin]);

  // Load authenticated user's private Firestore subcollections
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;
    const uid = firebaseUser.uid;

    getDocs(query(collection(db, 'users', uid, 'personalEvents'), where('ownerId', '==', uid), limit(50)))
      .then((snap) => {
        setPersonalEvents(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PersonalEvent, 'id'>) })));
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/personalEvents`));

    getDocs(query(collection(db, 'users', uid, 'novenaProgress'), where('ownerId', '==', uid), limit(30)))
      .then((snap) => {
        const map: Record<string, NovenaProgressRecord> = {};
        snap.docs.forEach((d) => {
          const val = d.data() as NovenaProgressRecord;
          map[d.id] = val;
        });
        setNovenaProgressMap(map);
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/novenaProgress`));

    getDoc(doc(db, 'users', uid, 'rosaryProgress', 'current'))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setRosaryState({
            mysterySet: d.mysterySet,
            currentStepIndex: d.currentStepIndex || 0,
            completedCount: d.completedCount || 0,
          });
        }
      })
      .catch(() => {});

    getDocs(query(collection(db, 'users', uid, 'bibleNotes'), where('ownerId', '==', uid), limit(60)))
      .then((snap) => {
        setBibleNotes(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BibleNote, 'id'>) })));
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/bibleNotes`));

    getDocs(query(collection(db, 'users', uid, 'intentions'), where('ownerId', '==', uid), limit(50)))
      .then((snap) => {
        setIntentions(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PrayerIntention, 'id'>) })));
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/intentions`));

    if (isFirebaseAdmin) {
      getDocs(query(collection(db, 'users'), limit(50)))
        .then((snap) => {
          setRegisteredUsers(
            snap.docs.map((d) => ({
              uid: d.id,
              email: String(d.data().email || ''),
              displayName: String(d.data().displayName || ''),
            })),
          );
        })
        .catch(() => {});

      getDocs(query(collection(db, 'admins'), limit(30)))
        .then((snap) => {
          setAdminAccounts(
            snap.docs.map((d) => ({
              uid: d.id,
              email: String(d.data().email || ''),
              displayName: String(d.data().displayName || ''),
              role: String(d.data().role || 'editor'),
            })),
          );
        })
        .catch(() => {});
    }
  }, [authReady, firebaseUser, isFirebaseAdmin, authRefreshTick]);

  // Fetch daily liturgy + check Firestore dailyContent override for selectedDateKey (locked to <= todayDateKey)
  const loadDayLiturgy = useCallback(
    async (dateKey: string) => {
      const safeDateKey = dateKey > todayDateKey ? todayDateKey : dateKey;
      setLoadingLiturgy(true);
      try {
        const res = await fetch(`/api/liturgy/day?date=${encodeURIComponent(safeDateKey)}`);
        const serverData = (await res.json()) as DailyLiturgyPackage;
        let merged = serverData;

        try {
          const fsSnap = await getDoc(doc(db, 'dailyContent', safeDateKey));
          if (fsSnap.exists()) {
            const override = fsSnap.data();
            merged = {
              ...serverData,
              celebrationTitle: override.celebrationTitle || serverData.celebrationTitle,
              liturgicalRank: override.liturgicalRank || serverData.liturgicalRank,
              liturgicalColor: override.liturgicalColor || serverData.liturgicalColor,
              saintName: override.saintName || serverData.saintName,
              saintBio: override.saintBio || serverData.saintBio,
              firstReadingRef: override.firstReadingRef || serverData.firstReadingRef,
              firstReadingText: override.firstReadingText || serverData.firstReadingText,
              psalmRef: override.psalmRef || serverData.psalmRef,
              psalmResponse: override.psalmResponse || serverData.psalmResponse,
              psalmText: override.psalmText || serverData.psalmText,
              secondReadingRef: override.secondReadingRef ?? serverData.secondReadingRef,
              secondReadingText: override.secondReadingText ?? serverData.secondReadingText,
              gospelRef: override.gospelRef || serverData.gospelRef,
              gospelText: override.gospelText || serverData.gospelText,
              reflectionTitle: override.reflectionTitle || serverData.reflectionTitle,
              reflectionBody: override.reflectionBody || serverData.reflectionBody,
              practicalLesson: override.practicalLesson || serverData.practicalLesson,
              shortPrayer: override.shortPrayer || serverData.shortPrayer,
              closingMessage: override.closingMessage || serverData.closingMessage,
              hasAdminOverride: true,
            };
          }
        } catch {
          // Fallback smoothly to server calculation
        }

        setBaseLiturgy(merged);
      } finally {
        setLoadingLiturgy(false);
      }
    },
    [todayDateKey],
  );

  const handleSelectDate = useCallback(
    (dk: string): boolean => {
      if (dk > todayDateKey) {
        setSelectedDateKey(todayDateKey);
        showToast("Future dates are locked. Displaying today's liturgy.");
        return false;
      }
      setSelectedDateKey(dk);
      return true;
    },
    [todayDateKey, showToast],
  );

  useEffect(() => {
    loadDayLiturgy(selectedDateKey);
  }, [selectedDateKey, loadDayLiturgy]);

  // Close top-right dropdown menus on outside click or Escape
  useEffect(() => {
    if (!langMenuOpen && !moreMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langMenuOpen && langMenuRef.current && !langMenuRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (moreMenuOpen && moreMenuRef.current && !moreMenuRef.current.contains(target)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setMoreMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen, moreMenuOpen]);

  // Translate Daily Readings & Daily Reflection when language !== 'en'
  useEffect(() => {
    if (!baseLiturgy) {
      setTranslatedLiturgy(null);
      setLiturgyTranslateError('');
      return;
    }
    if (preferences.language === 'en') {
      setTranslatedLiturgy(null);
      setTranslatingLiturgy(false);
      setLiturgyTranslateError('');
      return;
    }
    let active = true;
    setTranslatingLiturgy(true);
    setLiturgyTranslateError('');
    const cacheKey = `${baseLiturgy.dateKey}_${baseLiturgy.hasAdminOverride ? 'ov' : 'std'}_${baseLiturgy.celebrationTitle.slice(0, 24)}`;
    translatePayload({
      targetLanguage: preferences.language,
      kind: 'liturgy',
      cacheKey,
      payload: {
        celebrationTitle: baseLiturgy.celebrationTitle,
        season: baseLiturgy.season,
        weekLabel: baseLiturgy.weekLabel,
        liturgicalRank: baseLiturgy.liturgicalRank,
        saintName: baseLiturgy.saintName,
        saintBio: baseLiturgy.saintBio,
        firstReadingRef: baseLiturgy.firstReadingRef,
        firstReadingText: baseLiturgy.firstReadingText,
        psalmRef: baseLiturgy.psalmRef,
        psalmResponse: baseLiturgy.psalmResponse,
        psalmText: baseLiturgy.psalmText,
        secondReadingRef: baseLiturgy.secondReadingRef,
        secondReadingText: baseLiturgy.secondReadingText,
        gospelRef: baseLiturgy.gospelRef,
        gospelText: baseLiturgy.gospelText,
        reflectionTitle: baseLiturgy.reflectionTitle,
        reflectionBody: baseLiturgy.reflectionBody,
        practicalLesson: baseLiturgy.practicalLesson,
        shortPrayer: baseLiturgy.shortPrayer,
        closingMessage: baseLiturgy.closingMessage,
      },
    })
      .then((translated) => {
        if (active) {
          setTranslatedLiturgy({ ...baseLiturgy, ...translated });
          setLiturgyTranslateError('');
        }
      })
      .catch((err) => {
        if (active) {
          setTranslatedLiturgy(null);
          const msg =
            err instanceof Error
              ? err.message
              : 'Unable to translate daily readings right now.';
          setLiturgyTranslateError(msg);
          showToast(msg);
        }
      })
      .finally(() => {
        if (active) setTranslatingLiturgy(false);
      });
    return () => {
      active = false;
    };
  }, [baseLiturgy, preferences.language, liturgyRetryTick, showToast]);

  // Floating Window Controls
  const openWindow = useCallback((id: WindowId) => {
    topZRef.current += 1;
    const z = topZRef.current;
    setWindows((prev) => {
      const current = prev[id];
      const nextGeom =
        !current.isOpen && typeof window !== 'undefined'
          ? getDefaultWindowGeometry(id, window.innerWidth, window.innerHeight)
          : {};
      return {
        ...prev,
        [id]: { ...current, ...nextGeom, isOpen: true, isMinimized: false, zIndex: z },
      };
    });
    setActiveSection(id);
  }, []);

  const openSettingsAt = useCallback(
    (section: SettingsFocusSection = 'all') => {
      setSettingsFocusSection(section);
      openWindow('settings');
    },
    [openWindow],
  );

  const openAdminAt = useCallback(
    (tab: AdminDashboardTab = 'daily') => {
      setAdminInitialTab(tab);
      openWindow('admin');
    },
    [openWindow],
  );

  const focusWindow = useCallback((id: WindowId) => {
    topZRef.current += 1;
    const z = topZRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], zIndex: z },
    }));
    setActiveSection(id);
  }, []);

  const closeWindow = useCallback((id: WindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false, isMinimized: false },
    }));
    setActiveSection('home');
  }, []);

  const minimizeWindow = useCallback((id: WindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true },
    }));
    setActiveSection('home');
  }, []);

  const toggleMaximizeWindow = useCallback((id: WindowId) => {
    topZRef.current += 1;
    const z = topZRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized, zIndex: z },
    }));
  }, []);

  const updateWindowGeometry = useCallback(
    (id: WindowId, patch: Partial<Pick<FloatingWindowState, 'x' | 'y' | 'width' | 'height'>>) => {
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], ...patch },
      }));
    },
    [],
  );

  const topOpenWindowId = useMemo<WindowId | null>(() => {
    const openWins = (Object.values(windows) as FloatingWindowState[]).filter(
      (w) => w.isOpen && !w.isMinimized,
    );
    if (openWins.length === 0) return null;
    return openWins.reduce((top, cur) => (cur.zIndex > top.zIndex ? cur : top), openWins[0]).id;
  }, [windows]);

  const minimizeAllWindows = useCallback(() => {
    setWindows((prev) => {
      const next = { ...prev };
      (Object.keys(next) as WindowId[]).forEach((k) => {
        if (next[k].isOpen) next[k] = { ...next[k], isMinimized: true };
      });
      return next;
    });
    setActiveSection('home');
    homeScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeAllWindows = useCallback(() => {
    setLangMenuOpen(false);
    setMoreMenuOpen(false);
    setWindows((prev) => {
      const next = { ...prev };
      (Object.keys(next) as WindowId[]).forEach((k) => {
        if (next[k].isOpen || next[k].isMinimized || next[k].isMaximized) {
          next[k] = { ...next[k], isOpen: false, isMinimized: false, isMaximized: false };
        }
      });
      return next;
    });
    setActiveSection('home');
    homeScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuthWindow = useCallback(() => {
    openWindow('auth');
  }, [openWindow]);

  const handleDockSelect = (id: DockItemId) => {
    if (id === 'home') {
      if (windows.home.isOpen && !windows.home.isMinimized && topOpenWindowId === 'home') {
        minimizeWindow('home');
        return;
      }
      openWindow('home');
      return;
    }
    openWindow(id);
  };

  // Persistence Handlers
  const handleUpdatePreferences = async (patch: Partial<UserPreferences>) => {
    const syncedPatch: Partial<UserPreferences> =
      patch.language && !patch.articleLanguage
        ? { ...patch, articleLanguage: patch.language }
        : patch;
    const next = { ...preferences, ...syncedPatch };
    setPreferences(next);
    const firestoreSafeAccent = FIRESTORE_ALLOWED_ACCENTS.has(next.accentColor)
      ? next.accentColor
      : 'champagne';
    const firestoreSafeLanguage = FIRESTORE_ALLOWED_LANGUAGES.has(next.language)
      ? next.language
      : 'en';
    const firestoreSafeArticleLang = FIRESTORE_ALLOWED_ARTICLE_LANGUAGES.has(
      next.articleLanguage || 'en',
    )
      ? next.articleLanguage || 'en'
      : 'en';
    if (patch.accentColor && FIRESTORE_ALLOWED_ACCENTS.has(patch.accentColor)) {
      setBranding((b) => ({ ...b, accentColor: patch.accentColor! }));
    }
    if (firebaseUser && firebaseUser.emailVerified) {
      try {
        await setDoc(
          doc(db, 'users', firebaseUser.uid),
          {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'Faithful Pilgrim',
            theme: next.theme,
            accentColor: firestoreSafeAccent,
            language: firestoreSafeLanguage,
            fontSize: next.fontSize,
            dateStyle: next.dateStyle || 'horology',
            clockStyle: next.clockStyle || 'cathedral',
            appFont: next.appFont || 'jakarta',
            articleFont: next.articleFont || 'eb_garamond',
            articleLanguage: firestoreSafeArticleLang,
            soundMode: next.soundMode || 'all',
            bibleVersion: next.bibleVersion || 'drb',
            clock24h: next.clock24h,
            showSeconds: next.showSeconds,
            soundEnabled: next.soundEnabled,
            notificationsEnabled: next.notificationsEnabled,
            morningReminder: next.morningReminder,
            eveningReminder: next.eveningReminder,
            rosaryReminder: next.rosaryReminder,
            novenaReminder: next.novenaReminder,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    }
  };

  const handleAddPersonalEvent = async (evt: Omit<PersonalEvent, 'id'>) => {
    const id = `pe_${Date.now()}`;
    const record: PersonalEvent = { id, ...evt };
    const updated = [...personalEvents, record];
    setPersonalEvents(updated);
    localStorage.setItem('calender_personal_events', JSON.stringify(updated));

    if (firebaseUser && firebaseUser.emailVerified) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'personalEvents', id), {
          ownerId: firebaseUser.uid,
          dateKey: evt.dateKey,
          title: evt.title,
          notes: evt.notes || '',
          reminderTime: evt.reminderTime || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}/personalEvents/${id}`);
      }
    }
    showToast(`Spiritual event saved for ${evt.dateKey}.`);
  };

  const handleDeletePersonalEvent = async (id: string) => {
    const updated = personalEvents.filter((e) => e.id !== id);
    setPersonalEvents(updated);
    localStorage.setItem('calender_personal_events', JSON.stringify(updated));
    if (firebaseUser && firebaseUser.emailVerified) {
      try {
        await deleteDoc(doc(db, 'users', firebaseUser.uid, 'personalEvents', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${firebaseUser.uid}/personalEvents/${id}`);
      }
    }
  };

  const handleSaveRosaryProgress = async (data: {
    mysterySet: MysterySetKey;
    currentStepIndex: number;
    completedCount: number;
    paused: boolean;
  }) => {
    setRosaryState({
      mysterySet: data.mysterySet,
      currentStepIndex: data.currentStepIndex,
      completedCount: data.completedCount,
    });
    localStorage.setItem('calender_rosary_progress', JSON.stringify(data));
    if (firebaseUser && firebaseUser.emailVerified) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'rosaryProgress', 'current'), {
          ownerId: firebaseUser.uid,
          mysterySet: data.mysterySet,
          currentStepIndex: data.currentStepIndex,
          completedCount: data.completedCount,
          paused: data.paused,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}/rosaryProgress/current`);
      }
    }
  };

  const handleSaveNovenaProgress = async (record: NovenaProgressRecord) => {
    const updated = { ...novenaProgressMap, [record.novenaId]: record };
    setNovenaProgressMap(updated);
    localStorage.setItem('calender_novena_progress', JSON.stringify(updated));
    if (firebaseUser && firebaseUser.emailVerified) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'novenaProgress', record.novenaId), {
          ownerId: firebaseUser.uid,
          novenaId: record.novenaId,
          novenaTitle: record.novenaTitle,
          currentDay: record.currentDay,
          completedDays: record.completedDays,
          intention: record.intention,
          reminderTime: record.reminderTime,
          startedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}/novenaProgress/${record.novenaId}`);
      }
    }
  };

  const handleRestartNovena = async (novenaId: string) => {
    const copy = { ...novenaProgressMap };
    delete copy[novenaId];
    setNovenaProgressMap(copy);
    localStorage.setItem('calender_novena_progress', JSON.stringify(copy));
    if (firebaseUser && firebaseUser.emailVerified) {
      try {
        await deleteDoc(doc(db, 'users', firebaseUser.uid, 'novenaProgress', novenaId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${firebaseUser.uid}/novenaProgress/${novenaId}`);
      }
    }
  };

  const handleSaveBibleNote = async (note: Omit<BibleNote, 'id' | 'createdAt'>) => {
    const id = `bn_${Date.now()}`;
    const record: BibleNote = { id, ...note, createdAt: new Date().toISOString() };
    const updated = [record, ...bibleNotes].slice(0, 80);
    setBibleNotes(updated);
    localStorage.setItem('calender_bible_notes', JSON.stringify(updated));
    if (firebaseUser && firebaseUser.emailVerified) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'bibleNotes', id), {
          ownerId: firebaseUser.uid,
          kind: note.kind,
          book: note.book,
          chapter: note.chapter,
          ...(note.verse ? { verse: note.verse } : {}),
          reference: note.reference,
          ...(note.excerpt ? { excerpt: note.excerpt } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}/bibleNotes/${id}`);
      }
    }
    if (note.kind !== 'history') {
      showToast(`Saved ${note.reference} to ${note.kind}s.`);
    }
  };

  const handleDeleteBibleNote = async (id: string) => {
    const updated = bibleNotes.filter((n) => n.id !== id);
    setBibleNotes(updated);
    localStorage.setItem('calender_bible_notes', JSON.stringify(updated));
    if (firebaseUser && firebaseUser.emailVerified) {
      try {
        await deleteDoc(doc(db, 'users', firebaseUser.uid, 'bibleNotes', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${firebaseUser.uid}/bibleNotes/${id}`);
      }
    }
  };

  const handleAddIntention = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIntentionTitle.trim()) return;
    const id = `int_${Date.now()}`;
    const item: PrayerIntention = {
      id,
      title: newIntentionTitle.trim(),
      details: '',
      answered: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [item, ...intentions];
    setIntentions(updated);
    localStorage.setItem('calender_intentions', JSON.stringify(updated));
    setNewIntentionTitle('');
    if (firebaseUser && firebaseUser.emailVerified) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'intentions', id), {
          ownerId: firebaseUser.uid,
          title: item.title,
          details: '',
          answered: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}/intentions/${id}`);
      }
    }
    showToast('Prayer intention added.');
  };

  // Admin Write Handlers (sync to both Server Vault & Firestore when authorized)
  const handleSaveBranding = async (next: BrandingConfig) => {
    if (!adminToken && !(isFirebaseAdmin && firebaseUser)) {
      throw new Error('Only administrators can change the header photo and branding.');
    }
    const sanitizedNext: BrandingConfig = {
      brandName: (next.brandName || 'CALENDER').trim().slice(0, 60) || 'CALENDER',
      logoDataUrl: next.logoDataUrl || '',
      logoScale: Math.min(3, Math.max(0.3, Number(next.logoScale || 1))),
      logoOffsetX: Math.min(200, Math.max(-200, Number(next.logoOffsetX || 0))),
      logoOffsetY: Math.min(200, Math.max(-200, Number(next.logoOffsetY || 0))),
      logoShape: next.logoShape || 'circle',
      accentColor: next.accentColor || 'champagne',
      dailyQuote: (next.dailyQuote ?? '').trim().slice(0, 400),
      headerBgDataUrl: next.headerBgDataUrl || '',
      headerBgOffsetY: Number.isFinite(Number(next.headerBgOffsetY))
        ? Math.min(100, Math.max(0, Math.round(Number(next.headerBgOffsetY))))
        : 38,
    };
    setBranding(sanitizedNext);
    localStorage.setItem('calender_branding', JSON.stringify(sanitizedNext));
    if (adminToken) {
      const res = await fetch('/api/admin/content/branding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(sanitizedNext),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to save branding to server.');
      }
    }
    if (isFirebaseAdmin && firebaseUser) {
      try {
        const safeFirestoreAccent = FIRESTORE_ALLOWED_ACCENTS.has(sanitizedNext.accentColor)
          ? sanitizedNext.accentColor
          : 'champagne';
        await setDoc(doc(db, 'appConfig', 'branding'), {
          brandName: sanitizedNext.brandName,
          logoDataUrl: sanitizedNext.logoDataUrl,
          logoScale: sanitizedNext.logoScale,
          logoOffsetX: sanitizedNext.logoOffsetX,
          logoOffsetY: sanitizedNext.logoOffsetY,
          logoShape: sanitizedNext.logoShape,
          accentColor: safeFirestoreAccent,
          dailyQuote: sanitizedNext.dailyQuote ?? '',
          headerBgDataUrl: sanitizedNext.headerBgDataUrl ?? '',
          headerBgOffsetY: sanitizedNext.headerBgOffsetY ?? 38,
          updatedBy: firebaseUser.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'appConfig/branding');
      }
    }
    showToast('Branding & passing quote updated.');
  };

  const handleSaveDailyContent = async (data: DailyLiturgyPackage) => {
    if (adminToken) {
      const res = await fetch('/api/admin/content/daily', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Could not save daily content.');
        return;
      }
    }
    if (isFirebaseAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'dailyContent', data.dateKey), {
          dateKey: data.dateKey,
          celebrationTitle: data.celebrationTitle,
          liturgicalRank: data.liturgicalRank,
          liturgicalColor: data.liturgicalColor,
          saintName: data.saintName,
          saintBio: data.saintBio,
          firstReadingRef: data.firstReadingRef,
          firstReadingText: data.firstReadingText,
          psalmRef: data.psalmRef,
          psalmResponse: data.psalmResponse,
          psalmText: data.psalmText,
          secondReadingRef: data.secondReadingRef,
          secondReadingText: data.secondReadingText,
          gospelRef: data.gospelRef,
          gospelText: data.gospelText,
          reflectionTitle: data.reflectionTitle,
          reflectionBody: data.reflectionBody,
          practicalLesson: data.practicalLesson,
          shortPrayer: data.shortPrayer,
          closingMessage: data.closingMessage,
          published: true,
          updatedBy: firebaseUser.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `dailyContent/${data.dateKey}`);
      }
    }
    if (data.dateKey === selectedDateKey) {
      setBaseLiturgy(data);
    }
    showToast(`Daily content saved for ${data.dateKey}.`);
  };

  const handleSaveOfficialEvent = async (evt: Omit<OfficialEvent, 'id'>) => {
    const id = `evt_${Date.now()}`;
    const record: OfficialEvent = { id, ...evt };
    if (adminToken) {
      const res = await fetch('/api/admin/content/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify(record),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Could not publish official celebration.');
        return;
      }
    }
    if (isFirebaseAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'officialEvents', id), {
          dateKey: evt.dateKey,
          title: evt.title,
          description: evt.description || '',
          category: evt.category,
          liturgicalColor: evt.liturgicalColor,
          published: true,
          createdBy: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `officialEvents/${id}`);
      }
    }
    setOfficialEvents((prev) => [...prev, record]);
    showToast('Official celebration published.');
  };

  const handleDeleteOfficialEvent = async (id: string) => {
    if (adminToken) {
      const res = await fetch(`/api/admin/content/events/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        showToast('Could not remove official celebration.');
        return;
      }
    }
    if (isFirebaseAdmin) {
      await deleteDoc(doc(db, 'officialEvents', id)).catch(() => {});
    }
    setOfficialEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSaveCustomNovena = async (nov: NovenaDefinition) => {
    if (adminToken) {
      const res = await fetch('/api/admin/content/novenas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify(nov),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Could not publish novena.');
        return;
      }
    }
    if (isFirebaseAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'novenas', nov.id), {
          id: nov.id,
          title: nov.title,
          patron: nov.patron,
          category: nov.category,
          introduction: nov.introduction,
          openingPrayer: nov.openingPrayer,
          closingPrayer: nov.closingPrayer,
          daysCount: nov.daysCount,
          days: nov.days,
          published: true,
          createdBy: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `novenas/${nov.id}`);
      }
    }
    setCustomNovenas((prev) => [...prev.filter((n) => n.id !== nov.id), nov]);
    showToast(`Novena "${nov.title}" published.`);
  };

  const handleDeleteCustomNovena = async (id: string) => {
    if (adminToken) {
      const res = await fetch(`/api/admin/content/novenas/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        showToast('Could not remove novena.');
        return;
      }
    }
    if (isFirebaseAdmin) {
      await deleteDoc(doc(db, 'novenas', id)).catch(() => {});
    }
    setCustomNovenas((prev) => prev.filter((n) => n.id !== id));
  };

  const handleSavePrayer = async (p: Omit<PrayerItem, 'id'>) => {
    const id = `pr_${Date.now()}`;
    const record: PrayerItem = { id, ...p };
    if (adminToken) {
      const res = await fetch('/api/admin/content/prayers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify(record),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Could not save prayer.');
        return;
      }
    }
    if (isFirebaseAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'prayers', id), {
          title: p.title,
          category: p.category,
          text: p.text,
          published: true,
          createdBy: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `prayers/${id}`);
      }
    }
    setPrayers((prev) => [...prev, record]);
    showToast(`Prayer "${p.title}" saved.`);
  };

  const handleDeletePrayer = async (id: string) => {
    if (adminToken) {
      const res = await fetch(`/api/admin/content/prayers/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        showToast('Could not remove prayer.');
        return;
      }
    }
    if (isFirebaseAdmin) {
      await deleteDoc(doc(db, 'prayers', id)).catch(() => {});
    }
    setPrayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleGrantAdminRole = async (
    uid: string,
    email: string,
    displayName: string,
    role: 'super_admin' | 'editor',
  ) => {
    if (!isFirebaseAdmin || !firebaseUser) return;
    try {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email,
        displayName,
        role,
        addedBy: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAdminAccounts((prev) => [...prev.filter((a) => a.uid !== uid), { uid, email, displayName, role }]);
      showToast(`Assigned ${role} permissions to ${email}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admins/${uid}`);
    }
  };

  // Admin & Public Article Handlers
  const handleSaveArticle = async (input: {
    id?: string;
    title: string;
    subtitle: string;
    category: string;
    authorName: string;
    summary: string;
    content: string;
    published: boolean;
    scheduledDate?: string;
  }) => {
    const id = input.id || `art_${Date.now()}`;
    const existingLocal = articles.find((a) => a.id === id);
    const nowIso = new Date().toISOString();
    const cleanedScheduledDate =
      input.scheduledDate && /^\d{4}-\d{2}-\d{2}$/.test(input.scheduledDate)
        ? input.scheduledDate
        : '';

    let nextSource: ArticleItem['source'] = existingLocal?.source;
    if (adminToken) {
      const res = await fetch('/api/admin/content/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ id, ...input, scheduledDate: cleanedScheduledDate }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to save article.');
      }
      nextSource = nextSource === 'firestore' || nextSource === 'both' ? 'both' : 'vault';
    }

    if (isFirebaseAdmin && firebaseUser) {
      const artRef = doc(db, 'articles', id);
      try {
        const snap = await getDoc(artRef);
        if (snap.exists()) {
          await updateDoc(artRef, {
            title: input.title,
            subtitle: input.subtitle,
            category: input.category,
            authorName: input.authorName,
            summary: input.summary,
            content: input.content,
            published: input.published,
            scheduledDate: cleanedScheduledDate,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(artRef, {
            id,
            title: input.title,
            subtitle: input.subtitle,
            category: input.category,
            authorName: input.authorName,
            summary: input.summary,
            content: input.content,
            likesCount: existingLocal?.likesCount || 0,
            commentsCount: existingLocal?.commentsCount || 0,
            sharesCount: existingLocal?.sharesCount || 0,
            published: input.published,
            scheduledDate: cleanedScheduledDate,
            createdBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        nextSource = nextSource === 'vault' || nextSource === 'both' ? 'both' : 'firestore';
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `articles/${id}`);
      }
    }

    const updatedRecord: ArticleItem = {
      id,
      title: input.title,
      subtitle: input.subtitle,
      category: input.category,
      authorName: input.authorName,
      summary: input.summary,
      content: input.content,
      published: input.published,
      scheduledDate: cleanedScheduledDate || undefined,
      likesCount: existingLocal?.likesCount || 0,
      commentsCount: existingLocal?.commentsCount || 0,
      sharesCount: existingLocal?.sharesCount || 0,
      createdBy: existingLocal?.createdBy || firebaseUser?.uid,
      createdAt: existingLocal?.createdAt || nowIso,
      updatedAt: nowIso,
      likedByClientIds: existingLocal?.likedByClientIds,
      comments: existingLocal?.comments,
      source: nextSource || 'vault',
    };

    setArticles((prev) =>
      [updatedRecord, ...prev.filter((a) => a.id !== id)].sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || ''),
      ),
    );
    showToast(`Article "${input.title}" saved.`);
  };

  const handleDeleteArticle = async (id: string) => {
    setArticles((prev) => prev.filter((a) => a.id !== id));
    if (adminToken) {
      await fetch(`/api/admin/content/articles/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }
    if (isFirebaseAdmin) {
      await deleteDoc(doc(db, 'articles', id)).catch(() => {});
    }
    showToast('Article removed.');
  };

  // Admin Fr. Triest (Writings, Biography, Prayers) CRUD
  const handleSaveTriestItem = async (input: {
    id?: string;
    kind: TriestItem['kind'];
    title: string;
    subtitle: string;
    periodOrSource: string;
    content: string;
    published: boolean;
  }) => {
    const id = input.id || `triest_${Date.now()}`;
    const existingLocal = triestItems.find((i) => i.id === id);
    const nowIso = new Date().toISOString();
    let nextSource: TriestItem['source'] = existingLocal?.source;

    if (adminToken) {
      const res = await fetch('/api/admin/content/triest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ id, ...input }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to save Fr. Triest entry.');
      }
      nextSource = nextSource === 'firestore' || nextSource === 'both' ? 'both' : 'vault';
    }

    if (isFirebaseAdmin && firebaseUser) {
      const itemRef = doc(db, 'triestItems', id);
      try {
        const snap = await getDoc(itemRef);
        if (snap.exists()) {
          await updateDoc(itemRef, {
            kind: input.kind,
            title: input.title.slice(0, 180),
            subtitle: input.subtitle.slice(0, 240),
            periodOrSource: input.periodOrSource.slice(0, 160),
            content: input.content.slice(0, 30000),
            published: input.published,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(itemRef, {
            id,
            kind: input.kind,
            title: input.title.slice(0, 180),
            subtitle: input.subtitle.slice(0, 240),
            periodOrSource: input.periodOrSource.slice(0, 160),
            content: input.content.slice(0, 30000),
            published: input.published,
            createdBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        nextSource = nextSource === 'vault' || nextSource === 'both' ? 'both' : 'firestore';
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `triestItems/${id}`);
      }
    }

    const record: TriestItem = {
      id,
      kind: input.kind,
      title: input.title,
      subtitle: input.subtitle,
      periodOrSource: input.periodOrSource,
      content: input.content,
      published: input.published,
      createdBy: existingLocal?.createdBy || firebaseUser?.uid,
      createdAt: existingLocal?.createdAt || nowIso,
      updatedAt: nowIso,
      source: nextSource || 'vault',
    };
    setTriestItems((prev) =>
      [record, ...prev.filter((item) => item.id !== id)].sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || ''),
      ),
    );
    showToast(`Fr. Triest ${input.kind} "${input.title}" saved.`);
  };

  const handleDeleteTriestItem = async (id: string) => {
    setTriestItems((prev) => prev.filter((item) => item.id !== id));
    if (adminToken) {
      await fetch(`/api/admin/content/triest/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }
    if (isFirebaseAdmin) {
      await deleteDoc(doc(db, 'triestItems', id)).catch(() => {});
    }
    showToast('Fr. Triest entry removed.');
  };

  // Admin Sacred Gallery CRUD
  const handleSaveGalleryItem = async (input: {
    id?: string;
    title: string;
    caption: string;
    category: string;
    imageUrl: string;
    published: boolean;
  }) => {
    const id = input.id || `gal_${Date.now()}`;
    const existingLocal = galleryItems.find((i) => i.id === id);
    const nowIso = new Date().toISOString();
    let nextSource: GalleryItem['source'] = existingLocal?.source;

    if (adminToken) {
      const res = await fetch('/api/admin/content/gallery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ id, ...input }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to save gallery image.');
      }
      nextSource = nextSource === 'firestore' || nextSource === 'both' ? 'both' : 'vault';
    }

    if (isFirebaseAdmin && firebaseUser && input.imageUrl.length <= 890000) {
      const itemRef = doc(db, 'galleryItems', id);
      try {
        const snap = await getDoc(itemRef);
        if (snap.exists()) {
          await updateDoc(itemRef, {
            title: input.title.slice(0, 160),
            caption: input.caption.slice(0, 500),
            category: input.category.slice(0, 80),
            imageUrl: input.imageUrl,
            published: input.published,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(itemRef, {
            id,
            title: input.title.slice(0, 160),
            caption: input.caption.slice(0, 500),
            category: input.category.slice(0, 80),
            imageUrl: input.imageUrl,
            published: input.published,
            createdBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        nextSource = nextSource === 'vault' || nextSource === 'both' ? 'both' : 'firestore';
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `galleryItems/${id}`);
      }
    }

    const record: GalleryItem = {
      id,
      title: input.title,
      caption: input.caption,
      category: input.category,
      imageUrl: input.imageUrl,
      published: input.published,
      createdBy: existingLocal?.createdBy || firebaseUser?.uid,
      createdAt: existingLocal?.createdAt || nowIso,
      updatedAt: nowIso,
      source: nextSource || 'vault',
    };
    setGalleryItems((prev) =>
      [record, ...prev.filter((item) => item.id !== id)].sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || ''),
      ),
    );
    showToast(`Gallery photo "${input.title}" saved.`);
  };

  const handleDeleteGalleryItem = async (id: string) => {
    setGalleryItems((prev) => prev.filter((item) => item.id !== id));
    if (adminToken) {
      await fetch(`/api/admin/content/gallery/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }
    if (isFirebaseAdmin) {
      await deleteDoc(doc(db, 'galleryItems', id)).catch(() => {});
    }
    showToast('Gallery photo removed.');
  };

  // Admin Magazine Issue CRUD
  const handleSaveMagazineIssue = async (input: {
    id?: string;
    issueNumber: string;
    title: string;
    subtitle: string;
    themeQuote: string;
    editorialNote: string;
    leadTitle: string;
    leadAuthor: string;
    leadContent: string;
    coverImageUrl: string;
    published: boolean;
  }) => {
    const id = input.id || `mag_${Date.now()}`;
    const existingLocal = magazineIssues.find((i) => i.id === id);
    const nowIso = new Date().toISOString();
    let nextSource: MagazineIssue['source'] = existingLocal?.source;

    if (adminToken) {
      const res = await fetch('/api/admin/content/magazine', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ id, ...input }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to save magazine issue.');
      }
      nextSource = nextSource === 'firestore' || nextSource === 'both' ? 'both' : 'vault';
    }

    if (isFirebaseAdmin && firebaseUser) {
      const itemRef = doc(db, 'magazineIssues', id);
      const safeCover = input.coverImageUrl && input.coverImageUrl.length <= 890000 ? input.coverImageUrl : '';
      try {
        const snap = await getDoc(itemRef);
        if (snap.exists()) {
          await updateDoc(itemRef, {
            issueNumber: input.issueNumber.slice(0, 60),
            title: input.title.slice(0, 180),
            subtitle: input.subtitle.slice(0, 240),
            themeQuote: input.themeQuote.slice(0, 400),
            editorialNote: input.editorialNote.slice(0, 4000),
            leadTitle: input.leadTitle.slice(0, 180),
            leadAuthor: input.leadAuthor.slice(0, 120),
            leadContent: input.leadContent.slice(0, 30000),
            coverImageUrl: safeCover,
            published: input.published,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(itemRef, {
            id,
            issueNumber: input.issueNumber.slice(0, 60),
            title: input.title.slice(0, 180),
            subtitle: input.subtitle.slice(0, 240),
            themeQuote: input.themeQuote.slice(0, 400),
            editorialNote: input.editorialNote.slice(0, 4000),
            leadTitle: input.leadTitle.slice(0, 180),
            leadAuthor: input.leadAuthor.slice(0, 120),
            leadContent: input.leadContent.slice(0, 30000),
            coverImageUrl: safeCover,
            published: input.published,
            createdBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        nextSource = nextSource === 'vault' || nextSource === 'both' ? 'both' : 'firestore';
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `magazineIssues/${id}`);
      }
    }

    const record: MagazineIssue = {
      id,
      issueNumber: input.issueNumber,
      title: input.title,
      subtitle: input.subtitle,
      themeQuote: input.themeQuote,
      editorialNote: input.editorialNote,
      leadTitle: input.leadTitle,
      leadAuthor: input.leadAuthor,
      leadContent: input.leadContent,
      coverImageUrl: input.coverImageUrl,
      published: input.published,
      createdBy: existingLocal?.createdBy || firebaseUser?.uid,
      createdAt: existingLocal?.createdAt || nowIso,
      updatedAt: nowIso,
      source: nextSource || 'vault',
    };
    setMagazineIssues((prev) =>
      [record, ...prev.filter((item) => item.id !== id)].sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || ''),
      ),
    );
    showToast(`Magazine issue "${input.title}" published.`);
  };

  const handleDeleteMagazineIssue = async (id: string) => {
    if (adminToken) {
      const res = await fetch(`/api/admin/content/magazine/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        showToast('Could not remove magazine issue.');
        return;
      }
    }
    if (isFirebaseAdmin) {
      await deleteDoc(doc(db, 'magazineIssues', id)).catch(() => {});
    }
    setMagazineIssues((prev) => prev.filter((item) => item.id !== id));
    showToast('Magazine issue removed.');
  };

  // Admin Media Studio CRUD (Video, Reel, Picture & Audio)
  const handleSaveMediaItem = async (input: SaveMediaInput) => {
    const id = input.id || `med_${Date.now()}`;
    const existingLocal = mediaItems.find((i) => i.id === id);
    const nowIso = new Date().toISOString();
    let nextSource: MediaItem['source'] = existingLocal?.source;

    if (adminToken) {
      const res = await fetch('/api/admin/content/media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ id, ...input }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to save media item.');
      }
      nextSource = nextSource === 'firestore' || nextSource === 'both' ? 'both' : 'vault';
    }

    if (isFirebaseAdmin && firebaseUser?.emailVerified) {
      const itemRef = doc(db, 'mediaItems', id);
      try {
        const snap = await getDoc(itemRef);
        if (snap.exists()) {
          await updateDoc(itemRef, {
            kind: input.kind,
            title: input.title.slice(0, 180),
            description: input.description.slice(0, 3000),
            category: input.category.slice(0, 80) || 'Spiritual Reflections',
            creatorName: input.creatorName.slice(0, 120) || 'Bro. René Stockman',
            mediaUrl: input.mediaUrl.slice(0, 450000),
            thumbnailUrl: input.thumbnailUrl.slice(0, 450000),
            duration: input.kind === 'photo' ? '' : input.duration.slice(0, 20),
            published: input.published,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(itemRef, {
            id,
            kind: input.kind,
            title: input.title.slice(0, 180),
            description: input.description.slice(0, 3000),
            category: input.category.slice(0, 80) || 'Spiritual Reflections',
            creatorName: input.creatorName.slice(0, 120) || 'Bro. René Stockman',
            mediaUrl: input.mediaUrl.slice(0, 450000),
            thumbnailUrl: input.thumbnailUrl.slice(0, 450000),
            duration: input.kind === 'photo' ? '' : input.duration.slice(0, 20),
            likesCount: 0,
            commentsCount: 0,
            sharesCount: 0,
            published: input.published,
            createdBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        nextSource = nextSource === 'vault' || nextSource === 'both' ? 'both' : 'firestore';
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `mediaItems/${id}`);
      }
    }

    const record: MediaItem = {
      id,
      kind: input.kind,
      title: input.title,
      description: input.description,
      category: input.category,
      creatorName: input.creatorName,
      mediaUrl: input.mediaUrl,
      thumbnailUrl: input.thumbnailUrl,
      duration: input.kind === 'photo' ? '' : input.duration,
      likesCount: existingLocal?.likesCount || 0,
      commentsCount: existingLocal?.commentsCount || 0,
      sharesCount: existingLocal?.sharesCount || 0,
      published: input.published,
      createdBy: existingLocal?.createdBy || firebaseUser?.uid,
      createdAt: existingLocal?.createdAt || nowIso,
      updatedAt: nowIso,
      source: nextSource || 'vault',
    };
    setMediaItems((prev) =>
      [record, ...prev.filter((item) => item.id !== id)].sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || ''),
      ),
    );
    showToast(`Media "${input.title}" published.`);
  };

  const handleDeleteMediaItem = async (target: MediaItem) => {
    if (adminToken) {
      const res = await fetch(`/api/admin/content/media/${encodeURIComponent(target.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        showToast('Could not remove media item.');
        return;
      }
    }
    if (isFirebaseAdmin) {
      await deleteDoc(doc(db, 'mediaItems', target.id)).catch(() => {});
    }
    setMediaItems((prev) => prev.filter((item) => item.id !== target.id));
    showToast('Media item removed.');
  };

  const handleSelectArticle = async (article: ArticleItem) => {
    if (article.comments && article.comments.length > 0) {
      setCommentsByArticle((prev) => ({
        ...prev,
        [article.id]: prev[article.id]?.length ? prev[article.id] : article.comments!,
      }));
    }

    if (article.source === 'firestore' || article.source === 'both') {
      try {
        const snap = await getDocs(
          query(
            collection(db, 'articles', article.id, 'comments'),
            where('articleId', '==', article.id),
            limit(100),
          ),
        );
        const fsComments: ArticleComment[] = snap.docs
          .map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              articleId: article.id,
              ownerId: String(raw.ownerId || ''),
              authorName: String(raw.authorName || 'Reader'),
              text: String(raw.text || ''),
              createdAt: toIsoDateString(raw.createdAt),
              updatedAt: toIsoDateString(raw.updatedAt),
            };
          })
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

        setCommentsByArticle((prev) => {
          const merged = new Map<string, ArticleComment>();
          (article.comments || []).forEach((c) => merged.set(c.id, c));
          fsComments.forEach((c) => merged.set(c.id, c));
          return {
            ...prev,
            [article.id]: Array.from(merged.values()).sort((a, b) =>
              (b.createdAt || '').localeCompare(a.createdAt || ''),
            ),
          };
        });
      } catch {
        // Ignore if article has no Firestore mirror yet
      }

      if (firebaseUser) {
        try {
          const likeSnap = await getDoc(doc(db, 'articles', article.id, 'likes', firebaseUser.uid));
          setLikedArticleIds((prev) => ({ ...prev, [article.id]: likeSnap.exists() }));
        } catch {
          // Ignore if not yet liked
        }
      }
    }
  };

  const handleToggleArticleLike = async (article: ArticleItem) => {
    const canUseFirestore =
      (article.source === 'firestore' || article.source === 'both') &&
      Boolean(firebaseUser?.emailVerified);
    const canUseVault = article.source === 'vault' || article.source === 'both';

    if (canUseFirestore && firebaseUser) {
      const artRef = doc(db, 'articles', article.id);
      const likeRef = doc(db, 'articles', article.id, 'likes', firebaseUser.uid);
      try {
        const [artSnap, likeSnap] = await Promise.all([getDoc(artRef), getDoc(likeRef)]);
        if (artSnap.exists()) {
          const currentLikes = Number(artSnap.data().likesCount || 0);
          const batch = writeBatch(db);
          let nextLiked = false;
          let nextCount = currentLikes;
          if (likeSnap.exists()) {
            batch.delete(likeRef);
            nextCount = Math.max(0, currentLikes - 1);
            batch.update(artRef, { likesCount: nextCount, updatedAt: serverTimestamp() });
            nextLiked = false;
          } else {
            batch.set(likeRef, {
              ownerId: firebaseUser.uid,
              articleId: article.id,
              createdAt: serverTimestamp(),
            });
            nextCount = currentLikes + 1;
            batch.update(artRef, { likesCount: nextCount, updatedAt: serverTimestamp() });
            nextLiked = true;
          }
          await batch.commit();
          setLikedArticleIds((prev) => ({ ...prev, [article.id]: nextLiked }));
          setArticles((prev) =>
            prev.map((a) => (a.id === article.id ? { ...a, likesCount: nextCount } : a)),
          );
          if (canUseVault) {
            fetch(`/api/articles/${encodeURIComponent(article.id)}/like`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ clientId: firebaseUser.uid }),
            }).catch(() => {});
          }
          return;
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `articles/${article.id}/likes/${firebaseUser.uid}`);
      }
    }

    if (canUseVault) {
      const res = await fetch(`/api/articles/${encodeURIComponent(article.id)}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: firebaseUser?.uid || readerClientId }),
      });
      if (res.ok) {
        const data = await res.json();
        setLikedArticleIds((prev) => ({ ...prev, [article.id]: Boolean(data.liked) }));
        if (data.article) {
          setArticles((prev) =>
            prev.map((a) =>
              a.id === article.id
                ? {
                    ...a,
                    likesCount: data.article.likesCount,
                    likedByClientIds: data.article.likedByClientIds,
                  }
                : a,
            ),
          );
        }
        return;
      }
    }

    openAuthWindow();
  };

  const handleAddArticleComment = async (article: ArticleItem, authorName: string, text: string) => {
    const canUseFirestore =
      (article.source === 'firestore' || article.source === 'both') &&
      Boolean(firebaseUser?.emailVerified);
    const canUseVault = article.source === 'vault' || article.source === 'both';

    if (canUseFirestore && firebaseUser) {
      const artRef = doc(db, 'articles', article.id);
      const commentId = `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const cmtRef = doc(db, 'articles', article.id, 'comments', commentId);
      try {
        const artSnap = await getDoc(artRef);
        if (artSnap.exists()) {
          const currentCount = Number(artSnap.data().commentsCount || 0);
          const nextCount = currentCount + 1;
          const batch = writeBatch(db);
          batch.set(cmtRef, {
            id: commentId,
            ownerId: firebaseUser.uid,
            articleId: article.id,
            authorName: authorName.slice(0, 80),
            text: text.slice(0, 1500),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          batch.update(artRef, {
            commentsCount: nextCount,
            lastCommentId: commentId,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();

          const newComment: ArticleComment = {
            id: commentId,
            articleId: article.id,
            ownerId: firebaseUser.uid,
            authorName: authorName.slice(0, 80),
            text: text.slice(0, 1500),
            createdAt: new Date().toISOString(),
          };
          setCommentsByArticle((prev) => ({
            ...prev,
            [article.id]: [newComment, ...(prev[article.id] || [])],
          }));
          setArticles((prev) =>
            prev.map((a) => (a.id === article.id ? { ...a, commentsCount: nextCount } : a)),
          );
          showToast('Comment posted.');
          return;
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `articles/${article.id}/comments/${commentId}`);
      }
    }

    if (canUseVault) {
      const res = await fetch(`/api/articles/${encodeURIComponent(article.id)}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: firebaseUser?.uid || readerClientId,
          authorName,
          text,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.comment) {
          if (typeof data.deleteToken === 'string' && data.comment.id) {
            saveCommentDeleteToken(data.comment.id, data.deleteToken);
          }
          setCommentsByArticle((prev) => ({
            ...prev,
            [article.id]: [data.comment, ...(prev[article.id] || [])],
          }));
        }
        if (data.article) {
          setArticles((prev) =>
            prev.map((a) =>
              a.id === article.id
                ? {
                    ...a,
                    commentsCount: data.article.commentsCount,
                    comments: data.article.comments,
                  }
                : a,
            ),
          );
        }
        showToast('Comment posted.');
        return;
      }
    }

    openAuthWindow();
  };

  const handleDeleteArticleComment = async (article: ArticleItem, comment: ArticleComment) => {
    const canUseFirestore =
      (article.source === 'firestore' || article.source === 'both') &&
      Boolean(firebaseUser?.emailVerified);
    const canUseVault = article.source === 'vault' || article.source === 'both';

    if (canUseFirestore && firebaseUser) {
      const artRef = doc(db, 'articles', article.id);
      const cmtRef = doc(db, 'articles', article.id, 'comments', comment.id);
      try {
        const [artSnap, cmtSnap] = await Promise.all([getDoc(artRef), getDoc(cmtRef)]);
        if (artSnap.exists() && cmtSnap.exists()) {
          const currentCount = Number(artSnap.data().commentsCount || 0);
          const nextCount = Math.max(0, currentCount - 1);
          const batch = writeBatch(db);
          batch.delete(cmtRef);
          batch.update(artRef, {
            commentsCount: nextCount,
            lastCommentId: comment.id,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
          setCommentsByArticle((prev) => ({
            ...prev,
            [article.id]: (prev[article.id] || []).filter((c) => c.id !== comment.id),
          }));
          setArticles((prev) =>
            prev.map((a) => (a.id === article.id ? { ...a, commentsCount: nextCount } : a)),
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `articles/${article.id}/comments/${comment.id}`);
      }
    }

    if (canUseVault) {
      const deleteToken = readCommentDeleteToken(comment.id);
      const fbIdToken = firebaseUser ? await firebaseUser.getIdToken().catch(() => '') : '';
      const res = await fetch(
        `/api/articles/${encodeURIComponent(article.id)}/comment/${encodeURIComponent(comment.id)}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
            ...(fbIdToken ? { 'x-firebase-id-token': fbIdToken } : {}),
            ...(deleteToken ? { 'x-comment-delete-token': deleteToken } : {}),
          },
          body: JSON.stringify(deleteToken ? { deleteToken } : {}),
        },
      );
      if (res.ok) {
        const data = await res.json();
        setCommentsByArticle((prev) => ({
          ...prev,
          [article.id]: (prev[article.id] || []).filter((c) => c.id !== comment.id),
        }));
        if (data.article) {
          setArticles((prev) =>
            prev.map((a) =>
              a.id === article.id
                ? {
                    ...a,
                    commentsCount: data.article.commentsCount,
                    comments: data.article.comments,
                  }
                : a,
            ),
          );
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Could not delete this comment.');
      }
    }
  };

  const handleShareArticle = async (article: ArticleItem) => {
    const shareExcerpt = stripImagesForSummary(article.summary || article.content, 220);
    const shareText = `${article.title} — ${article.authorName}${shareExcerpt ? `\n${shareExcerpt}` : ''}`;
    const shareUrl = window.location.href;
    let shared = false;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: article.title,
          text: shareText,
          url: shareUrl,
        });
        shared = true;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    if (!shared && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
        shared = true;
      } catch {
        // Fallback silently
      }
    }

    if (shared) {
      showToast('Article ready to share!');
    }

    const canUseFirestore =
      (article.source === 'firestore' || article.source === 'both') &&
      Boolean(firebaseUser?.emailVerified);
    if (canUseFirestore) {
      try {
        const artRef = doc(db, 'articles', article.id);
        const snap = await getDoc(artRef);
        if (snap.exists()) {
          const nextShares = Number(snap.data().sharesCount || 0) + 1;
          await updateDoc(artRef, {
            sharesCount: nextShares,
            updatedAt: serverTimestamp(),
          });
          setArticles((prev) =>
            prev.map((a) => (a.id === article.id ? { ...a, sharesCount: nextShares } : a)),
          );
        }
      } catch {
        // Non-blocking counter update
      }
    }

    if (article.source === 'vault' || article.source === 'both') {
      const res = await fetch(`/api/articles/${encodeURIComponent(article.id)}/share`, {
        method: 'POST',
      }).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (data.article) {
          setArticles((prev) =>
            prev.map((a) =>
              a.id === article.id ? { ...a, sharesCount: data.article.sharesCount } : a,
            ),
          );
        }
      }
    } else if (!canUseFirestore) {
      setArticles((prev) =>
        prev.map((a) => (a.id === article.id ? { ...a, sharesCount: a.sharesCount + 1 } : a)),
      );
    }
  };

  const allNovenas = useMemo(() => [...BUILTIN_NOVENAS, ...customNovenas], [customNovenas]);
  // Only show articles scheduled for the selected date (plus unscheduled general articles)
  const articlesForSelectedDate = useMemo(
    () =>
      articles.filter(
        (a) =>
          (a.published !== false || isFirebaseAdmin || Boolean(adminToken)) &&
          (!a.scheduledDate || a.scheduledDate === selectedDateKey),
      ),
    [articles, selectedDateKey, isFirebaseAdmin, adminToken],
  );

  // Notifications & unread badge strictly track articles published and active today
  const publishedArticles = useMemo(
    () =>
      articles.filter(
        (a) =>
          a.published !== false &&
          (!a.scheduledDate || a.scheduledDate === todayDateKey),
      ),
    [articles, todayDateKey],
  );
  const unreadArticlesCount = useMemo(() => {
    const seenSet = new Set(seenArticleIds);
    return publishedArticles.reduce((count, art) => (seenSet.has(art.id) ? count : count + 1), 0);
  }, [publishedArticles, seenArticleIds]);

  const markPublishedArticlesSeen = useCallback(() => {
    if (publishedArticles.length === 0) return;
    setSeenArticleIds((prev) => {
      const nextSet = new Set(prev);
      let changed = false;
      publishedArticles.forEach((art) => {
        if (!nextSet.has(art.id)) {
          nextSet.add(art.id);
          changed = true;
        }
      });
      if (!changed) return prev;
      const nextList = Array.from(nextSet).slice(-500);
      try {
        localStorage.setItem(SEEN_ARTICLES_STORAGE_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage quota errors
      }
      return nextList;
    });
  }, [publishedArticles]);

  const notifiedArticleIdsRef = useRef<Set<string>>(new Set());
  const articlesSnapshotInitializedRef = useRef<boolean>(false);
  const notificationsEnabledRef = useRef<boolean>(preferences.notificationsEnabled);
  notificationsEnabledRef.current = preferences.notificationsEnabled;

  // Live real-time listener for newly published articles (triggers badge + toast + browser notification)
  useEffect(() => {
    const articlesQuery = isFirebaseAdmin
      ? query(collection(db, 'articles'), limit(400))
      : query(collection(db, 'articles'), where('published', '==', true), limit(400));

    const unsubscribe = onSnapshot(
      articlesQuery,
      (snap) => {
        const fsList: ArticleItem[] = snap.docs.map((d) => {
          const raw = d.data();
          const rawDate = raw.scheduledDate ? String(raw.scheduledDate) : '';
          return {
            id: d.id,
            title: String(raw.title || ''),
            subtitle: raw.subtitle ? String(raw.subtitle) : '',
            category: String(raw.category || 'Spirituality'),
            authorName: String(raw.authorName || 'Administrator'),
            summary: String(raw.summary || ''),
            content: String(raw.content || ''),
            likesCount: Number(raw.likesCount || 0),
            commentsCount: Number(raw.commentsCount || 0),
            sharesCount: Number(raw.sharesCount || 0),
            published: raw.published !== false,
            scheduledDate: /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : undefined,
            createdBy: raw.createdBy ? String(raw.createdBy) : undefined,
            createdAt: toIsoDateString(raw.createdAt),
            updatedAt: toIsoDateString(raw.updatedAt),
            source: 'firestore',
          };
        });

        // Notify only on genuinely newly published articles active today
        if (!articlesSnapshotInitializedRef.current) {
          fsList.forEach((item) => {
            if (item.published !== false) notifiedArticleIdsRef.current.add(item.id);
          });
          articlesSnapshotInitializedRef.current = true;
        } else {
          const freshPublished = fsList.filter(
            (item) =>
              item.published !== false &&
              (!item.scheduledDate || item.scheduledDate === todayDateKey) &&
              !notifiedArticleIdsRef.current.has(item.id),
          );
          if (freshPublished.length > 0) {
            freshPublished.forEach((item) => notifiedArticleIdsRef.current.add(item.id));
            const latest = freshPublished[0];
            showToast(`New article published: ${latest.title}`);
            if (
              notificationsEnabledRef.current &&
              typeof window !== 'undefined' &&
              'Notification' in window &&
              Notification.permission === 'granted'
            ) {
              try {
                new Notification('Spiritual Reflections · New Article', {
                  body: latest.title,
                });
              } catch {
                // Ignore browser notification restrictions
              }
            }
          }
        }

        setArticles((prev) => {
          const merged = new Map<string, ArticleItem>();
          prev.forEach((item) => merged.set(item.id, item));
          fsList.forEach((item) => {
            const existing = merged.get(item.id);
            merged.set(
              item.id,
              existing
                ? {
                    ...existing,
                    ...item,
                    comments: existing.comments,
                    likedByClientIds: existing.likedByClientIds,
                    source: existing.source === 'vault' || existing.source === 'both' ? 'both' : 'firestore',
                  }
                : item,
            );
          });
          return Array.from(merged.values()).sort((a, b) =>
            (b.createdAt || '').localeCompare(a.createdAt || ''),
          );
        });
      },
      () => {
        // Non-blocking: keep existing articles if live listener cannot connect
      },
    );

    return () => unsubscribe();
  }, [isFirebaseAdmin, showToast, todayDateKey]);

  useEffect(() => {
    if (windows.articles.isOpen && !windows.articles.isMinimized && unreadArticlesCount > 0) {
      markPublishedArticlesSeen();
    }
  }, [windows.articles.isOpen, windows.articles.isMinimized, unreadArticlesCount, markPublishedArticlesSeen]);

  const liturgy = useMemo(
    () => (preferences.language === 'en' ? baseLiturgy : translatedLiturgy || baseLiturgy),
    [baseLiturgy, translatedLiturgy, preferences.language],
  );
  const t = getTranslations(preferences.language);
  const ui = useMemo(() => getUiText(preferences.language), [preferences.language]);
  const minimizedWindows = (Object.values(windows) as FloatingWindowState[]).filter(
    (w) => w.isOpen && w.isMinimized,
  );

  const openBibleAtRef = (ref: string) => {
    setBibleJumpRef(ref);
    openWindow('bible');
  };

  const activeBackdropUrl = resolveBackgroundImageUrl(
    preferences.backgroundTheme,
    preferences.customBackgroundUrl,
  );
  const darkImageOpacity = Math.min(0.75, Math.max(0.15, preferences.backgroundOpacity ?? 0.75));
  const lightImageOpacity = Math.min(0.45, Math.max(0.08, darkImageOpacity * 0.52));

  return (
    <div
      style={{ backgroundColor: 'var(--canvas-bg)' }}
      className="h-[100dvh] relative overflow-hidden flex flex-col bg-slate-50 dark:bg-[#050811] text-slate-900 dark:text-slate-100 transition-colors duration-300"
    >
      {/* Ambient Outer Canvas Backdrop (clearly separates the stationary glass outer panel from the canvas) */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute inset-0 transition-colors duration-300"
          style={{
            background:
              'radial-gradient(ellipse 85% 60% at 50% 0%, rgba(var(--accent-rgb), 0.22) 0%, transparent 68%), radial-gradient(ellipse 70% 55% at 15% 100%, rgba(var(--accent-soft-rgb), 0.16) 0%, transparent 65%), radial-gradient(ellipse 65% 50% at 90% 85%, rgba(var(--accent-rgb), 0.12) 0%, transparent 65%)',
          }}
        />
      </div>

      {/* Stationary Outer Glass Shell (does not scroll; everything scrolls smoothly within) */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full flex-1 min-h-0 px-2 sm:px-3.5 lg:px-4 pt-3 sm:pt-3.5 pb-1.5 sm:pb-2 flex flex-col">
        <main className="main-home-window relative flex-1 min-h-0 flex flex-col rounded-[26px] sm:rounded-[30px] px-2.5 sm:px-3 lg:px-3.5 pt-2.5 sm:pt-3 pb-2 sm:pb-2.5">
          {/* Fixed Theme & Sacred Background Image Inside Outer Glass Shell */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0"
          >
            {activeBackdropUrl && (
              <img
                src={activeBackdropUrl}
                alt=""
                referrerPolicy="no-referrer"
                style={{
                  opacity: preferences.theme === 'dark' ? darkImageOpacity * 0.85 : lightImageOpacity * 0.9,
                }}
                className="w-full h-full object-cover transition-opacity duration-500"
              />
            )}
            <div
              className="absolute inset-0 transition-colors duration-300"
              style={{
                background:
                  preferences.theme === 'dark'
                    ? 'linear-gradient(160deg, rgba(var(--accent-rgb), 0.1) 0%, rgba(12, 18, 32, 0.44) 52%, rgba(var(--accent-deep-rgb), 0.16) 100%)'
                    : 'linear-gradient(160deg, rgba(var(--accent-soft-rgb), 0.18) 0%, rgba(255, 255, 255, 0.28) 52%, rgba(var(--accent-rgb), 0.12) 100%)',
              }}
            />
            <div
              className="absolute -top-36 left-1/2 -translate-x-1/2 w-[860px] h-[500px] rounded-full blur-[125px] opacity-20"
              style={{
                background:
                  'radial-gradient(circle, rgba(var(--accent-rgb), 0.48) 0%, transparent 70%)',
              }}
            />
          </div>

          {/* A. TOP HEADER (Pinned inside the stationary glass outer panel) */}
          <header className="shrink-0 relative z-30 mb-2 sm:mb-2.5 glass-surface rounded-2xl px-3 sm:px-6 py-2 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2 lg:gap-4 shadow-lg">
          {/* Right-side gradient-fading background photo (clipped inside panel only; never clips dropdowns or shifts layout) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0"
          >
            {/* Soft ambient color/blur wash extending leftward so there is no hard edge */}
            <div
              className="absolute inset-y-0 right-0 w-[56%] sm:w-[42%] md:w-[36%] lg:w-[32%]"
              style={{
                WebkitMaskImage:
                  'linear-gradient(to left, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.42) 52%, rgba(0,0,0,0) 100%)',
                maskImage:
                  'linear-gradient(to left, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.42) 52%, rgba(0,0,0,0) 100%)',
              }}
            >
              <img
                src={branding.headerBgDataUrl || DEFAULT_HEADER_BG_PHOTO}
                alt=""
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover blur-[10px] scale-110 select-none transition-opacity duration-[3200ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
                  headerBgIndex === 0 ? 'opacity-70' : 'opacity-0'
                }`}
                style={{
                  objectPosition: `center ${branding.headerBgOffsetY ?? 38}%`,
                }}
              />
              <img
                src={DEFAULT_HEADER_BG_PHOTO_ALT}
                alt=""
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover blur-[10px] scale-110 select-none transition-opacity duration-[3200ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
                  headerBgIndex === 1 ? 'opacity-60' : 'opacity-0'
                }`}
                style={{
                  objectPosition: '42% 45%',
                }}
              />
            </div>

            {/* First portrait flush right, clear on the right and fading gently on its left edge */}
            <img
              src={branding.headerBgDataUrl || DEFAULT_HEADER_BG_PHOTO}
              alt=""
              referrerPolicy="no-referrer"
              className={`absolute inset-y-0 right-0 h-full w-auto max-w-[42%] object-contain object-right select-none transition-opacity duration-[3200ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
                headerBgIndex === 0 ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                WebkitMaskImage:
                  'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)',
                maskImage:
                  'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)',
              }}
            />

            {/* Second monochrome portrait (attached), zoomed out cleanly to full height with only the right black strip cropped off */}
            <div
              className={`absolute inset-y-0 right-0 h-full aspect-[1.54/1] max-w-[48%] overflow-hidden transition-opacity duration-[3200ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
                headerBgIndex === 1 ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                WebkitMaskImage:
                  'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 68%, rgba(0,0,0,0) 100%)',
                maskImage:
                  'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 68%, rgba(0,0,0,0) 100%)',
              }}
            >
              <img
                src={DEFAULT_HEADER_BG_PHOTO_ALT}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-y-0 left-0 h-full w-[112.6%] max-w-none object-cover object-left select-none"
              />
            </div>
          </div>

          {/* Logo + Brand */}
          <div className="relative z-10 flex items-center gap-2 sm:gap-3.5 min-w-0">
            <button
              type="button"
              onClick={closeAllWindows}
              aria-label="Home — close all open windows"
              title="Home — close all open windows"
              className="rounded-full shrink-0 cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <LogoEmblem
                branding={branding}
                size="header"
                title="Home — Brothers of Charity — Deus Caritas Est"
              />
            </button>
            <div className="flex flex-col justify-center min-w-0">
              <span className="font-arial text-[15px] sm:text-[20px] font-bold uppercase tracking-[0.04em] sm:tracking-[0.06em] text-slate-900 dark:text-amber-50 truncate leading-none">
                Bro. René Stockman
              </span>
              <span className="text-[12.5px] sm:text-[15px] font-semibold tracking-[0.04em] sm:tracking-[0.08em] accent-text mt-0.5 leading-tight truncate">
                {normalizeBrandName(branding.brandName)}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.05em] text-slate-600 dark:text-slate-300 mt-0.5 leading-tight truncate">
                Brothers of Charity
              </span>
            </div>
          </div>

          {/* Settings / Bible / Profile / Language / Three-Dots Menu */}
          <div className="relative z-10 flex items-center justify-end gap-1.5 pt-1.5 border-t border-slate-900/10 dark:border-white/10 lg:pt-0 lg:border-t-0 lg:mr-[104px] shrink-0">
            <button
              type="button"
              onClick={() => openWindow('bible')}
              className="btn-header-ios-glass h-7 lg:h-9 px-2 lg:px-3 rounded-lg lg:rounded-xl text-[11px] lg:text-xs font-semibold flex items-center gap-1 lg:gap-1.5 cursor-pointer whitespace-nowrap"
              title={t.sections.bibleLibrary}
            >
              <BookOpen className="w-3 h-3 lg:w-3.5 lg:h-3.5 accent-text" />
              <span className="hidden sm:inline">{t.header.bible}</span>
            </button>
            <button
              type="button"
              onClick={() => openAdminAt('daily')}
              className="btn-header-ios-glass h-7 lg:h-9 px-2 lg:px-3 rounded-lg lg:rounded-xl text-[11px] lg:text-xs font-semibold flex items-center gap-1 lg:gap-1.5 cursor-pointer whitespace-nowrap"
              title="Administrator Control Panel"
            >
              <Shield className="w-3 h-3 lg:w-3.5 lg:h-3.5 accent-text" />
              <span className="hidden md:inline">{t.header.admin}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (firebaseUser) {
                  if (!firebaseUser.emailVerified) {
                    openAuthWindow();
                  } else {
                    openSettingsAt('all');
                  }
                } else {
                  openAuthWindow();
                }
              }}
              className="btn-header-ios-glass h-7 lg:h-9 px-2 lg:px-3 rounded-lg lg:rounded-xl text-[11px] lg:text-xs font-semibold flex items-center gap-1 lg:gap-1.5 cursor-pointer whitespace-nowrap"
              title={firebaseUser ? firebaseUser.email || t.header.profile : t.header.signIn}
            >
              {firebaseUser ? (
                <>
                  {firebaseUser.photoURL ? (
                    <img
                      src={firebaseUser.photoURL}
                      alt={firebaseUser.displayName || 'User'}
                      referrerPolicy="no-referrer"
                      className="w-3.5 h-3.5 lg:w-4 lg:h-4 rounded-full object-cover border border-[rgba(var(--accent-rgb),0.45)] shrink-0"
                    />
                  ) : (
                    <UserIcon className="w-3 h-3 lg:w-3.5 lg:h-3.5 accent-text shrink-0" />
                  )}
                  <span className="hidden sm:inline max-w-[90px] truncate">
                    {firebaseUser.displayName?.split(' ')[0] || firebaseUser.email?.split('@')[0] || t.header.profile}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3 h-3 lg:w-3.5 lg:h-3.5 accent-text shrink-0" />
                  <span>{t.header.signIn}</span>
                </>
              )}
            </button>

            {/* Top-Right Language Selector */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  setLangMenuOpen((prev) => !prev);
                }}
                aria-label={t.header.languageMenuTitle}
                aria-haspopup="menu"
                aria-expanded={langMenuOpen}
                title={t.header.languageMenuTitle}
                className={`h-7 lg:h-9 px-2 lg:px-3 rounded-lg lg:rounded-xl text-[11px] lg:text-xs font-semibold flex items-center gap-1 lg:gap-1.5 cursor-pointer whitespace-nowrap ${
                  langMenuOpen ? 'btn-header-ios-glass-active' : 'btn-header-ios-glass'
                }`}
              >
                <LanguageFlag code={preferences.language} className="w-3.5 h-2.5 lg:w-4 lg:h-3" />
                <span className="hidden sm:inline">{ui.headerExtras.languageButton}</span>
                <ChevronDown
                  className={`w-2.5 h-2.5 lg:w-3 lg:h-3 opacity-70 shrink-0 transition-transform duration-150 ${
                    langMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {langMenuOpen && (
                <div
                  role="menu"
                  aria-label={t.header.languageMenuTitle}
                  className="glass-dropdown-menu triest-menu-popover absolute right-0 mt-2 w-60 rounded-2xl p-1.5 z-50"
                >
                  <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600 dark:text-slate-300 border-b border-slate-900/10 dark:border-white/15 mb-1">
                    {t.header.languageMenuTitle}
                  </div>
                  {LANGUAGE_OPTIONS.map((lang) => {
                    const selected = preferences.language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          handleUpdatePreferences({ language: lang.code });
                          setLangMenuOpen(false);
                          showToast(`${lang.flag} ${lang.englishName} (${lang.nativeName})`);
                        }}
                        className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected
                            ? 'btn-theme-active font-semibold'
                            : 'text-slate-800 dark:text-slate-100 hover:bg-white/45 dark:hover:bg-white/[0.1]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <LanguageFlag code={lang.code} className="w-5 h-3.5" />
                          <span className="truncate">
                            {lang.englishName}
                            {lang.nativeName !== lang.englishName ? ` · ${lang.nativeName}` : ''}
                          </span>
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 accent-text shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Upper-Right Corner Three-Dots (More Options) Menu */}
            <div ref={moreMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setLangMenuOpen(false);
                  setMoreMenuOpen((prev) => !prev);
                }}
                aria-label={ui.headerExtras.moreOptions}
                aria-haspopup="menu"
                aria-expanded={moreMenuOpen}
                title={ui.headerExtras.sanctuaryMenu}
                className={`h-7 w-7 lg:h-9 lg:w-9 rounded-lg lg:rounded-xl flex items-center justify-center cursor-pointer ${
                  moreMenuOpen ? 'btn-header-ios-glass-active' : 'btn-header-ios-glass'
                }`}
              >
                <MoreVertical className="w-3.5 h-3.5 lg:w-4 lg:h-4 accent-text" />
              </button>

              {moreMenuOpen && (
                <div
                  role="menu"
                  aria-label={ui.headerExtras.sanctuaryMenu}
                  className="glass-dropdown-menu triest-menu-popover absolute right-0 mt-2 w-72 max-h-[76vh] overflow-y-auto rounded-2xl p-1.5 z-50"
                >
                  <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600 dark:text-slate-300 border-b border-slate-900/10 dark:border-white/15 mb-1">
                    {ui.headerExtras.sanctuaryMenu}
                  </div>
                  {[
                    {
                      label: ui.menu.shares.label,
                      sub: ui.menu.shares.sub,
                      icon: <Share2 className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openWindow('share'),
                    },
                    {
                      label: ui.menu.download.label,
                      sub: ui.menu.download.sub,
                      icon: <Download className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openWindow('download'),
                    },
                    {
                      label: ui.menu.gallery.label,
                      sub: ui.menu.gallery.sub,
                      icon: <ImageIcon className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openWindow('gallery'),
                    },
                    {
                      label: ui.menu.theme.label,
                      sub: ui.menu.theme.sub,
                      icon: <Palette className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openSettingsAt('theme'),
                    },
                    {
                      label: ui.menu.clockStyle.label,
                      sub: ui.menu.clockStyle.sub,
                      icon: <Clock className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openSettingsAt('clock'),
                    },
                    {
                      label: ui.menu.dateStyle.label,
                      sub: ui.menu.dateStyle.sub,
                      icon: <Calendar className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openSettingsAt('date'),
                    },
                    {
                      label: ui.windowTitles.rosary,
                      sub: t.dock.rosary,
                      icon: <Compass className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openWindow('rosary'),
                    },
                    {
                      label: ui.windowTitles.novena,
                      sub: t.dock.novena,
                      icon: <Flame className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openWindow('novena'),
                    },
                    {
                      label: ui.menu.prayers.label,
                      sub: ui.menu.prayers.sub,
                      icon: <HandHeart className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => {
                        setPrayersInitialTab('all');
                        openWindow('prayers');
                      },
                    },
                    {
                      label: ui.menu.commonPrayers.label,
                      sub: ui.menu.commonPrayers.sub,
                      icon: <Sparkles className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => {
                        setPrayersInitialTab('common');
                        openWindow('prayers');
                      },
                    },
                    {
                      label: ui.menu.changeFont.label,
                      sub: ui.menu.changeFont.sub,
                      icon: <Type className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openSettingsAt('font'),
                    },
                    {
                      label: ui.menu.articleFont.label,
                      sub: ui.menu.articleFont.sub,
                      icon: <Feather className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openSettingsAt('articleFont'),
                    },
                    {
                      label: ui.menu.articleLanguages.label,
                      sub: ui.menu.articleLanguages.sub,
                      icon: <Globe className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openSettingsAt('articleLanguage'),
                    },
                    {
                      label: ui.menu.stockman.label,
                      sub: ui.menu.stockman.sub,
                      icon: <UserIcon className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openWindow('stockman'),
                    },
                    {
                      label: ui.menu.triest.label,
                      sub: ui.menu.triest.sub,
                      icon: <Feather className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openWindow('triest'),
                    },
                    {
                      label: ui.menu.brothers.label,
                      sub: ui.menu.brothers.sub,
                      icon: <Building2 className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openWindow('brothers'),
                    },
                    {
                      label: ui.menu.soundMode.label,
                      sub: ui.menu.soundMode.sub,
                      icon: <Volume2 className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openSettingsAt('sound'),
                    },
                    {
                      label: ui.menu.bibleVersion.label,
                      sub: ui.menu.bibleVersion.sub,
                      icon: <BookOpen className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openSettingsAt('bible'),
                    },
                    {
                      label: ui.menu.magazine.label,
                      sub: ui.menu.magazine.sub,
                      icon: <Newspaper className="w-3.5 h-3.5 accent-text shrink-0" />,
                      onClick: () => openWindow('magazine'),
                    },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        item.onClick();
                      }}
                      className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 text-slate-800 dark:text-slate-100 hover:bg-white/45 dark:hover:bg-white/[0.1] transition-all cursor-pointer group"
                    >
                      <span className="w-7 h-7 rounded-lg btn-theme-glass flex items-center justify-center shrink-0">
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold leading-tight truncate">
                          {item.label}
                        </span>
                        <span className="block text-[10px] text-slate-600 dark:text-slate-300/85 truncate mt-0.5">
                          {item.sub}
                        </span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-80 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Inner Content Area inside the Stationary Outer Glass Panel */}
        <div
          ref={homeScrollRef}
          onScroll={updateScrollFade}
          data-fade-top={scrollFade.top ? 'true' : 'false'}
          data-fade-bottom={scrollFade.bottom ? 'true' : 'false'}
          className="outer-panel-scroll relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain space-y-2.5 sm:space-y-3 rounded-[18px] sm:rounded-[22px] pr-1 pt-0.5 pb-2.5"
        >

        {/* B & C. HERO: MINIMIZED DAILY DATE + ANALOG CLOCK BESIDE FR. TRIEST DAILY WORDS */}
        {(() => {
          const hasTriestEntry = Boolean(getFrTriestEntryForDate(selectedDateKey));
          return (
            <div className="relative z-20 flex flex-col lg:flex-row items-stretch gap-2.5 sm:gap-3">
              <section
                className={`flex-1 min-w-0 glass-surface rounded-3xl ${
                  hasTriestEntry ? 'p-5 sm:p-6' : 'p-6 sm:p-8 lg:p-10'
                } flex flex-col justify-center`}
              >
                <div
                  className={`flex flex-col md:flex-row items-center md:items-stretch justify-between ${
                    hasTriestEntry ? 'gap-5 sm:gap-6' : 'gap-8'
                  }`}
                >
                  {/* Left: Dominant Daily Date (User-Selectable Style) */}
                  <HeroDateDisplay
                    dateStyle={preferences.dateStyle || 'horology'}
                    language={preferences.language}
                    translatingLiturgy={translatingLiturgy}
                    selectedDateKey={selectedDateKey}
                    todayDateKey={todayDateKey}
                    liturgy={liturgy}
                    dailyQuote={branding.dailyQuote}
                    compact={hasTriestEntry}
                    onReturnToToday={() => setSelectedDateKey(todayDateKey)}
                    onChangeDateStyle={(dateStyle) => handleUpdatePreferences({ dateStyle })}
                  />

                  {/* Right: Real Analog Clock + Home Clock Window Trigger */}
                  <div
                    className={`shrink-0 flex flex-col items-center justify-center md:border-l border-slate-900/10 dark:border-white/10 ${
                      hasTriestEntry
                        ? 'gap-2.5 md:pl-5 sm:max-w-[205px]'
                        : 'gap-3 md:pl-8'
                    }`}
                  >
                    <div
                      onClick={() => openWindow('home')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openWindow('home');
                        }
                      }}
                      title={t.hero.homeClockWindow}
                      className="cursor-pointer rounded-2xl p-1 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
                    >
                      <AnalogClock
                        preferences={preferences}
                        size={hasTriestEntry ? 'sm' : 'md'}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openWindow('home')}
                        className={`btn-theme-glass rounded-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          hasTriestEntry ? 'h-7 px-2.5 text-[10.5px]' : 'h-8 px-3 text-[11px]'
                        }`}
                      >
                        <Clock3 className="w-3 h-3 accent-text shrink-0" /> {t.hero.homeClockWindow}
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {hasTriestEntry && (
                <div className="relative lg:w-[340px] xl:w-[380px] lg:shrink-0">
                  <div className="lg:absolute lg:inset-0 flex flex-col">
                    <FrTriestDailyPanel
                      dateKey={selectedDateKey}
                      language={preferences.language}
                      matchSiblingHeight
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* DAILY FR. TRIEST QUOTES PANEL (Dedicated clean panel right before Daily Reading) */}
        {(branding.dailyQuote === undefined ? DEFAULT_DAILY_QUOTE : branding.dailyQuote.trim()) && (
          <section
            aria-label="Daily quote of Father Triest"
            className="relative glass-surface rounded-xl pr-4 sm:pr-5 py-2 min-h-[52px] sm:min-h-[58px] flex items-center overflow-hidden min-w-0"
          >
            {/* Clear gradient-faded Fr. Triest portrait on the left (clipped strictly to panel, non-blocking) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0"
            >
              {/* Subtle soft feather behind the portrait edge so there is no hard cut (minimal blur) */}
              <div
                className="absolute inset-y-0 left-0 w-[112px] sm:w-[136px]"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to right, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.3) 62%, rgba(0,0,0,0) 100%)',
                  maskImage:
                    'linear-gradient(to right, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.3) 62%, rgba(0,0,0,0) 100%)',
                }}
              >
                <img
                  src={DEFAULT_FR_TRIEST_PHOTO}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[50%_24%] blur-[3px] scale-105 opacity-[0.45] dark:opacity-[0.48] select-none"
                />
              </div>

              {/* Crisp, clear Fr. Triest portrait flush left, fading gracefully rightward into the quote bar */}
              <div
                className="absolute inset-y-0 left-0 w-[68px] sm:w-[82px]"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 100%)',
                  maskImage:
                    'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 100%)',
                }}
              >
                <img
                  src={DEFAULT_FR_TRIEST_PHOTO}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[50%_24%] opacity-100 select-none"
                />
              </div>
            </div>

            <div className="marquee-container relative z-10 flex-1 min-w-0 ml-[66px] sm:ml-[80px] overflow-hidden">
              <div className="marquee-track-rtl text-lg sm:text-[23px] font-medium leading-snug font-display italic tracking-wide text-slate-900 dark:text-amber-50">
                <span>
                  {branding.dailyQuote === undefined
                    ? DEFAULT_DAILY_QUOTE
                    : branding.dailyQuote.trim()}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* D. DAILY READING & E. DAILY REFLECTION (Side-by-side on desktop) */}
        <div className="space-y-2.5 sm:space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-3 items-stretch">
            <section
              id="daily-reading-panel"
              className="scroll-mt-1 glass-surface rounded-3xl px-4 sm:px-5 pt-3.5 sm:pt-4 pb-4 sm:pb-5 flex flex-col h-[480px] sm:h-[520px] min-h-[380px] min-w-0 overflow-hidden"
            >
            <div className="shrink-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/10 pb-2">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                <h2 className="font-liturgical text-sm sm:text-[15px] font-semibold uppercase tracking-[0.14em] leading-none text-slate-900 dark:text-amber-50 whitespace-nowrap">
                  {t.sections.dailyReading}
                </h2>
                <span aria-hidden="true" className="hidden sm:inline text-[11px] opacity-40">·</span>
                <p className="font-scripture italic text-xs text-slate-600 dark:text-slate-300 truncate leading-tight">
                  {liturgy?.liturgicalRank} · {t.sections.bibleSubtitle}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {liturgy && (
                  <button
                    type="button"
                    onClick={() => {
                      if (readingSpeaking) {
                        stopSacredSpeech();
                        setReadingSpeaking(false);
                        return;
                      }
                      const segments = [
                        liturgy.firstReadingRef
                          ? `${t.sections.firstReading}. ${liturgy.firstReadingRef}. ${liturgy.firstReadingText}`
                          : '',
                        liturgy.psalmRef
                          ? `${t.sections.psalm}. ${liturgy.psalmRef}. ${liturgy.psalmResponse}. ${liturgy.psalmText}`
                          : '',
                        liturgy.secondReadingRef && liturgy.secondReadingText
                          ? `${t.sections.secondReading}. ${liturgy.secondReadingRef}. ${liturgy.secondReadingText}`
                          : '',
                        liturgy.gospelRef
                          ? `${t.sections.gospel}. ${liturgy.gospelRef}. ${liturgy.gospelText}`
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' ');
                      setReadingSpeaking(true);
                      const started = speakSacredText(
                        segments,
                        preferences.language,
                        preferences.soundMode || 'all',
                        () => setReadingSpeaking(false),
                        {
                          style:
                            'Warm, reverent, dignified human Scripture lector proclaiming the Daily Mass readings calmly and clearly with natural breathing and unhurried pauses.',
                        },
                      );
                      if (!started) setReadingSpeaking(false);
                    }}
                    title={
                      readingSpeaking
                        ? 'Stop Daily Reading narration'
                        : 'Listen to Daily Readings in human voice'
                    }
                    className={`${
                      readingSpeaking ? 'btn-theme-active' : 'btn-theme-glass'
                    } h-7 px-2.5 rounded-lg text-[11px] font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1 cursor-pointer whitespace-nowrap`}
                  >
                    {readingSpeaking ? (
                      <>
                        <Square className="w-3 h-3 fill-current" /> Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3 h-3 accent-text" /> Listen
                      </>
                    )}
                  </button>
                )}
                {(isFirebaseAdmin || adminToken) && (
                  <button
                    type="button"
                    onClick={() => openWindow('admin')}
                    className="btn-theme-primary h-7 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Edit3 className="w-3 h-3" /> {ui.headerExtras.edit}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openBibleAtRef(liturgy?.gospelRef || 'John 1')}
                  className="btn-theme-glass h-7 px-2.5 rounded-lg text-[11px] font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3 h-3 accent-text" /> {t.sections.bibleLibrary}
                </button>
              </div>
            </div>

            {preferences.language !== 'en' && liturgyTranslateError && !translatingLiturgy && (
              <div className="shrink-0 mt-3 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-200">
                <span>{ui.headerExtras.translationFailed}</span>
                <button
                  type="button"
                  onClick={() => setLiturgyRetryTick((n) => n + 1)}
                  className="btn-theme-primary h-7 px-3 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  {ui.headerExtras.retryTranslation}
                </button>
              </div>
            )}

            <div className="flex-1 min-h-0 overflow-y-auto pt-3 pr-2">
              {loadingLiturgy || !liturgy ? (
                <div className="space-y-3 py-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-4 rounded bg-slate-200/60 dark:bg-white/[0.05] animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-6 pb-2">
                  {/* First Reading */}
                  <article className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-liturgical text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] accent-text">
                        {t.sections.firstReading} · {liturgy.firstReadingRef}
                      </h3>
                      <button
                        type="button"
                        onClick={() => openBibleAtRef(liturgy.firstReadingRef)}
                        className="text-[11px] text-slate-500 hover:text-amber-300 flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                      >
                        {t.sections.readChapter} <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                    <ScripturePassage text={liturgy.firstReadingText} variant="prose" />
                  </article>

                  {/* Responsorial Psalm */}
                  <article className="space-y-2.5 pt-4 border-t border-slate-900/10 dark:border-white/10">
                    <h3 className="font-liturgical text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] accent-text">
                      {t.sections.psalm} · {liturgy.psalmRef}
                    </h3>
                    {liturgy.psalmResponse && (
                      <p className="font-psalm text-[15px] sm:text-[15.5px] font-bold text-slate-900 dark:text-amber-100 leading-relaxed">
                        <span className="font-liturgical font-bold text-[11px] tracking-wider text-rose-700 dark:text-rose-400 mr-2">
                          ℟.
                        </span>
                        {liturgy.psalmResponse}
                      </p>
                    )}
                    <ScripturePassage text={liturgy.psalmText} variant="psalm" />
                  </article>

                  {/* Second Reading (when applicable) */}
                  {liturgy.secondReadingRef && liturgy.secondReadingText && (
                    <article className="space-y-2.5 pt-4 border-t border-slate-900/10 dark:border-white/10">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-liturgical text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] accent-text">
                          {t.sections.secondReading} · {liturgy.secondReadingRef}
                        </h3>
                        <button
                          type="button"
                          onClick={() => openBibleAtRef(liturgy.secondReadingRef)}
                          className="text-[11px] text-slate-500 hover:text-amber-300 flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                        >
                          {t.sections.readChapter} <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                      <ScripturePassage text={liturgy.secondReadingText} variant="prose" />
                    </article>
                  )}

                  {/* Gospel */}
                  <article className="space-y-2.5 pt-4 border-t border-slate-900/10 dark:border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-liturgical text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] accent-text">
                        {t.sections.gospel} · {liturgy.gospelRef}
                      </h3>
                      <button
                        type="button"
                        onClick={() => openBibleAtRef(liturgy.gospelRef)}
                        className="text-[11px] text-slate-500 hover:text-amber-300 flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                      >
                        {t.sections.readChapter} <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                    <ScripturePassage text={liturgy.gospelText} variant="gospel" />
                  </article>
                </div>
              )}
            </div>
          </section>

            {/* E. DAILY REFLECTION */}
            <section className="glass-surface rounded-3xl px-4 sm:px-5 pt-3.5 sm:pt-4 pb-4 sm:pb-5 flex flex-col h-[440px] sm:h-[460px] lg:h-[520px] min-h-[380px] min-w-0 overflow-hidden">
              <div className="shrink-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/10 pb-2">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                  <h2 className="font-liturgical text-sm sm:text-[15px] font-semibold uppercase tracking-[0.14em] leading-none text-slate-900 dark:text-amber-50 whitespace-nowrap">
                    {t.sections.dailyReflection}
                  </h2>
                  <span aria-hidden="true" className="hidden sm:inline text-[11px] opacity-40">·</span>
                  <p className="font-scripture italic text-xs text-slate-500 dark:text-slate-400 truncate leading-tight">
                    {t.sections.spiritualitySubtitle}
                  </p>
                </div>
                {(isFirebaseAdmin || adminToken) && (
                  <button
                    type="button"
                    onClick={() => openWindow('admin')}
                    className="btn-theme-primary h-7 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Edit3 className="w-3 h-3" /> {ui.headerExtras.edit}
                  </button>
                )}
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto pt-3 pr-2">
                {liturgy && (
                  <div className="space-y-3.5 pb-2">
                    <h3 className="font-display text-xl sm:text-[22px] font-semibold text-slate-900 dark:text-amber-100 leading-snug">
                      {liturgy.reflectionTitle}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                      {liturgy.reflectionBody}
                    </p>

                    <div className="rounded-2xl theme-accent-surface p-4 space-y-1">
                      <div className="text-xs font-semibold uppercase tracking-wider accent-text">
                        {t.sections.lesson}
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        {liturgy.practicalLesson}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t.sections.prayer}
                      </div>
                      <p className="font-display text-lg italic text-slate-800 dark:text-amber-50 leading-relaxed">
                        {liturgy.shortPrayer}
                      </p>
                    </div>

                    <p className="text-xs font-medium text-amber-800 dark:text-amber-200/90 pt-2 border-t border-slate-900/10 dark:border-white/10">
                      {liturgy.closingMessage}
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Quick Personal Prayer Intentions Card */}
          <div className="glass-surface rounded-3xl p-5 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2 text-slate-700 dark:text-amber-100">
                <HeartHandshake className="w-4 h-4 accent-text" /> {t.sections.intentionsTitle}
              </h3>
              <form onSubmit={handleAddIntention} className="flex gap-2">
                <input
                  type="text"
                  maxLength={140}
                  value={newIntentionTitle}
                  onChange={(e) => setNewIntentionTitle(e.target.value)}
                  placeholder={t.sections.intentionPlaceholder}
                  className="flex-1 h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/75 dark:bg-slate-950/75 text-xs focus:outline-none focus:ring-2 focus:ring-amber-300/40"
                />
                <button
                  type="submit"
                  className="btn-theme-solid h-10 px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {t.sections.save}
                </button>
              </form>
              {intentions.length > 0 && (
                <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                  {intentions.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-xl bg-white/50 dark:bg-white/[0.03] border border-slate-900/10 dark:border-white/10"
                    >
                      <span className="truncate">{item.title}</span>
                      <Sparkles className="w-3 h-3 accent-text shrink-0" />
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>

        {/* 3. REAL MONTHLY CALENDAR BELOW DAILY CONTENT */}
        <section className="glass-surface rounded-3xl px-4 sm:px-5 pt-3.5 sm:pt-4 pb-4 sm:pb-5 space-y-3">
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/10 pb-2">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
              <h2 className="font-liturgical text-sm sm:text-[15px] font-semibold uppercase tracking-[0.14em] leading-none text-slate-900 dark:text-amber-50 whitespace-nowrap">
                {t.sections.calendarTitle}
              </h2>
              <span aria-hidden="true" className="hidden sm:inline text-[11px] opacity-40">·</span>
              <p className="font-scripture italic text-xs text-slate-500 dark:text-slate-400 truncate leading-tight">
                {t.sections.calendarSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWindow('calendar')}
              className="btn-theme-glass h-7 px-2.5 rounded-lg text-[11px] font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <CalendarDays className="w-3 h-3 accent-text" /> {t.sections.openFloatingCalendar}
            </button>
          </div>

          <MonthlyCalendar
            language={preferences.language}
            selectedDateKey={selectedDateKey}
            todayDateKey={todayDateKey}
            weekStartsMonday={preferences.weekStartsMonday}
            officialEvents={officialEvents}
            personalEvents={personalEvents}
            onSelectDate={(dk) => handleSelectDate(dk)}
            onAddPersonalEvent={handleAddPersonalEvent}
            onDeletePersonalEvent={handleDeletePersonalEvent}
          />
        </section>

        {/* Home Footer */}
        <footer className="glass-surface rounded-2xl px-4 py-3 text-center text-xs sm:text-sm">
          <span className="deus-caritas-animated">Deus Caritas Est</span>
        </footer>
          </div>

          {/* Pinned Footer Navigation Dock Inside Outer Glass Shell */}
          <FloatingDock
            embedded
            language={preferences.language}
            windows={windows}
            activeSection={activeSection}
            unreadArticlesCount={unreadArticlesCount}
            onSelectDock={handleDockSelect}
          />
        </main>
      </div>

      {/* Minimized Floating Window Tray */}
      {minimizedWindows.length > 0 && (
        <div className="fixed bottom-[76px] sm:bottom-[82px] left-1/2 -translate-x-1/2 z-40 flex flex-wrap items-center justify-center gap-2 max-w-[92vw]">
          {minimizedWindows.map((mw) => (
            <button
              key={mw.id}
              type="button"
              onClick={() => openWindow(mw.id)}
              className="btn-theme-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {ui.headerExtras.restore} {ui.windowTitles[mw.id] || mw.title}
            </button>
          ))}
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-[90] glass-surface px-4 py-2.5 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-200 border border-emerald-400/40 shadow-lg">
          {toast}
        </div>
      )}

      {/* UNIQUE FLOATING GLASS WINDOW SYSTEM */}
      <FloatingWindow
        win={{ ...windows.home, title: ui.windowTitles.home }}
        isActive={topOpenWindowId === 'home'}
        icon={<Clock3 className="w-4 h-4" />}
        onFocus={() => focusWindow('home')}
        onClose={() => closeWindow('home')}
        onMinimize={() => minimizeWindow('home')}
        onToggleMaximize={() => toggleMaximizeWindow('home')}
        onUpdateGeometry={(patch) => updateWindowGeometry('home', patch)}
      >
        <HomeClockWindow
          preferences={preferences}
          liturgy={liturgy}
          onJumpToReadings={() => {
            minimizeWindow('home');
            document.getElementById('daily-reading-panel')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenRosary={() => openWindow('rosary')}
          onOpenCalendar={() => openWindow('calendar')}
          onOpenThemes={() => openSettingsAt('theme')}
          onShowDashboard={minimizeAllWindows}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.calendar, title: ui.windowTitles.calendar }}
        isActive={topOpenWindowId === 'calendar'}
        icon={<CalendarDays className="w-4 h-4" />}
        onFocus={() => focusWindow('calendar')}
        onClose={() => closeWindow('calendar')}
        onMinimize={() => minimizeWindow('calendar')}
        onToggleMaximize={() => toggleMaximizeWindow('calendar')}
        onUpdateGeometry={(patch) => updateWindowGeometry('calendar', patch)}
      >
        <MonthlyCalendar
          compact
          language={preferences.language}
          selectedDateKey={selectedDateKey}
          todayDateKey={todayDateKey}
          weekStartsMonday={preferences.weekStartsMonday}
          officialEvents={officialEvents}
          personalEvents={personalEvents}
          onSelectDate={(dk) => {
            if (handleSelectDate(dk)) {
              showToast(`Loaded liturgy for ${dk}.`);
            }
          }}
          onAddPersonalEvent={handleAddPersonalEvent}
          onDeletePersonalEvent={handleDeletePersonalEvent}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.triest365, title: ui.windowTitles.triest365 }}
        isActive={topOpenWindowId === 'triest365'}
        icon={
          <span className="block w-7 h-7 rounded-full overflow-hidden border border-[rgba(var(--accent-rgb),0.5)] bg-slate-900 shadow-sm">
            <img
              src={DEFAULT_FR_TRIEST_PHOTO}
              alt="Ven. Fr. Peter Joseph Triest"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_18%] select-none"
            />
          </span>
        }
        onFocus={() => focusWindow('triest365')}
        onClose={() => closeWindow('triest365')}
        onMinimize={() => minimizeWindow('triest365')}
        onToggleMaximize={() => toggleMaximizeWindow('triest365')}
        onUpdateGeometry={(patch) => updateWindowGeometry('triest365', patch)}
      >
        <FrTriest365Window
          dateKey={selectedDateKey}
          todayDateKey={todayDateKey}
          weekStartsMonday={preferences.weekStartsMonday}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.rosary, title: ui.windowTitles.rosary }}
        isActive={topOpenWindowId === 'rosary'}
        icon={<Compass className="w-4 h-4" />}
        onFocus={() => focusWindow('rosary')}
        onClose={() => closeWindow('rosary')}
        onMinimize={() => minimizeWindow('rosary')}
        onToggleMaximize={() => toggleMaximizeWindow('rosary')}
        onUpdateGeometry={(patch) => updateWindowGeometry('rosary', patch)}
      >
        <RosaryCenter
          language={preferences.language}
          initialMystery={rosaryState.mysterySet}
          initialStepIndex={rosaryState.currentStepIndex}
          completedCount={rosaryState.completedCount}
          soundEnabled={preferences.soundEnabled}
          soundMode={preferences.soundMode}
          onSaveProgress={handleSaveRosaryProgress}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.novena, title: ui.windowTitles.novena }}
        isActive={topOpenWindowId === 'novena'}
        icon={<Flame className="w-4 h-4" />}
        onFocus={() => focusWindow('novena')}
        onClose={() => closeWindow('novena')}
        onMinimize={() => minimizeWindow('novena')}
        onToggleMaximize={() => toggleMaximizeWindow('novena')}
        onUpdateGeometry={(patch) => updateWindowGeometry('novena', patch)}
      >
        <NovenaCenter
          language={preferences.language}
          novenas={allNovenas}
          progressMap={novenaProgressMap}
          onSaveProgress={handleSaveNovenaProgress}
          onRestartNovena={handleRestartNovena}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.articles, title: ui.windowTitles.articles }}
        isActive={topOpenWindowId === 'articles'}
        icon={<FileText className="w-4 h-4" />}
        onFocus={() => focusWindow('articles')}
        onClose={() => closeWindow('articles')}
        onMinimize={() => minimizeWindow('articles')}
        onToggleMaximize={() => toggleMaximizeWindow('articles')}
        onUpdateGeometry={(patch) => updateWindowGeometry('articles', patch)}
      >
        <ArticlesCenter
          language={preferences.language}
          articleLanguage={preferences.articleLanguage}
          articles={articlesForSelectedDate}
          activeDateKey={selectedDateKey}
          todayDateKey={todayDateKey}
          commentsByArticle={commentsByArticle}
          likedArticleIds={likedArticleIds}
          firebaseUser={firebaseUser}
          readerClientId={readerClientId}
          isAdmin={isFirebaseAdmin || Boolean(adminToken)}
          onSignInGoogle={async () => {
            openAuthWindow();
          }}
          onOpenAdminArticles={() => openAdminAt('articles')}
          onOpenArticlePrefs={() => openSettingsAt('articleLanguage')}
          onSelectArticle={handleSelectArticle}
          onToggleLike={handleToggleArticleLike}
          onAddComment={handleAddArticleComment}
          onDeleteComment={handleDeleteArticleComment}
          onShareArticle={handleShareArticle}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.bible, title: ui.windowTitles.bible }}
        isActive={topOpenWindowId === 'bible'}
        icon={<BookOpen className="w-4 h-4" />}
        onFocus={() => focusWindow('bible')}
        onClose={() => closeWindow('bible')}
        onMinimize={() => minimizeWindow('bible')}
        onToggleMaximize={() => toggleMaximizeWindow('bible')}
        onUpdateGeometry={(patch) => updateWindowGeometry('bible', patch)}
      >
        <BibleLibrary
          language={preferences.language}
          notes={bibleNotes}
          bibleVersion={preferences.bibleVersion}
          soundMode={preferences.soundMode}
          onChangeBibleVersion={(bibleVersion: BibleVersionId) => handleUpdatePreferences({ bibleVersion })}
          onSaveNote={handleSaveBibleNote}
          onDeleteNote={handleDeleteBibleNote}
          initialReference={bibleJumpRef}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.settings, title: ui.windowTitles.settings }}
        isActive={topOpenWindowId === 'settings'}
        icon={<SettingsIcon className="w-4 h-4" />}
        onFocus={() => focusWindow('settings')}
        onClose={() => closeWindow('settings')}
        onMinimize={() => minimizeWindow('settings')}
        onToggleMaximize={() => toggleMaximizeWindow('settings')}
        onUpdateGeometry={(patch) => updateWindowGeometry('settings', patch)}
      >
        <SettingsWindow
          focusSection={settingsFocusSection}
          preferences={preferences}
          onUpdatePreferences={handleUpdatePreferences}
          firebaseUser={firebaseUser}
          onSignInGoogle={async () => {
            openAuthWindow();
          }}
          onSignOut={logOutFirebase}
          onOpenAdmin={() => openAdminAt('daily')}
          onOpenBible={() => openWindow('bible')}
          onSendTestNotification={() => {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('Spiritual Reflections · Prayer Reminders Active', {
                body: `Morning readings set for ${preferences.morningReminder}.`,
              });
            }
          }}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.prayers, title: ui.windowTitles.prayers }}
        isActive={topOpenWindowId === 'prayers'}
        icon={<HandHeart className="w-4 h-4" />}
        onFocus={() => focusWindow('prayers')}
        onClose={() => closeWindow('prayers')}
        onMinimize={() => minimizeWindow('prayers')}
        onToggleMaximize={() => toggleMaximizeWindow('prayers')}
        onUpdateGeometry={(patch) => updateWindowGeometry('prayers', patch)}
      >
        <PrayersCenter
          initialTab={prayersInitialTab}
          language={preferences.language}
          soundMode={preferences.soundMode}
          customPrayers={prayers}
          isAdmin={isFirebaseAdmin || Boolean(adminToken)}
          onOpenAdminLibrary={() => openAdminAt('library')}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.gallery, title: ui.windowTitles.gallery }}
        isActive={topOpenWindowId === 'gallery'}
        icon={<ImageIcon className="w-4 h-4" />}
        onFocus={() => focusWindow('gallery')}
        onClose={() => closeWindow('gallery')}
        onMinimize={() => minimizeWindow('gallery')}
        onToggleMaximize={() => toggleMaximizeWindow('gallery')}
        onUpdateGeometry={(patch) => updateWindowGeometry('gallery', patch)}
      >
        <GalleryCenter
          language={preferences.language}
          galleryItems={galleryItems}
          preferences={preferences}
          isAdmin={isFirebaseAdmin || Boolean(adminToken)}
          onSetBackground={(imageUrl, title) => {
            handleUpdatePreferences({ backgroundTheme: 'custom', customBackgroundUrl: imageUrl });
            showToast(`"${title}" set as your sanctuary backdrop.`);
          }}
          onOpenAdminGallery={() => openAdminAt('gallery_mag')}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.triest, title: ui.windowTitles.triest }}
        isActive={topOpenWindowId === 'triest'}
        icon={
          <span className="block w-7 h-7 rounded-full overflow-hidden border border-[rgba(var(--accent-rgb),0.5)] bg-slate-900 shadow-sm">
            <img
              src={DEFAULT_FR_TRIEST_PHOTO}
              alt="Ven. Fr. Peter Joseph Triest"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_18%] select-none"
            />
          </span>
        }
        onFocus={() => focusWindow('triest')}
        onClose={() => closeWindow('triest')}
        onMinimize={() => minimizeWindow('triest')}
        onToggleMaximize={() => toggleMaximizeWindow('triest')}
        onUpdateGeometry={(patch) => updateWindowGeometry('triest', patch)}
      >
        <FrTriestWindow
          triestItems={triestItems}
          language={preferences.articleLanguage || preferences.language}
          soundMode={preferences.soundMode}
          isAdmin={isFirebaseAdmin || Boolean(adminToken)}
          onOpenAdminTriest={() => openAdminAt('triest')}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.stockman, title: ui.windowTitles.stockman }}
        isActive={topOpenWindowId === 'stockman'}
        icon={<Users className="w-4 h-4" />}
        onFocus={() => focusWindow('stockman')}
        onClose={() => closeWindow('stockman')}
        onMinimize={() => minimizeWindow('stockman')}
        onToggleMaximize={() => toggleMaximizeWindow('stockman')}
        onUpdateGeometry={(patch) => updateWindowGeometry('stockman', patch)}
      >
        <ReneStockmanWindow
          language={preferences.articleLanguage || preferences.language}
          soundMode={preferences.soundMode}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.books, title: ui.windowTitles.books }}
        isActive={topOpenWindowId === 'books'}
        icon={<Library className="w-4 h-4" />}
        onFocus={() => focusWindow('books')}
        onClose={() => closeWindow('books')}
        onMinimize={() => minimizeWindow('books')}
        onToggleMaximize={() => toggleMaximizeWindow('books')}
        onUpdateGeometry={(patch) => updateWindowGeometry('books', patch)}
      >
        <BooksWindow
          language={preferences.articleLanguage || preferences.language}
          soundMode={preferences.soundMode}
          onOpenStockman={() => openWindow('stockman')}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.brothers, title: ui.windowTitles.brothers }}
        isActive={topOpenWindowId === 'brothers'}
        icon={<Building2 className="w-4 h-4" />}
        onFocus={() => focusWindow('brothers')}
        onClose={() => closeWindow('brothers')}
        onMinimize={() => minimizeWindow('brothers')}
        onToggleMaximize={() => toggleMaximizeWindow('brothers')}
        onUpdateGeometry={(patch) => updateWindowGeometry('brothers', patch)}
      >
        <BrothersOfCharityWindow
          language={preferences.language}
          officialEvents={officialEvents}
          onOpenTriest={() => openWindow('triest')}
          onOpenStockman={() => openWindow('stockman')}
          onOpenCalendar={() => openWindow('calendar')}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.magazine, title: ui.windowTitles.magazine }}
        isActive={topOpenWindowId === 'magazine'}
        icon={<Newspaper className="w-4 h-4" />}
        onFocus={() => focusWindow('magazine')}
        onClose={() => closeWindow('magazine')}
        onMinimize={() => minimizeWindow('magazine')}
        onToggleMaximize={() => toggleMaximizeWindow('magazine')}
        onUpdateGeometry={(patch) => updateWindowGeometry('magazine', patch)}
      >
        <MagazineWindow
          issues={magazineIssues}
          articles={articlesForSelectedDate}
          articleLanguage={preferences.articleLanguage || preferences.language}
          soundMode={preferences.soundMode}
          isAdmin={isFirebaseAdmin || Boolean(adminToken)}
          onOpenArticleInArticles={() => openWindow('articles')}
          onOpenAdminMagazine={() => openAdminAt('gallery_mag')}
          onOpenSettingsArticlePrefs={() => openSettingsAt('articleLanguage')}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.share, title: ui.windowTitles.share }}
        isActive={topOpenWindowId === 'share'}
        icon={<Share2 className="w-4 h-4" />}
        onFocus={() => focusWindow('share')}
        onClose={() => closeWindow('share')}
        onMinimize={() => minimizeWindow('share')}
        onToggleMaximize={() => toggleMaximizeWindow('share')}
        onUpdateGeometry={(patch) => updateWindowGeometry('share', patch)}
      >
        <ShareCenter
          language={preferences.language}
          selectedDateKey={selectedDateKey}
          liturgy={liturgy}
          dailyQuote={branding.dailyQuote}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.download, title: ui.windowTitles.download }}
        isActive={topOpenWindowId === 'download'}
        icon={<Download className="w-4 h-4" />}
        onFocus={() => focusWindow('download')}
        onClose={() => closeWindow('download')}
        onMinimize={() => minimizeWindow('download')}
        onToggleMaximize={() => toggleMaximizeWindow('download')}
        onUpdateGeometry={(patch) => updateWindowGeometry('download', patch)}
      >
        <DownloadCenter
          selectedDateKey={selectedDateKey}
          liturgy={liturgy}
          language={preferences.language}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.admin, title: ui.windowTitles.admin }}
        isActive={topOpenWindowId === 'admin'}
        icon={<Shield className="w-4 h-4" />}
        onFocus={() => focusWindow('admin')}
        onClose={() => closeWindow('admin')}
        onMinimize={() => minimizeWindow('admin')}
        onToggleMaximize={() => toggleMaximizeWindow('admin')}
        onUpdateGeometry={(patch) => updateWindowGeometry('admin', patch)}
      >
        <AdminDashboard
          initialTab={adminInitialTab}
          firebaseUser={firebaseUser}
          isFirebaseAdmin={isFirebaseAdmin}
          onSignInGoogle={async () => {
            openAuthWindow();
          }}
          adminToken={adminToken}
          onSetAdminToken={setAdminToken}
          branding={branding}
          onPreviewBranding={setBranding}
          onSaveBranding={handleSaveBranding}
          selectedDateKey={selectedDateKey}
          currentLiturgy={liturgy}
          onSaveDailyContent={handleSaveDailyContent}
          officialEvents={officialEvents}
          onSaveOfficialEvent={handleSaveOfficialEvent}
          onDeleteOfficialEvent={handleDeleteOfficialEvent}
          customNovenas={customNovenas}
          onSaveCustomNovena={handleSaveCustomNovena}
          onDeleteCustomNovena={handleDeleteCustomNovena}
          prayers={prayers}
          onSavePrayer={handleSavePrayer}
          onDeletePrayer={handleDeletePrayer}
          articles={articles}
          onSaveArticle={handleSaveArticle}
          onDeleteArticle={handleDeleteArticle}
          triestItems={triestItems}
          onSaveTriestItem={handleSaveTriestItem}
          onDeleteTriestItem={handleDeleteTriestItem}
          galleryItems={galleryItems}
          onSaveGalleryItem={handleSaveGalleryItem}
          onDeleteGalleryItem={handleDeleteGalleryItem}
          magazineIssues={magazineIssues}
          onSaveMagazineIssue={handleSaveMagazineIssue}
          onDeleteMagazineIssue={handleDeleteMagazineIssue}
          mediaItems={mediaItems}
          onSaveMediaItem={handleSaveMediaItem}
          onDeleteMediaItem={handleDeleteMediaItem}
          onOpenMediaWindow={() => openWindow('media')}
          registeredUsers={registeredUsers}
          adminAccounts={adminAccounts}
          onGrantAdminRole={handleGrantAdminRole}
          onOpenBible={() => openWindow('bible')}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.auth, title: ui.windowTitles.auth }}
        isActive={topOpenWindowId === 'auth'}
        icon={<LogIn className="w-4 h-4" />}
        onFocus={() => focusWindow('auth')}
        onClose={() => closeWindow('auth')}
        onMinimize={() => minimizeWindow('auth')}
        onToggleMaximize={() => toggleMaximizeWindow('auth')}
        onUpdateGeometry={(patch) => updateWindowGeometry('auth', patch)}
      >
        <AuthWindow
          language={preferences.language}
          firebaseUser={firebaseUser}
          onAuthComplete={(user, opts) => {
            setFirebaseUser(user);
            setAuthRefreshTick((t) => t + 1);
            if (opts?.isNewAccount && !user.emailVerified) {
              showToast(`Account created! Please check ${user.email || 'your inbox'} to verify.`);
            } else {
              showToast(`Welcome, ${user.displayName || user.email || 'Pilgrim'}.`);
              closeWindow('auth');
            }
          }}
          onUserRefreshed={async (refreshed) => {
            await hydrateAuthUser(refreshed);
            setAuthRefreshTick((t) => t + 1);
            if (refreshed?.emailVerified) {
              showToast('Email verified! Cloud synchronization is active.');
            }
          }}
          onSignOut={async () => {
            await logOutFirebase();
            showToast('Signed out.');
          }}
          onClose={() => closeWindow('auth')}
        />
      </FloatingWindow>

      <FloatingWindow
        win={{ ...windows.media, title: ui.windowTitles.media }}
        isActive={topOpenWindowId === 'media'}
        icon={<Clapperboard className="w-4 h-4" />}
        onFocus={() => focusWindow('media')}
        onClose={() => closeWindow('media')}
        onMinimize={() => minimizeWindow('media')}
        onToggleMaximize={() => toggleMaximizeWindow('media')}
        onUpdateGeometry={(patch) => updateWindowGeometry('media', patch)}
      >
        <MediaCenter
          isOpen={windows.media.isOpen && !windows.media.isMinimized}
          firebaseUser={firebaseUser}
          isAdmin={isFirebaseAdmin || Boolean(adminToken)}
          isFirebaseAdmin={isFirebaseAdmin}
          readerClientId={readerClientId}
          vaultMediaItems={mediaItems.filter((item) => item.source === 'vault' || item.source === 'both')}
          onDeleteVaultMedia={handleDeleteMediaItem}
          onOpenAdminMedia={() => openAdminAt('media')}
          onSignInGoogle={async () => {
            openAuthWindow();
          }}
          onToast={showToast}
        />
      </FloatingWindow>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CalenderAppInner />
    </ErrorBoundary>
  );
}
