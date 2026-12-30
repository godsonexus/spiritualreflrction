import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import {
  BIBLE_VERSIONS,
  type BibleVersionCode,
  getBibleBooks,
  getBibleChapter,
  getPassageTextByReference,
  modernizeVerseText,
  searchBible,
} from './server/bibleService.ts';
import { getDailyLiturgy, getMonthCalendar } from './server/liturgyService.ts';
import {
  claimFirstAdminPassword,
  getAdminAuthStatus,
  loginAdminPassword,
  readVaultData,
  resetAdminPassword,
  revokeAdminSession,
  verifyAdminSession,
  writeVaultData,
} from './server/adminVault.ts';
import {
  MEDIA_SIZE_LIMITS,
  MEDIA_UPLOADS_DIR,
  UPLOADED_MEDIA_URL_RE,
  type UploadMediaKind,
  deleteUploadedMediaFileByUrl,
  ensureMediaUploadsDir,
  getMediaMimeByFilename,
  matchesMagicBytes,
  resolveSafeMediaFilePath,
  resolveUploadExtension,
  verifyFirebaseAdminIdToken,
  verifyFirebaseUserIdToken,
} from './server/mediaUpload.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function extractBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAdminMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  const token = extractBearerToken(req);
  const session = verifyAdminSession(token);
  if (!session) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  (req as express.Request & { adminSession?: typeof session }).adminSession = session;
  next();
}

async function requireAdminOrFirebaseMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): Promise<void> {
  const bearer = extractBearerToken(req);
  const vaultSession = verifyAdminSession(bearer);
  if (vaultSession) {
    next();
    return;
  }
  const fbHeader = req.headers['x-firebase-id-token'];
  const fbToken =
    (typeof fbHeader === 'string' && fbHeader.trim()) ||
    (bearer && bearer.split('.').length === 3 ? bearer : '');
  if (fbToken) {
    const fbAdmin = await verifyFirebaseAdminIdToken(fbToken);
    if (fbAdmin) {
      next();
      return;
    }
  }
  res.status(401).json({ error: 'Administrator authentication required to upload media.' });
}

function isValidDateKey(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

function createRateLimiter(maxRequests: number, windowMs: number, message: string) {
  const hits = new Map<string, number[]>();
  const MAX_TRACKED_KEYS = 2000;
  return (req: express.Request, res: express.Response, next: express.NextFunction): void => {
    const key = String(req.ip || req.socket.remoteAddress || 'unknown').slice(0, 80);
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - recent[0])) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({ error: message });
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > MAX_TRACKED_KEYS) {
      for (const [k, timestamps] of hits) {
        if (timestamps.every((ts) => now - ts >= windowMs)) {
          hits.delete(k);
        }
      }
    }
    next();
  };
}

function hashDeleteToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function sanitizePublicArticle(
  article: ReturnType<typeof readVaultData>['articles'][number],
  viewerClientId: string,
  isAdmin: boolean,
) {
  const likedBy = Array.isArray(article.likedByClientIds) ? article.likedByClientIds : [];
  const viewerLiked = Boolean(viewerClientId && likedBy.includes(viewerClientId));
  const comments = Array.isArray(article.comments)
    ? article.comments.map((c) => {
        const safeComment = { ...c };
        delete safeComment.deleteTokenHash;
        if (!isAdmin && (!viewerClientId || c.ownerId !== viewerClientId)) {
          safeComment.ownerId = '';
        }
        return safeComment;
      })
    : [];
  return {
    ...article,
    likedByClientIds: viewerLiked ? [viewerClientId] : [],
    comments,
  };
}

