import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Download,
  Edit3,
  Feather,
  FileText,
  Heart,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Newspaper,
  Palette,
  Plus,
  Quote,
  Share2,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  ArticleItem,
  BrandingConfig,
  DailyLiturgyPackage,
  GalleryItem,
  MagazineIssue,
  NovenaDefinition,
  OfficialEvent,
  PrayerItem,
  TriestItem,
} from '../types/calender';
import { LogoCropper } from './LogoCropper';
import { DEFAULT_DAILY_QUOTE } from './HeroDateDisplay';
import { compressImageFileToDataUrl } from '../data/themePresets';
import {
  compressArticleImage,
  extractArticleImages,
  extractPastedDocumentContent,
  formatImageToken,
  removeImageTokenAtIndex,
  stripImagesForSummary,
} from '../utils/articleMedia';
import { AdminMediaManager, SaveMediaInput } from './AdminMediaManager';
import type { MediaItem } from '../data/mediaData';

export type AdminDashboardTab =
  | 'daily'
  | 'articles'
  | 'triest'
  | 'gallery_mag'
  | 'media'
  | 'branding'
  | 'library'
  | 'calendar'
  | 'users';

interface AdminDashboardProps {
  initialTab?: AdminDashboardTab;
  firebaseUser: User | null;
  isFirebaseAdmin: boolean;
  onSignInGoogle: () => Promise<void>;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  branding: BrandingConfig;
  onPreviewBranding: (b: BrandingConfig) => void;
  onSaveBranding: (b: BrandingConfig) => Promise<void>;
  selectedDateKey: string;
  currentLiturgy: DailyLiturgyPackage | null;
  onSaveDailyContent: (data: DailyLiturgyPackage) => Promise<void>;
  officialEvents: OfficialEvent[];
  onSaveOfficialEvent: (evt: Omit<OfficialEvent, 'id'>) => Promise<void>;
  onDeleteOfficialEvent: (id: string) => Promise<void>;
  customNovenas: NovenaDefinition[];
  onSaveCustomNovena: (nov: NovenaDefinition) => Promise<void>;
  onDeleteCustomNovena: (id: string) => Promise<void>;
  prayers: PrayerItem[];
  onSavePrayer: (p: Omit<PrayerItem, 'id'>) => Promise<void>;
  onDeletePrayer: (id: string) => Promise<void>;
  articles: ArticleItem[];
  onSaveArticle: (
    article: {
      id?: string;
      title: string;
      subtitle: string;
      category: string;
      authorName: string;
      summary: string;
      content: string;
      published: boolean;
      scheduledDate?: string;
    },
  ) => Promise<void>;
  onDeleteArticle: (id: string) => Promise<void>;
  triestItems: TriestItem[];
  onSaveTriestItem: (item: {
    id?: string;
    kind: TriestItem['kind'];
    title: string;
    subtitle: string;
    periodOrSource: string;
    content: string;
    published: boolean;
  }) => Promise<void>;
  onDeleteTriestItem: (id: string) => Promise<void>;
  galleryItems: GalleryItem[];
  onSaveGalleryItem: (item: {
    id?: string;
    title: string;
    caption: string;
    category: string;
    imageUrl: string;
    published: boolean;
  }) => Promise<void>;
  onDeleteGalleryItem: (id: string) => Promise<void>;
  magazineIssues: MagazineIssue[];
  onSaveMagazineIssue: (issue: {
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
  }) => Promise<void>;
  onDeleteMagazineIssue: (id: string) => Promise<void>;
  mediaItems: MediaItem[];
  onSaveMediaItem: (item: SaveMediaInput) => Promise<void>;
  onDeleteMediaItem: (item: MediaItem) => Promise<void>;
  onOpenMediaWindow: () => void;
  registeredUsers: Array<{ uid: string; email: string; displayName: string; role?: string }>;
  adminAccounts: Array<{ uid: string; email: string; displayName: string; role: string }>;
  onGrantAdminRole: (uid: string, email: string, displayName: string, role: 'super_admin' | 'editor') => Promise<void>;
  onOpenBible: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialTab,
  firebaseUser,
  isFirebaseAdmin,
  onSignInGoogle,
  adminToken,
  onSetAdminToken,
  branding,
  onPreviewBranding,
  onSaveBranding,
  selectedDateKey,
  currentLiturgy,
  onSaveDailyContent,
  officialEvents,
  onSaveOfficialEvent,
  onDeleteOfficialEvent,
  customNovenas,
  onSaveCustomNovena,
  onDeleteCustomNovena,
  prayers,
  onSavePrayer,
  onDeletePrayer,
  articles,
  onSaveArticle,
  onDeleteArticle,
  triestItems,
  onSaveTriestItem,
  onDeleteTriestItem,
  galleryItems,
  onSaveGalleryItem,
  onDeleteGalleryItem,
  magazineIssues,
  onSaveMagazineIssue,
  onDeleteMagazineIssue,
  mediaItems,
  onSaveMediaItem,
  onDeleteMediaItem,
  onOpenMediaWindow,
  registeredUsers,
  adminAccounts,
  onGrantAdminRole,
  onOpenBible,
}) => {
  const [authStatus, setAuthStatus] = useState<{
    configuredViaEnv: boolean;
    claimed: boolean;
    recoveryConfigured: boolean;
  }>({ configuredViaEnv: false, claimed: false, recoveryConfigured: false });

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  const [tab, setTab] = useState<AdminDashboardTab>(initialTab || 'daily');

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  // Article editor state
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [artTitle, setArtTitle] = useState('');
  const [artSubtitle, setArtSubtitle] = useState('');
  const [artCategory, setArtCategory] = useState('Spirituality');
  const [artAuthor, setArtAuthor] = useState('Bro. René Stockman');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artPublished, setArtPublished] = useState(true);
  const [artScheduledDate, setArtScheduledDate] = useState('');
  const [artScheduleFilter, setArtScheduleFilter] = useState<
    'all' | 'today' | 'week' | 'month' | 'year' | 'unscheduled'
  >('all');
  const [artFilterMonth, setArtFilterMonth] = useState(() => selectedDateKey.slice(0, 7));
  const [artFilterYear, setArtFilterYear] = useState(() => selectedDateKey.slice(0, 4));
  const [artFilterWeekRef, setArtFilterWeekRef] = useState(() => selectedDateKey);
  const [artLastSavedDate, setArtLastSavedDate] = useState('');
  const [savingArticle, setSavingArticle] = useState(false);
  const [articleFeedback, setArticleFeedback] = useState('');
  const [articleError, setArticleError] = useState('');
  const [artPasteBusy, setArtPasteBusy] = useState(false);
  const [artPasteNotice, setArtPasteNotice] = useState('');
  const [artPasteNoticeTone, setArtPasteNoticeTone] = useState<'info' | 'success' | 'warn'>('success');
  const [artCursorPos, setArtCursorPos] = useState<{ start: number; end: number }>({
    start: 0,
    end: 0,
  });

  const shiftDateKey = (dk: string, deltaDays: number): string => {
    const [y, m, d] = dk.split('-').map(Number);
    if (!y || !m || !d) return selectedDateKey;
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  };

  const getWeekStartDateKey = (dk: string): string => {
    const [y, m, d] = dk.split('-').map(Number);
    if (!y || !m || !d) return selectedDateKey;
    const dt = new Date(y, m - 1, d);
    const dayOffset = dt.getDay(); // Sunday start
    dt.setDate(dt.getDate() - dayOffset);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  };

  const getDaysInMonth = (ym: string): number => {
    const [y, m] = ym.split('-').map(Number);
    if (!y || !m) return 30;
    return new Date(y, m, 0).getDate();
  };

  const getDaysInYear = (yr: string): number => {
    const y = Number(yr);
    if (!y) return 365;
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
  };

  // Fr. Triest editor state (Writings, Biography, Prayers)
  const [editingTriestId, setEditingTriestId] = useState<string | null>(null);
  const [triestKind, setTriestKind] = useState<TriestItem['kind']>('writing');
  const [triestTitle, setTriestTitle] = useState('');
  const [triestSubtitle, setTriestSubtitle] = useState('');
  const [triestSource, setTriestSource] = useState('Ghent Heritage Archives');
  const [triestContent, setTriestContent] = useState('');
  const [triestPublished, setTriestPublished] = useState(true);
  const [savingTriest, setSavingTriest] = useState(false);
  const [triestFeedback, setTriestFeedback] = useState('');

  // Gallery editor state
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState('Sacred Art');
  const [galCaption, setGalCaption] = useState('');
  const [galImageUrl, setGalImageUrl] = useState('');
  const [savingGallery, setSavingGallery] = useState(false);
  const [galleryFeedback, setGalleryFeedback] = useState('');

  // Magazine editor state
  const [editingMagId, setEditingMagId] = useState<string | null>(null);
  const [magNumber, setMagNumber] = useState('Vol. I · Issue 2 · 2026');
  const [magTitle, setMagTitle] = useState('');
  const [magSubtitle, setMagSubtitle] = useState('');
  const [magThemeQuote, setMagThemeQuote] = useState('');
  const [magEditorialNote, setMagEditorialNote] = useState('');
  const [magLeadTitle, setMagLeadTitle] = useState('');
  const [magLeadAuthor, setMagLeadAuthor] = useState('Editorial Board');
  const [magLeadContent, setMagLeadContent] = useState('');
  const [magCoverUrl, setMagCoverUrl] = useState('');
  const [magPublished, setMagPublished] = useState(true);
  const [savingMag, setSavingMag] = useState(false);
  const [magFeedback, setMagFeedback] = useState('');

  // Daily content editor state
  const [editDate, setEditDate] = useState(selectedDateKey);
  const [dailyForm, setDailyForm] = useState<DailyLiturgyPackage | null>(currentLiturgy);
  const [savingDaily, setSavingDaily] = useState(false);
  const [dailyFeedback, setDailyFeedback] = useState('');

  // Hero passing quote editor state
  const [quoteDraft, setQuoteDraft] = useState<string>(
    branding.dailyQuote !== undefined ? branding.dailyQuote : DEFAULT_DAILY_QUOTE,
  );
  const [savingQuote, setSavingQuote] = useState(false);
  const [quoteFeedback, setQuoteFeedback] = useState('');

  // Official event editor state
  const [evtDate, setEvtDate] = useState(selectedDateKey);
  const [evtTitle, setEvtTitle] = useState('');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtCat, setEvtCat] = useState<OfficialEvent['category']>('charity_rome');
  const [evtColor, setEvtColor] = useState<OfficialEvent['liturgicalColor']>('white');

  // Custom prayer & novena form state
  const [prayerTitle, setPrayerTitle] = useState('');
  const [prayerCategory, setPrayerCategory] = useState('Traditional');
  const [prayerText, setPrayerText] = useState('');

  const [novTitle, setNovTitle] = useState('');
  const [novPatron, setNovPatron] = useState('');
  const [novIntro, setNovIntro] = useState('');
  const [novPrayer, setNovPrayer] = useState('');

  // Role grant state
  const [grantUid, setGrantUid] = useState('');
  const [grantEmail, setGrantEmail] = useState('');
  const [grantName, setGrantName] = useState('');
  const [grantRole, setGrantRole] = useState<'editor' | 'super_admin'>('editor');

  useEffect(() => {
    fetch('/api/admin/auth/status', {
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    })
      .then((r) => r.json())
      .then((d) => setAuthStatus(d))
      .catch(() => {});
  }, [adminToken]);

  useEffect(() => {
    setEditDate(selectedDateKey);
  }, [selectedDateKey]);

  useEffect(() => {
    let active = true;
    fetch(`/api/liturgy/day?date=${encodeURIComponent(editDate)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setDailyForm(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [editDate]);

  useEffect(() => {
    setQuoteDraft(branding.dailyQuote !== undefined ? branding.dailyQuote : DEFAULT_DAILY_QUOTE);
  }, [branding.dailyQuote]);

  const isAuthorized = Boolean(adminToken) || isFirebaseAdmin;

  const handleClaimOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (!authStatus.claimed) {
      if (passwordInput.length < 8) {
        setAuthError('Choose a password of at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
      const res = await fetch('/api/admin/auth/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not claim administrator password.');
        return;
      }
      onSetAdminToken(data.token);
      setPasswordInput('');
      setConfirmPassword('');
      setAuthSuccess('Administrator vault claimed and unlocked.');
      return;
    }

    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: passwordInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Invalid administrator password.');
      return;
    }
    onSetAdminToken(data.token);
    setPasswordInput('');
    setAuthSuccess('Administrator session unlocked.');
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    const res = await fetch('/api/admin/auth/reset', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
      },
      body: JSON.stringify({ newPassword: passwordInput, recoveryCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Password reset failed.');
      return;
    }
    onSetAdminToken(data.token);
    setPasswordInput('');
    setRecoveryCode('');
    setResetMode(false);
    setAuthSuccess('Administrator password updated.');
  };

  const handleLogoutVault = async () => {
    if (adminToken) {
      await fetch('/api/admin/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      onSetAdminToken(null);
    }
  };

  const handleBackupDownload = async () => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/backup', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.ok) return;
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calender-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBackupRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const res = await fetch('/api/admin/restore', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ vault: parsed.vault || parsed }),
        });
        if (res.ok) {
          setAuthSuccess('Backup restored successfully. Reloading data...');
          window.location.reload();
        } else {
          const errData = await res.json().catch(() => ({}));
          setAuthError(
            typeof errData?.error === 'string' && errData.error.trim()
              ? errData.error
              : `Failed to restore backup (HTTP ${res.status}).`,
          );
        }
      } catch {
        setAuthError('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  if (!isAuthorized) {
    return (
      <div className="max-w-md mx-auto py-4 space-y-5">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl theme-accent-surface flex items-center justify-center accent-text">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-amber-50">
            {resetMode
              ? 'Reset Administrator Password'
              : !authStatus.claimed
                ? 'First-Run Administrator Setup'
                : 'Administrator Control Login'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {!authStatus.claimed
              ? 'Claim the local administrator vault password to manage daily readings, reflections, logos, and events.'
              : 'Authenticate with your administrator password or authorized Google account.'}
          </p>
        </div>

        {resetMode ? (
          <form onSubmit={handleResetPassword} className="space-y-3">
            <input
              type="text"
              required
              value={recoveryCode}
              onChange={(e) => setRecoveryCode(e.target.value)}
              placeholder="ADMIN_RECOVERY_CODE from server secrets"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="New password (min 8 characters)"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
            />
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                className="btn-theme-solid flex-1 h-11 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Reset Password
              </button>
              <button
                type="button"
                onClick={() => setResetMode(false)}
                className="btn-theme-glass h-11 px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Back
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleClaimOrLogin} className="space-y-3">
            <input
              type="password"
              required
              minLength={authStatus.claimed ? 1 : 8}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder={!authStatus.claimed ? 'Create administrator password (min 8 chars)' : 'Enter administrator password'}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
            />
            {!authStatus.claimed && (
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm administrator password"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
              />
            )}

            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            {authSuccess && <p className="text-xs text-emerald-400">{authSuccess}</p>}

            <button
              type="submit"
              className="btn-theme-solid w-full h-11 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {!authStatus.claimed ? 'Claim & Unlock Admin Dashboard' : 'Unlock Admin Dashboard'}
            </button>

            {authStatus.claimed && !authStatus.configuredViaEnv && (
              <button
                type="button"
                onClick={() => setResetMode(true)}
                className="w-full text-xs text-slate-500 dark:text-slate-400 hover:text-amber-300 cursor-pointer"
              >
                Forgot password? Reset with recovery code
              </button>
            )}
          </form>
        )}

        <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 space-y-2 text-center">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Or authenticate via Cloud Firestore Admin Account
          </p>
          <button
            type="button"
            onClick={onSignInGoogle}
            className="btn-theme-glass w-full h-10 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {firebaseUser ? `Signed in as ${firebaseUser.email}` : 'Sign In (Email or Google Admin)'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Admin Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900/10 dark:border-white/10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
          <div className="text-xs">
            <span className="font-semibold text-slate-900 dark:text-amber-100">
              Administrator Session Active
            </span>
            <span className="text-slate-500 dark:text-slate-400 ml-2">
              {isFirebaseAdmin
                ? `Cloud Sync Verified (${firebaseUser?.email})`
                : 'Server Vault Active (Sign in with Google Admin for cloud sync)'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {!isFirebaseAdmin && (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="btn-theme-primary h-8 px-3 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Verify Google Admin
            </button>
          )}
          {adminToken && (
            <button
              type="button"
              onClick={handleLogoutVault}
              className="btn-theme-glass h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" /> Lock Vault
            </button>
          )}
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'daily', label: 'Daily Readings & Reflections' },
          { id: 'articles', label: 'Articles' },
          { id: 'triest', label: 'Fr. Triest Archive' },
          { id: 'gallery_mag', label: 'Gallery & Magazine' },
          { id: 'media', label: 'Media Uploads' },
          { id: 'branding', label: 'Logo & Appearance' },
          { id: 'library', label: 'Spiritual Library' },
          { id: 'calendar', label: 'Calendar & Feasts' },
          { id: 'users', label: 'Users, Roles & Backup' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as AdminDashboardTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === t.id ? 'btn-theme-active' : 'btn-theme-glass'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: DAILY CONTENT MANAGEMENT */}
      {tab === 'daily' && (
        <div className="space-y-5">
          {/* Passing Quote Ticker Editor */}
          <div className="rounded-2xl theme-accent-surface p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Quote className="w-4 h-4 accent-text shrink-0" />
                <h4 className="text-xs font-semibold uppercase tracking-wider accent-text">
                  Fr. Triest Daily Quotes Panel (Before Daily Reading · Right-to-Left)
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setQuoteDraft(DEFAULT_DAILY_QUOTE)}
                className="text-[11px] accent-text hover:underline cursor-pointer"
              >
                Reset Default
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                maxLength={400}
                value={quoteDraft}
                onChange={(e) => setQuoteDraft(e.target.value)}
                placeholder="Enter Fr. Triest daily quote flowing right-to-left (leave empty to hide)..."
                className="flex-1 h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
              />
              <button
                type="button"
                disabled={savingQuote}
                onClick={async () => {
                  setSavingQuote(true);
                  setQuoteFeedback('');
                  try {
                    const nextBranding: BrandingConfig = {
                      ...branding,
                      dailyQuote: quoteDraft.trim(),
                    };
                    onPreviewBranding(nextBranding);
                    await onSaveBranding(nextBranding);
                    setQuoteFeedback('Fr. Triest daily quote updated.');
                  } finally {
                    setSavingQuote(false);
                  }
                }}
                className="btn-theme-solid h-10 px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {savingQuote ? 'Saving...' : 'Update Quote'}
              </button>
            </div>
            {quoteFeedback && (
              <p className="text-xs text-emerald-500 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> {quoteFeedback}
              </p>
            )}
          </div>

          {dailyForm && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingDaily(true);
                setDailyFeedback('');
                try {
                  await onSaveDailyContent(dailyForm);
                  setDailyFeedback(`Daily readings & reflection published for ${dailyForm.dateKey}.`);
                } finally {
                  setSavingDaily(false);
                }
              }}
              className="space-y-4"
            >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Schedule Date</label>
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm font-mono-tabular"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Liturgical Celebration Title</label>
              <input
                type="text"
                required
                value={dailyForm.celebrationTitle}
                onChange={(e) => setDailyForm({ ...dailyForm, celebrationTitle: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Liturgical Color</label>
              <select
                value={dailyForm.liturgicalColor}
                onChange={(e) =>
                  setDailyForm({
                    ...dailyForm,
                    liturgicalColor: e.target.value as DailyLiturgyPackage['liturgicalColor'],
                  })
                }
                className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
              >
                <option value="white">White / Gold</option>
                <option value="green">Green</option>
                <option value="purple">Purple / Violet</option>
                <option value="red">Red</option>
                <option value="rose">Rose</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Saint of the Day</label>
              <input
                type="text"
                value={dailyForm.saintName}
                onChange={(e) => setDailyForm({ ...dailyForm, saintName: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Saint Biography</label>
              <input
                type="text"
                value={dailyForm.saintBio}
                onChange={(e) => setDailyForm({ ...dailyForm, saintBio: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
              />
            </div>
          </div>

          {/* Readings Editor */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">First Reading Reference</label>
              <input
                type="text"
                value={dailyForm.firstReadingRef}
                onChange={(e) => setDailyForm({ ...dailyForm, firstReadingRef: e.target.value })}
                className="w-full h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <textarea
                rows={3}
                value={dailyForm.firstReadingText}
                onChange={(e) => setDailyForm({ ...dailyForm, firstReadingText: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">Gospel Reference & Text</label>
              <input
                type="text"
                value={dailyForm.gospelRef}
                onChange={(e) => setDailyForm({ ...dailyForm, gospelRef: e.target.value })}
                className="w-full h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <textarea
                rows={3}
                value={dailyForm.gospelText}
                onChange={(e) => setDailyForm({ ...dailyForm, gospelText: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
            </div>
          </div>

          {/* Daily Reflection Editor */}
          <div className="rounded-2xl theme-accent-surface p-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider accent-text">
              Scheduled Daily Reflection ({dailyForm.dateKey})
            </h4>
            <input
              type="text"
              required
              value={dailyForm.reflectionTitle}
              onChange={(e) => setDailyForm({ ...dailyForm, reflectionTitle: e.target.value })}
              placeholder="Reflection Title"
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
            />
            <textarea
              rows={3}
              required
              value={dailyForm.reflectionBody}
              onChange={(e) => setDailyForm({ ...dailyForm, reflectionBody: e.target.value })}
              placeholder="Thoughtful Catholic reflection..."
              className="w-full p-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={dailyForm.practicalLesson}
                onChange={(e) => setDailyForm({ ...dailyForm, practicalLesson: e.target.value })}
                placeholder="Practical everyday lesson"
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <input
                type="text"
                value={dailyForm.shortPrayer}
                onChange={(e) => setDailyForm({ ...dailyForm, shortPrayer: e.target.value })}
                placeholder="Short closing prayer"
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <input
                type="text"
                value={dailyForm.closingMessage}
                onChange={(e) => setDailyForm({ ...dailyForm, closingMessage: e.target.value })}
                placeholder="Inspirational message"
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
            </div>
          </div>

          {dailyFeedback && (
            <p className="text-xs text-emerald-500 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {dailyFeedback}
            </p>
          )}

          <button
            type="submit"
            disabled={savingDaily}
            className="btn-theme-solid h-10 px-5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            {savingDaily ? 'Publishing...' : 'Publish Daily Readings & Reflection'}
          </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: LOGO & APPEARANCE */}
      {tab === 'branding' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Palette className="w-4 h-4 accent-text" />
            Upload from mobile gallery or computer, crop/resize, and replace the central cross permanently.
          </div>
          <LogoCropper
            branding={branding}
            onChange={onPreviewBranding}
            onSave={onSaveBranding}
          />
        </div>
      )}

      {/* TAB 3: SPIRITUAL LIBRARY (NOVENAS, PRAYERS, BIBLE) */}
      {tab === 'library' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Add Custom Novena */}
          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3">
            <h4 className="text-sm font-semibold flex items-center justify-between">
              <span>Publish Custom 9-Day Novena</span>
              <button
                type="button"
                onClick={onOpenBible}
                className="text-xs accent-text flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" /> Open Bible Library
              </button>
            </h4>
            <input
              type="text"
              value={novTitle}
              onChange={(e) => setNovTitle(e.target.value)}
              placeholder="Novena Title (e.g., St. Jude Thaddeus)"
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
            />
            <input
              type="text"
              value={novPatron}
              onChange={(e) => setNovPatron(e.target.value)}
              placeholder="Patron / Dedication"
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
            />
            <textarea
              rows={2}
              value={novIntro}
              onChange={(e) => setNovIntro(e.target.value)}
              placeholder="Introduction & spiritual purpose..."
              className="w-full p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
            <textarea
              rows={2}
              value={novPrayer}
              onChange={(e) => setNovPrayer(e.target.value)}
              placeholder="Opening & daily prayer text..."
              className="w-full p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!novTitle.trim()) return;
                const slug = `nov_${Date.now()}`;
                await onSaveCustomNovena({
                  id: slug,
                  title: novTitle.trim(),
                  patron: novPatron.trim() || 'Catholic Devotion',
                  category: 'Administrator Curated',
                  introduction: novIntro.trim() || 'A nine-day Catholic novena of faith and charity.',
                  openingPrayer: novPrayer.trim() || 'In the name of the Father, and of the Son, and of the Holy Spirit.',
                  closingPrayer: 'Lord, hear our humble prayer through Christ our Lord. Amen.',
                  daysCount: 9,
                  isCustom: true,
                  days: Array.from({ length: 9 }).map((_, idx) => ({
                    day: idx + 1,
                    title: `Day ${idx + 1} — ${novTitle.trim()}`,
                    scriptureRef: '1 Corinthians 13:13',
                    scriptureText: 'And now there remain faith, hope, and charity, these three: but the greatest of these is charity.',
                    meditation: novIntro.trim() || 'Meditate quietly on God’s mercy and your prayer intention.',
                    prayer: novPrayer.trim() || 'Lord Jesus, hear our petition according to Your loving will. Amen.',
                  })),
                });
                setNovTitle('');
                setNovPatron('');
                setNovIntro('');
                setNovPrayer('');
              }}
              className="btn-theme-primary h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" /> Add 9-Day Novena
            </button>

            {customNovenas.length > 0 && (
              <div className="pt-2 space-y-1.5">
                {customNovenas.map((n) => (
                  <div key={n.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/40 dark:bg-white/[0.03]">
                    <span className="truncate font-medium">{n.title}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomNovena(n.id)}
                      className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add & Edit Prayer Texts */}
          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3">
            <h4 className="text-sm font-semibold">Prayer & Devotional Library</h4>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={prayerTitle}
                onChange={(e) => setPrayerTitle(e.target.value)}
                placeholder="Prayer Title"
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <input
                type="text"
                value={prayerCategory}
                onChange={(e) => setPrayerCategory(e.target.value)}
                placeholder="Category"
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
            </div>
            <textarea
              rows={3}
              value={prayerText}
              onChange={(e) => setPrayerText(e.target.value)}
              placeholder="Full prayer text..."
              className="w-full p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!prayerTitle.trim() || !prayerText.trim()) return;
                await onSavePrayer({
                  title: prayerTitle.trim(),
                  category: prayerCategory.trim() || 'Traditional',
                  text: prayerText.trim(),
                });
                setPrayerTitle('');
                setPrayerText('');
              }}
              className="btn-theme-primary h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" /> Save Prayer
            </button>

            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {prayers.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/40 dark:bg-white/[0.03]">
                  <span className="truncate">
                    <strong>{p.title}</strong> · {p.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeletePrayer(p.id)}
                    className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CALENDAR & FEAST MANAGEMENT */}
      {tab === 'calendar' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <CalendarPlus className="w-4 h-4 accent-text" /> Schedule Official Feast or Community Celebration
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="date"
                value={evtDate}
                onChange={(e) => setEvtDate(e.target.value)}
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs font-mono-tabular"
              />
              <input
                type="text"
                value={evtTitle}
                onChange={(e) => setEvtTitle(e.target.value)}
                placeholder="Celebration / Feast Title"
                className="sm:col-span-2 h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <select
                value={evtCat}
                onChange={(e) => setEvtCat(e.target.value as OfficialEvent['category'])}
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              >
                <option value="charity_rome">Brothers of Charity · Rome</option>
                <option value="solemnity">Solemnity</option>
                <option value="feast">Feast</option>
                <option value="memorial">Memorial</option>
                <option value="parish">Parish / Community</option>
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={evtDesc}
                onChange={(e) => setEvtDesc(e.target.value)}
                placeholder="Celebration details or liturgical notes..."
                className="flex-1 h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <select
                value={evtColor}
                onChange={(e) => setEvtColor(e.target.value as OfficialEvent['liturgicalColor'])}
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              >
                <option value="white">White</option>
                <option value="green">Green</option>
                <option value="purple">Purple</option>
                <option value="red">Red</option>
                <option value="rose">Rose</option>
              </select>
              <button
                type="button"
                onClick={async () => {
                  if (!evtTitle.trim()) return;
                  await onSaveOfficialEvent({
                    dateKey: evtDate,
                    title: evtTitle.trim(),
                    description: evtDesc.trim(),
                    category: evtCat,
                    liturgicalColor: evtColor,
                  });
                  setEvtTitle('');
                  setEvtDesc('');
                }}
                className="btn-theme-solid h-10 px-5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Publish Event
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {officialEvents.length === 0 ? (
              <p className="text-xs text-slate-500">No custom official events added yet.</p>
            ) : (
              officialEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between rounded-xl border border-slate-900/10 dark:border-white/10 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-mono-tabular text-amber-700 dark:text-amber-300 mr-2">
                      {ev.dateKey}
                    </span>
                    <strong className="text-slate-900 dark:text-slate-100">{ev.title}</strong>
                    {ev.description && <span className="text-slate-500 ml-2">— {ev.description}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteOfficialEvent(ev.id)}
                    className="p-1.5 text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: USERS, ROLES & BACKUP */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 accent-text" /> Registered Users & Admin Roles
            </h4>
            {registeredUsers.length === 0 ? (
              <p className="text-xs text-slate-500">
                Sign in with a verified Google Super Admin account to view registered cloud users.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {registeredUsers.map((u) => (
                  <div
                    key={u.uid}
                    className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/40 dark:bg-white/[0.03]"
                  >
                    <div className="truncate">
                      <strong>{u.displayName}</strong> · {u.email}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setGrantUid(u.uid);
                        setGrantEmail(u.email);
                        setGrantName(u.displayName);
                      }}
                      className="text-amber-300 hover:underline shrink-0 ml-2 cursor-pointer"
                    >
                      Select
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 space-y-2">
              <div className="text-xs font-semibold">Assign Administrator Role</div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={grantUid}
                  onChange={(e) => setGrantUid(e.target.value)}
                  placeholder="User UID"
                  className="h-9 px-2.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
                <input
                  type="email"
                  value={grantEmail}
                  onChange={(e) => setGrantEmail(e.target.value)}
                  placeholder="Email"
                  className="h-9 px-2.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={grantName}
                  onChange={(e) => setGrantName(e.target.value)}
                  placeholder="Display Name"
                  className="flex-1 h-9 px-2.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
                <select
                  value={grantRole}
                  onChange={(e) => setGrantRole(e.target.value as 'editor' | 'super_admin')}
                  className="h-9 px-2.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                >
                  <option value="editor">Editor</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (grantUid && grantEmail && grantName) {
                      onGrantAdminRole(grantUid, grantEmail, grantName, grantRole);
                    }
                  }}
                  className="btn-theme-primary h-9 px-3 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Assign
                </button>
              </div>
              {adminAccounts.length > 0 && (
                <div className="text-[11px] text-slate-400 pt-1">
                  Active Cloud Admins: {adminAccounts.map((a) => `${a.email} (${a.role})`).join(', ')}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <KeyRound className="w-4 h-4 accent-text" /> Backup, Recovery & Vault Password
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Export a complete JSON snapshot of all scheduled daily reflections, official events, custom novenas, prayers, and branding.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!adminToken}
                onClick={handleBackupDownload}
                className="btn-theme-primary h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" /> Export JSON Backup
              </button>
              <label className="btn-theme-glass h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <Upload className="w-4 h-4" /> Restore Backup
                <input type="file" accept="application/json" onChange={handleBackupRestore} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      )}
      {/* TAB 6: ARTICLES AUTHORING & MANAGEMENT */}
      {tab === 'articles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!artTitle.trim() || !artContent.trim()) return;
              setSavingArticle(true);
              setArticleFeedback('');
              setArticleError('');
              try {
                const cleanedDate = artScheduledDate.trim();
                await onSaveArticle({
                  ...(editingArticleId ? { id: editingArticleId } : {}),
                  title: artTitle.trim(),
                  subtitle: artSubtitle.trim(),
                  category: artCategory.trim() || 'Spirituality',
                  authorName: artAuthor.trim() || 'Bro. René Stockman',
                  summary:
                    artSummary.trim() ||
                    stripImagesForSummary(artContent.trim(), 200),
                  content: artContent.trim(),
                  published: artPublished,
                  scheduledDate: cleanedDate,
                });
                setArticleFeedback(
                  editingArticleId
                    ? cleanedDate
                      ? `Article updated and scheduled for ${cleanedDate}.`
                      : 'Article updated and saved.'
                    : cleanedDate
                      ? `Article stored and scheduled for ${cleanedDate}.`
                      : 'Article published for readers.',
                );
                setArtLastSavedDate(cleanedDate);
                setEditingArticleId(null);
                setArtTitle('');
                setArtSubtitle('');
                setArtSummary('');
                setArtContent('');
                setArtPasteNotice('');
                setArtPublished(true);
                setArtScheduledDate('');
              } catch (err) {
                setArticleError(
                  err instanceof Error ? err.message : 'Unable to save article. Please try again.',
                );
              } finally {
                setSavingArticle(false);
              }
            }}
            className="lg:col-span-7 rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <FileText className="w-4 h-4 accent-text" />
                {editingArticleId ? 'Edit Published Article' : 'Write New Article'}
              </h4>
              {editingArticleId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingArticleId(null);
                    setArtTitle('');
                    setArtSubtitle('');
                    setArtSummary('');
                    setArtContent('');
                    setArtPasteNotice('');
                    setArticleError('');
                    setArtPublished(true);
                    setArtScheduledDate('');
                  }}
                  className="text-xs text-slate-500 hover:text-amber-300 cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Article Title</label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={artTitle}
                  onChange={(e) => setArtTitle(e.target.value)}
                  placeholder="e.g., Walking in Humility and Charity Today"
                  className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Subtitle (optional)</label>
                <input
                  type="text"
                  maxLength={240}
                  value={artSubtitle}
                  onChange={(e) => setArtSubtitle(e.target.value)}
                  placeholder="A pastoral meditation for our community..."
                  className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={artCategory}
                  onChange={(e) => setArtCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                >
                  <option value="Spirituality">Spirituality</option>
                  <option value="Brothers of Charity">Brothers of Charity</option>
                  <option value="Pastoral Letter">Pastoral Letter</option>
                  <option value="Saints & Witness">Saints & Witness</option>
                  <option value="Liturgy & Scripture">Liturgy & Scripture</option>
                  <option value="Community News">Community News</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Author Name</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={artAuthor}
                  onChange={(e) => setArtAuthor(e.target.value)}
                  placeholder="Bro. René Stockman"
                  className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
              </div>
              <div className="sm:col-span-2 rounded-xl border border-[rgba(var(--accent-rgb),0.28)] bg-[rgba(var(--accent-rgb),0.06)] p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 accent-text" />
                    <span>Scheduled Date (for Day / Week / Month / Year Queue)</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setArtScheduledDate(selectedDateKey)}
                      className="btn-theme-glass px-2 py-0.5 rounded-md text-[10.5px] font-medium cursor-pointer"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setArtScheduledDate(shiftDateKey(selectedDateKey, 1))}
                      className="btn-theme-glass px-2 py-0.5 rounded-md text-[10.5px] font-medium cursor-pointer"
                    >
                      Tomorrow
                    </button>
                    <button
                      type="button"
                      onClick={() => setArtScheduledDate(shiftDateKey(selectedDateKey, 7))}
                      className="btn-theme-glass px-2 py-0.5 rounded-md text-[10.5px] font-medium cursor-pointer"
                    >
                      +1 Week
                    </button>
                    {artScheduledDate && (
                      <button
                        type="button"
                        onClick={() => setArtScheduledDate('')}
                        className="px-2 py-0.5 rounded-md text-[10.5px] font-medium text-rose-500 dark:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="date"
                  value={artScheduledDate}
                  onChange={(e) => setArtScheduledDate(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
                <p className="text-[11px] text-slate-600 dark:text-slate-300/85">
                  {artScheduledDate
                    ? `Stored safely in the schedule bank. Readers will only see this article on ${artScheduledDate}.`
                    : 'Optional: pick a date to schedule ahead for weeks, months, or the whole year. Leave empty to keep visible every day.'}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Short Summary</label>
              <textarea
                rows={2}
                maxLength={600}
                value={artSummary}
                onChange={(e) => setArtSummary(e.target.value)}
                placeholder="Brief summary shown in the Articles list..."
                className="w-full p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <label className="block text-xs font-semibold">
                  Full Article Text & Pictures
                </label>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-900/15 dark:border-white/15 bg-white/70 dark:bg-white/[0.05] hover:border-amber-300/60 text-[11px] font-semibold cursor-pointer transition-colors">
                  <ImageIcon className="w-3.5 h-3.5 accent-text" />
                  <span>Add Picture</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      e.target.value = '';
                      if (files.length === 0) return;
                      setArtPasteBusy(true);
                      setArtPasteNotice('');
                      try {
                        const tokens: string[] = [];
                        for (const file of files) {
                          const compressed = await compressArticleImage(file);
                          tokens.push(
                            formatImageToken(
                              file.name.replace(/\.[^.]+$/, '') || 'Article image',
                              compressed,
                            ),
                          );
                        }
                        const insertion = `\n\n${tokens.join('\n\n')}\n\n`;
                        setArtContent((prev) => {
                          const start = Math.min(artCursorPos.start, prev.length);
                          const end = Math.min(artCursorPos.end, prev.length);
                          const next = prev
                            ? `${prev.slice(0, start)}${insertion}${prev.slice(end)}`
                            : tokens.join('\n\n');
                          if (next.length > 450000) {
                            setArtPasteNoticeTone('warn');
                            setArtPasteNotice(
                              'Article reached maximum size (~450 KB). Remove an older picture to add more.',
                            );
                            return prev;
                          }
                          setArtPasteNoticeTone('success');
                          setArtPasteNotice(
                            `Added ${tokens.length} picture${tokens.length === 1 ? '' : 's'} to the article.`,
                          );
                          return next;
                        });
                      } catch {
                        setArtPasteNoticeTone('warn');
                        setArtPasteNotice('Could not process one or more selected pictures.');
                      } finally {
                        setArtPasteBusy(false);
                      }
                    }}
                  />
                </label>
              </div>
              <textarea
                rows={8}
                required
                maxLength={450000}
                value={artContent}
                onChange={(e) => {
                  setArtContent(e.target.value);
                  setArtCursorPos({
                    start: e.target.selectionStart ?? e.target.value.length,
                    end: e.target.selectionEnd ?? e.target.value.length,
                  });
                }}
                onSelect={(e) => {
                  const target = e.currentTarget;
                  setArtCursorPos({
                    start: target.selectionStart ?? target.value.length,
                    end: target.selectionEnd ?? target.value.length,
                  });
                }}
                onPaste={async (e) => {
                  const cd = e.clipboardData;
                  if (!cd) return;
                  const html = cd.getData('text/html');
                  const hasHtmlImages = Boolean(html && /<img[\s>]/i.test(html));
                  let hasImageFiles = false;
                  if (cd.items) {
                    for (let i = 0; i < cd.items.length; i += 1) {
                      if (cd.items[i].kind === 'file' && cd.items[i].type.startsWith('image/')) {
                        hasImageFiles = true;
                        break;
                      }
                    }
                  } else if (cd.files) {
                    for (let i = 0; i < cd.files.length; i += 1) {
                      if (cd.files[i].type.startsWith('image/')) {
                        hasImageFiles = true;
                        break;
                      }
                    }
                  }
                  if (!hasHtmlImages && !hasImageFiles) return;

                  e.preventDefault();
                  const selStart = e.currentTarget.selectionStart ?? artContent.length;
                  const selEnd = e.currentTarget.selectionEnd ?? artContent.length;
                  setArtPasteBusy(true);
                  setArtPasteNoticeTone('info');
                  setArtPasteNotice('Pasting text and pictures from your document...');
                  try {
                    const result = await extractPastedDocumentContent(cd);
                    if (!result || !result.text) {
                      setArtPasteNoticeTone('warn');
                      setArtPasteNotice('No readable image could be extracted from the clipboard.');
                      return;
                    }
                    setArtContent((prev) => {
                      const before = prev.slice(0, Math.min(selStart, prev.length));
                      const after = prev.slice(Math.min(selEnd, prev.length));
                      const sepBefore = before && !before.endsWith('\n') ? '\n\n' : '';
                      const sepAfter = after && !after.startsWith('\n') ? '\n\n' : '';
                      const next = `${before}${sepBefore}${result.text}${sepAfter}${after}`;
                      if (next.length > 450000) {
                        setArtPasteNoticeTone('warn');
                        setArtPasteNotice(
                          'Pasted content exceeded the article size limit (~450 KB). Try pasting fewer or smaller pictures.',
                        );
                        return prev;
                      }
                      if (result.imageCount > 0 && result.skippedCount > 0) {
                        setArtPasteNoticeTone('warn');
                        setArtPasteNotice(
                          `Pasted ${result.imageCount} picture${result.imageCount === 1 ? '' : 's'} with your text (${result.skippedCount} local/blocked image skipped — paste it individually or use Add Picture).`,
                        );
                      } else if (result.imageCount > 0) {
                        setArtPasteNoticeTone('success');
                        setArtPasteNotice(
                          `Pasted ${result.imageCount} picture${result.imageCount === 1 ? '' : 's'} along with your document text!`,
                        );
                      } else {
                        setArtPasteNoticeTone('warn');
                        setArtPasteNotice(
                          'Text pasted, but the document blocked direct image access. Use Add Picture or copy the picture directly.',
                        );
                      }
                      return next;
                    });
                  } catch {
                    setArtPasteNoticeTone('warn');
                    setArtPasteNotice('Could not extract pictures from the pasted document.');
                  } finally {
                    setArtPasteBusy(false);
                  }
                }}
                placeholder="Write or paste a full document here — text and pictures will be preserved automatically. Separate paragraphs with blank lines..."
                className="w-full p-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm leading-relaxed"
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Tip: Copy &amp; paste from Word, Google Docs, or web pages — embedded pictures are automatically kept inside the article.
              </p>
              {(artPasteBusy || artPasteNotice) && (
                <p
                  className={`mt-1 text-[11px] font-medium ${
                    artPasteBusy || artPasteNoticeTone === 'info'
                      ? 'accent-text'
                      : artPasteNoticeTone === 'warn'
                        ? 'text-amber-600 dark:text-amber-300'
                        : 'text-emerald-600 dark:text-emerald-300'
                  }`}
                >
                  {artPasteNotice}
                </p>
              )}
              {(() => {
                const embeddedImages = extractArticleImages(artContent);
                if (embeddedImages.length === 0) return null;
                return (
                  <div className="mt-2.5 rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-2.5 space-y-2">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 accent-text" />
                      Embedded Pictures ({embeddedImages.length})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {embeddedImages.map((img, idx) => (
                        <div
                          key={`${idx}-${img.src.slice(0, 32)}`}
                          className="relative group rounded-lg overflow-hidden border border-slate-900/10 dark:border-white/15 bg-black/10"
                        >
                          <img
                            src={img.src}
                            alt={img.alt}
                            className="w-full h-20 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setArtContent((prev) => removeImageTokenAtIndex(prev, idx));
                              setArtPasteNotice('Picture removed from article.');
                            }}
                            title="Remove picture"
                            className="absolute top-1 right-1 h-6 w-6 rounded-md bg-rose-600/90 hover:bg-rose-500 text-white flex items-center justify-center shadow cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={artPublished}
                  onChange={(e) => setArtPublished(e.target.checked)}
                />
                <span>Visible to all readers (Published)</span>
              </label>

              <button
                type="submit"
                disabled={savingArticle}
                className="btn-theme-solid h-10 px-5 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {savingArticle
                  ? 'Saving...'
                  : editingArticleId
                    ? 'Update Article'
                    : 'Publish Article'}
              </button>
            </div>

            {articleFeedback && (
              <div className="text-xs text-emerald-500 dark:text-emerald-400 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" /> {articleFeedback}
                </span>
                {artLastSavedDate && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextDate = shiftDateKey(artLastSavedDate, 1);
                      setArtScheduledDate(nextDate);
                      setArtFilterMonth(nextDate.slice(0, 7));
                      setArtFilterYear(nextDate.slice(0, 4));
                      setArticleFeedback('');
                    }}
                    className="btn-theme-glass px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                  >
                    + Add Next Day ({shiftDateKey(artLastSavedDate, 1)})
                  </button>
                )}
              </div>
            )}
            {articleError && (
              <div className="text-xs text-rose-500 dark:text-rose-300">
                {articleError}
              </div>
            )}
          </form>

          {(() => {
            const weekStartKey = getWeekStartDateKey(artFilterWeekRef);
            const weekDayKeys = Array.from({ length: 7 }, (_, i) => shiftDateKey(weekStartKey, i));
            const weekDaySet = new Set(weekDayKeys);

            const scheduledByDate = new Map<string, number>();
            articles.forEach((a) => {
              if (a.scheduledDate) {
                scheduledByDate.set(a.scheduledDate, (scheduledByDate.get(a.scheduledDate) || 0) + 1);
              }
            });

            const counts = {
              all: articles.length,
              today: articles.filter((a) => a.scheduledDate === selectedDateKey).length,
              week: articles.filter((a) => a.scheduledDate && weekDaySet.has(a.scheduledDate)).length,
              month: articles.filter((a) => a.scheduledDate && a.scheduledDate.startsWith(artFilterMonth)).length,
              year: articles.filter((a) => a.scheduledDate && a.scheduledDate.startsWith(artFilterYear)).length,
              unscheduled: articles.filter((a) => !a.scheduledDate).length,
            };

            const filteredList = articles
              .filter((a) => {
                if (artScheduleFilter === 'today') return a.scheduledDate === selectedDateKey;
                if (artScheduleFilter === 'week') return Boolean(a.scheduledDate && weekDaySet.has(a.scheduledDate));
                if (artScheduleFilter === 'month') return Boolean(a.scheduledDate && a.scheduledDate.startsWith(artFilterMonth));
                if (artScheduleFilter === 'year') return Boolean(a.scheduledDate && a.scheduledDate.startsWith(artFilterYear));
                if (artScheduleFilter === 'unscheduled') return !a.scheduledDate;
                return true;
              })
              .sort((a, b) => {
                if (a.scheduledDate && b.scheduledDate) return a.scheduledDate.localeCompare(b.scheduledDate);
                if (a.scheduledDate) return -1;
                if (b.scheduledDate) return 1;
                return (b.createdAt || '').localeCompare(a.createdAt || '');
              });

            const uniqueScheduledInMonth = new Set(
              articles
                .filter((a) => a.scheduledDate && a.scheduledDate.startsWith(artFilterMonth))
                .map((a) => a.scheduledDate as string),
            ).size;

            const uniqueScheduledInYear = new Set(
              articles
                .filter((a) => a.scheduledDate && a.scheduledDate.startsWith(artFilterYear))
                .map((a) => a.scheduledDate as string),
            ).size;

            return (
              <div className="lg:col-span-5 rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold">
                      Article Schedule Bank ({articles.length})
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Only the article matching each day shows automatically to readers.
                    </p>
                  </div>
                </div>

                {/* Filter Tabs: All / Today / Week / Month / Year / General */}
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: 'all', label: `All (${counts.all})` },
                      { id: 'today', label: `Today (${counts.today})` },
                      { id: 'week', label: `Week (${counts.week})` },
                      { id: 'month', label: `Month (${counts.month})` },
                      { id: 'year', label: `Year (${counts.year})` },
                      { id: 'unscheduled', label: `General (${counts.unscheduled})` },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setArtScheduleFilter(item.id)}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold cursor-pointer whitespace-nowrap ${
                        artScheduleFilter === item.id
                          ? 'btn-theme-active'
                          : 'btn-theme-glass text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Week View Strip */}
                {artScheduleFilter === 'week' && (
                  <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/30 dark:bg-white/[0.02] p-2.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setArtFilterWeekRef(shiftDateKey(weekStartKey, -7))}
                        className="btn-theme-glass px-2 py-0.5 rounded-md cursor-pointer"
                      >
                        Prev Week
                      </button>
                      <span className="font-mono-tabular">
                        {weekDayKeys[0]} → {weekDayKeys[6]}
                      </span>
                      <button
                        type="button"
                        onClick={() => setArtFilterWeekRef(shiftDateKey(weekStartKey, 7))}
                        className="btn-theme-glass px-2 py-0.5 rounded-md cursor-pointer"
                      >
                        Next Week
                      </button>
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {weekDayKeys.map((dk) => {
                        const count = scheduledByDate.get(dk) || 0;
                        const dayShort = new Date(`${dk}T12:00:00`).toLocaleDateString('en-US', {
                          weekday: 'short',
                        });
                        const dayNum = dk.slice(8, 10);
                        return (
                          <button
                            key={dk}
                            type="button"
                            onClick={() => {
                              setArtScheduledDate(dk);
                              setArticleFeedback('');
                            }}
                            title={`Schedule article for ${dk}`}
                            className={`rounded-lg py-1.5 text-center border text-[10px] cursor-pointer transition-colors ${
                              count > 0
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 font-semibold'
                                : dk === selectedDateKey
                                  ? 'border-[rgba(var(--accent-rgb),0.5)] bg-[rgba(var(--accent-rgb),0.14)] accent-text font-semibold'
                                  : 'border-slate-900/10 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-white/[0.06]'
                            }`}
                          >
                            <div className="opacity-75">{dayShort}</div>
                            <div className="font-mono-tabular">{dayNum}</div>
                            <div className="text-[9px] mt-0.5">{count > 0 ? `${count}✓` : '+'}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Month Picker & Coverage */}
                {artScheduleFilter === 'month' && (
                  <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/30 dark:bg-white/[0.02] p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <input
                      type="month"
                      value={artFilterMonth}
                      onChange={(e) => {
                        if (e.target.value) setArtFilterMonth(e.target.value);
                      }}
                      className="h-8 px-2.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                    />
                    <span className="font-semibold accent-text tabular-nums">
                      {uniqueScheduledInMonth} / {getDaysInMonth(artFilterMonth)} days scheduled
                    </span>
                  </div>
                )}

                {/* Year Switcher & Coverage */}
                {artScheduleFilter === 'year' && (
                  <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/30 dark:bg-white/[0.02] p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setArtFilterYear((y) => String(Number(y) - 1))}
                        className="btn-theme-glass px-2 py-0.5 rounded-md font-semibold cursor-pointer"
                      >
                        −
                      </button>
                      <span className="font-mono-tabular font-semibold px-1">{artFilterYear}</span>
                      <button
                        type="button"
                        onClick={() => setArtFilterYear((y) => String(Number(y) + 1))}
                        className="btn-theme-glass px-2 py-0.5 rounded-md font-semibold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-semibold accent-text tabular-nums">
                      {uniqueScheduledInYear} / {getDaysInYear(artFilterYear)} days scheduled
                    </span>
                  </div>
                )}

                {filteredList.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                    No articles in this view yet. Pick a date on the left to schedule articles ahead.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                    {filteredList.map((art) => {
                      const status = !art.scheduledDate
                        ? 'general'
                        : art.scheduledDate === selectedDateKey
                          ? 'today'
                          : art.scheduledDate > selectedDateKey
                            ? 'upcoming'
                            : 'past';
                      return (
                        <div
                          key={art.id}
                          className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {status === 'today' && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold font-mono-tabular">
                                    Today · {art.scheduledDate}
                                  </span>
                                )}
                                {status === 'upcoming' && (
                                  <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-700 dark:text-sky-300 text-[10px] font-semibold font-mono-tabular">
                                    Scheduled · {art.scheduledDate}
                                  </span>
                                )}
                                {status === 'past' && (
                                  <span className="px-1.5 py-0.5 rounded bg-slate-500/20 text-slate-600 dark:text-slate-300 text-[10px] font-semibold font-mono-tabular">
                                    Past · {art.scheduledDate}
                                  </span>
                                )}
                                {status === 'general' && (
                                  <span className="px-1.5 py-0.5 rounded bg-[rgba(var(--accent-rgb),0.16)] accent-text text-[10px] font-semibold">
                                    Always Visible
                                  </span>
                                )}
                                <span
                                  className={`text-[10px] font-semibold ${
                                    art.published ? 'text-emerald-500' : 'text-amber-400'
                                  }`}
                                >
                                  {art.published ? 'Published' : 'Draft'}
                                </span>
                              </div>
                              <div className="text-xs font-semibold text-slate-900 dark:text-amber-50 truncate">
                                {art.title}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {art.category} · {art.authorName}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingArticleId(art.id);
                                  setArtTitle(art.title);
                                  setArtSubtitle(art.subtitle || '');
                                  setArtCategory(art.category || 'Spirituality');
                                  setArtAuthor(art.authorName || 'Bro. René Stockman');
                                  setArtSummary(art.summary || '');
                                  setArtContent(art.content);
                                  setArtPublished(art.published !== false);
                                  setArtScheduledDate(art.scheduledDate || '');
                                  setArticleFeedback('');
                                }}
                                title="Edit article"
                                className="btn-theme-glass p-1.5 rounded-lg cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteArticle(art.id)}
                                title="Delete article"
                                className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                              <Heart className="w-3 h-3" /> {art.likesCount}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageCircle className="w-3 h-3" /> {art.commentsCount}
                            </span>
                            <span className="flex items-center gap-1">
                              <Share2 className="w-3 h-3" /> {art.sharesCount}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 7: FR. PETER JOSEPH TRIEST (WRITINGS, BIOGRAPHY, PRAYERS) */}
      {tab === 'triest' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!triestTitle.trim() || !triestContent.trim()) return;
              setSavingTriest(true);
              setTriestFeedback('');
              try {
                await onSaveTriestItem({
                  ...(editingTriestId ? { id: editingTriestId } : {}),
                  kind: triestKind,
                  title: triestTitle.trim(),
                  subtitle: triestSubtitle.trim(),
                  periodOrSource: triestSource.trim(),
                  content: triestContent.trim(),
                  published: triestPublished,
                });
                setTriestFeedback(
                  editingTriestId
                    ? 'Fr. Triest entry updated.'
                    : 'Fr. Triest entry published.',
                );
                setEditingTriestId(null);
                setTriestTitle('');
                setTriestSubtitle('');
                setTriestContent('');
                setTriestPublished(true);
              } finally {
                setSavingTriest(false);
              }
            }}
            className="lg:col-span-7 rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Feather className="w-4 h-4 accent-text" />
                {editingTriestId
                  ? 'Edit Fr. Triest Entry'
                  : 'Add Fr. Triest Writing, Biography or Prayer'}
              </h4>
              {editingTriestId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTriestId(null);
                    setTriestTitle('');
                    setTriestSubtitle('');
                    setTriestContent('');
                    setTriestPublished(true);
                  }}
                  className="text-xs text-slate-500 hover:text-amber-300 cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Section</label>
                <select
                  value={triestKind}
                  onChange={(e) => setTriestKind(e.target.value as TriestItem['kind'])}
                  className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                >
                  <option value="writing">Spiritual Writing</option>
                  <option value="biography">Biography</option>
                  <option value="prayer">Prayer</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Title</label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={triestTitle}
                  onChange={(e) => setTriestTitle(e.target.value)}
                  placeholder="e.g., Letter on Compassion for the Suffering"
                  className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Subtitle (optional)</label>
                <input
                  type="text"
                  maxLength={240}
                  value={triestSubtitle}
                  onChange={(e) => setTriestSubtitle(e.target.value)}
                  placeholder="Foundational counsel or context..."
                  className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Historical Period / Source</label>
                <input
                  type="text"
                  maxLength={160}
                  value={triestSource}
                  onChange={(e) => setTriestSource(e.target.value)}
                  placeholder="e.g., Ghent 1807 · Rome Generalate"
                  className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Full Writing, Biography, or Prayer Text
              </label>
              <textarea
                rows={7}
                required
                maxLength={30000}
                value={triestContent}
                onChange={(e) => setTriestContent(e.target.value)}
                placeholder="Write Fr. Peter Joseph Triest's text, biography chapter, or prayer..."
                className="w-full p-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={triestPublished}
                  onChange={(e) => setTriestPublished(e.target.checked)}
                />
                <span>Published in Fr. Triest Window</span>
              </label>

              <button
                type="submit"
                disabled={savingTriest}
                className="btn-theme-solid h-10 px-5 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {savingTriest
                  ? 'Saving...'
                  : editingTriestId
                    ? 'Update Entry'
                    : 'Publish Fr. Triest Entry'}
              </button>
            </div>

            {triestFeedback && (
              <div className="text-xs text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> {triestFeedback}
              </div>
            )}
          </form>

          <div className="lg:col-span-5 rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3">
            <h4 className="text-sm font-semibold">
              Admin Fr. Triest Entries ({triestItems.length})
            </h4>
            {triestItems.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No custom Fr. Triest writings, biographies, or prayers added yet. Add entries on the left to enrich the Fr. Triest window.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                {triestItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] p-3 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider accent-text font-semibold">
                        {item.kind} {item.published ? '· Published' : '· Draft'}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-amber-50 truncate">
                        {item.title}
                      </div>
                      {item.periodOrSource && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.periodOrSource}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTriestId(item.id);
                          setTriestKind(item.kind);
                          setTriestTitle(item.title);
                          setTriestSubtitle(item.subtitle || '');
                          setTriestSource(item.periodOrSource || '');
                          setTriestContent(item.content);
                          setTriestPublished(item.published !== false);
                          setTriestFeedback('');
                        }}
                        title="Edit entry"
                        className="btn-theme-glass p-1.5 rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTriestItem(item.id)}
                        title="Delete entry"
                        className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 8: GALLERY & MAGAZINE PUBLISHING */}
      {tab === 'gallery_mag' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Sacred Gallery Manager */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!galTitle.trim() || !galImageUrl.trim()) return;
              setSavingGallery(true);
              setGalleryFeedback('');
              try {
                await onSaveGalleryItem({
                  title: galTitle.trim(),
                  category: galCategory.trim() || 'Sacred Art',
                  caption: galCaption.trim(),
                  imageUrl: galImageUrl.trim(),
                  published: true,
                });
                setGalTitle('');
                setGalCaption('');
                setGalImageUrl('');
                setGalleryFeedback('Added artwork to Sacred Gallery.');
              } finally {
                setSavingGallery(false);
              }
            }}
            className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3"
          >
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <ImageIcon className="w-4 h-4 accent-text" /> Add Artwork to Gallery
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                placeholder="Artwork / Photo Title"
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <input
                type="text"
                value={galCategory}
                onChange={(e) => setGalCategory(e.target.value)}
                placeholder="Category (e.g., Rome Heritage)"
                className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
            </div>
            <input
              type="text"
              value={galCaption}
              onChange={(e) => setGalCaption(e.target.value)}
              placeholder="Short devotional caption..."
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                required
                value={galImageUrl}
                onChange={(e) => setGalImageUrl(e.target.value)}
                placeholder="Paste image URL or upload file ->"
                className="flex-1 h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <label className="btn-theme-glass h-10 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap">
                <Upload className="w-3.5 h-3.5 accent-text" /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (ev) => {
                    const f = ev.target.files?.[0];
                    ev.target.value = '';
                    if (!f) return;
                    const dataUrl = await compressImageFileToDataUrl(f, 1280, 0.78);
                    setGalImageUrl(dataUrl);
                  }}
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={savingGallery}
              className="btn-theme-solid h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" /> {savingGallery ? 'Saving...' : 'Publish to Gallery'}
            </button>
            {galleryFeedback && (
              <p className="text-xs text-emerald-500 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {galleryFeedback}
              </p>
            )}

            {galleryItems.length > 0 && (
              <div className="space-y-1.5 max-h-48 overflow-y-auto pt-2 border-t border-slate-900/10 dark:border-white/10">
                {galleryItems.map((g) => (
                  <div key={g.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/40 dark:bg-white/[0.03]">
                    <span className="truncate">
                      <strong>{g.title}</strong> · {g.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteGalleryItem(g.id)}
                      className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </form>

          {/* Magazine Issue Publisher */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!magTitle.trim() || !magLeadTitle.trim() || !magLeadContent.trim()) return;
              setSavingMag(true);
              setMagFeedback('');
              try {
                await onSaveMagazineIssue({
                  ...(editingMagId ? { id: editingMagId } : {}),
                  issueNumber: magNumber.trim() || 'Issue II',
                  title: magTitle.trim(),
                  subtitle: magSubtitle.trim(),
                  themeQuote: magThemeQuote.trim(),
                  editorialNote: magEditorialNote.trim(),
                  leadTitle: magLeadTitle.trim(),
                  leadAuthor: magLeadAuthor.trim() || 'Editorial Board',
                  leadContent: magLeadContent.trim(),
                  coverImageUrl: magCoverUrl.trim(),
                  published: magPublished,
                });
                setMagFeedback(editingMagId ? 'Magazine issue updated.' : 'Magazine issue published.');
                setEditingMagId(null);
                setMagTitle('');
                setMagSubtitle('');
                setMagThemeQuote('');
                setMagEditorialNote('');
                setMagLeadTitle('');
                setMagLeadContent('');
                setMagCoverUrl('');
              } finally {
                setSavingMag(false);
              }
            }}
            className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Newspaper className="w-4 h-4 accent-text" />
                {editingMagId ? 'Edit Magazine Issue' : 'Publish Magazine Issue'}
              </h4>
              {editingMagId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingMagId(null);
                    setMagTitle('');
                    setMagLeadTitle('');
                    setMagLeadContent('');
                  }}
                  className="text-xs text-slate-500 hover:text-amber-300 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={magNumber}
                onChange={(e) => setMagNumber(e.target.value)}
                placeholder="Vol. I · Issue 2"
                className="h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <input
                type="text"
                required
                value={magTitle}
                onChange={(e) => setMagTitle(e.target.value)}
                placeholder="Issue Title"
                className="h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
            </div>
            <input
              type="text"
              value={magSubtitle}
              onChange={(e) => setMagSubtitle(e.target.value)}
              placeholder="Issue Subtitle (optional)"
              className="w-full h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
            <input
              type="text"
              value={magThemeQuote}
              onChange={(e) => setMagThemeQuote(e.target.value)}
              placeholder="Theme Quote (optional)"
              className="w-full h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={magLeadTitle}
                onChange={(e) => setMagLeadTitle(e.target.value)}
                placeholder="Lead Cover Story Title"
                className="h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
              <input
                type="text"
                value={magLeadAuthor}
                onChange={(e) => setMagLeadAuthor(e.target.value)}
                placeholder="Lead Story Author"
                className="h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={magEditorialNote}
              onChange={(e) => setMagEditorialNote(e.target.value)}
              placeholder="Editorial foreword note..."
              className="w-full p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
            <textarea
              rows={4}
              required
              value={magLeadContent}
              onChange={(e) => setMagLeadContent(e.target.value)}
              placeholder="Full lead cover essay text..."
              className="w-full p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={magPublished}
                  onChange={(e) => setMagPublished(e.target.checked)}
                />
                <span>Published</span>
              </label>
              <button
                type="submit"
                disabled={savingMag}
                className="btn-theme-solid h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {savingMag ? 'Publishing...' : editingMagId ? 'Update Issue' : 'Publish Issue'}
              </button>
            </div>
            {magFeedback && (
              <p className="text-xs text-emerald-500 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {magFeedback}
              </p>
            )}

            {magazineIssues.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pt-2 border-t border-slate-900/10 dark:border-white/10">
                {magazineIssues.map((iss) => (
                  <div key={iss.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/40 dark:bg-white/[0.03]">
                    <span className="truncate">
                      <strong>{iss.issueNumber}</strong> · {iss.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMagId(iss.id);
                          setMagNumber(iss.issueNumber);
                          setMagTitle(iss.title);
                          setMagSubtitle(iss.subtitle || '');
                          setMagThemeQuote(iss.themeQuote || '');
                          setMagEditorialNote(iss.editorialNote);
                          setMagLeadTitle(iss.leadTitle);
                          setMagLeadAuthor(iss.leadAuthor);
                          setMagLeadContent(iss.leadContent);
                          setMagCoverUrl(iss.coverImageUrl || '');
                          setMagPublished(iss.published !== false);
                        }}
                        className="p-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMagazineIssue(iss.id)}
                        className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB: MEDIA UPLOADS (Video, Reel, Picture & Audio) */}
      {tab === 'media' && (
        <AdminMediaManager
          firebaseUser={firebaseUser}
          isFirebaseAdmin={isFirebaseAdmin}
          adminToken={adminToken}
          mediaItems={mediaItems}
          onSaveMediaItem={onSaveMediaItem}
          onDeleteMediaItem={onDeleteMediaItem}
          onOpenMediaWindow={onOpenMediaWindow}
        />
      )}
    </div>
  );
};
