export type LiturgicalColor = 'green' | 'white' | 'purple' | 'red' | 'rose';
export type AccentTheme =
  | 'champagne'
  | 'silver'
  | 'crimson'
  | 'emerald'
  | 'violet'
  | 'azure'
  | 'rose'
  | 'custom';
export type BackgroundThemeId =
  | 'sanctuary'
  | 'jesus'
  | 'mary'
  | 'cloister'
  | 'minimal'
  | 'custom';
export type ColorThemeId =
  | 'midnight'
  | 'sanctuary_light'
  | 'marian_blue'
  | 'sacred_crimson'
  | 'cloister_emerald'
  | 'advent_violet'
  | 'parchment'
  | 'gaudete_rose'
  | 'custom';
export type AppLanguage = 'en' | 'fr' | 'it' | 'zh' | 'sw' | 'nl' | 'de' | 'es' | 'la';
export type FontScale = 'small' | 'medium' | 'large';
export type FontFamilyChoice = 'jakarta' | 'cormorant' | 'eb_garamond' | 'cardo' | 'cinzel';
export type ClockStyleId = 'cathedral' | 'ivory' | 'obsidian' | 'gold';
export type SoundModeId = 'all' | 'chimes' | 'voice' | 'silent';
export type SacredVoiceId = 'Charon' | 'Kore' | 'Zephyr' | 'Fenrir' | 'Puck';
export type BibleVersionId = 'drb' | 'rsvce' | 'nabre' | 'jb' | 'vulgate';
export type DateDisplayStyle = 'editorial' | 'horology' | 'roman' | 'framed' | 'minimal';
export type WindowId =
  | 'home'
  | 'calendar'
  | 'triest365'
  | 'rosary'
  | 'novena'
  | 'articles'
  | 'bible'
  | 'settings'
  | 'admin'
  | 'prayers'
  | 'gallery'
  | 'triest'
  | 'stockman'
  | 'books'
  | 'brothers'
  | 'magazine'
  | 'share'
  | 'download'
  | 'auth'
  | 'media';

export interface DailyLiturgyPackage {
  dateKey: string;
  season: string;
  weekLabel: string;
  sundayCycle: 'A' | 'B' | 'C';
  weekdayCycle: 'I' | 'II';
  celebrationTitle: string;
  liturgicalRank: 'Solemnity' | 'Feast' | 'Memorial' | 'Sunday' | 'Feria' | string;
  liturgicalColor: LiturgicalColor;
  isSunday: boolean;
  isHolyDay: boolean;
  saintName: string;
  saintBio: string;
  firstReadingRef: string;
  firstReadingText: string;
  psalmRef: string;
  psalmResponse: string;
  psalmText: string;
  secondReadingRef: string;
  secondReadingText: string;
  gospelRef: string;
  gospelText: string;
  reflectionTitle: string;
  reflectionBody: string;
  practicalLesson: string;
  shortPrayer: string;
  closingMessage: string;
  hasAdminOverride?: boolean;
}

export interface MonthCalendarDay {
  dateKey: string;
  day: number;
  weekday: number;
  celebrationTitle: string;
  liturgicalRank: 'Solemnity' | 'Feast' | 'Memorial' | 'Sunday' | 'Feria';
  liturgicalColor: LiturgicalColor;
  isSunday: boolean;
  isHolyDay: boolean;
  saintName: string;
}

export interface BrandingConfig {
  brandName: string;
  logoDataUrl: string;
  logoScale: number;
  logoOffsetX: number;
  logoOffsetY: number;
  logoShape: 'circle' | 'rounded' | 'free';
  accentColor: AccentTheme;
  dailyQuote?: string;
  headerBgDataUrl?: string;
  headerBgOffsetY?: number;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  colorTheme?: ColorThemeId;
  customThemeHex?: string;
  accentColor: AccentTheme;
  customAccentHex?: string;
  backgroundTheme: BackgroundThemeId;
  customBackgroundUrl?: string;
  backgroundOpacity: number;
  dateStyle?: DateDisplayStyle;
  clockStyle?: ClockStyleId;
  language: AppLanguage;
  articleLanguage?: AppLanguage;
  fontSize: FontScale;
  appFont?: FontFamilyChoice;
  articleFont?: FontFamilyChoice;
  soundMode?: SoundModeId;
  voiceName?: SacredVoiceId;
  bibleVersion?: BibleVersionId;
  clock24h: boolean;
  showSeconds: boolean;
  clockNumerals: 'roman' | 'arabic' | 'minimal';
  weekStartsMonday: boolean;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  morningReminder: string;
  eveningReminder: string;
  rosaryReminder: string;
  novenaReminder: string;
  feastReminders: boolean;
}

export interface PersonalEvent {
  id: string;
  dateKey: string;
  title: string;
  notes?: string;
  reminderTime?: string;
}

export interface OfficialEvent {
  id: string;
  dateKey: string;
  title: string;
  description?: string;
  category: 'solemnity' | 'feast' | 'memorial' | 'charity_rome' | 'parish';
  liturgicalColor: LiturgicalColor;
}

export interface NovenaDayItem {
  day: number;
  title: string;
  scriptureRef: string;
  scriptureText: string;
  meditation: string;
  prayer: string;
}

export interface NovenaDefinition {
  id: string;
  title: string;
  patron: string;
  category: string;
  introduction: string;
  openingPrayer: string;
  closingPrayer: string;
  daysCount: number;
  days: NovenaDayItem[];
  isCustom?: boolean;
}

export interface NovenaProgressRecord {
  novenaId: string;
  novenaTitle: string;
  currentDay: number;
  completedDays: number[];
  intention: string;
  reminderTime: string;
  startedAt: string;
  updatedAt: string;
}

export interface PrayerItem {
  id: string;
  title: string;
  category: string;
  text: string;
}

export interface BibleBookMeta {
  id: string;
  drKey: string;
  name: string;
  modernName: string;
  testament: 'OT' | 'NT';
  category: string;
  chaptersCount: number;
  order: number;
}

export interface BibleVerse {
  verse: number;
  text: string;
}

export interface BibleNote {
  id: string;
  kind: 'bookmark' | 'favorite' | 'history';
  book: string;
  chapter: number;
  verse?: number;
  reference: string;
  excerpt?: string;
  createdAt: string;
}

export interface PrayerIntention {
  id: string;
  title: string;
  details: string;
  answered: boolean;
  createdAt: string;
}

export interface ArticleComment {
  id: string;
  articleId: string;
  ownerId: string;
  authorName: string;
  text: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  authorName: string;
  summary: string;
  content: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  published: boolean;
  scheduledDate?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  likedByClientIds?: string[];
  comments?: ArticleComment[];
  source?: 'firestore' | 'vault' | 'both';
}

export interface TriestItem {
  id: string;
  kind: 'writing' | 'biography' | 'prayer';
  title: string;
  subtitle?: string;
  periodOrSource?: string;
  content: string;
  published: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  source?: 'firestore' | 'vault' | 'both' | 'builtin';
}

export interface GalleryItem {
  id: string;
  title: string;
  caption?: string;
  category: string;
  imageUrl: string;
  published: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  source?: 'firestore' | 'vault' | 'both' | 'builtin';
}

export interface MagazineIssue {
  id: string;
  issueNumber: string;
  title: string;
  subtitle?: string;
  themeQuote?: string;
  editorialNote: string;
  leadTitle: string;
  leadAuthor: string;
  leadContent: string;
  coverImageUrl?: string;
  published: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  source?: 'firestore' | 'vault' | 'both' | 'builtin';
}

export interface FloatingWindowState {
  id: WindowId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}
