import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppLanguage, DailyLiturgyPackage, DateDisplayStyle } from '../types/calender';
import { getLanguageMeta, getTranslations } from '../data/i18n';
import { getUiText } from '../data/i18nUi';

export const DEFAULT_DAILY_QUOTE =
  'God is Love — let us go to the poor with humility, mercy, and steadfast charity. (Ven. Fr. Peter Joseph Triest)';

export interface DateStyleOption {
  id: DateDisplayStyle;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export const DATE_STYLE_OPTIONS: DateStyleOption[] = [
  {
    id: 'editorial',
    label: 'Cathedral Editorial',
    shortLabel: 'Editorial',
    subtitle: 'Monumental serif day & gold track',
  },
  {
    id: 'horology',
    label: 'Chronograph Split',
    shortLabel: 'Watch',
    subtitle: 'Precision timepiece split layout',
  },
  {
    id: 'roman',
    label: 'Roman Monumental',
    shortLabel: 'Roman',
    subtitle: 'Vatican numerals & Latin inscription',
  },
  {
    id: 'framed',
    label: 'Sanctuary Plaque',
    shortLabel: 'Plaque',
    subtitle: 'Illuminated desk-leaf calendar card',
  },
  {
    id: 'minimal',
    label: 'Pure Modernist',
    shortLabel: 'Minimal',
    subtitle: 'Clean geometric glass typography',
  },
];

const LATIN_WEEKDAYS = [
  'DOMINICA',
  'FERIA II',
  'FERIA III',
  'FERIA IV',
  'FERIA V',
  'FERIA VI',
  'SABBATO',
];

export function toRomanNumeral(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return '';
  const numerals: Array<[number, string]> = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = Math.floor(num);
  let out = '';
  for (const [val, sym] of numerals) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

interface HeroDateDisplayProps {
  dateStyle: DateDisplayStyle;
  language?: AppLanguage;
  translatingLiturgy?: boolean;
  selectedDateKey: string;
  todayDateKey: string;
  liturgy: DailyLiturgyPackage | null;
  dailyQuote?: string;
  compact?: boolean;
  onReturnToToday: () => void;
  onChangeDateStyle: (style: DateDisplayStyle) => void;
}

export const HeroDateDisplay: React.FC<HeroDateDisplayProps> = ({
  dateStyle,
  language = 'en',
  translatingLiturgy = false,
  selectedDateKey,
  todayDateKey,
  liturgy,
  compact = false,
  onReturnToToday,
  onChangeDateStyle,
}) => {
  const t = useMemo(() => getTranslations(language), [language]);
  const ui = useMemo(() => getUiText(language), [language]);
  const intlLocale = useMemo(() => getLanguageMeta(language).intlLocale, [language]);
  const isToday = selectedDateKey === todayDateKey;

  const dateParts = useMemo(() => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const day = dt.getDate();
    const monthNum = dt.getMonth() + 1;
    const yearNum = dt.getFullYear();
    const locale = intlLocale === 'la' ? 'en-US' : intlLocale;
    const weekdayTitle = dt.toLocaleDateString(locale, { weekday: 'long' });
    const monthTitle = dt.toLocaleDateString(locale, { month: 'long' });
    return {
      dayNumber: String(day),
      paddedDay: String(day).padStart(2, '0'),
      weekday: weekdayTitle.toUpperCase(),
      weekdayTitle,
      latinWeekday: LATIN_WEEKDAYS[dt.getDay()] || 'FERIA',
      month: monthTitle.toUpperCase(),
      monthTitle,
      year: String(yearNum),
      romanDay: toRomanNumeral(day),
      romanMonth: toRomanNumeral(monthNum),
      romanYear: toRomanNumeral(yearNum),
      isoDate: selectedDateKey,
    };
  }, [selectedDateKey, intlLocale]);

  return (
    <div
      className={`flex-1 min-w-0 flex flex-col justify-between text-center md:text-left ${
        compact ? 'space-y-2.5' : 'space-y-4'
      }`}
    >
      <div className={compact ? 'space-y-2' : 'space-y-3'}>
        {/* Liturgical Season Metadata + Compact Inline Date Style Switcher */}
        <div
          className={`flex gap-2 ${
            compact
              ? 'flex-col items-center md:items-start'
              : 'flex-wrap items-center justify-center md:justify-between'
          }`}
        >
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-amber-200/80 tracking-widest uppercase">
            <span>{liturgy?.season || 'Liturgical Year'}</span>
            <span aria-hidden="true">·</span>
            <span>{ui.cycleLabel} {liturgy?.sundayCycle || 'A'}</span>
            <span aria-hidden="true">·</span>
            <span>{ui.yearLabel} {liturgy?.weekdayCycle || 'I'}</span>
            {selectedDateKey !== todayDateKey && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onReturnToToday}
                  className="accent-text underline cursor-pointer whitespace-nowrap"
                >
                  {t.hero.returnToToday}
                </button>
              </>
            )}
          </div>

