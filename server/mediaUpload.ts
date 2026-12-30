import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type UploadMediaKind = 'video' | 'reel' | 'photo' | 'audio';

export const MEDIA_UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'media-uploads');

export const SAFE_UPLOADED_FILENAME_RE =
  /^[a-f0-9-]{36}\.(mp4|webm|ogg|mov|mp3|m4a|wav|aac|flac|png|jpg|jpeg|webp|gif)$/i;

export const UPLOADED_MEDIA_URL_RE =
  /^\/api\/media-files\/([a-f0-9-]{36}\.(?:mp4|webm|ogg|mov|mp3|m4a|wav|aac|flac|png|jpg|jpeg|webp|gif))$/i;

export const MEDIA_SIZE_LIMITS: Record<UploadMediaKind, number> = {
  video: 80 * 1024 * 1024,
  reel: 80 * 1024 * 1024,
  audio: 50 * 1024 * 1024,
  photo: 12 * 1024 * 1024,
};

const EXT_TO_MIME: Record<string, string> = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  ogg: 'audio/ogg',
  mov: 'video/quicktime',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  wav: 'audio/wav',
  aac: 'audio/aac',
  flac: 'audio/flac',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
};

const ALLOWED_MIMES_BY_KIND: Record<UploadMediaKind, Record<string, string>> = {
  video: {
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/ogg': 'ogg',
    'video/quicktime': 'mov',
    'video/x-m4v': 'mp4',
  },
  reel: {
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/ogg': 'ogg',
    'video/quicktime': 'mov',
    'video/x-m4v': 'mp4',
  },
  audio: {
    'audio/mpeg': 'mp3',
    'audio/mp3': 'mp3',
    'audio/mp4': 'm4a',
    'audio/x-m4a': 'm4a',
    'audio/wav': 'wav',
    'audio/x-wav': 'wav',
    'audio/wave': 'wav',
    'audio/ogg': 'ogg',
    'application/ogg': 'ogg',
    'audio/aac': 'aac',
    'audio/x-aac': 'aac',
    'audio/flac': 'flac',
    'audio/x-flac': 'flac',
    'audio/webm': 'webm',
  },
  photo: {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif',
  },
};

export function ensureMediaUploadsDir(): void {
  if (!fs.existsSync(MEDIA_UPLOADS_DIR)) {
    fs.mkdirSync(MEDIA_UPLOADS_DIR, { recursive: true });
  }
}

export function resolveSafeMediaFilePath(filename: string): string | null {
  if (!SAFE_UPLOADED_FILENAME_RE.test(filename)) return null;
  const resolved = path.resolve(MEDIA_UPLOADS_DIR, filename);
  if (!resolved.startsWith(MEDIA_UPLOADS_DIR + path.sep)) return null;
  return resolved;
}

export function getMediaMimeByFilename(filename: string): string {
  const ext = path.extname(filename).slice(1).toLowerCase();
  return EXT_TO_MIME[ext] || 'application/octet-stream';
}

export function deleteUploadedMediaFileByUrl(url: string): void {
  const match = UPLOADED_MEDIA_URL_RE.exec((url || '').trim());
  if (!match) return;
  const resolved = resolveSafeMediaFilePath(match[1]);
  if (!resolved) return;
  try {
    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  } catch {
    // Non-fatal cleanup error
  }
}

