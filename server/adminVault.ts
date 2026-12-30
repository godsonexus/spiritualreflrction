import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
  updatedAt: string;
}

interface AdminSession {
  token: string;
  role: 'super_admin' | 'editor';
  label: string;
  expiresAt: number;
}

export interface VaultArticleComment {
  id: string;
  articleId: string;
  ownerId: string;
  authorName: string;
  text: string;
  createdAt: string;
  updatedAt?: string;
  deleteTokenHash?: string;
}

export interface VaultArticle {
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
  createdAt: string;
  updatedAt: string;
  likedByClientIds: string[];
  comments: VaultArticleComment[];
}

export interface VaultTriestItem {
  id: string;
  kind: 'writing' | 'biography' | 'prayer';
  title: string;
  subtitle?: string;
  periodOrSource?: string;
  content: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VaultGalleryItem {
  id: string;
  title: string;
  caption?: string;
  category: string;
  imageUrl: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VaultMagazineIssue {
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
  createdAt: string;
  updatedAt: string;
}

export interface VaultMediaItem {
  id: string;
  kind: 'video' | 'reel' | 'photo' | 'audio';
  title: string;
  description: string;
  category: string;
  creatorName: string;
  mediaUrl: string;
  thumbnailUrl: string;
  duration: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  published: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServerVaultData {
  branding?: {
    brandName: string;
    logoDataUrl: string;
    logoScale: number;
    logoOffsetX: number;
    logoOffsetY: number;
    logoShape: 'circle' | 'rounded' | 'free';
    accentColor: 'champagne' | 'silver' | 'crimson' | 'emerald' | 'violet' | 'azure' | 'rose' | 'custom';
    dailyQuote?: string;
    headerBgDataUrl?: string;
    headerBgOffsetY?: number;
    updatedAt: string;
  };
  dailyContent: Record<string, Record<string, unknown>>;
  officialEvents: Array<Record<string, unknown>>;
  customNovenas: Array<Record<string, unknown>>;
  customPrayers: Array<Record<string, unknown>>;
  articles: VaultArticle[];
  triestItems: VaultTriestItem[];
  galleryItems: VaultGalleryItem[];
  magazineIssues: VaultMagazineIssue[];
  mediaItems: VaultMediaItem[];
}

const VAULT_DIR = path.resolve(process.cwd(), 'data', 'vault');
const CRED_FILE = path.join(VAULT_DIR, 'admin-credential.json');
const CONTENT_FILE = path.join(VAULT_DIR, 'content-vault.json');

const activeSessions = new Map<string, AdminSession>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function ensureVaultDir(): void {
  if (!fs.existsSync(VAULT_DIR)) {
    fs.mkdirSync(VAULT_DIR, { recursive: true });
  }
}

function hashPasswordScrypt(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

function verifyPasswordScrypt(password: string, stored: StoredAdminCredential): boolean {
  const { hash } = hashPasswordScrypt(password, stored.salt);
  const expectedBuf = Buffer.from(stored.hash, 'hex');
  const actualBuf = Buffer.from(hash, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function readStoredCredential(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(CRED_FILE)) return null;
    const raw = fs.readFileSync(CRED_FILE, 'utf-8');
    return JSON.parse(raw) as StoredAdminCredential;
  } catch {
    return null;
  }
}

function writeFileAtomic(filePath: string, content: string, mode = 0o600): void {
  ensureVaultDir();
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, content, { encoding: 'utf-8', mode });
  fs.renameSync(tmpPath, filePath);
}

function writeStoredCredential(cred: StoredAdminCredential): void {
  writeFileAtomic(CRED_FILE, JSON.stringify(cred, null, 2), 0o600);
}

export function getAdminAuthStatus() {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  const stored = readStoredCredential();
  return {
    configuredViaEnv: envPasscode.length > 0,
    claimed: envPasscode.length > 0 || stored !== null,
    recoveryConfigured: (process.env.ADMIN_RECOVERY_CODE || '').trim().length > 0,
  };
}

export function claimFirstAdminPassword(password: string): { ok: boolean; error?: string; token?: string } {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode.length > 0) {
    return { ok: false, error: 'Administrator passcode is configured via environment variables.' };
  }
  if (readStoredCredential() !== null) {
    return { ok: false, error: 'Administrator password has already been claimed. Please sign in.' };
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return { ok: false, error: 'Password must be between 8 and 128 characters.' };
  }
  const { salt, hash } = hashPasswordScrypt(password);
  const now = new Date().toISOString();
  const payload = JSON.stringify({ salt, hash, claimedAt: now, updatedAt: now }, null, 2);
  ensureVaultDir();
  try {
    const fd = fs.openSync(CRED_FILE, 'wx', 0o600);
    try {
      fs.writeFileSync(fd, payload, 'utf-8');
    } finally {
      fs.closeSync(fd);
    }
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === 'EEXIST') {
      return { ok: false, error: 'Administrator password has already been claimed. Please sign in.' };
    }
    throw err;
  }
  const token = issueAdminSession('super_admin', 'Vault Administrator');
  return { ok: true, token };
}

export function loginAdminPassword(password: string): { ok: boolean; error?: string; token?: string } {
  if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
    return { ok: false, error: 'Invalid credentials.' };
  }
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode.length > 0) {
    const envBuf = Buffer.from(envPasscode, 'utf-8');
    const passBuf = Buffer.from(password, 'utf-8');
    if (envBuf.length === passBuf.length && crypto.timingSafeEqual(envBuf, passBuf)) {
      return { ok: true, token: issueAdminSession('super_admin', 'Environment Administrator') };
    }
    return { ok: false, error: 'Invalid administrator passcode.' };
  }

  const stored = readStoredCredential();
  if (!stored) {
    return { ok: false, error: 'Administrator password has not been claimed yet.' };
  }
  if (!verifyPasswordScrypt(password, stored)) {
    return { ok: false, error: 'Invalid administrator password.' };
  }
  return { ok: true, token: issueAdminSession('super_admin', 'Vault Administrator') };
}

