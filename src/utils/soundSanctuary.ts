import { AppLanguage, SacredVoiceId, SoundModeId } from '../types/calender';

export const SOUND_MODE_OPTIONS: Array<{
  id: SoundModeId;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'all',
    label: 'Chimes & Voice',
    subtitle: 'Play gentle bell chimes and human read-aloud narration',
  },
  {
    id: 'chimes',
    label: 'Chimes Only',
    subtitle: 'Soft liturgical bell chimes on Rosary beads; voice muted',
  },
  {
    id: 'voice',
    label: 'Voice Only',
    subtitle: 'Enable natural spoken prayers and readings without chimes',
  },
  {
    id: 'silent',
    label: 'Silent Mode',
    subtitle: 'Keep all chimes and spoken audio silent',
  },
];

export const HUMAN_VOICE_OPTIONS: Array<{
  id: SacredVoiceId;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'Charon',
    label: 'Charon',
    subtitle: 'Warm, reverent baritone narrator',
  },
  {
    id: 'Kore',
    label: 'Kore',
    subtitle: 'Serene, gentle female voice',
  },
  {
    id: 'Zephyr',
    label: 'Zephyr',
    subtitle: 'Soft, luminous contemplative voice',
  },
  {
    id: 'Fenrir',
    label: 'Fenrir',
    subtitle: 'Resonant, classic measured tone',
  },
  {
    id: 'Puck',
    label: 'Puck',
    subtitle: 'Clear, expressive storyteller',
  },
];

const VOICE_STORAGE_KEY = 'calender_voice_name';
const MAX_CLIENT_AUDIO_CACHE = 64;
const FIRST_CHUNK_MAX_LENGTH = 900;
const MAX_CHUNK_LENGTH = 1200;
const SERVER_TTS_QUOTA_COOLDOWN_MS = 5 * 60_000;
let serverTtsCooldownUntil = 0;

const BROWSER_LANG_MAP: Record<AppLanguage, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  it: 'it-IT',
  zh: 'zh-CN',
  sw: 'sw-TZ',
  nl: 'nl-NL',
  de: 'de-DE',
  es: 'es-ES',
  la: 'it-IT', // Closest natural phonetic pacing for Ecclesiastical Latin
};

let preferredVoice: SacredVoiceId = (() => {
  try {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(VOICE_STORAGE_KEY) : null;
    if (saved && HUMAN_VOICE_OPTIONS.some((v) => v.id === saved)) {
      return saved as SacredVoiceId;
    }
  } catch {
    // Ignore storage errors
  }
  return 'Charon';
})();

const audioUrlCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;
let sharedAudioEl: HTMLAudioElement | null = null;
let sharedAudioCtx: AudioContext | null = null;
let activeAbortController: AbortController | null = null;
let playbackToken = 0;

function getSharedAudioElement(): HTMLAudioElement {
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.preload = 'auto';
  }
  return sharedAudioEl;
}

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function setPreferredSacredVoice(voice?: SacredVoiceId): void {
  if (!voice || !HUMAN_VOICE_OPTIONS.some((v) => v.id === voice)) return;
  preferredVoice = voice;
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(VOICE_STORAGE_KEY, voice);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getPreferredSacredVoice(): SacredVoiceId {
  return preferredVoice;
}

export function shouldPlayChimes(soundMode: SoundModeId | undefined, soundEnabled: boolean): boolean {
  if (!soundEnabled && !soundMode) return false;
  const mode = soundMode || (soundEnabled ? 'all' : 'silent');
  return mode === 'all' || mode === 'chimes';
}

export function shouldSpeakVoice(soundMode: SoundModeId | undefined): boolean {
  const mode = soundMode || 'all';
  return mode === 'all' || mode === 'voice';
}

export function playSacredChime(
  soundMode: SoundModeId | undefined,
  soundEnabled: boolean,
  chord = false,
): void {
  if (!shouldPlayChimes(soundMode, soundEnabled)) return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const freqs = chord ? [528, 660, 792] : [528];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const startTime = ctx.currentTime + idx * 0.08;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(chord ? 0.045 : 0.06, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.68);
    });
  } catch {
    // AudioContext blocked or unsupported
  }
}

