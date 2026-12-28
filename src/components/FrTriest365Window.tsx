import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { getFrTriestEntryForDate } from '../data/frTriestDaily';
import { useAutoTranslate } from '../hooks/useAutoTranslate';
import { LanguageFlag } from './LanguageFlag';
import { DEFAULT_FR_TRIEST_PHOTO } from './LogoEmblem';

interface FrTriest365WindowProps {
  dateKey: string;
  todayDateKey: string;
}

type TriestLanguage = 'nl' | 'en' | 'fr' | 'it' | 'sw';

interface LanguageOption {
  code: TriestLanguage;
  label: string;
  short: string;
  note: string;
}

const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'nl', label: 'nederlands', short: 'nl', note: 'original' },
  { code: 'en', label: 'english', short: 'en', note: 'from dutch' },
  { code: 'fr', label: 'français', short: 'fr', note: 'from dutch' },
  { code: 'it', label: 'italiano', short: 'it', note: 'from dutch' },
  { code: 'sw', label: 'kiswahili', short: 'sw', note: 'from dutch' },
] as const;

const MONTH_NAMES: Record<TriestLanguage, readonly string[]> = {
  nl: [
    'januari',
    'februari',
    'maart',
    'april',
    'mei',
    'juni',
    'juli',
    'augustus',
    'september',
    'oktober',
    'november',
    'december',
  ],
  en: [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ],
  fr: [
    'janvier',
    'février',
    'mars',
    'avril',
    'mai',
    'juin',
    'juillet',
    'août',
    'septembre',
    'octobre',
    'novembre',
    'décembre',
  ],
  it: [
    'gennaio',
    'febbraio',
    'marzo',
    'aprile',
    'maggio',
    'giugno',
    'luglio',
    'agosto',
    'settembre',
    'ottobre',
    'novembre',
    'dicembre',
  ],
  sw: [
    'januari',
    'februari',
    'machi',
    'aprili',
    'mei',
    'juni',
    'julai',
    'agosti',
    'septemba',
    'oktoba',
    'novemba',
    'desemba',
  ],
};

const MONTH_LENGTHS_365 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function toDateKey(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return toDateKey(dt);
}

function getDayOf365(dateKey: string): number {
  const parts = dateKey.split('-');
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (Number.isNaN(month) || Number.isNaN(day) || month < 1 || month > 12) return 1;
  const clampedDay = month === 2 && day === 29 ? 28 : Math.min(day, MONTH_LENGTHS_365[month - 1]);
  let total = clampedDay;
  for (let i = 0; i < month - 1; i++) {
    total += MONTH_LENGTHS_365[i];
  }
  return total;
}

function formatDateLabel(dateKey: string, language: TriestLanguage): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey.toLowerCase();
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) return dateKey.toLowerCase();
  const monthName = MONTH_NAMES[language][monthIdx];
  return language === 'en' ? `${monthName} ${day}` : `${day} ${monthName}`;
}

