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
  weekStartsMonday?: boolean;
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

const WEEKDAYS_SUN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const WEEKDAYS_MON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export const FrTriest365Window: React.FC<FrTriest365WindowProps> = ({
  dateKey,
  todayDateKey,
  weekStartsMonday = false,
}) => {
  const [activeDateKey, setActiveDateKey] = useState<string>(dateKey);
  const [selectedLang, setSelectedLang] = useState<TriestLanguage>('nl');
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [viewYear, setViewYear] = useState<number>(() => {
    const [y] = dateKey.split('-').map(Number);
    return y || new Date().getFullYear();
  });
  const [viewMonth, setViewMonth] = useState<number>(() => {
    const [, m] = dateKey.split('-').map(Number);
    return m || new Date().getMonth() + 1;
  });

  // Follow app date changes (including midnight rollover)
  useEffect(() => {
    setActiveDateKey(dateKey);
  }, [dateKey]);

  // Keep mini-calendar month/year synced when user steps days or picks a date
  useEffect(() => {
    const [y, m] = activeDateKey.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m);
    }
  }, [activeDateKey]);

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

  const weekdayLabels = weekStartsMonday ? WEEKDAYS_MON : WEEKDAYS_SUN;
  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth - 1, 1).getDay();
  const leadingEmptySlots = weekStartsMonday ? (firstDayOfWeek + 6) % 7 : firstDayOfWeek;
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const key = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return { day, dateKey: key };
  });

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => Math.max(1900, y - 1));
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => Math.min(2100, y + 1));
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="flex flex-col gap-2 h-full min-h-[300px]">
      {/* Top Toolbar: Date metadata, Day stepper, Date picker, Language switcher */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-900/10 dark:border-white/10">
        <div className="min-w-0 flex flex-wrap items-center gap-1.5 font-sans text-[11.5px] text-stone-600 dark:text-stone-300/80 tabular-nums">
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
              data-flag={selectedLang}
              className="triest-lang-glow triest-lang-btn-365 relative inline-flex items-center gap-1 rounded-full h-7 px-2 sm:px-2.5 font-sans text-[11px] font-medium leading-none text-neutral-800 dark:text-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-full triest-lang-sheen"
                aria-hidden="true"
              />
              {loading ? (
                <Loader2 className="relative z-10 h-3 w-3 animate-spin opacity-80" aria-hidden="true" />
              ) : (
                <LanguageFlag code={selectedLang} className="relative z-10 w-3.5 h-[10px]" />
              )}
              <span className="relative z-10">{activeLang.short}</span>
              <ChevronDown
                className={`relative z-10 h-2.5 w-2.5 opacity-70 transition-transform duration-200 ease-out ${menuOpen ? 'rotate-180' : ''}`}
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

      {/* Main Glass Reading Surface (Mini-calendar left + Fr. Triest words squeezed neatly right) */}
      <div className="triest-inner-glass relative flex-1 min-h-[260px] flex flex-col md:flex-row rounded-[20px] overflow-hidden">
        {/* Left: Compact fitting calendar matching MonthlyCalendar style */}
        <aside
          aria-label="Select day for Fr. Triest daily words"
          className="shrink-0 w-full md:w-[272px] p-3 border-b md:border-b-0 md:border-r border-slate-900/10 dark:border-white/10 bg-white/25 dark:bg-white/[0.02] flex flex-col gap-2"
        >
          {/* Compact Month & Year Navigator */}
          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="btn-theme-glass w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-1 min-w-0">
              <select
                aria-label="Select month"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="h-7 px-1.5 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white/70 dark:bg-slate-900/80 text-[11px] font-medium capitalize text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-300/40 max-w-[96px]"
              >
                {MONTH_NAMES[selectedLang].map((name, index) => (
                  <option key={index + 1} value={index + 1} className="capitalize">
                    {name}
                  </option>
                ))}
              </select>

              <div className="flex items-center rounded-lg border border-slate-900/10 dark:border-white/15 bg-white/70 dark:bg-slate-900/80 h-7 overflow-hidden shrink-0">
                <button
                  type="button"
                  onClick={() => setViewYear((y) => Math.max(1900, y - 1))}
                  aria-label="Previous year"
                  className="px-1.5 h-full hover:bg-slate-900/5 dark:hover:bg-white/10 text-[11px] font-medium cursor-pointer"
                >
                  -
                </button>
                <span className="px-1 font-mono-tabular text-[11px] font-semibold text-slate-900 dark:text-amber-100">
                  {viewYear}
                </span>
                <button
                  type="button"
                  onClick={() => setViewYear((y) => Math.min(2100, y + 1))}
                  aria-label="Next year"
                  className="px-1.5 h-full hover:bg-slate-900/5 dark:hover:bg-white/10 text-[11px] font-medium cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="btn-theme-glass w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer shrink-0"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {weekdayLabels.map((label) => (
              <div
                key={label}
                className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 py-0.5"
              >
                {label.slice(0, 2)}
              </div>
            ))}
          </div>

          {/* Inner Panel Surrounding Month Dates */}
          <div className="rounded-xl p-1.5 border border-[rgba(var(--accent-rgb),0.28)] dark:border-[rgba(var(--accent-rgb),0.32)] bg-white/30 dark:bg-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: leadingEmptySlots }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-7" aria-hidden="true" />
              ))}
              {monthDays.map((d) => {
                const isSelected = d.dateKey === activeDateKey;
                const isTodayCell = d.dateKey === todayDateKey;
                return (
                  <button
                    key={d.dateKey}
                    type="button"
                    onClick={() => setActiveDateKey(d.dateKey)}
                    aria-label={`Read words for ${d.dateKey}`}
                    aria-pressed={isSelected}
                    className={`h-7 rounded-lg font-mono-tabular text-[11.5px] font-medium flex items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'btn-theme-active font-bold text-slate-900 dark:text-amber-50'
                        : isTodayCell
                          ? 'border border-[rgba(var(--accent-rgb),0.6)] bg-[rgba(var(--accent-rgb),0.14)] text-slate-900 dark:text-amber-100 hover:bg-[rgba(var(--accent-rgb),0.24)]'
                          : 'text-slate-700 dark:text-stone-200 hover:bg-slate-900/5 dark:hover:bg-white/10'
                    }`}
                  >
                    {d.day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mini-calendar Footer Row */}
          <div className="mt-auto pt-1 flex items-center justify-between gap-2 text-[10.5px] text-stone-600 dark:text-stone-400">
            <span className="font-mono-tabular">Day {dayNumber} / 365</span>
            <button
              type="button"
              onClick={() => setActiveDateKey(todayDateKey)}
              className="btn-theme-primary h-6 px-2 rounded-md text-[10px] font-semibold cursor-pointer whitespace-nowrap"
            >
              Today
            </button>
          </div>
        </aside>

        {/* Right: Fr. Triest Daily Words (squeezed cleanly to fit inside panel) */}
        <div className="relative flex-1 min-w-0 min-h-[200px] flex flex-col overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-end overflow-hidden p-2"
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
          <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain p-4">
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
              className={`triest-quote-swap transition-opacity duration-200 ${loading ? 'opacity-45' : 'opacity-100'}`}
            >
              <span
                aria-hidden="true"
                className="block font-display text-[28px] leading-[0.75] accent-text opacity-40 select-none mb-1"
              >
                “
              </span>
              <blockquote
                lang={showDutchFallbackNotice ? 'nl' : selectedLang}
                className="font-scripture text-[14.5px] sm:text-[15.5px] font-normal leading-[1.58] text-neutral-900 dark:text-stone-50 whitespace-pre-line"
              >
                {displayText}
              </blockquote>

              {displayRef && (
                <p className="mt-3 text-right font-scripture text-[12.5px] italic font-normal leading-snug accent-text">
                  {displayRef}
                </p>
              )}
            </div>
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