function splitIntoSpeechChunks(rawText: string, maxLen = MAX_CHUNK_LENGTH): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= FIRST_CHUNK_MAX_LENGTH) return [cleaned];

  const sentences = cleaned.match(/[^.!?]+[.!?]+[\s"')]*|[^.!?]+$/g) || [cleaned];
  const chunks: string[] = [];
  let current = '';

  const getLimit = () => (chunks.length === 0 ? FIRST_CHUNK_MAX_LENGTH : maxLen);

  for (const sentence of sentences) {
    const part = sentence.trim();
    if (!part) continue;
    const activeLimit = getLimit();
    if (part.length > activeLimit) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      // Split long sentence cleanly on phrase/word boundaries so the first clip starts in ~2 seconds
      const words = part.split(' ');
      let slice = '';
      for (const word of words) {
        const wordLimit = getLimit();
        if (!slice) {
          slice = word;
        } else if (slice.length + 1 + word.length <= wordLimit) {
          slice = `${slice} ${word}`;
        } else {
          chunks.push(slice);
          slice = word;
        }
      }
      if (slice) chunks.push(slice);
      continue;
    }

    if (!current) {
      current = part;
    } else if (current.length + 1 + part.length <= activeLimit) {
      current = `${current} ${part}`;
    } else {
      chunks.push(current);
      current = part;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function cacheAudioUrl(key: string, url: string): void {
  if (audioUrlCache.has(key)) {
    const existing = audioUrlCache.get(key)!;
    audioUrlCache.delete(key);
    audioUrlCache.set(key, existing);
    return;
  }
  if (audioUrlCache.size >= MAX_CLIENT_AUDIO_CACHE) {
    const oldestKey = audioUrlCache.keys().next().value;
    if (oldestKey) {
      const oldestUrl = audioUrlCache.get(oldestKey);
      audioUrlCache.delete(oldestKey);
      if (oldestUrl) URL.revokeObjectURL(oldestUrl);
    }
  }
  audioUrlCache.set(key, url);
}

async function fetchSpeechAudioUrl(
  text: string,
  language: AppLanguage,
  voice: SacredVoiceId,
  style: string,
  signal: AbortSignal,
): Promise<string> {
  const cacheKey = `${voice}|${language}|${style}|${text}`;
  const cached = audioUrlCache.get(cacheKey);
  if (cached) {
    audioUrlCache.delete(cacheKey);
    audioUrlCache.set(cacheKey, cached);
    return cached;
  }

  const res = await fetch('/api/tts/speak', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language, voice, style }),
    signal,
  });

  if (!res.ok) {
    let errorMessage = `Voice request failed (${res.status})`;
    let errorCode = '';
    try {
      const data = await res.json();
      if (data?.error) errorMessage = String(data.error);
      if (data?.code) errorCode = String(data.code);
    } catch {
      // Non-JSON error response
    }
    if (res.status === 429 || errorCode === 'TTS_QUOTA') {
      serverTtsCooldownUntil = Date.now() + SERVER_TTS_QUOTA_COOLDOWN_MS;
    }
    const err = new Error(errorMessage) as Error & { status?: number; code?: string };
    err.status = res.status;
    err.code = errorCode;
    throw err;
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType && !contentType.startsWith('audio/') && contentType !== 'application/octet-stream') {
    throw new Error('Unexpected non-audio response from voice service.');
  }

  const blob = await res.blob();
  if (!blob || blob.size === 0) {
    throw new Error('Empty audio received from voice service.');
  }
  const objectUrl = URL.createObjectURL(blob);
  cacheAudioUrl(cacheKey, objectUrl);
  return objectUrl;
}

function emitVoiceError(message: string): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sacred-voice-error', { detail: { message } }));
  }
}

export function stopSacredSpeech(): void {
  playbackToken += 1;
  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // Ignore abort errors
    }
    activeAbortController = null;
  }
  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.removeAttribute('src');
      activeAudio.load();
    } catch {
      // Ignore audio stop errors
    }
    activeAudio = null;
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore speech synthesis errors
  }
}

export interface SpeakSacredOptions {
  voice?: SacredVoiceId;
  style?: string;
  onStart?: () => void;
  onError?: (message: string) => void;
}

