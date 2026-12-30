import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Loader2, RotateCcw } from 'lucide-react';
import { getFrTriestEntryForDate } from '../data/frTriestDaily';
import { useAutoTranslate } from '../hooks/useAutoTranslate';
import { LanguageFlag } from './LanguageFlag';
import { DEFAULT_FR_TRIEST_PHOTO } from './LogoEmblem';
import type { AppLanguage } from '../types/calender';

interface FrTriestDailyPanelProps {
  dateKey: string;
  language: AppLanguage;
  matchSiblingHeight?: boolean;
}

type TriestPanelLanguage = 'nl' | 'en' | 'fr' | 'it' | 'sw';

interface TriestLanguageOption {
  code: TriestPanelLanguage;
  label: string;
  short: string;
  note: string;
}

const TRIEST_LANGUAGE_OPTIONS: readonly TriestLanguageOption[] = [
  { code: 'nl', label: 'nederlands', short: 'nl', note: 'original' },
  { code: 'en', label: 'english', short: 'en', note: 'from dutch' },
  { code: 'fr', label: 'français', short: 'fr', note: 'from dutch' },
  { code: 'it', label: 'italiano', short: 'it', note: 'from dutch' },
  { code: 'sw', label: 'kiswahili', short: 'sw', note: 'from dutch' },
] as const;

const MONTH_NAMES: Record<TriestPanelLanguage, readonly string[]> = {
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

function formatShortDateLabel(dateKey: string, language: TriestPanelLanguage): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey.toLowerCase();
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const months = MONTH_NAMES[language];
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) return dateKey.toLowerCase();
  const monthName = months[monthIdx];
  return language === 'en' ? `${monthName} ${day}` : `${day} ${monthName}`;
}

export const FrTriestDailyPanel: React.FC<FrTriestDailyPanelProps> = ({
  dateKey,
  matchSiblingHeight = false,
}) => {
  const [selectedLang, setSelectedLang] = useState<TriestPanelLanguage>('nl');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const result = useMemo(() => getFrTriestEntryForDate(dateKey), [dateKey]);

  const activeLang = useMemo(
    () => TRIEST_LANGUAGE_OPTIONS.find((opt) => opt.code === selectedLang) ?? TRIEST_LANGUAGE_OPTIONS[0],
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

  if (!result) {
    return null;
  }

  const displayText = data?.triestText || result.entry.triestText;
  const displayRef = data?.triestRef ?? result.entry.triestRef;
  const formattedDate = formatShortDateLabel(dateKey, selectedLang);
  const showDutchFallbackNotice = selectedLang !== 'nl' && Boolean(error);

  const handleSelectLanguage = (code: TriestPanelLanguage) => {
    setSelectedLang(code);
    setMenuOpen(false);
  };

  return (
    <aside
      id="fr-triest-daily-panel"
      aria-label="Fr Triest Daily words"
      className={`glass-surface relative flex w-full flex-col rounded-3xl overflow-visible shadow-sm ${
        matchSiblingHeight
          ? 'min-h-[280px] max-h-[400px] lg:min-h-0 lg:max-h-none lg:h-full p-4 sm:p-5'
          : 'min-h-[320px] max-h-[420px] sm:max-h-[440px] md:max-h-none md:min-h-0 md:aspect-square p-4 sm:p-5'
      }`}
    >
      <header className="relative z-20 flex items-start justify-between gap-3 shrink-0 pb-1">
        <div className="min-w-0">
          <h3
            className={`font-display font-medium leading-tight tracking-tight text-neutral-900 dark:text-stone-100 [text-wrap:balance] ${
              matchSiblingHeight ? 'text-[19px] sm:text-[20px]' : 'text-[20px] sm:text-[22px]'
            }`}
          >
            Fr Triest Daily words
          </h3>
          <p className="mt-1 font-sans text-[12px] font-normal leading-snug text-stone-600 dark:text-stone-300/80">
            {formattedDate} · {activeLang.label}
            {selectedLang === 'nl' ? ' · original' : ''}
          </p>
        </div>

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
              {TRIEST_LANGUAGE_OPTIONS.map((option) => {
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
      </header>

      <div className="triest-inner-glass relative mt-2.5 flex-1 min-h-0 flex flex-col rounded-[18px] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-end overflow-hidden rounded-[inherit] p-1"
        >
          <img
            src={DEFAULT_FR_TRIEST_PHOTO}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-auto max-w-[75%] object-contain object-right opacity-[0.2] dark:opacity-[0.22] saturate-[0.82] select-none"
            style={{
              WebkitMaskImage:
                'linear-gradient(to left, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.72) 48%, rgba(0,0,0,0.18) 80%, rgba(0,0,0,0) 100%)',
              maskImage:
                'linear-gradient(to left, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.72) 48%, rgba(0,0,0,0.18) 80%, rgba(0,0,0,0) 100%)',
            }}
          />
        </div>
        <div
          className={`relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain ${
            matchSiblingHeight ? 'p-3' : 'p-3.5 sm:p-4'
          }`}
        >
          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="mb-2.5 inline-flex items-center gap-1.5 font-sans text-[11.5px] text-stone-500 dark:text-stone-400"
            >
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              <span>translating to {activeLang.label}...</span>
            </div>
          )}

          {showDutchFallbackNotice && (
            <div
              role="alert"
              className="mb-3 rounded-xl border border-amber-500/25 bg-amber-50/80 px-3 py-2 font-sans text-[11.5px] leading-snug text-amber-900 dark:border-amber-400/20 dark:bg-amber-950/40 dark:text-amber-200"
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
              className="block font-display text-[24px] leading-[0.75] accent-text opacity-40 select-none mb-0.5"
            >
              “
            </span>
            <blockquote
              lang={showDutchFallbackNotice ? 'nl' : selectedLang}
              className="font-scripture text-[13.5px] sm:text-[14px] font-normal leading-[1.55] text-neutral-900 dark:text-stone-50 whitespace-pre-line"
            >
              {displayText}
            </blockquote>

            {displayRef && (
              <p className="mt-2 text-right font-scripture text-[12px] italic font-normal leading-snug accent-text">
                {displayRef}
              </p>
            )}
          </div>
        </div>
      </div>

      <footer className="mt-2.5 flex items-center justify-between gap-2 shrink-0 px-0.5">
        <span className="font-sans text-[11px] font-normal text-stone-500 dark:text-stone-400">
          {isTranslated && selectedLang !== 'nl'
            ? `translated from dutch · ${activeLang.label}`
            : 'original dutch'}
        </span>

        {selectedLang !== 'nl' && (
          <button
            type="button"
            onClick={() => setSelectedLang('nl')}
            className="inline-flex items-center gap-1 font-sans text-[11px] font-medium accent-text hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>original dutch</span>
          </button>
        )}
      </footer>
    </aside>
  );
};