export function resetAdminPassword(
  newPassword: string,
  opts: { currentToken?: string | null; recoveryCode?: string },
): { ok: boolean; error?: string; token?: string } {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode.length > 0) {
    return {
      ok: false,
      error: 'Administrator passcode is managed by ADMIN_PASSCODE in environment secrets.',
    };
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
    return { ok: false, error: 'New password must be between 8 and 128 characters.' };
  }

  const sessionValid = opts.currentToken ? verifyAdminSession(opts.currentToken) !== null : false;
  const envRecovery = (process.env.ADMIN_RECOVERY_CODE || '').trim();
  const recoveryValid =
    envRecovery.length > 0 &&
    typeof opts.recoveryCode === 'string' &&
    Buffer.byteLength(envRecovery) === Buffer.byteLength(opts.recoveryCode) &&
    crypto.timingSafeEqual(Buffer.from(envRecovery), Buffer.from(opts.recoveryCode));

  if (!sessionValid && !recoveryValid) {
    return {
      ok: false,
      error: 'Active administrator session or valid ADMIN_RECOVERY_CODE is required to reset password.',
    };
  }

  const { salt, hash } = hashPasswordScrypt(newPassword);
  const existing = readStoredCredential();
  const now = new Date().toISOString();
  writeStoredCredential({
    salt,
    hash,
    claimedAt: existing?.claimedAt || now,
    updatedAt: now,
  });

  const token = issueAdminSession('super_admin', 'Vault Administrator');
  return { ok: true, token };
}

export function issueAdminSession(role: 'super_admin' | 'editor', label: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, {
    token,
    role,
    label,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

export function verifyAdminSession(token: string | undefined | null): AdminSession | null {
  if (!token) return null;
  const session = activeSessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return null;
  }
  return session;
}

export function revokeAdminSession(token: string | undefined | null): void {
  if (token) activeSessions.delete(token);
}

export function readVaultData(): ServerVaultData {
  try {
    if (!fs.existsSync(CONTENT_FILE)) {
      return {
        dailyContent: {},
        officialEvents: [],
        customNovenas: [],
        customPrayers: [],
        articles: [],
        triestItems: [],
        galleryItems: [],
        magazineIssues: [],
        mediaItems: [],
      };
    }
    const raw = fs.readFileSync(CONTENT_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<ServerVaultData>;
    return {
      branding: parsed.branding,
      dailyContent: parsed.dailyContent || {},
      officialEvents: Array.isArray(parsed.officialEvents) ? parsed.officialEvents : [],
      customNovenas: Array.isArray(parsed.customNovenas) ? parsed.customNovenas : [],
      customPrayers: Array.isArray(parsed.customPrayers) ? parsed.customPrayers : [],
      articles: Array.isArray(parsed.articles) ? parsed.articles : [],
      triestItems: Array.isArray(parsed.triestItems) ? parsed.triestItems : [],
      galleryItems: Array.isArray(parsed.galleryItems) ? parsed.galleryItems : [],
      magazineIssues: Array.isArray(parsed.magazineIssues) ? parsed.magazineIssues : [],
      mediaItems: Array.isArray(parsed.mediaItems) ? parsed.mediaItems : [],
    };
  } catch {
    return {
      dailyContent: {},
      officialEvents: [],
      customNovenas: [],
      customPrayers: [],
      articles: [],
      triestItems: [],
      galleryItems: [],
      magazineIssues: [],
      mediaItems: [],
    };
  }
}

export function writeVaultData(data: ServerVaultData): void {
  writeFileAtomic(CONTENT_FILE, JSON.stringify(data, null, 2), 0o600);
}