          <div
            role="group"
            aria-label="Choose date display style"
            className="inline-flex flex-wrap items-center justify-center gap-0.5 p-0.5 rounded-xl border border-slate-900/10 dark:border-white/10 bg-slate-900/[0.04] dark:bg-white/[0.04]"
          >
            {DATE_STYLE_OPTIONS.map((opt) => {
              const active = dateStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeDateStyle(opt.id)}
                  title={`${opt.label} — ${opt.subtitle}`}
                  className={`${
                    compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-1 text-[11px]'
                  } rounded-lg font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'btn-theme-active'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-transparent transition-colors'
                  }`}
                >
                  {ui.dateStyles[opt.id] || opt.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Date Display in Chosen Style */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedDateKey}-${dateStyle}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {dateStyle === 'editorial' && (
              <div className={compact ? 'space-y-0.5 pt-0.5' : 'space-y-1'}>
                <div className={`hero-date-stage ${isToday ? 'hero-date-stage-live' : ''}`}>
                  <div
                    className={`font-display font-semibold leading-[0.88] tracking-tight text-slate-900 dark:text-amber-50 select-none hero-date-glow ${
                      isToday ? 'hero-date-breathe' : ''
                    }`}
                    style={{
                      fontSize: compact
                        ? 'clamp(4.25rem, 6.8vw, 6.25rem)'
                        : 'clamp(6.5rem, 13.5vw, 11.5rem)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {dateParts.dayNumber}
                  </div>
                </div>
                <div className={`space-y-0.5 ${compact ? 'pt-0.5' : 'pt-1'} hero-date-sub-glow`}>
                  <div
                    className={
                      compact
                        ? 'text-base sm:text-xl font-semibold tracking-[0.22em] accent-text'
                        : 'text-xl sm:text-3xl font-semibold tracking-[0.26em] accent-text'
                    }
                  >
                    {dateParts.weekday}
                  </div>
                  <div
                    className={
                      compact
                        ? 'font-display text-lg sm:text-2xl tracking-[0.12em] text-slate-700 dark:text-slate-200'
                        : 'font-display text-2xl sm:text-4xl tracking-[0.14em] text-slate-700 dark:text-slate-200'
                    }
                  >
                    {dateParts.month} {dateParts.year}
                  </div>
                </div>
              </div>
            )}

            {dateStyle === 'horology' && (
              <div
                className={`flex flex-col sm:flex-row items-center md:items-center justify-center md:justify-start ${
                  compact ? 'gap-3 sm:gap-5 py-0.5' : 'gap-4 sm:gap-7 py-1'
                }`}
              >
                <div className={`hero-date-stage ${isToday ? 'hero-date-stage-live' : ''}`}>
                  <div
                    className={`font-sans font-bold leading-[0.9] tracking-tighter text-slate-900 dark:text-amber-50 select-none hero-date-glow ${
                      isToday ? 'hero-date-breathe' : ''
                    }`}
                    style={{
                      fontSize: compact
                        ? 'clamp(3.75rem, 5.8vw, 5.5rem)'
                        : 'clamp(5.75rem, 12vw, 10.25rem)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {dateParts.paddedDay}
                  </div>
                </div>
                <div
                  className={`hidden sm:block w-px ${
                    compact ? 'h-16' : 'h-28'
                  } bg-slate-900/15 dark:bg-amber-200/25 shrink-0`}
                />
                <div className="space-y-0.5 text-center sm:text-left hero-date-sub-glow">
                  <div className="text-[11px] font-mono-tabular tracking-[0.22em] text-slate-500 dark:text-slate-400">
                    {dateParts.isoDate}
                  </div>
                  <div
                    className={
                      compact
                        ? 'text-lg sm:text-2xl font-semibold tracking-[0.18em] accent-text'
                        : 'text-2xl sm:text-4xl font-semibold tracking-[0.22em] accent-text'
                    }
                  >
                    {dateParts.weekday}
                  </div>
                  <div
                    className={
                      compact
                        ? 'text-base sm:text-xl font-medium tracking-[0.14em] text-slate-800 dark:text-slate-100'
                        : 'text-xl sm:text-3xl font-medium tracking-[0.18em] text-slate-800 dark:text-slate-100'
                    }
                  >
                    {dateParts.month} · <span className="font-mono-tabular">{dateParts.year}</span>
                  </div>
                </div>
              </div>
            )}

            {dateStyle === 'roman' && (
              <div className={compact ? 'py-0.5 space-y-1.5' : 'py-1 space-y-2.5'}>
                <div className="flex flex-col sm:flex-row items-center md:items-baseline justify-center md:justify-start gap-2 sm:gap-4">
                  <span className={`hero-date-stage ${isToday ? 'hero-date-stage-live' : ''}`}>
                    <span
                      className={`font-display font-semibold leading-[0.88] tracking-tight text-slate-900 dark:text-amber-50 select-none hero-date-glow ${
                        isToday ? 'hero-date-breathe' : ''
                      }`}
                      style={{
                        fontSize: compact
                          ? 'clamp(3.75rem, 5.8vw, 5.5rem)'
                          : 'clamp(6rem, 12.2vw, 10.5rem)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {dateParts.romanDay}
                    </span>
                  </span>
                  <span
                    className={`font-display italic ${
                      compact ? 'text-lg sm:text-2xl' : 'text-2xl sm:text-3xl'
                    } accent-text hero-date-sub-glow`}
                  >
                    {dateParts.latinWeekday} · {dateParts.weekdayTitle}
                  </span>
                </div>
                <div className="border-t border-b border-slate-900/12 dark:border-amber-200/20 py-1 inline-flex flex-wrap items-center justify-center md:justify-start gap-2 hero-date-sub-glow">
                  <span
                    className={`font-display ${
                      compact ? 'text-base sm:text-lg tracking-[0.18em]' : 'text-xl sm:text-2xl tracking-[0.22em]'
                    } text-slate-800 dark:text-amber-100`}
                  >
                    {dateParts.month} {dateParts.year}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    /
                  </span>
                  <span className="font-mono-tabular text-[11px] tracking-[0.18em] text-slate-500 dark:text-amber-200/75">
                    ANNO {dateParts.romanYear} · MENSE {dateParts.romanMonth}
                  </span>
                </div>
              </div>
            )}

            {dateStyle === 'framed' && (
              <div
                className={`inline-flex flex-col sm:flex-row items-stretch rounded-2xl border border-slate-900/15 dark:border-amber-200/30 bg-white/55 dark:bg-white/[0.04] overflow-hidden hero-date-plaque ${
                  compact ? 'max-w-md' : 'max-w-lg'
                } w-full mx-auto md:mx-0 ${isToday ? 'hero-date-breathe' : ''}`}
              >
                <div
                  className={`${
                    compact ? 'px-5 py-3' : 'px-7 py-5'
                  } flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-slate-900/10 dark:border-amber-200/20`}
                  style={{
                    background:
                      'linear-gradient(160deg, rgba(var(--accent-rgb), 0.22) 0%, rgba(var(--accent-rgb), 0.06) 100%)',
                  }}
                >
                  <span className="text-[11px] font-semibold tracking-[0.24em] accent-text uppercase">
                    {dateParts.month.slice(0, 3)}
                  </span>
                  <span
                    className="font-display font-bold leading-none text-slate-900 dark:text-amber-50 select-none my-0.5 hero-date-glow"
                    style={{
                      fontSize: compact
                        ? 'clamp(3rem, 4.5vw, 4.25rem)'
                        : 'clamp(4.5rem, 9.5vw, 6.75rem)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {dateParts.paddedDay}
                  </span>
                  <span className="font-mono-tabular text-[11px] tracking-[0.16em] text-slate-600 dark:text-slate-300">
                    {dateParts.year}
                  </span>
                </div>
                <div
                  className={`flex-1 ${
                    compact ? 'px-4 py-3' : 'px-6 py-5'
                  } flex flex-col justify-center text-center sm:text-left space-y-0.5 hero-date-sub-glow`}
                >
                  <div className="text-[10.5px] font-medium tracking-[0.18em] text-slate-500 dark:text-slate-400">
                    DIES SANCTUS
                  </div>
                  <div
                    className={`font-display ${
                      compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-4xl'
                    } font-semibold tracking-[0.12em] text-slate-900 dark:text-amber-50`}
                  >
                    {dateParts.weekday}
                  </div>
                  <div className={`${compact ? 'text-sm' : 'text-base'} font-medium tracking-[0.08em] accent-text`}>
                    {dateParts.monthTitle} {dateParts.dayNumber}, {dateParts.year}
                  </div>
                </div>
              </div>
            )}

            {dateStyle === 'minimal' && (
              <div className={compact ? 'space-y-1 py-0.5' : 'space-y-2 py-1'}>
                <div className={`hero-date-stage ${isToday ? 'hero-date-stage-live' : ''}`}>
                  <div
                    className={`font-sans font-normal leading-[0.9] tracking-tight text-slate-900 dark:text-white select-none hero-date-glow ${
                      isToday ? 'hero-date-breathe' : ''
                    }`}
                    style={{
                      fontSize: compact
                        ? 'clamp(4rem, 6.4vw, 6rem)'
                        : 'clamp(6.25rem, 13vw, 11rem)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {dateParts.dayNumber}
                  </div>
                </div>
                <div
                  className={`${
                    compact ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl'
                  } font-medium text-slate-700 dark:text-slate-200 tracking-wide hero-date-sub-glow`}
                >
                  <span className="accent-text font-semibold">{dateParts.weekdayTitle}</span>
                  <span aria-hidden="true" className="mx-2 text-slate-400">
                    —
                  </span>
                  <span>
                    {dateParts.monthTitle} {dateParts.year}
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Liturgical Celebration & Saint Bar */}
      <div
        className={`${
          compact ? 'pt-2' : 'pt-3'
        } border-t border-slate-900/10 dark:border-white/10 space-y-0.5`}
      >
        <div
          className={`flex flex-wrap items-center justify-center md:justify-start gap-2 ${
            compact ? 'text-sm' : 'text-sm sm:text-base'
          } font-semibold text-slate-900 dark:text-amber-100 leading-snug`}
        >
          <span>{liturgy?.celebrationTitle || t.hero.loadingCelebration}</span>
          {translatingLiturgy && (
            <span className="text-[11px] font-normal accent-text">{t.hero.translating}</span>
          )}
        </div>
        {liturgy?.saintName && (
          <p
            className={`${
              compact ? 'text-[11.5px] sm:text-xs line-clamp-2' : 'text-xs sm:text-sm'
            } text-slate-600 dark:text-slate-300 leading-snug`}
          >
            {liturgy.saintName} · {liturgy.saintBio}
          </p>
        )}
      </div>
    </div>
  );
};