export const FrTriest365Window: React.FC<FrTriest365WindowProps> = ({
  dateKey,
  todayDateKey,
}) => {
  const [activeDateKey, setActiveDateKey] = useState<string>(dateKey);
  const [selectedLang, setSelectedLang] = useState<TriestLanguage>('nl');
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Follow app date changes (including midnight rollover)
  useEffect(() => {
    setActiveDateKey(dateKey);
  }, [dateKey]);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const result = useMemo(() => getFrTriestEntryForDate(activeDateKey), [activeDateKey]);
  const activeLang = useMemo(
    () => LANGUAGE_OPTIONS.find((opt) => opt.code === selectedLang) ?? LANGUAGE_OPTIONS[0],
    [selectedLang],
  );

  const payload = useMemo(
    () => ({
      triestText: result?.entry.triestText ?? '',
      triestRef: result?.entry.triestRef ?? '',
    }),
    [result],
  );

  const { data, isTranslated, loading, error, retry } = useAutoTranslate({
    language: selectedLang,
    sourceLanguage: 'nl',
    kind: 'fr_triest',
    cacheKey: result ? `${result.key}:triest:v2` : 'none',
    payload,
    enabled: Boolean(result),
  });

  if (!result) {
    return (
      <div className="p-6 text-center text-sm text-stone-500 dark:text-stone-400">
        No entry found for {activeDateKey}.
      </div>
    );
  }

  const displayText = data?.triestText || result.entry.triestText;
  const displayRef = data?.triestRef ?? result.entry.triestRef;
  const formattedDate = formatDateLabel(activeDateKey, selectedLang);
  const dayNumber = getDayOf365(activeDateKey);
  const isToday = activeDateKey === todayDateKey;
  const showDutchFallbackNotice = selectedLang !== 'nl' && Boolean(error);

  const handleSelectLanguage = (code: TriestLanguage) => {
    setSelectedLang(code);
    setMenuOpen(false);
  };

  const handleCopy = async () => {
    const content = displayRef ? `"${displayText}"\n— ${displayRef}` : `"${displayText}"`;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors silently
    }
  };

  return (
    <div className="flex flex-col gap-4 h-full min-h-[340px]">
      {/* Top Toolbar: Date heading, Day stepper, Date picker, Language switcher */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-900/10 dark:border-white/10">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-2xl sm:text-[26px] font-medium leading-tight tracking-tight text-neutral-900 dark:text-stone-100">
              Fr Triest Daily words
            </h3>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 font-sans text-[12px] text-stone-600 dark:text-stone-300/80 tabular-nums">
            <span>{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span>day {dayNumber} of 365</span>
            <span aria-hidden="true">·</span>
            <span>{activeLang.label}</span>
            {selectedLang === 'nl' && (
              <>
                <span aria-hidden="true">·</span>
                <span>original</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Day stepper */}
          <div className="inline-flex items-center rounded-full border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.04] p-0.5">
            <button
              type="button"
              onClick={() => setActiveDateKey((prev) => shiftDateKey(prev, -1))}
              title="Previous day"
              aria-label="Previous day"
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-700 dark:text-stone-200 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <label
              title="Jump to date"
              className="relative w-7 h-7 rounded-full flex items-center justify-center text-slate-700 dark:text-stone-200 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition-colors cursor-pointer"
            >
              <CalendarDays className="w-3.5 h-3.5 accent-text pointer-events-none" />
              <input
                type="date"
                value={activeDateKey}
                onChange={(e) => {
                  if (e.target.value) setActiveDateKey(e.target.value);
                }}
                aria-label="Select date"
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </label>
            <button
              type="button"
              onClick={() => setActiveDateKey((prev) => shiftDateKey(prev, 1))}
              title="Next day"
              aria-label="Next day"
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-700 dark:text-stone-200 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {!isToday && (
            <button
              type="button"
              onClick={() => setActiveDateKey(todayDateKey)}
              className="btn-theme-glass h-8 px-2.5 rounded-full text-[11px] font-medium text-slate-800 dark:text-stone-100 cursor-pointer whitespace-nowrap"
            >
              today
            </button>
          )}

          {/* Language Selector */}
          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              aria-label="choose quote language"
              className="triest-lang-glow inline-flex items-center gap-1.5 rounded-full h-8 px-3 font-sans text-[12px] font-medium leading-none text-neutral-800 dark:text-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-full triest-lang-sheen"
                aria-hidden="true"
              />
              {loading ? (
                <Loader2 className="relative z-10 h-3.5 w-3.5 animate-spin opacity-80" aria-hidden="true" />
              ) : (
                <LanguageFlag code={selectedLang} className="relative z-10 w-4 h-[11px]" />
              )}
              <span className="relative z-10">{activeLang.short}</span>
              <ChevronDown
                className={`relative z-10 h-3 w-3 opacity-70 transition-transform duration-200 ease-out ${menuOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {menuOpen && (
              <ul
                role="listbox"
                aria-label="translation languages"
                className="glass-dropdown-menu triest-menu-popover absolute right-0 top-[calc(100%+8px)] w-48 rounded-2xl p-1.5 z-40"
              >
                {LANGUAGE_OPTIONS.map((option) => {
                  const isSelected = option.code === selectedLang;
                  return (
                    <li key={option.code} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        onClick={() => handleSelectLanguage(option.code)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left font-sans text-[12.5px] leading-tight transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-white/55 font-medium text-neutral-900 ring-1 ring-black/5 dark:bg-white/[0.14] dark:text-stone-50 dark:ring-white/10'
                            : 'font-normal text-stone-800 hover:bg-white/40 dark:text-stone-100 dark:hover:bg-white/[0.08]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <LanguageFlag code={option.code} className="w-5 h-3.5" />
                          <span className="min-w-0">
                            <span className="block truncate">{option.label}</span>
                            <span className="block text-[10.5px] font-normal text-stone-600 dark:text-stone-300/80">
                              {option.note}
                            </span>
                          </span>
                        </span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 shrink-0 accent-text" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Main Glass Reading Surface */}
      <div className="triest-inner-glass relative flex-1 min-h-[200px] flex flex-col rounded-[20px] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-end overflow-hidden rounded-[inherit] p-2"
        >
          <img
            src={DEFAULT_FR_TRIEST_PHOTO}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-auto max-w-[65%] object-contain object-right opacity-[0.18] dark:opacity-[0.2] saturate-[0.82] select-none"
            style={{
              WebkitMaskImage:
                'linear-gradient(to left, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.7) 48%, rgba(0,0,0,0.16) 80%, rgba(0,0,0,0) 100%)',
              maskImage:
                'linear-gradient(to left, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.7) 48%, rgba(0,0,0,0.16) 80%, rgba(0,0,0,0) 100%)',
            }}
          />
        </div>
        <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="mb-3 inline-flex items-center gap-1.5 font-sans text-[12px] text-stone-500 dark:text-stone-400"
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>translating to {activeLang.label}...</span>
            </div>
          )}

          {showDutchFallbackNotice && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-amber-500/25 bg-amber-50/80 px-3.5 py-2.5 font-sans text-[12px] leading-snug text-amber-900 dark:border-amber-400/20 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <p>could not translate right now. original dutch shown below.</p>
              <div className="mt-1.5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={retry}
                  className="font-medium underline underline-offset-2 hover:opacity-80 cursor-pointer"
                >
                  retry
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedLang('nl')}
                  className="font-normal underline underline-offset-2 opacity-80 hover:opacity-100 cursor-pointer"
                >
                  show dutch
                </button>
              </div>
            </div>
          )}

          <div
            key={`${result.key}-${showDutchFallbackNotice ? 'nl-fb' : selectedLang}`}
            className={`triest-quote-swap max-w-prose mx-auto transition-opacity duration-200 ${loading ? 'opacity-45' : 'opacity-100'}`}
          >
            <span
              aria-hidden="true"
              className="block font-display text-[30px] leading-[0.75] accent-text opacity-40 select-none mb-1"
            >
              “
            </span>
            <blockquote
              lang={showDutchFallbackNotice ? 'nl' : selectedLang}
              className="font-scripture text-[15px] sm:text-[16px] font-normal leading-[1.6] text-neutral-900 dark:text-stone-50 whitespace-pre-line"
            >
              {displayText}
            </blockquote>

            {displayRef && (
              <p className="mt-3 text-right font-scripture text-[13px] italic font-normal leading-snug accent-text">
                {displayRef}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-3">
          <span className="font-sans text-[11.5px] text-stone-500 dark:text-stone-400">
            {isTranslated && selectedLang !== 'nl'
              ? `translated from dutch · ${activeLang.label}`
              : 'original dutch'}
          </span>

          {selectedLang !== 'nl' && (
            <button
              type="button"
              onClick={() => setSelectedLang('nl')}
              className="inline-flex items-center gap-1 font-sans text-[11.5px] font-medium accent-text hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>original dutch</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="btn-theme-glass h-8 px-3 rounded-full text-[11.5px] font-medium text-slate-800 dark:text-stone-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
              <span>copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
              <span>copy quote</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
