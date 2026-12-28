import { AppLanguage } from '../types/calender';

export type TranslationKind =
  | 'liturgy'
  | 'novena'
  | 'rosary_mystery'
  | 'article'
  | 'magazine'
  | 'prayer'
  | 'biography'
  | 'calendar'
  | 'bible'
  | 'gallery'
  | 'charism'
  | 'fr_triest';

const memoryTranslationCache = new Map<string, unknown>();
const inFlightTranslations = new Map<string, Promise<unknown>>();

function readLocalCache<T>(storageKey: string): T | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocalCache(storageKey: string, value: unknown): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

async function fetchTranslationWithRetry<T>(body: {
  targetLanguage: AppLanguage;
  sourceLanguage?: AppLanguage;
  kind: TranslationKind;
  cacheKey: string;
  payload: T;
}): Promise<T> {
  const serialized = JSON.stringify(body);
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch('/api/translate/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: serialized,
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.translated) {
        return data.translated as T;
      }

      lastError = new Error(data?.error || 'Translation request failed.');
      if (attempt === 0 && (res.status === 502 || res.status === 503 || res.status === 504)) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      throw lastError;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('Translation request failed.');
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
    }
  }

  throw lastError || new Error('Translation request failed.');
}

export async function translatePayload<T extends object>(params: {
  targetLanguage: AppLanguage;
  sourceLanguage?: AppLanguage;
  kind: TranslationKind;
  cacheKey: string;
  payload: T;
}): Promise<T> {
  const { targetLanguage, sourceLanguage = 'en', kind, cacheKey, payload } = params;
  if (!targetLanguage || targetLanguage === sourceLanguage) {
    return payload;
  }

  const langPair = sourceLanguage === 'en' ? targetLanguage : `${sourceLanguage}->${targetLanguage}`;
  const fullKey = `${langPair}:${kind}:${cacheKey}`;
  if (memoryTranslationCache.has(fullKey)) {
    return memoryTranslationCache.get(fullKey) as T;
  }

  const storageKey = `calender_tr_v1_${fullKey}`;
  const cachedLocal = readLocalCache<T>(storageKey);
  if (cachedLocal) {
    memoryTranslationCache.set(fullKey, cachedLocal);
    return cachedLocal;
  }

  const existingInFlight = inFlightTranslations.get(fullKey);
  if (existingInFlight) {
    return existingInFlight as Promise<T>;
  }

  const requestPromise = fetchTranslationWithRetry<T>({
    targetLanguage,
    ...(sourceLanguage !== 'en' ? { sourceLanguage } : {}),
    kind,
    cacheKey,
    payload,
  })
    .then((translated) => {
      memoryTranslationCache.set(fullKey, translated);
      writeLocalCache(storageKey, translated);
      return translated;
    })
    .finally(() => {
      inFlightTranslations.delete(fullKey);
    });

  inFlightTranslations.set(fullKey, requestPromise);
  return requestPromise;
}