export function speakSacredText(
  text: string,
  language: AppLanguage = 'en',
  soundMode: SoundModeId = 'all',
  onEnd?: () => void,
  options?: SpeakSacredOptions,
): boolean {
  if (!shouldSpeakVoice(soundMode)) {
    onEnd?.();
    return false;
  }
  const chunks = splitIntoSpeechChunks(text);
  if (chunks.length === 0 || typeof window === 'undefined') {
    onEnd?.();
    return false;
  }

  stopSacredSpeech();
  const myToken = playbackToken;
  const controller = new AbortController();
  activeAbortController = controller;

  // Prime the shared audio element synchronously inside the user gesture
  const reusableAudio = getSharedAudioElement();
  reusableAudio.preload = 'auto';

  const voice = options?.voice || preferredVoice;
  const style =
    options?.style ||
    'Warm, reverent, unhurried human narrator reading a sacred Catholic prayer or reflection with natural breathing, calm clarity, and gentle pacing.';

  type PrefetchResult = { ok: true; url: string } | { ok: false; err: unknown };
  const startPrefetch = (chunk: string): Promise<PrefetchResult> =>
    fetchSpeechAudioUrl(chunk, language, voice, style, controller.signal).then(
      (url) => ({ ok: true, url }),
      (err) => ({ ok: false, err }),
    );

  const pickBestBrowserVoice = (langCode: string, preferred: SacredVoiceId): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (voices.length === 0) return null;
    const base = langCode.split('-')[0].toLowerCase();
    const matching = voices.filter(
      (v) => v.lang.toLowerCase() === langCode.toLowerCase() || v.lang.toLowerCase().startsWith(`${base}-`) || v.lang.toLowerCase() === base,
    );
    const pool = matching.length > 0 ? matching : voices;
    const wantFemale = preferred === 'Kore' || preferred === 'Zephyr';
    const score = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      let s = 0;
      if (v.lang.toLowerCase() === langCode.toLowerCase()) s += 4;
      if (n.includes('natural') || n.includes('neural') || n.includes('google') || n.includes('premium') || n.includes('enhanced') || n.includes('samantha') || n.includes('daniel')) s += 5;
      if (wantFemale && (n.includes('female') || n.includes('samantha') || n.includes('aria') || n.includes('amelie') || n.includes('alice') || n.includes('monica'))) s += 2;
      if (!wantFemale && (n.includes('male') || n.includes('daniel') || n.includes('thomas') || n.includes('guy') || n.includes('luca'))) s += 2;
      return s;
    };
    return [...pool].sort((a, b) => score(b) - score(a))[0] || null;
  };

  const speakWithBrowserFallback = (allChunks: string[], startIndex: number): boolean => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const targetLang = BROWSER_LANG_MAP[language] || 'en-US';
      const chosenVoice = pickBestBrowserVoice(targetLang, voice);
      const remaining = allChunks.slice(startIndex);
      if (remaining.length === 0) return false;

      let idx = 0;
      const speakNext = () => {
        if (myToken !== playbackToken) return;
        if (idx >= remaining.length) {
          activeAbortController = null;
          onEnd?.();
          return;
        }
        const utterance = new SpeechSynthesisUtterance(remaining[idx]);
        utterance.lang = chosenVoice?.lang || targetLang;
        if (chosenVoice) utterance.voice = chosenVoice;
        utterance.rate = language === 'la' ? 0.86 : 0.92;
        utterance.pitch = voice === 'Charon' || voice === 'Fenrir' ? 0.94 : 1.0;
        if (idx === 0 && startIndex === 0) {
          utterance.onstart = () => {
            if (myToken === playbackToken) options?.onStart?.();
          };
        }
        utterance.onend = () => {
          idx += 1;
          speakNext();
        };
        utterance.onerror = () => {
          if (myToken !== playbackToken) return;
          activeAbortController = null;
          onEnd?.();
        };
        window.speechSynthesis.speak(utterance);
      };
      speakNext();
      return true;
    } catch {
      return false;
    }
  };

  const playLoop = async () => {
    let currentIndex = 0;
    try {
      // If cloud TTS quota is temporarily cooling down, start speaking immediately via browser voice
      if (Date.now() < serverTtsCooldownUntil) {
        const started = speakWithBrowserFallback(chunks, 0);
        if (started) return;
      }

      let nextPromise: Promise<PrefetchResult> | null = startPrefetch(chunks[0]);

      for (let i = 0; i < chunks.length; i += 1) {
        currentIndex = i;
        if (myToken !== playbackToken) return;
        const settled = await nextPromise!;
        if (myToken !== playbackToken) return;
        if (!settled.ok) throw settled.err;
        const audioUrl = settled.url;

        // Prefetch the next chunk in parallel while this chunk plays
        if (i + 1 < chunks.length) {
          nextPromise = startPrefetch(chunks[i + 1]);
        } else {
          nextPromise = null;
        }

        const audio = reusableAudio;
        audio.src = audioUrl;
        audio.currentTime = 0;
        activeAudio = audio;

        await new Promise<void>((resolve, reject) => {
          audio.onended = () => resolve();
          audio.onerror = () => reject(new Error('Audio playback failed.'));
          audio
            .play()
            .then(() => {
              if (i === 0 && myToken === playbackToken) {
                options?.onStart?.();
              }
            })
            .catch((playErr) => {
              if (myToken !== playbackToken) {
                resolve();
                return;
              }
              reject(playErr instanceof Error ? playErr : new Error('Playback blocked by browser.'));
            });
        });

        if (activeAudio === audio) {
          activeAudio = null;
        }
      }

      if (myToken === playbackToken) {
        activeAbortController = null;
        onEnd?.();
      }
    } catch (err) {
      if (myToken !== playbackToken) return;
      activeAbortController = null;
      activeAudio = null;
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      if (!isAbort) {
        // Seamlessly fall back to the device's clearest natural voice for this language
        const fellBack = speakWithBrowserFallback(chunks, currentIndex);
        if (fellBack) return;
        const message = err instanceof Error ? err.message : 'Unable to play human voice.';
        options?.onError?.(message);
        emitVoiceError(message);
      }
      onEnd?.();
    }
  };

  void playLoop();
  return true;
}