function normalizeMime(rawHeader: string | undefined): string {
  return String(rawHeader || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
}

function extFromOriginalName(originalName: string | undefined): string {
  const ext = path.extname(String(originalName || '')).slice(1).toLowerCase();
  return ext;
}

export function resolveUploadExtension(
  kind: UploadMediaKind,
  rawMime: string | undefined,
  rawFilename: string | undefined,
): string | null {
  const mime = normalizeMime(rawMime);
  const allowedMap = ALLOWED_MIMES_BY_KIND[kind];
  if (mime && allowedMap[mime]) {
    return allowedMap[mime];
  }
  // Fallback to filename extension ONLY if Content-Type is generic octet-stream
  if (!mime || mime === 'application/octet-stream') {
    const ext = extFromOriginalName(rawFilename);
    const allowedExts = new Set(Object.values(allowedMap));
    if (allowedExts.has(ext)) return ext;
  }
  return null;
}

export function matchesMagicBytes(kind: UploadMediaKind, ext: string, head: Buffer): boolean {
  if (head.length < 4) return false;
  const ascii4 = head.subarray(0, 4).toString('ascii');
  const ascii8to12 = head.length >= 12 ? head.subarray(8, 12).toString('ascii') : '';
  const ftyp = head.length >= 8 ? head.subarray(4, 8).toString('ascii') : '';

  if (kind === 'photo') {
    if (ext === 'png') {
      return head.length >= 8 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
    }
    if (ext === 'jpg' || ext === 'jpeg') {
      return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    }
    if (ext === 'gif') {
      return ascii4 === 'GIF8';
    }
    if (ext === 'webp') {
      return ascii4 === 'RIFF' && ascii8to12 === 'WEBP';
    }
    return false;
  }

  if (kind === 'video' || kind === 'reel') {
    if (ext === 'mp4' || ext === 'mov') {
      return ftyp === 'ftyp' || ftyp === 'moov' || ftyp === 'wide' || ftyp === 'free' || ftyp === 'mdat';
    }
    if (ext === 'webm') {
      return head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3;
    }
    if (ext === 'ogg') {
      return ascii4 === 'OggS';
    }
    return false;
  }

  if (kind === 'audio') {
    if (ext === 'mp3') {
      const isId3 = head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33;
      const isFrameSync = head[0] === 0xff && (head[1] & 0xe0) === 0xe0;
      return isId3 || isFrameSync;
    }
    if (ext === 'm4a') {
      return ftyp === 'ftyp';
    }
    if (ext === 'wav') {
      return ascii4 === 'RIFF' && ascii8to12 === 'WAVE';
    }
    if (ext === 'ogg') {
      return ascii4 === 'OggS';
    }
    if (ext === 'flac') {
      return ascii4 === 'fLaC';
    }
    if (ext === 'aac') {
      const isAdts = head[0] === 0xff && (head[1] & 0xf0) === 0xf0;
      const isAdif = ascii4 === 'ADIF';
      const isId3 = head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33;
      return isAdts || isAdif || isId3;
    }
    if (ext === 'webm') {
      return head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3;
    }
    return false;
  }

  return false;
}

// --- Firebase ID Token Verification (zero IAM, uses Google public x509 certs) ---
interface FirebaseConfigLite {
  projectId: string;
  firestoreDatabaseId: string;
}

let cachedFirebaseConfig: FirebaseConfigLite | null = null;
function loadFirebaseConfig(): FirebaseConfigLite | null {
  if (cachedFirebaseConfig) return cachedFirebaseConfig;
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as Partial<FirebaseConfigLite>;
    if (parsed.projectId && parsed.firestoreDatabaseId) {
      cachedFirebaseConfig = {
        projectId: parsed.projectId,
        firestoreDatabaseId: parsed.firestoreDatabaseId,
      };
      return cachedFirebaseConfig;
    }
  } catch {
    return null;
  }
  return null;
}

let certCache: { certs: Record<string, string>; expiresAt: number } | null = null;
async function getGoogleSecureTokenCerts(): Promise<Record<string, string>> {
  if (certCache && Date.now() < certCache.expiresAt) {
    return certCache.certs;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
  );
  if (!resp.ok) {
    throw new Error('Could not fetch Google token signing certificates.');
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cc = resp.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cc);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600_000;
  certCache = { certs, expiresAt: Date.now() + ttlMs };
  return certs;
}

function decodeJwtPart(segment: string): Record<string, unknown> {
  const json = Buffer.from(segment, 'base64url').toString('utf-8');
  return JSON.parse(json) as Record<string, unknown>;
}

const BOOTSTRAP_ADMIN_EMAIL = 'godsonfc@gmail.com';

export interface VerifiedFirebaseAdmin {
  uid: string;
  email: string;
}

export async function verifyFirebaseUserIdToken(
  idToken: string | null | undefined,
): Promise<VerifiedFirebaseAdmin | null> {
  if (!idToken) return null;
  const parts = idToken.split('.');
  if (parts.length !== 3) return null;
  const cfg = loadFirebaseConfig();
  if (!cfg) return null;

  try {
    const header = decodeJwtPart(parts[0]);
    const payload = decodeJwtPart(parts[1]);
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') return null;

    const certs = await getGoogleSecureTokenCerts();
    const pem = certs[header.kid];
    if (!pem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const validSig = verifier.verify(pem, Buffer.from(parts[2], 'base64url'));
    if (!validSig) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    const iss = `https://securetoken.google.com/${cfg.projectId}`;
    if (payload.iss !== iss) return null;
    if (payload.aud !== cfg.projectId) return null;
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
    if (typeof payload.iat !== 'number' || payload.iat > nowSec + 120) return null;
    if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) return null;
    if (payload.email_verified !== true) return null;

    const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
    if (!email) return null;
    return { uid: payload.sub, email };
  } catch {
    return null;
  }
}

export async function verifyFirebaseAdminIdToken(
  idToken: string | null | undefined,
): Promise<VerifiedFirebaseAdmin | null> {
  const user = await verifyFirebaseUserIdToken(idToken);
  if (!user || !idToken) return null;
  if (user.email === BOOTSTRAP_ADMIN_EMAIL) {
    return user;
  }
  const cfg = loadFirebaseConfig();
  if (!cfg) return null;
  try {
    // Delegated admin check via Firestore REST API using the caller's own verified token (no IAM needed)
    const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(cfg.firestoreDatabaseId)}/documents/admins/${encodeURIComponent(user.uid)}`;
    const adminRes = await fetch(adminDocUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (adminRes.ok) {
      return user;
    }
    return null;
  } catch {
    return null;
  }
}
