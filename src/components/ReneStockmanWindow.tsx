import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calendar, GraduationCap, Square, Volume2 } from 'lucide-react';
import { AppLanguage, SoundModeId } from '../types/calender';
import { RENE_STOCKMAN_WIKI_BIO } from '../data/charismData';
import { getUiText } from '../data/i18nUi';
import { useAutoTranslate } from '../hooks/useAutoTranslate';
import { speakSacredText, stopSacredSpeech } from '../utils/soundSanctuary';

interface ReneStockmanWindowProps {
  language?: AppLanguage;
  soundMode?: SoundModeId;
}

export const ReneStockmanWindow: React.FC<ReneStockmanWindowProps> = ({
  language = 'en',
  soundMode = 'all',
}) => {
  const ui = useMemo(() => getUiText(language), [language]);
  const [speaking, setSpeaking] = useState(false);

  const bioPayload = useMemo(
    () => ({
      religiousTitle: RENE_STOCKMAN_WIKI_BIO.religiousTitle,
      summary: RENE_STOCKMAN_WIKI_BIO.summary,
      sections: RENE_STOCKMAN_WIKI_BIO.sections,
      timeline: RENE_STOCKMAN_WIKI_BIO.timeline,
      selectedWorks: RENE_STOCKMAN_WIKI_BIO.selectedWorks,
    }),
    [],
  );

  const translatedBio = useAutoTranslate({
    language,
    kind: 'biography',
    cacheKey: 'rene_stockman_wiki_bio_v1',
    payload: bioPayload,
  });

  const bio = translatedBio.data || bioPayload;

  useEffect(() => {
    return () => {
      stopSacredSpeech();
    };
  }, []);

  const handleToggleSpeech = () => {
    if (speaking) {
      stopSacredSpeech();
      setSpeaking(false);
      return;
    }
    const fullText = [
      RENE_STOCKMAN_WIKI_BIO.fullName,
      bio.summary,
      ...bio.sections.flatMap((s) => [s.heading, ...s.body]),
    ].join(' ');
    setSpeaking(true);
    const started = speakSacredText(fullText, language, soundMode, () => setSpeaking(false));
    if (!started) setSpeaking(false);
  };

  return (
    <div className="space-y-4">
      {/* Editorial Masthead */}
      <header className="rounded-2xl border border-slate-900/10 dark:border-white/10 overflow-hidden grid grid-cols-1 md:grid-cols-12 bg-white/55 dark:bg-white/[0.03]">
        <div className="md:col-span-5 relative min-h-[220px] overflow-hidden bg-black">
          <img
            src="/assets/aistudio/Screenshot_20261222_195628_Docs_Reader_-_Word_Office_02d2967e.png"
            alt="Bro. René Stockman"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[58%_35%] scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <div className="text-[10px] uppercase tracking-[0.2em] text-amber-200 font-semibold">
              {ui.stockman.badge}
            </div>
            <div className="font-display text-lg font-semibold">
              {ui.stockman.subtitle}
            </div>
          </div>
        </div>

        <div className="md:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] uppercase tracking-[0.18em] accent-text font-semibold">
                {bio.religiousTitle}
              </div>
              {translatedBio.loading && (
                <span className="text-[11px] accent-text font-medium">
                  {ui.common.translating}
                </span>
              )}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-amber-50 leading-tight">
              {RENE_STOCKMAN_WIKI_BIO.fullName}
            </h2>
            <p className="font-article-body text-[17px] leading-relaxed text-slate-700 dark:text-slate-200">
              {bio.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-900/10 dark:border-white/10 text-xs">
            <div className="text-slate-500 dark:text-slate-400">
              {ui.stockman.born} {RENE_STOCKMAN_WIKI_BIO.birthDate} · {RENE_STOCKMAN_WIKI_BIO.birthPlace}
            </div>
            <button
              type="button"
              onClick={handleToggleSpeech}
              className="btn-theme-primary h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {speaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5 accent-text" />}
              {speaking ? ui.stockman.stopReading : ui.stockman.listenBio}
            </button>
          </div>
        </div>
      </header>

      {/* Biographical Key Facts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-3.5 space-y-1">
          <div className="text-[10px] uppercase tracking-[0.16em] accent-text font-semibold flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> {ui.stockman.generalate}
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-amber-50">
            2000 – 2024
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Superior General, Brothers of Charity (Rome)
          </div>
        </div>
        <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-3.5 space-y-1">
          <div className="text-[10px] uppercase tracking-[0.16em] accent-text font-semibold flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" /> {ui.stockman.academic}
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-amber-50">
            PhD · KU Leuven
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Psychiatric Nursing & Hospital Management
          </div>
        </div>
        <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-3.5 space-y-1">
          <div className="text-[10px] uppercase tracking-[0.16em] accent-text font-semibold flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" /> {ui.stockman.healthcare}
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-amber-50">
            Dr. Guislain Institute
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Director & Managing Director in Ghent, Belgium
          </div>
        </div>
      </div>

      {/* Narrative Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          {bio.sections.map((section, sIdx) => (
            <section
              key={sIdx}
              className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-5 space-y-2.5"
            >
              <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-amber-50">
                {section.heading}
              </h3>
              {section.body.map((para, idx) => (
                <p
                  key={idx}
                  className="font-article-body text-[17px] leading-[1.78] text-slate-700 dark:text-slate-200"
                >
                  {para}
                </p>
              ))}
            </section>
          ))}
        </div>

        {/* Chronology & Works Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] accent-text">
              {ui.stockman.chronology}
            </h4>
            <div className="space-y-2.5">
              {bio.timeline.map((item, idx) => (
                <div
                  key={idx}
                  className="text-xs space-y-0.5 pb-2 border-b border-slate-900/10 dark:border-white/10 last:border-b-0 last:pb-0"
                >
                  <div className="font-mono-tabular font-semibold text-slate-900 dark:text-amber-100">
                    {item.year}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.detail}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-4 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] accent-text">
              {ui.stockman.themes}
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {bio.selectedWorks.map((w, i) => (
                <li key={i} className="leading-relaxed">
                  · {w}
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-900/10 dark:border-white/10">
              {ui.stockman.readOnlyNote}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
