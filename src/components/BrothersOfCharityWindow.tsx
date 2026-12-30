import React, { useMemo } from 'react';
import { CalendarDays, Compass, Globe2, HeartHandshake, MapPin } from 'lucide-react';
import { AppLanguage, OfficialEvent } from '../types/calender';
import { BROTHERS_OF_CHARITY_PROFILE } from '../data/charismData';
import { getUiText } from '../data/i18nUi';
import { useAutoTranslate } from '../hooks/useAutoTranslate';

interface BrothersOfCharityWindowProps {
  language?: AppLanguage;
  officialEvents: OfficialEvent[];
  onOpenTriest: () => void;
  onOpenStockman: () => void;
  onOpenCalendar: () => void;
}

export const BrothersOfCharityWindow: React.FC<BrothersOfCharityWindowProps> = ({
  language = 'en',
  officialEvents,
  onOpenTriest,
  onOpenStockman,
  onOpenCalendar,
}) => {
  const ui = useMemo(() => getUiText(language), [language]);

  const romeEvents = useMemo(
    () =>
      officialEvents
        .filter((ev) => ev.category === 'charity_rome')
        .sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
    [officialEvents],
  );

  const profilePayload = useMemo(
    () => ({
      officialName: BROTHERS_OF_CHARITY_PROFILE.officialName,
      missionStatement: BROTHERS_OF_CHARITY_PROFILE.missionStatement,
      founded: BROTHERS_OF_CHARITY_PROFILE.founded,
      generalate: BROTHERS_OF_CHARITY_PROFILE.generalate,
      pillars: BROTHERS_OF_CHARITY_PROFILE.pillars,
      events: romeEvents.map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description || '',
      })),
    }),
    [romeEvents],
  );

  const translated = useAutoTranslate({
    language,
    kind: 'charism',
    cacheKey: `brothers_of_charity_${romeEvents.length}`,
    payload: profilePayload,
  });

  const data = translated.data || profilePayload;

  const localizedEvents = useMemo(() => {
    const map = new Map<string, { title: string; description?: string }>();
    data.events?.forEach((it) => map.set(it.id, it));
    return romeEvents.map((ev) => {
      const tr = map.get(ev.id);
      return tr ? { ...ev, title: tr.title, description: tr.description || ev.description } : ev;
    });
  }, [romeEvents, data.events]);

  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      <div className="rounded-2xl overflow-hidden border border-slate-900/10 dark:border-white/10 grid grid-cols-1 md:grid-cols-12 bg-white/55 dark:bg-white/[0.03]">
        <div className="md:col-span-5 relative min-h-[190px]">
          <img
            src="/src/assets/images/rome_sanctuary_backdrop_1796991447729.jpg"
            alt="Rome sanctuary of the Brothers of Charity"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <div className="text-[10px] uppercase tracking-[0.2em] text-amber-200 font-semibold">
              {BROTHERS_OF_CHARITY_PROFILE.latinName}
            </div>
            <div className="font-display text-xl font-semibold">
              {BROTHERS_OF_CHARITY_PROFILE.motto}
            </div>
          </div>
        </div>

        <div className="md:col-span-7 p-4 sm:p-5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] uppercase tracking-[0.18em] accent-text font-semibold">
                {ui.brothers.eyebrow}
              </div>
              {translated.loading && (
                <span className="text-[11px] accent-text font-medium">
                  {ui.common.translating}
                </span>
              )}
            </div>
            <h2 className="font-display text-3xl font-semibold text-slate-900 dark:text-amber-50 leading-tight">
              {data.officialName}
            </h2>
            <p className="font-article-body text-[17px] leading-relaxed text-slate-700 dark:text-slate-200">
              {data.missionStatement}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10">
            <button
              type="button"
              onClick={onOpenTriest}
              className="btn-theme-primary h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {ui.brothers.founderBtn}
            </button>
            <button
              type="button"
              onClick={onOpenStockman}
              className="btn-theme-glass h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {ui.brothers.stockmanBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Heritage & Generalate Metadata */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-4 space-y-1">
          <div className="text-[11px] uppercase tracking-[0.16em] accent-text font-semibold flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" /> {ui.brothers.foundationHeading}
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {data.founded}
          </p>
        </div>

        <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-4 space-y-1">
          <div className="text-[11px] uppercase tracking-[0.16em] accent-text font-semibold flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> {ui.brothers.generalateHeading}
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {data.generalate}
          </p>
        </div>
      </div>

      {/* Four Charismatic Pillars */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] accent-text flex items-center gap-1.5">
          <Globe2 className="w-4 h-4" /> {ui.brothers.pillarsHeading}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {data.pillars.map((pillar, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-4 space-y-1.5"
            >
              <h4 className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50 flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 accent-text shrink-0" />
                {pillar.title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Rome & Congregation Celebrations */}
      <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] accent-text flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4" /> {ui.brothers.feastsHeading}
          </h3>
          <button
            type="button"
            onClick={onOpenCalendar}
            className="text-xs font-semibold accent-text hover:underline cursor-pointer"
          >
            {ui.brothers.viewCalendar}
          </button>
        </div>

        {localizedEvents.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {ui.brothers.emptyFeasts}
          </p>
        ) : (
          <div className="space-y-2">
            {localizedEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-900/10 dark:border-white/10 px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-mono-tabular accent-text font-semibold mr-2">
                    {ev.dateKey}
                  </span>
                  <strong className="text-slate-900 dark:text-amber-50">{ev.title}</strong>
                  {ev.description && (
                    <span className="text-slate-600 dark:text-slate-300 ml-2">
                      · {ev.description}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