const MAX_BIBLE_VERSION_CACHE = 200;
const MAX_TRANSLATE_PAYLOAD_BYTES = 60_000;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });
  app.use(express.json({ limit: '4mb' }));

  const adminAuthLimiter = createRateLimiter(
    12,
    15 * 60 * 1000,
    'Too many administrator sign-in attempts. Please wait 15 minutes and try again.',
  );
  const translateLimiter = createRateLimiter(
    45,
    60 * 1000,
    'Translation rate limit reached. Please wait a moment and try again.',
  );
  const ttsLimiter = createRateLimiter(
    30,
    60 * 1000,
    'Voice narration rate limit reached. Please wait a moment and try again.',
  );
  const vulgateLimiter = createRateLimiter(
    10,
    60 * 1000,
    'Latin Vulgate rendering rate limit reached. Please wait a moment and try again.',
  );
  const engagementLimiter = createRateLimiter(
    30,
    60 * 1000,
    'Too many actions in a short time. Please wait a moment and try again.',
  );

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'Spiritual Reflections', timestamp: new Date().toISOString() });
  });

  // --- Bible API (Complete 73-book Douay-Rheims Catholic Bible + Versions) ---
  app.get('/api/bible/books', (_req, res) => {
    try {
      res.json({
        books: getBibleBooks(),
        translation: 'Douay-Rheims Catholic Bible (Challoner)',
        versions: BIBLE_VERSIONS,
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load Bible books.' });
    }
  });

  const bibleVersionCache = new Map<string, { verses: Array<{ verse: number; text: string }>; note?: string }>();

  app.get('/api/bible/chapter/:bookId/:chapter', async (req, res) => {
    const bookId = String(req.params.bookId || '');
    const chapterNum = Number(req.params.chapter);
    const rawVersion = String(req.query.version || 'drb').toLowerCase();
    const version: BibleVersionCode = ['drb', 'rsvce', 'nabre', 'jb', 'vulgate'].includes(rawVersion)
      ? (rawVersion as BibleVersionCode)
      : 'drb';

    if (!Number.isInteger(chapterNum) || chapterNum < 1 || chapterNum > 150) {
      res.status(400).json({ error: 'Invalid chapter number.' });
      return;
    }
    const chapter = getBibleChapter(bookId, chapterNum);
    if (!chapter) {
      res.status(404).json({ error: 'Book or chapter not found.' });
      return;
    }

    if (version === 'drb') {
      res.json({ ...chapter, version });
      return;
    }

    if (version === 'vulgate') {
      const cacheKey = `${chapter.book.id}:${chapterNum}:vulgate`;
      if (bibleVersionCache.has(cacheKey)) {
        const hit = bibleVersionCache.get(cacheKey)!;
        res.json({ ...chapter, verses: hit.verses, version, versionNote: hit.note });
        return;
      }
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey) {
        let allowed = false;
        vulgateLimiter(req, res, () => {
          allowed = true;
        });
        if (!allowed) return;
        try {
          const ai = new GoogleGenAI({
            apiKey,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
          });
          const payload = chapter.verses.map((v) => ({ verse: v.verse, text: v.text }));
          const serialized = JSON.stringify(payload);
          const vulgateInstruction =
            'You are a Catholic Biblical scholar. Render each verse in the JSON array into authentic Nova Vulgata / Latin Vulgate Scripture text. Preserve every verse number exactly and return ONLY a JSON array of {"verse": number, "text": string}.';

          let parsed: unknown = null;
          for (const modelName of ['gemini-3.5-flash-lite', 'gemini-4-hydrogen']) {
            try {
              const interaction = await withTimeout(
                ai.interactions.create({
                  model: modelName,
                  store: false,
                  system_instruction: vulgateInstruction,
                  input: serialized,
                  response_format: { type: 'text', mime_type: 'application/json' },
                  generation_config: { thinking_level: 'low' },
                }),
                15000,
                'Vulgate rendering timed out.',
              );
              const candidate = extractJsonObject((interaction.output_text || '').trim());
              if (Array.isArray(candidate) && candidate.length === chapter.verses.length) {
                parsed = candidate;
                break;
              }
            } catch {
              // Try next model
            }
          }

          if (Array.isArray(parsed) && parsed.length === chapter.verses.length) {
            if (bibleVersionCache.size >= MAX_BIBLE_VERSION_CACHE) {
              const oldestKey = bibleVersionCache.keys().next().value;
              if (oldestKey) bibleVersionCache.delete(oldestKey);
            }
            bibleVersionCache.set(cacheKey, { verses: parsed });
            res.json({ ...chapter, verses: parsed, version });
            return;
          }
        } catch {
          // Fall through cleanly to Douay-Rheims base with Latin Vulgate note
        }
      }
      res.json({
        ...chapter,
        version,
        versionNote: 'Showing Douay-Rheims base (translated directly from the Latin Vulgate). Configure GEMINI_API_KEY for full Latin text.',
      });
      return;
    }

    const modernizedVerses = chapter.verses.map((v) => ({
      verse: v.verse,
      text: modernizeVerseText(v.text, version),
    }));
    res.json({ ...chapter, verses: modernizedVerses, version });
  });

  app.get('/api/bible/passage', (req, res) => {
    const ref = String(req.query.ref || '').trim();
    if (!ref || ref.length > 100) {
      res.status(400).json({ error: 'Invalid passage reference.' });
      return;
    }
    res.json(getPassageTextByReference(ref));
  });

  app.get('/api/bible/search', (req, res) => {
    const q = String(req.query.q || '').trim();
    const testament = req.query.testament === 'OT' || req.query.testament === 'NT' ? req.query.testament : undefined;
    const book = typeof req.query.book === 'string' && req.query.book.trim() ? req.query.book.trim() : undefined;
    const limit = Number(req.query.limit || 40);
    if (q.length < 2) {
      res.status(400).json({ error: 'Search query must be at least 2 characters.' });
      return;
    }
    res.json({ query: q, results: searchBible(q, testament, book, limit) });
  });

  // --- Catholic Liturgical Calendar API ---
  app.get('/api/liturgy/day', (req, res) => {
    const dateParam = req.query.date;
    const todayKey = new Date().toISOString().slice(0, 10);
    const dateKey = isValidDateKey(dateParam) ? dateParam : todayKey;
    const base = getDailyLiturgy(dateKey);
    const vault = readVaultData();
    const override = vault.dailyContent[dateKey];
    res.json({
      ...base,
      ...(override || {}),
      dateKey,
      hasAdminOverride: Boolean(override),
    });
  });

  app.get('/api/liturgy/month', (req, res) => {
    const now = new Date();
    const year = Number(req.query.year || now.getFullYear());
    const month = Number(req.query.month || now.getMonth() + 1);
    if (!Number.isInteger(year) || year < 1900 || year > 2199 || !Number.isInteger(month) || month < 1 || month > 12) {
      res.status(400).json({ error: 'Invalid year or month parameter.' });
      return;
    }
    res.json({ year, month, days: getMonthCalendar(year, month) });
  });

  // --- Server-Side Multi-Language Translation (Readings, Reflections, Rosary, Novenas) ---
  const LANGUAGE_NAMES: Record<string, string> = {
    en: 'English',
    fr: 'French',
    it: 'Italian',
    zh: 'Simplified Chinese',
    sw: 'Swahili',
    nl: 'Dutch',
    de: 'German',
    es: 'Spanish',
    la: 'Ecclesiastical Latin',
  };
  const translationCache = new Map<string, unknown>();

  const TRANSLATION_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const;
  const LITERARY_TRANSLATION_MODELS = ['gemini-helium', 'gemini-4-hydrogen'] as const;

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    return Promise.race([
      promise.finally(() => {
        if (timer) clearTimeout(timer);
      }),
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error(label)), ms);
      }),
    ]);
  }

  function isSafeMediaUrl(url: string): boolean {
    if (!url) return true;
    return (
      /^https?:\/\//i.test(url) ||
      UPLOADED_MEDIA_URL_RE.test(url) ||
      /^\/assets\/[a-zA-Z0-9._\-\/]+$/.test(url) ||
      /^\/src\/assets\/[a-zA-Z0-9._\-\/]+$/.test(url) ||
      /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url)
    );
  }

  function extractJsonObject(raw: string): unknown {
    const trimmed = raw.trim();
    if (!trimmed) throw new Error('Empty translation response.');
    const withoutFences = trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    return JSON.parse(withoutFences);
  }

  function isTransientTranslationError(err: unknown): boolean {
    const msg = err instanceof Error ? err.message : String(err || '');
    return /503|429|500|502|504|UNAVAILABLE|overloaded|high demand|RESOURCE_EXHAUSTED|DEADLINE_EXCEEDED|timed out/i.test(msg);
  }

  app.post('/api/translate/content', translateLimiter, async (req, res) => {
    const body = req.body || {};
    const targetLanguage = String(body.targetLanguage || 'en').trim();
    const sourceLanguage = String(body.sourceLanguage || 'en').trim();
    const kind = String(body.kind || 'liturgy').slice(0, 40);
    const cacheKey = String(body.cacheKey || '').slice(0, 180);
    const payload = body.payload;

    if (!payload || typeof payload !== 'object') {
      res.status(400).json({ error: 'Translation payload object is required.' });
      return;
    }

    const serializedSize = Buffer.byteLength(JSON.stringify(payload), 'utf-8');
    if (serializedSize > MAX_TRANSLATE_PAYLOAD_BYTES) {
      res.status(413).json({ error: 'Translation content exceeds the maximum allowed size.' });
      return;
    }

    const langName = LANGUAGE_NAMES[targetLanguage];
    if (!langName) {
      res.status(400).json({ error: 'Unsupported target language.' });
      return;
    }

    const sourceLangName = LANGUAGE_NAMES[sourceLanguage];
    if (!sourceLangName) {
      res.status(400).json({ error: 'Unsupported source language.' });
      return;
    }

    if (targetLanguage === sourceLanguage) {
      res.json({ translated: payload, cached: true });
      return;
    }

    const langPair = sourceLanguage === 'en' ? targetLanguage : `${sourceLanguage}->${targetLanguage}`;
    const fullKey = `${langPair}:${kind}:${cacheKey || JSON.stringify(payload).slice(0, 120)}`;
    if (translationCache.has(fullKey)) {
      res.json({ translated: translationCache.get(fullKey), cached: true });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'Translation service is unavailable until GEMINI_API_KEY is configured in Settings > Secrets.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const isFrTriest = kind === 'fr_triest';
    const fromClause = sourceLanguage === 'en' ? '' : ` from ${sourceLangName}`;
    const systemInstruction = isFrTriest
      ? `You are an expert literary translator specializing in 19th-century Flemish/Dutch Catholic spiritual writings, specifically the sermons, letters, and meditations of Fr. Peter Joseph Triest (founder of the Brothers of Charity). Translate every non-empty string value in the provided JSON object accurately, warmly, and idiomatically${fromClause} into natural, reverent literary ${langName}. Avoid stiff literal calques while remaining completely faithful to the original meaning, spiritual tone, sentence rhythm, and devotional nuances. Preserve the exact JSON structure, all property keys (such as "triestText" and "triestRef"), quotation marks, line breaks, and any empty strings unchanged. Translate parenthetical Dutch source notes naturally into ${langName} (for example, "(Niet-gedateerd sermoen)" as "(undated sermon)" in English, "(sermon non daté)" in French, "(sermone non datato)" in Italian, "(mahubiri yasiyo na tarehe)" in Swahili; and likewise translate words like "Brief", "Sermoen", "Geschriften", "Conferentie", "Meditaties", "Regel" while keeping years and numbers intact). Never leave Dutch phrases untranslated. Return ONLY valid JSON matching the input structure.`
      : `You are a Roman Catholic liturgical translator. Translate every human-readable string value in the provided JSON object accurately and reverently${fromClause} into ${langName}, using authentic Catholic liturgical and biblical phrasing in ${langName}. Preserve the exact JSON structure, all property keys, all arrays and their lengths, all numbers, IDs, dates (YYYY-MM-DD), and any empty strings unchanged. For Bible references (like "Luke 1:26-38"), translate the book name into ${langName} while keeping chapter and verse numbers intact. Return ONLY valid JSON matching the input structure.`;

    const modelsToTry = isFrTriest ? LITERARY_TRANSLATION_MODELS : TRANSLATION_MODELS;
    const thinkingLevel = isFrTriest ? 'medium' : 'low';
    const requestTimeoutMs = isFrTriest ? 30000 : 20000;

    const serializedInput = JSON.stringify(payload);
    let lastError: unknown = null;

    for (const modelName of modelsToTry) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const interaction = await withTimeout(
            ai.interactions.create({
              model: modelName,
              store: false,
              system_instruction: systemInstruction,
              input: serializedInput,
              response_format: { type: 'text', mime_type: 'application/json' },
              generation_config: { thinking_level: thinkingLevel },
            }),
            requestTimeoutMs,
            'Translation request timed out.',
          );

          const rawText = (interaction.output_text || '').trim();
          const parsed = extractJsonObject(rawText);
          if (!parsed || typeof parsed !== 'object') {
            throw new Error('Malformed translation JSON returned.');
          }

          if (translationCache.size > 800) {
            const firstKey = translationCache.keys().next().value;
            if (firstKey) translationCache.delete(firstKey);
          }
          translationCache.set(fullKey, parsed);
          res.json({ translated: parsed, cached: false, model: modelName });
          return;
        } catch (err) {
          lastError = err;
          if (!isTransientTranslationError(err)) {
            break;
          }
          await sleep(attempt === 0 ? 350 : 750);
        }
      }
    }

    const message = lastError instanceof Error ? lastError.message : 'Translation failed.';
    res.status(502).json({ error: `Unable to translate into ${langName}: ${message}` });
  });

  // --- Server-Side Human Voice TTS (Fast Multi-Model Gemini TTS with PCM→WAV wrapping) ---
  const ALLOWED_TTS_VOICES = new Set(['Charon', 'Kore', 'Zephyr', 'Fenrir', 'Puck']);
  const TTS_LANGUAGE_CODES: Record<string, string | undefined> = {
    en: 'en-US',
    fr: 'fr-FR',
    it: 'it-IT',
    zh: 'zh-CN',
    sw: 'sw-TZ',
    nl: 'nl-NL',
    de: 'de-DE',
    es: 'es-ES',
    la: undefined, // Let the model pronounce Ecclesiastical Latin naturally
  };
  const MAX_TTS_CACHE_ITEMS = 120;
  const MAX_TTS_CACHE_BYTES = 24 * 1024 * 1024;
  const ttsCache = new Map<string, { buffer: Buffer; mimeType: string; bytes: number }>();
  const ttsModelCooldownUntil = new Map<string, number>();
  let ttsCacheTotalBytes = 0;

  let cachedAudioAi: GoogleGenAI | null = null;
  let cachedAudioKey = '';
  const getAudioAi = (): GoogleGenAI | null => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    if (!cachedAudioAi || cachedAudioKey !== apiKey) {
      cachedAudioAi = new GoogleGenAI({
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
          retryOptions: { attempts: 1 },
        },
      });
      cachedAudioKey = apiKey;
    }
    return cachedAudioAi;
  };

  const isQuotaError = (err: unknown): boolean => {
    const status = (err as { status?: number })?.status;
    if (status === 429) return true;
    const msg = String((err as Error)?.message || err || '').toLowerCase();
    return (
      msg.includes('429') ||
      msg.includes('rate limit') ||
      msg.includes('quota') ||
      msg.includes('resource_exhausted')
    );
  };

  function ensureWavBuffer(rawBuffer: Buffer, rawMimeType?: string): { buffer: Buffer; mimeType: string } {
    // Already a valid RIFF/WAVE file
    if (
      rawBuffer.byteLength >= 44 &&
      rawBuffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      rawBuffer.subarray(8, 12).toString('ascii') === 'WAVE'
    ) {
      return { buffer: rawBuffer, mimeType: 'audio/wav' };
    }
    // Wrap headerless 16-bit signed LE PCM (audio/L16 or audio/l16) into a standard WAV container
    const mime = rawMimeType || '';
    const rateMatch = /rate=(\d+)/i.exec(mime);
    const channelsMatch = /channels=(\d+)/i.exec(mime);
    const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
    const numChannels = channelsMatch ? Number(channelsMatch[1]) || 1 : 1;
    const bitsPerSample = 16;
    const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const dataSize = rawBuffer.byteLength;
    const header = Buffer.alloc(44);
    header.write('RIFF', 0, 'ascii');
    header.writeUInt32LE(36 + dataSize, 4);
    header.write('WAVE', 8, 'ascii');
    header.write('fmt ', 12, 'ascii');
    header.writeUInt32LE(16, 16); // PCM chunk size
    header.writeUInt16LE(1, 20); // PCM format
    header.writeUInt16LE(numChannels, 22);
    header.writeUInt32LE(sampleRate, 24);
    header.writeUInt32LE(byteRate, 28);
    header.writeUInt16LE(blockAlign, 32);
    header.writeUInt16LE(bitsPerSample, 34);
    header.write('data', 36, 'ascii');
    header.writeUInt32LE(dataSize, 40);
    return { buffer: Buffer.concat([header, rawBuffer]), mimeType: 'audio/wav' };
  }

  const setTtsCache = (key: string, buffer: Buffer, mimeType: string) => {
    if (ttsCache.has(key)) {
      const prev = ttsCache.get(key)!;
      ttsCacheTotalBytes -= prev.bytes;
      ttsCache.delete(key);
    }
    const bytes = buffer.byteLength;
    while (
      ttsCache.size > 0 &&
      (ttsCache.size >= MAX_TTS_CACHE_ITEMS || ttsCacheTotalBytes + bytes > MAX_TTS_CACHE_BYTES)
    ) {
      const oldestKey = ttsCache.keys().next().value;
      if (!oldestKey) break;
      const oldest = ttsCache.get(oldestKey);
      if (oldest) ttsCacheTotalBytes -= oldest.bytes;
      ttsCache.delete(oldestKey);
    }
    if (bytes <= MAX_TTS_CACHE_BYTES / 2) {
      ttsCache.set(key, { buffer, mimeType, bytes });
      ttsCacheTotalBytes += bytes;
    }
  };

  app.post('/api/tts/speak', ttsLimiter, async (req, res) => {
    const body = req.body || {};
    const rawText = typeof body.text === 'string' ? body.text : '';
    const text = rawText.replace(/\s+/g, ' ').trim();
    if (!text) {
      res.status(400).json({ error: 'Text is required for speech generation.' });
      return;
    }
    if (text.length > 4200) {
      res.status(400).json({ error: 'Speech chunk exceeds maximum length of 4200 characters.' });
      return;
    }

    const rawVoice = typeof body.voice === 'string' ? body.voice.trim() : 'Charon';
    const voice = ALLOWED_TTS_VOICES.has(rawVoice) ? rawVoice : 'Charon';
    const langKey = typeof body.language === 'string' ? body.language.trim().toLowerCase() : 'en';
    const speechLang = langKey in TTS_LANGUAGE_CODES ? TTS_LANGUAGE_CODES[langKey] : 'en-US';
    const rawStyle = typeof body.style === 'string' ? body.style.trim().slice(0, 220) : '';
    const style =
      rawStyle ||
      'Warm, reverent, unhurried human narrator reading a sacred Catholic prayer or reflection with natural breathing, calm clarity, and gentle pacing.';

    const cacheKey = crypto
      .createHash('sha256')
      .update(`${voice}|${langKey}|${text}`)
      .digest('hex');

    const cached = ttsCache.get(cacheKey);
    if (cached) {
      ttsCache.delete(cacheKey);
      ttsCache.set(cacheKey, cached);
      res.setHeader('Content-Type', cached.mimeType);
      res.setHeader('Content-Length', String(cached.buffer.byteLength));
      res.setHeader('Cache-Control', 'private, max-age=86400');
      res.setHeader('X-TTS-Cache', 'HIT');
      res.end(cached.buffer);
      return;
    }

    const audioAi = getAudioAi();
    if (!audioAi) {
      res.status(503).json({
        error: 'Human voice service is unavailable until GEMINI_API_KEY is configured in Settings > Secrets.',
      });
      return;
    }

    const TTS_COOLDOWN_MS = 60_000;
    const TTS_QUOTA_COOLDOWN_MS = 10 * 60_000;
    const nowMs = Date.now();
    const providers: Array<{
      name: string;
      run: () => Promise<{ buffer: Buffer; mimeType: string }>;
    }> = [
      {
        name: 'gemini-3.8-flash-lite-tts',
        run: async () => {
          const speechConfigEntry: { voice: string; language?: string } = { voice };
          if (speechLang) {
            speechConfigEntry.language = speechLang;
          }
          const interaction = await withTimeout(
            audioAi.interactions.create({
              model: 'gemini-3.8-flash-lite-tts',
              input: [
                {
                  type: 'text',
                  text,
                  annotations: [{ type: 'speech_metadata', style }],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: { speech_config: [speechConfigEntry] },
              store: false,
            }),
            6500,
            'Primary voice model timed out.',
          );
          const audio = interaction.output_audio;
          if (!audio?.data) throw new Error('No audio returned by voice model.');
          return ensureWavBuffer(Buffer.from(audio.data, 'base64'), audio.mime_type);
        },
      },
      {
        name: 'gemini-3.1-flash-tts-preview',
        run: async () => {
          const response = await withTimeout(
            audioAi.models.generateContent({
              model: 'gemini-3.1-flash-tts-preview',
              contents: text,
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: voice },
                  },
                },
              },
            }),
            6500,
            'Backup voice model timed out.',
          );
          const part = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          if (!part?.data) throw new Error('No audio returned by backup voice model.');
          return ensureWavBuffer(Buffer.from(part.data, 'base64'), part.mimeType);
        },
      },
      {
        name: 'gemini-3.8-flash-tts',
        run: async () => {
          const speechConfigEntry: { voice: string; language?: string } = { voice };
          if (speechLang) {
            speechConfigEntry.language = speechLang;
          }
          const interaction = await withTimeout(
            audioAi.interactions.create({
              model: 'gemini-3.8-flash-tts',
              input: [
                {
                  type: 'text',
                  text,
                  annotations: [{ type: 'speech_metadata', style }],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: { speech_config: [speechConfigEntry] },
              store: false,
            }),
            6500,
            'Tertiary voice model timed out.',
          );
          const audio = interaction.output_audio;
          if (!audio?.data) throw new Error('No audio returned by voice model.');
          return ensureWavBuffer(Buffer.from(audio.data, 'base64'), audio.mime_type);
        },
      },
    ];

    // If every model is currently in cooldown from quota exhaustion, return 429 immediately
    const healthyProviders = providers.filter(
      (p) => (ttsModelCooldownUntil.get(p.name) || 0) <= nowMs,
    );
    if (healthyProviders.length === 0) {
      res.status(429).json({
        code: 'TTS_QUOTA',
        error: 'Cloud human voice daily quota reached; switching to device voice.',
      });
      return;
    }

    let lastError: unknown = null;
    let sawQuotaError = false;
    for (const provider of healthyProviders) {
      try {
        const result = await provider.run();
        ttsModelCooldownUntil.delete(provider.name);
        setTtsCache(cacheKey, result.buffer, result.mimeType);
        res.setHeader('Content-Type', result.mimeType);
        res.setHeader('Content-Length', String(result.buffer.byteLength));
        res.setHeader('Cache-Control', 'private, max-age=86400');
        res.setHeader('X-TTS-Cache', 'MISS');
        res.setHeader('X-TTS-Model', provider.name);
        res.end(result.buffer);
        return;
      } catch (err) {
        lastError = err;
        const quota = isQuotaError(err);
        if (quota) sawQuotaError = true;
        ttsModelCooldownUntil.set(
          provider.name,
          Date.now() + (quota ? TTS_QUOTA_COOLDOWN_MS : TTS_COOLDOWN_MS),
        );
      }
    }

    const message = lastError instanceof Error ? lastError.message : 'Speech generation failed.';
    if (sawQuotaError) {
      res.status(429).json({
        code: 'TTS_QUOTA',
        error: 'Cloud human voice daily quota reached; switching to device voice.',
      });
      return;
    }
    res.status(502).json({ error: `Unable to generate human voice: ${message}` });
  });

  // --- Public Server Vault Overrides ---
  app.get('/api/public/vault', (req, res) => {
    const vault = readVaultData();
    const isAdmin = verifyAdminSession(extractBearerToken(req)) !== null;
    const rawViewerId = String(req.headers['x-client-id'] || req.query.clientId || '');
    const viewerClientId = rawViewerId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
    const articles = (vault.articles || [])
      .filter((a) => a.published !== false || isAdmin)
      .map((a) => sanitizePublicArticle(a, viewerClientId, isAdmin));
    const triestItems = (vault.triestItems || []).filter((item) => item.published !== false || isAdmin);
    const galleryItems = (vault.galleryItems || []).filter((item) => item.published !== false || isAdmin);
    const magazineIssues = (vault.magazineIssues || []).filter((item) => item.published !== false || isAdmin);
    const mediaItems = (vault.mediaItems || []).filter((item) => item.published !== false || isAdmin);
    res.json({
      branding: vault.branding || null,
      dailyContent: vault.dailyContent,
      officialEvents: vault.officialEvents,
      customNovenas: vault.customNovenas,
      customPrayers: vault.customPrayers,
      articles,
      triestItems,
      galleryItems,
      magazineIssues,
      mediaItems,
    });
  });

  // --- Admin Authentication Routes ---
  app.get('/api/admin/auth/status', (req, res) => {
    const token = extractBearerToken(req);
    const session = verifyAdminSession(token);
    res.json({
      ...getAdminAuthStatus(),
      authenticated: Boolean(session),
      role: session?.role || null,
      label: session?.label || null,
    });
  });

  app.post('/api/admin/auth/claim', adminAuthLimiter, (req, res) => {
    const { password } = req.body || {};
    const result = claimFirstAdminPassword(password);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ ok: true, token: result.token });
  });

  app.post('/api/admin/auth/login', adminAuthLimiter, (req, res) => {
    const { password } = req.body || {};
    const result = loginAdminPassword(password);
    if (!result.ok) {
      res.status(401).json({ error: result.error });
      return;
    }
    res.json({ ok: true, token: result.token });
  });

  app.post('/api/admin/auth/reset', adminAuthLimiter, (req, res) => {
    const { newPassword, recoveryCode } = req.body || {};
    const token = extractBearerToken(req);
    const result = resetAdminPassword(newPassword, { currentToken: token, recoveryCode });
    if (!result.ok) {
      res.status(403).json({ error: result.error });
      return;
    }
    res.json({ ok: true, token: result.token });
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    revokeAdminSession(extractBearerToken(req));
    res.json({ ok: true });
  });

  // --- Protected Admin Content Management Routes ---
  app.post('/api/admin/content/branding', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    const logoDataUrl = typeof body.logoDataUrl === 'string' ? body.logoDataUrl : '';
    if (
      logoDataUrl &&
      (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(logoDataUrl) || logoDataUrl.length > 250000)
    ) {
      res.status(400).json({ error: 'Logo must be a PNG, JPEG, or WebP image under 250KB.' });
      return;
    }
    const headerBgDataUrl = typeof body.headerBgDataUrl === 'string' ? body.headerBgDataUrl : '';
    if (
      headerBgDataUrl &&
      (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(headerBgDataUrl) ||
        headerBgDataUrl.length > 250000)
    ) {
      res
        .status(400)
        .json({ error: 'Header background must be a PNG, JPEG, or WebP image under 250KB.' });
      return;
    }
    const rawHeaderBgOffsetY = Number(body.headerBgOffsetY);
    const headerBgOffsetY = Number.isFinite(rawHeaderBgOffsetY)
      ? Math.min(100, Math.max(0, Math.round(rawHeaderBgOffsetY)))
      : 38;
    const dailyQuote =
      typeof body.dailyQuote === 'string' ? body.dailyQuote.trim().slice(0, 400) : '';
    const vault = readVaultData();
    vault.branding = {
      brandName: String(body.brandName || 'CALENDER').slice(0, 60),
      logoDataUrl,
      logoScale: Math.min(3, Math.max(0.3, Number(body.logoScale || 1))),
      logoOffsetX: Math.min(200, Math.max(-200, Number(body.logoOffsetX || 0))),
      logoOffsetY: Math.min(200, Math.max(-200, Number(body.logoOffsetY || 0))),
      logoShape: ['circle', 'rounded', 'free'].includes(body.logoShape) ? body.logoShape : 'circle',
      accentColor: ['champagne', 'silver', 'crimson', 'emerald', 'violet', 'azure', 'rose', 'custom'].includes(body.accentColor)
        ? body.accentColor
        : 'champagne',
      dailyQuote,
      headerBgDataUrl,
      headerBgOffsetY,
      updatedAt: new Date().toISOString(),
    };
    writeVaultData(vault);
    res.json({ ok: true, branding: vault.branding });
  });

  app.post('/api/admin/content/daily', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    if (!isValidDateKey(body.dateKey)) {
      res.status(400).json({ error: 'Valid dateKey (YYYY-MM-DD) is required.' });
      return;
    }
    const vault = readVaultData();
    const sanitized = {
      dateKey: body.dateKey,
      celebrationTitle: String(body.celebrationTitle || '').slice(0, 200),
      liturgicalRank: String(body.liturgicalRank || 'Memorial').slice(0, 80),
      liturgicalColor: ['green', 'white', 'purple', 'red', 'rose'].includes(body.liturgicalColor)
        ? body.liturgicalColor
        : 'white',
      saintName: String(body.saintName || '').slice(0, 160),
      saintBio: String(body.saintBio || '').slice(0, 4000),
      firstReadingRef: String(body.firstReadingRef || '').slice(0, 120),
      firstReadingText: String(body.firstReadingText || '').slice(0, 8000),
      psalmRef: String(body.psalmRef || '').slice(0, 120),
      psalmResponse: String(body.psalmResponse || '').slice(0, 400),
      psalmText: String(body.psalmText || '').slice(0, 6000),
      secondReadingRef: String(body.secondReadingRef || '').slice(0, 120),
      secondReadingText: String(body.secondReadingText || '').slice(0, 8000),
      gospelRef: String(body.gospelRef || '').slice(0, 120),
      gospelText: String(body.gospelText || '').slice(0, 10000),
      reflectionTitle: String(body.reflectionTitle || '').slice(0, 200),
      reflectionBody: String(body.reflectionBody || '').slice(0, 10000),
      practicalLesson: String(body.practicalLesson || '').slice(0, 3000),
      shortPrayer: String(body.shortPrayer || '').slice(0, 3000),
      closingMessage: String(body.closingMessage || '').slice(0, 1000),
      published: body.published !== false,
      updatedAt: new Date().toISOString(),
    };
    vault.dailyContent[body.dateKey] = sanitized;
    writeVaultData(vault);
    res.json({ ok: true, dailyContent: sanitized });
  });

  app.post('/api/admin/content/events', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    if (!isValidDateKey(body.dateKey) || !String(body.title || '').trim()) {
      res.status(400).json({ error: 'dateKey and title are required.' });
      return;
    }
    const vault = readVaultData();
    const id = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || `evt_${Date.now()}`;
    const record = {
      id,
      dateKey: body.dateKey,
      title: String(body.title).slice(0, 160),
      description: String(body.description || '').slice(0, 2000),
      category: ['solemnity', 'feast', 'memorial', 'charity_rome', 'parish'].includes(body.category)
        ? body.category
        : 'feast',
      liturgicalColor: ['green', 'white', 'purple', 'red', 'rose'].includes(body.liturgicalColor)
        ? body.liturgicalColor
        : 'white',
      published: true,
      updatedAt: new Date().toISOString(),
    };
    vault.officialEvents = [...vault.officialEvents.filter((e) => e.id !== id), record];
    writeVaultData(vault);
    res.json({ ok: true, event: record });
  });

  app.delete('/api/admin/content/events/:id', requireAdminMiddleware, (req, res) => {
    const id = String(req.params.id || '');
    const vault = readVaultData();
    vault.officialEvents = vault.officialEvents.filter((e) => e.id !== id);
    writeVaultData(vault);
    res.json({ ok: true });
  });

  app.post('/api/admin/content/novenas', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    if (!String(body.title || '').trim() || !Array.isArray(body.days) || body.days.length === 0) {
      res.status(400).json({ error: 'Title and at least one novena day are required.' });
      return;
    }
    const vault = readVaultData();
    const id = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || `nov_${Date.now()}`;
    const record = {
      id,
      title: String(body.title).slice(0, 160),
      patron: String(body.patron || '').slice(0, 120),
      category: String(body.category || 'Devotional').slice(0, 80),
      introduction: String(body.introduction || '').slice(0, 4000),
      openingPrayer: String(body.openingPrayer || '').slice(0, 4000),
      closingPrayer: String(body.closingPrayer || '').slice(0, 4000),
      daysCount: Math.min(30, body.days.length),
      days: body.days.slice(0, 30),
      published: true,
      updatedAt: new Date().toISOString(),
    };
    vault.customNovenas = [...vault.customNovenas.filter((n) => n.id !== id), record];
    writeVaultData(vault);
    res.json({ ok: true, novena: record });
  });

  app.delete('/api/admin/content/novenas/:id', requireAdminMiddleware, (req, res) => {
    const id = String(req.params.id || '');
    const vault = readVaultData();
    vault.customNovenas = vault.customNovenas.filter((n) => n.id !== id);
    writeVaultData(vault);
    res.json({ ok: true });
  });

  app.post('/api/admin/content/prayers', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    if (!String(body.title || '').trim() || !String(body.text || '').trim()) {
      res.status(400).json({ error: 'Prayer title and text are required.' });
      return;
    }
    const vault = readVaultData();
    const id = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || `pr_${Date.now()}`;
    const record = {
      id,
      title: String(body.title).slice(0, 160),
      category: String(body.category || 'Traditional').slice(0, 80),
      text: String(body.text).slice(0, 8000),
      published: true,
      updatedAt: new Date().toISOString(),
    };
    vault.customPrayers = [...vault.customPrayers.filter((p) => p.id !== id), record];
    writeVaultData(vault);
    res.json({ ok: true, prayer: record });
  });

  app.delete('/api/admin/content/prayers/:id', requireAdminMiddleware, (req, res) => {
    const id = String(req.params.id || '');
    const vault = readVaultData();
    vault.customPrayers = vault.customPrayers.filter((p) => p.id !== id);
    writeVaultData(vault);
    res.json({ ok: true });
  });

  app.post('/api/admin/content/articles', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const content = String(body.content || '').trim();
    if (!title || !content) {
      res.status(400).json({ error: 'Article title and content are required.' });
      return;
    }
    const vault = readVaultData();
    const id = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || `art_${Date.now()}`;
    const existing = (vault.articles || []).find((a) => a.id === id);
    const now = new Date().toISOString();
    const record = {
      id,
      title: title.slice(0, 180),
      subtitle: String(body.subtitle || '').trim().slice(0, 240),
      category: String(body.category || 'Spirituality').trim().slice(0, 60) || 'Spirituality',
      authorName: String(body.authorName || 'Administrator').trim().slice(0, 120) || 'Administrator',
      summary: String(body.summary || '').trim().slice(0, 600),
      content: content.slice(0, 450000),
      likesCount: existing ? existing.likesCount : 0,
      commentsCount: existing ? existing.commentsCount : 0,
      sharesCount: existing ? existing.sharesCount : 0,
      published: body.published !== false,
      scheduledDate: isValidDateKey(body.scheduledDate) ? String(body.scheduledDate) : '',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      likedByClientIds: existing?.likedByClientIds || [],
      comments: existing?.comments || [],
    };
    vault.articles = [record, ...(vault.articles || []).filter((a) => a.id !== id)];
    writeVaultData(vault);
    res.json({ ok: true, article: record });
  });

  app.delete('/api/admin/content/articles/:id', requireAdminMiddleware, (req, res) => {
    const id = String(req.params.id || '');
    const vault = readVaultData();
    vault.articles = (vault.articles || []).filter((a) => a.id !== id);
    writeVaultData(vault);
    res.json({ ok: true });
  });

  // --- Public Reader Engagement Routes for Vault Articles ---
  app.post('/api/articles/:id/like', engagementLimiter, (req, res) => {
    const id = String(req.params.id || '');
    const clientId = String(req.body?.clientId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
    if (!clientId) {
      res.status(400).json({ error: 'Valid reader ID is required.' });
      return;
    }
    const vault = readVaultData();
    const article = (vault.articles || []).find((a) => a.id === id && a.published !== false);
    if (!article) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const likedSet = new Set(article.likedByClientIds || []);
    let liked = false;
    if (likedSet.has(clientId)) {
      likedSet.delete(clientId);
      liked = false;
    } else {
      likedSet.add(clientId);
      liked = true;
    }
    article.likedByClientIds = Array.from(likedSet).slice(-5000);
    article.likesCount = article.likedByClientIds.length;
    article.updatedAt = new Date().toISOString();
    writeVaultData(vault);
    res.json({ ok: true, liked, article: sanitizePublicArticle(article, clientId, false) });
  });

  app.post('/api/articles/:id/comment', engagementLimiter, (req, res) => {
    const id = String(req.params.id || '');
    const clientId = String(req.body?.clientId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || 'guest';
    const authorName = String(req.body?.authorName || '').trim().slice(0, 80);
    const text = String(req.body?.text || '').trim().slice(0, 1500);
    if (!authorName || !text) {
      res.status(400).json({ error: 'Name and comment text are required.' });
      return;
    }
    const vault = readVaultData();
    const article = (vault.articles || []).find((a) => a.id === id && a.published !== false);
    if (!article) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const now = new Date().toISOString();
    const deleteToken = crypto.randomBytes(24).toString('hex');
    const storedComment = {
      id: `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      articleId: id,
      ownerId: clientId,
      authorName,
      text,
      createdAt: now,
      updatedAt: now,
      deleteTokenHash: hashDeleteToken(deleteToken),
    };
    article.comments = [storedComment, ...(article.comments || [])].slice(0, 500);
    article.commentsCount = article.comments.length;
    article.updatedAt = now;
    writeVaultData(vault);
    const { deleteTokenHash: _omittedDeleteHash, ...publicComment } = storedComment;
    void _omittedDeleteHash;
    res.json({
      ok: true,
      comment: publicComment,
      deleteToken,
      article: sanitizePublicArticle(article, clientId, false),
    });
  });

  app.delete('/api/articles/:id/comment/:commentId', async (req, res) => {
    const id = String(req.params.id || '');
    const commentId = String(req.params.commentId || '');
    const vaultAdmin = verifyAdminSession(extractBearerToken(req)) !== null;
    const rawDeleteToken = String(
      req.headers['x-comment-delete-token'] || req.body?.deleteToken || '',
    ).trim();
    const fbTokenHeader = req.headers['x-firebase-id-token'];
    const fbToken = typeof fbTokenHeader === 'string' ? fbTokenHeader.trim() : '';

    const vault = readVaultData();
    const article = (vault.articles || []).find((a) => a.id === id);
    if (!article) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const target = (article.comments || []).find((c) => c.id === commentId);
    if (!target) {
      res.status(404).json({ error: 'Comment not found.' });
      return;
    }

    let authorized = vaultAdmin;
    let viewerClientId = '';
    if (!authorized && rawDeleteToken && target.deleteTokenHash) {
      const providedBuf = Buffer.from(hashDeleteToken(rawDeleteToken), 'hex');
      const expectedBuf = Buffer.from(target.deleteTokenHash, 'hex');
      if (providedBuf.length === expectedBuf.length && crypto.timingSafeEqual(providedBuf, expectedBuf)) {
        authorized = true;
        viewerClientId = target.ownerId;
      }
    }
    if (!authorized && fbToken) {
      const fbUser = await verifyFirebaseUserIdToken(fbToken);
      if (fbUser) {
        viewerClientId = fbUser.uid;
        if (target.ownerId === fbUser.uid) {
          authorized = true;
        } else {
          const fbAdmin = await verifyFirebaseAdminIdToken(fbToken);
          if (fbAdmin) authorized = true;
        }
      }
    }

    if (!authorized) {
      res.status(403).json({ error: 'Only the comment author or an administrator may delete this comment.' });
      return;
    }
    article.comments = (article.comments || []).filter((c) => c.id !== commentId);
    article.commentsCount = article.comments.length;
    article.updatedAt = new Date().toISOString();
    writeVaultData(vault);
    res.json({ ok: true, article: sanitizePublicArticle(article, viewerClientId, vaultAdmin) });
  });

  app.post('/api/articles/:id/share', engagementLimiter, (req, res) => {
    const id = String(req.params.id || '');
    const rawViewerId = String(req.headers['x-client-id'] || req.body?.clientId || '');
    const viewerClientId = rawViewerId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
    const vault = readVaultData();
    const article = (vault.articles || []).find((a) => a.id === id && a.published !== false);
    if (!article) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    article.sharesCount = (article.sharesCount || 0) + 1;
    article.updatedAt = new Date().toISOString();
    writeVaultData(vault);
    res.json({ ok: true, article: sanitizePublicArticle(article, viewerClientId, false) });
  });

  // --- Protected Admin Fr. Triest (Writings, Biography, Prayers) CRUD ---
  app.post('/api/admin/content/triest', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const content = String(body.content || '').trim();
    const kind = ['writing', 'biography', 'prayer'].includes(body.kind) ? body.kind : 'writing';
    if (!title || !content) {
      res.status(400).json({ error: 'Title and content are required.' });
      return;
    }
    const vault = readVaultData();
    const id = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || `triest_${Date.now()}`;
    const existing = (vault.triestItems || []).find((i) => i.id === id);
    const now = new Date().toISOString();
    const record = {
      id,
      kind,
      title: title.slice(0, 180),
      subtitle: String(body.subtitle || '').trim().slice(0, 240),
      periodOrSource: String(body.periodOrSource || '').trim().slice(0, 160),
      content: content.slice(0, 30000),
      published: body.published !== false,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    vault.triestItems = [record, ...(vault.triestItems || []).filter((i) => i.id !== id)];
    writeVaultData(vault);
    res.json({ ok: true, item: record });
  });

  app.delete('/api/admin/content/triest/:id', requireAdminMiddleware, (req, res) => {
    const id = String(req.params.id || '');
    const vault = readVaultData();
    vault.triestItems = (vault.triestItems || []).filter((i) => i.id !== id);
    writeVaultData(vault);
    res.json({ ok: true });
  });

  // --- Protected Admin Sacred Gallery CRUD ---
  app.post('/api/admin/content/gallery', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const imageUrl = String(body.imageUrl || '').trim();
    if (!title || !imageUrl) {
      res.status(400).json({ error: 'Title and image are required.' });
      return;
    }
    if (!isSafeMediaUrl(imageUrl) || imageUrl.length > 900000) {
      res.status(400).json({ error: 'Image must be an https/http URL, local asset path, or PNG/JPEG/WebP data image under 900KB.' });
      return;
    }
    const vault = readVaultData();
    const id = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || `gal_${Date.now()}`;
    const existing = (vault.galleryItems || []).find((i) => i.id === id);
    const now = new Date().toISOString();
    const record = {
      id,
      title: title.slice(0, 160),
      caption: String(body.caption || '').trim().slice(0, 500),
      category: String(body.category || 'Sacred Art').trim().slice(0, 80) || 'Sacred Art',
      imageUrl,
      published: body.published !== false,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    vault.galleryItems = [record, ...(vault.galleryItems || []).filter((i) => i.id !== id)];
    writeVaultData(vault);
    res.json({ ok: true, item: record });
  });

  app.delete('/api/admin/content/gallery/:id', requireAdminMiddleware, (req, res) => {
    const id = String(req.params.id || '');
    const vault = readVaultData();
    vault.galleryItems = (vault.galleryItems || []).filter((i) => i.id !== id);
    writeVaultData(vault);
    res.json({ ok: true });
  });

  // --- Protected Admin Magazine Issue CRUD ---
  app.post('/api/admin/content/magazine', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const leadTitle = String(body.leadTitle || '').trim();
    const leadContent = String(body.leadContent || '').trim();
    if (!title || !leadTitle || !leadContent) {
      res.status(400).json({ error: 'Issue title, lead story title, and lead content are required.' });
      return;
    }
    const coverImageUrl = String(body.coverImageUrl || '').trim();
    if (!isSafeMediaUrl(coverImageUrl) || coverImageUrl.length > 900000) {
      res.status(400).json({ error: 'Cover image must be an https/http URL, local asset path, or PNG/JPEG/WebP data image under 900KB.' });
      return;
    }
    const vault = readVaultData();
    const id = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || `mag_${Date.now()}`;
    const existing = (vault.magazineIssues || []).find((i) => i.id === id);
    const now = new Date().toISOString();
    const record = {
      id,
      issueNumber: String(body.issueNumber || 'Issue I').trim().slice(0, 60),
      title: title.slice(0, 180),
      subtitle: String(body.subtitle || '').trim().slice(0, 240),
      themeQuote: String(body.themeQuote || '').trim().slice(0, 400),
      editorialNote: String(body.editorialNote || '').trim().slice(0, 4000),
      leadTitle: leadTitle.slice(0, 180),
      leadAuthor: String(body.leadAuthor || 'Editorial Board').trim().slice(0, 120),
      leadContent: leadContent.slice(0, 30000),
      coverImageUrl,
      published: body.published !== false,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    vault.magazineIssues = [record, ...(vault.magazineIssues || []).filter((i) => i.id !== id)];
    writeVaultData(vault);
    res.json({ ok: true, issue: record });
  });

  app.delete('/api/admin/content/magazine/:id', requireAdminMiddleware, (req, res) => {
    const id = String(req.params.id || '');
    const vault = readVaultData();
    vault.magazineIssues = (vault.magazineIssues || []).filter((i) => i.id !== id);
    writeVaultData(vault);
    res.json({ ok: true });
  });

  app.get('/api/admin/backup', requireAdminMiddleware, (_req, res) => {
    res.json({ exportedAt: new Date().toISOString(), vault: readVaultData() });
  });

  app.post('/api/admin/restore', requireAdminMiddleware, (req, res) => {
    const incomingVault = req.body?.vault;
    if (!incomingVault || typeof incomingVault !== 'object' || Array.isArray(incomingVault)) {
      res.status(400).json({ error: 'Invalid backup payload.' });
      return;
    }

    const isSafeBrandingDataUrl = (val: unknown): val is string =>
      typeof val === 'string' &&
      (val === '' ||
        (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(val) && val.length <= 250000));

    let safeBranding: ReturnType<typeof readVaultData>['branding'] | undefined;
    if (incomingVault.branding && typeof incomingVault.branding === 'object') {
      const b = incomingVault.branding as Record<string, unknown>;
      if (!isSafeBrandingDataUrl(b.logoDataUrl ?? '') || !isSafeBrandingDataUrl(b.headerBgDataUrl ?? '')) {
        res.status(400).json({ error: 'Backup contains an invalid branding image.' });
        return;
      }
      const rawOffsetY = Number(b.headerBgOffsetY);
      safeBranding = {
        brandName: String(b.brandName || 'Spiritual Reflections').slice(0, 60),
        logoDataUrl: typeof b.logoDataUrl === 'string' ? b.logoDataUrl : '',
        logoScale: Math.min(3, Math.max(0.3, Number(b.logoScale || 1) || 1)),
        logoOffsetX: Math.min(200, Math.max(-200, Number(b.logoOffsetX || 0) || 0)),
        logoOffsetY: Math.min(200, Math.max(-200, Number(b.logoOffsetY || 0) || 0)),
        logoShape: ['circle', 'rounded', 'free'].includes(String(b.logoShape))
          ? (b.logoShape as 'circle' | 'rounded' | 'free')
          : 'circle',
        accentColor: ['champagne', 'silver', 'crimson', 'emerald', 'violet', 'azure', 'rose', 'custom'].includes(
          String(b.accentColor),
        )
          ? (b.accentColor as 'champagne' | 'silver' | 'crimson' | 'emerald' | 'violet' | 'azure' | 'rose' | 'custom')
          : 'champagne',
        dailyQuote: typeof b.dailyQuote === 'string' ? b.dailyQuote.trim().slice(0, 400) : '',
        headerBgDataUrl: typeof b.headerBgDataUrl === 'string' ? b.headerBgDataUrl : '',
        headerBgOffsetY: Number.isFinite(rawOffsetY) ? Math.min(100, Math.max(0, Math.round(rawOffsetY))) : 38,
        updatedAt: typeof b.updatedAt === 'string' ? b.updatedAt : new Date().toISOString(),
      };
    }

    const safeDailyContent =
      incomingVault.dailyContent &&
      typeof incomingVault.dailyContent === 'object' &&
      !Array.isArray(incomingVault.dailyContent)
        ? (incomingVault.dailyContent as Record<string, Record<string, unknown>>)
        : {};

    const safeGalleryItems = Array.isArray(incomingVault.galleryItems)
      ? incomingVault.galleryItems
          .slice(0, 500)
          .filter(
            (i: unknown): i is Record<string, unknown> =>
              Boolean(i && typeof i === 'object' && isSafeMediaUrl(String((i as Record<string, unknown>).imageUrl || ''))),
          )
      : [];

    const safeMagazineIssues = Array.isArray(incomingVault.magazineIssues)
      ? incomingVault.magazineIssues
          .slice(0, 200)
          .filter(
            (i: unknown): i is Record<string, unknown> =>
              Boolean(
                i &&
                  typeof i === 'object' &&
                  isSafeMediaUrl(String((i as Record<string, unknown>).coverImageUrl || '')),
              ),
          )
      : [];

    const safeMediaItems = Array.isArray(incomingVault.mediaItems)
      ? incomingVault.mediaItems
          .slice(0, 500)
          .filter((i: unknown): i is Record<string, unknown> => {
            if (!i || typeof i !== 'object') return false;
            const rec = i as Record<string, unknown>;
            return (
              isSafeMediaUrl(String(rec.mediaUrl || '')) &&
              isSafeMediaUrl(String(rec.thumbnailUrl || ''))
            );
          })
      : [];

    writeVaultData({
      branding: safeBranding,
      dailyContent: safeDailyContent,
      officialEvents: Array.isArray(incomingVault.officialEvents) ? incomingVault.officialEvents.slice(0, 500) : [],
      customNovenas: Array.isArray(incomingVault.customNovenas) ? incomingVault.customNovenas.slice(0, 200) : [],
      customPrayers: Array.isArray(incomingVault.customPrayers) ? incomingVault.customPrayers.slice(0, 500) : [],
      articles: Array.isArray(incomingVault.articles) ? incomingVault.articles.slice(0, 500) : [],
      triestItems: Array.isArray(incomingVault.triestItems) ? incomingVault.triestItems.slice(0, 500) : [],
      galleryItems: safeGalleryItems as unknown as ReturnType<typeof readVaultData>['galleryItems'],
      magazineIssues: safeMagazineIssues as unknown as ReturnType<typeof readVaultData>['magazineIssues'],
      mediaItems: safeMediaItems as unknown as ReturnType<typeof readVaultData>['mediaItems'],
    });
    res.json({ ok: true });
  });

  // --- Protected Admin Media File Upload (video, reel, photo, audio) ---
  app.post('/api/admin/media/upload', requireAdminOrFirebaseMiddleware, (req, res) => {
    const rawKind = String(req.headers['x-media-kind'] || req.query.kind || '').trim().toLowerCase();
    if (!['video', 'reel', 'photo', 'audio'].includes(rawKind)) {
      res.status(400).json({ error: 'Invalid media kind. Use video, reel, photo, or audio.' });
      return;
    }
    const kind = rawKind as UploadMediaKind;
    const rawNameHeader = String(req.headers['x-media-filename'] || req.query.filename || '');
    let decodedFilename = '';
    try {
      decodedFilename = decodeURIComponent(rawNameHeader);
    } catch {
      decodedFilename = rawNameHeader;
    }
    const ext = resolveUploadExtension(kind, req.headers['content-type'], decodedFilename);
    if (!ext) {
      res.status(415).json({
        error: `Unsupported ${kind} file format. Upload a standard MP4/WebM/MOV video, MP3/M4A/WAV/OGG/AAC/FLAC audio, or PNG/JPG/WebP/GIF image.`,
      });
      return;
    }

    const maxBytes = MEDIA_SIZE_LIMITS[kind];
    const declaredLength = Number(req.headers['content-length'] || 0);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      res.status(413).json({
        error: `File exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB limit for ${kind}.`,
      });
      return;
    }

    ensureMediaUploadsDir();
    const filename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(MEDIA_UPLOADS_DIR, filename);
    if (!targetPath.startsWith(MEDIA_UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    const writeStream = fs.createWriteStream(targetPath, { flags: 'wx' });
    let totalBytes = 0;
    let aborted = false;
    const headChunks: Buffer[] = [];
    let headBytesLen = 0;

    const failAndCleanup = (status: number, message: string) => {
      if (aborted) return;
      aborted = true;
      writeStream.destroy();
      try {
        if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath);
      } catch {
        // ignore cleanup error
      }
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      }
      req.destroy();
    };

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      totalBytes += chunk.byteLength;
      if (totalBytes > maxBytes) {
        failAndCleanup(413, `File exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB limit for ${kind}.`);
        return;
      }
      if (headBytesLen < 32) {
        const slice = chunk.subarray(0, 32 - headBytesLen);
        headChunks.push(slice);
        headBytesLen += slice.byteLength;
      }
      if (!writeStream.write(chunk)) {
        req.pause();
      }
    });

    writeStream.on('drain', () => {
      if (!aborted) req.resume();
    });

    req.on('error', () => {
      failAndCleanup(400, 'Upload connection was interrupted.');
    });

    writeStream.on('error', () => {
      failAndCleanup(500, 'Failed to store uploaded media file.');
    });

    req.on('end', () => {
      if (aborted) return;
      if (totalBytes === 0) {
        failAndCleanup(400, 'Uploaded file is empty.');
        return;
      }
      const head = Buffer.concat(headChunks);
      if (!matchesMagicBytes(kind, ext, head)) {
        failAndCleanup(415, `The uploaded file content does not match a valid ${kind} format.`);
        return;
      }
      writeStream.end(() => {
        if (aborted) return;
        res.status(201).json({
          ok: true,
          kind,
          filename,
          url: `/api/media-files/${filename}`,
          mimeType: getMediaMimeByFilename(filename),
          size: totalBytes,
        });
      });
    });
  });

  // --- Safe Streaming Route for Uploaded Media (Supports HTTP Range for seeking) ---
  app.get('/api/media-files/:filename', (req, res) => {
    const filename = String(req.params.filename || '');
    const filePath = resolveSafeMediaFilePath(filename);
    if (!filePath || !fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Media file not found.' });
      return;
    }

    const stat = fs.statSync(filePath);
    const totalSize = stat.size;
    const mimeType = getMediaMimeByFilename(filename);
    res.setHeader('Content-Type', mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=86400');

    const range = req.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (!match || (!match[1] && !match[2])) {
        res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
        return;
      }
      let start: number;
      let end: number;
      if (!match[1] && match[2]) {
        const suffixLen = Number(match[2]);
        if (!Number.isInteger(suffixLen) || suffixLen <= 0) {
          res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
          return;
        }
        start = Math.max(0, totalSize - suffixLen);
        end = totalSize - 1;
      } else {
        start = Number(match[1]);
        end = match[2] ? Math.min(totalSize - 1, Number(match[2])) : totalSize - 1;
      }
      if (!Number.isInteger(start) || !Number.isInteger(end) || start > end || start >= totalSize) {
        res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
        return;
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', String(totalSize));
    fs.createReadStream(filePath).pipe(res);
  });

  // --- Protected Admin Media Studio CRUD (Server Vault mirror) ---
  app.post('/api/admin/content/media', requireAdminMiddleware, (req, res) => {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const mediaUrl = String(body.mediaUrl || '').trim();
    const kind = ['video', 'reel', 'photo', 'audio'].includes(body.kind) ? body.kind : 'video';
    if (!title || !mediaUrl) {
      res.status(400).json({ error: 'Title and media file or URL are required.' });
      return;
    }
    if (!isSafeMediaUrl(mediaUrl) || mediaUrl.length > 450000) {
      res.status(400).json({ error: 'Media URL must be an uploaded media path, https:// URL, or local asset.' });
      return;
    }
    const thumbnailUrl = String(body.thumbnailUrl || '').trim();
    if (thumbnailUrl && (!isSafeMediaUrl(thumbnailUrl) || thumbnailUrl.length > 450000)) {
      res.status(400).json({ error: 'Thumbnail must be a valid image URL or uploaded image.' });
      return;
    }
    const vault = readVaultData();
    const cleanedId = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const id = cleanedId || `med_${Date.now()}`;
    const existing = (vault.mediaItems || []).find((m) => m.id === id);
    const now = new Date().toISOString();
    const record = {
      id,
      kind,
      title: title.slice(0, 180),
      description: String(body.description || '').trim().slice(0, 3000),
      category: String(body.category || 'Spiritual Reflections').trim().slice(0, 80) || 'Spiritual Reflections',
      creatorName: String(body.creatorName || 'Bro. René Stockman').trim().slice(0, 120) || 'Bro. René Stockman',
      mediaUrl,
      thumbnailUrl,
      duration: kind === 'photo' ? '' : String(body.duration || '').trim().slice(0, 20),
      likesCount: existing ? existing.likesCount : 0,
      commentsCount: existing ? existing.commentsCount : 0,
      sharesCount: existing ? existing.sharesCount : 0,
      published: body.published !== false,
      createdBy: existing?.createdBy || 'vault_admin',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    vault.mediaItems = [record, ...(vault.mediaItems || []).filter((m) => m.id !== id)];
    writeVaultData(vault);
    res.json({ ok: true, item: record });
  });

  app.delete('/api/admin/content/media/:id', requireAdminMiddleware, (req, res) => {
    const id = String(req.params.id || '');
    const vault = readVaultData();
    const target = (vault.mediaItems || []).find((m) => m.id === id);
    vault.mediaItems = (vault.mediaItems || []).filter((m) => m.id !== id);
    writeVaultData(vault);
    if (target) {
      deleteUploadedMediaFileByUrl(target.mediaUrl);
      deleteUploadedMediaFileByUrl(target.thumbnailUrl);
    }
    res.json({ ok: true });
  });

  // --- Frontend Serving ---
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API endpoint not found.' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  // Global Express error handler (keeps API error responses JSON-formatted)
  app.use((err: Error & { status?: number; type?: string }, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
    const message =
      err?.type === 'entity.parse.failed'
        ? 'Invalid JSON request payload.'
        : status >= 500 && isProduction
          ? 'Internal server error.'
          : err?.message || 'Internal server error.';
    if (req.path.startsWith('/api/')) {
      res.status(status).json({ error: message });
      return;
    }
    res.status(status).send(message);
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Spiritual Reflections server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
