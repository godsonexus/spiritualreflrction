import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Flame,
  HeartHandshake,
  Play,
  RotateCcw,
  Save,
} from 'lucide-react';
import { AppLanguage, NovenaDayItem, NovenaDefinition, NovenaProgressRecord } from '../types/calender';
import { getTranslations } from '../data/i18n';
import { translatePayload } from '../utils/translateContent';

interface NovenaCenterProps {
  language?: AppLanguage;
  novenas: NovenaDefinition[];
  progressMap: Record<string, NovenaProgressRecord>;
  onSaveProgress: (record: NovenaProgressRecord) => Promise<void>;
  onRestartNovena: (novenaId: string) => Promise<void>;
}

interface TranslatedNovenaBundle {
  title: string;
  patron: string;
  category: string;
  introduction: string;
  openingPrayer: string;
  closingPrayer: string;
  day: Pick<NovenaDayItem, 'title' | 'scriptureRef' | 'scriptureText' | 'meditation' | 'prayer'>;
}

export const NovenaCenter: React.FC<NovenaCenterProps> = ({
  language = 'en',
  novenas,
  progressMap,
  onSaveProgress,
  onRestartNovena,
}) => {
  const [selectedId, setSelectedId] = useState<string>(novenas[0]?.id || 'sacred-heart-jesus');
  const activeNovena = novenas.find((n) => n.id === selectedId) || novenas[0];
  const progress = activeNovena ? progressMap[activeNovena.id] : undefined;

  const [viewingDay, setViewingDay] = useState<number>(progress?.currentDay || 1);
  const [intentionInput, setIntentionInput] = useState<string>(progress?.intention || '');
  const [reminderInput, setReminderInput] = useState<string>(progress?.reminderTime || '09:00');
  const [feedback, setFeedback] = useState<string>('');

  const [catalogMap, setCatalogMap] = useState<Record<string, { title: string; patron: string }>>({});
  const [translatedNovena, setTranslatedNovena] = useState<TranslatedNovenaBundle | null>(null);
  const [translating, setTranslating] = useState<boolean>(false);

  const t = useMemo(() => getTranslations(language), [language]);

  const selectNovena = (novena: NovenaDefinition) => {
    setSelectedId(novena.id);
    const p = progressMap[novena.id];
    setViewingDay(p?.currentDay || 1);
    setIntentionInput(p?.intention || '');
    setReminderInput(p?.reminderTime || '09:00');
    setFeedback('');
  };

  const dayItem = activeNovena
    ? activeNovena.days.find((d) => d.day === viewingDay) || activeNovena.days[0]
    : undefined;

  // Translate Novena sidebar titles & patrons when language != 'en'
  useEffect(() => {
    let active = true;
    if (language === 'en' || novenas.length === 0) {
      setCatalogMap({});
      return;
    }

    const items = novenas.map((n) => ({ id: n.id, title: n.title, patron: n.patron }));
    translatePayload<{ items: Array<{ id: string; title: string; patron: string }> }>({
      targetLanguage: language,
      kind: 'novena',
      cacheKey: `catalog_${novenas.map((n) => n.id).join('_')}`,
      payload: { items },
    })
      .then((res) => {
        if (!active || !Array.isArray(res?.items)) return;
        const map: Record<string, { title: string; patron: string }> = {};
        res.items.forEach((item) => {
          if (item?.id) map[item.id] = { title: item.title, patron: item.patron };
        });
        setCatalogMap(map);
      })
      .catch(() => {
        if (active) setCatalogMap({});
      });

    return () => {
      active = false;
    };
  }, [language, novenas]);

  // Translate active Novena devotion + selected day when language != 'en'
  useEffect(() => {
    let active = true;
    if (!activeNovena || !dayItem || language === 'en') {
      setTranslatedNovena(null);
      setTranslating(false);
      return;
    }

    setTranslating(true);
    translatePayload<TranslatedNovenaBundle>({
      targetLanguage: language,
      kind: 'novena',
      cacheKey: `${activeNovena.id}_day_${dayItem.day}`,
      payload: {
        title: activeNovena.title,
        patron: activeNovena.patron,
        category: activeNovena.category,
        introduction: activeNovena.introduction,
        openingPrayer: activeNovena.openingPrayer,
        closingPrayer: activeNovena.closingPrayer,
        day: {
          title: dayItem.title,
          scriptureRef: dayItem.scriptureRef,
          scriptureText: dayItem.scriptureText,
          meditation: dayItem.meditation,
          prayer: dayItem.prayer,
        },
      },
    })
      .then((res) => {
        if (active && res) setTranslatedNovena(res);
      })
      .catch(() => {
        if (active) setTranslatedNovena(null);
      })
      .finally(() => {
        if (active) setTranslating(false);
      });

    return () => {
      active = false;
    };
  }, [activeNovena, dayItem, language]);

  if (!activeNovena) return null;

  const completedDays = progress?.completedDays || [];
  const isDayDone = completedDays.includes(viewingDay);

  const displayTitle = translatedNovena?.title || catalogMap[activeNovena.id]?.title || activeNovena.title;
  const displayPatron = translatedNovena?.patron || catalogMap[activeNovena.id]?.patron || activeNovena.patron;
  const displayCategory = translatedNovena?.category || activeNovena.category;
  const displayIntro = translatedNovena?.introduction || activeNovena.introduction;
  const displayOpening = translatedNovena?.openingPrayer || activeNovena.openingPrayer;
  const displayClosing = translatedNovena?.closingPrayer || activeNovena.closingPrayer;
  const displayDay = translatedNovena?.day || dayItem;

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 2800);
  };

  const handleStartOrSave = async (markCurrentComplete = false) => {
    const nextCompleted = markCurrentComplete
      ? Array.from(new Set([...completedDays, viewingDay])).sort((a, b) => a - b)
      : completedDays;
    const nextDay = markCurrentComplete
      ? Math.min(activeNovena.daysCount, viewingDay + 1)
      : viewingDay;

    await onSaveProgress({
      novenaId: activeNovena.id,
      novenaTitle: activeNovena.title,
      currentDay: nextDay,
      completedDays: nextCompleted,
      intention: intentionInput.trim(),
      reminderTime: reminderInput,
      startedAt: progress?.startedAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    if (markCurrentComplete && nextDay !== viewingDay) {
      setViewingDay(nextDay);
    }
    notify(
      markCurrentComplete
        ? `${t.novena.dayLabel} ${viewingDay} — ${t.novena.dayCompleted}.`
        : `${t.novena.saveIntention}.`,
    );
  };

  const handleRestart = async () => {
    await onRestartNovena(activeNovena.id);
    setViewingDay(1);
    setIntentionInput('');
    notify(`${t.novena.restart} (${t.novena.dayLabel} 1).`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Sidebar: Novena Catalog + Artwork */}
      <div className="lg:col-span-4 space-y-3">
        <div className="relative rounded-2xl overflow-hidden border border-slate-900/10 dark:border-white/10 aspect-[4/3]">
          <img
            src="/src/assets/images/sacred_heart_art_1796991449988.jpg"
            alt="Sacred liturgical chalice and olive branch"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-4">
            <span className="text-[11px] uppercase tracking-widest text-amber-200/90">
              {t.novena.nineDays}
            </span>
            <h3 className="font-display text-2xl font-semibold text-white">
              {t.novena.sanctuaryTitle}
            </h3>
          </div>
        </div>

        <div className="space-y-1.5">
          {novenas.map((nov) => {
            const p = progressMap[nov.id];
            const pct = p ? Math.round((p.completedDays.length / nov.daysCount) * 100) : 0;
            const active = nov.id === activeNovena.id;
            const localizedMeta = catalogMap[nov.id];
            return (
              <button
                key={nov.id}
                type="button"
                onClick={() => selectNovena(nov)}
                className={`w-full text-left rounded-xl p-3 cursor-pointer ${
                  active
                    ? 'btn-theme-active'
                    : 'btn-theme-glass'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-amber-50 truncate">
                      {localizedMeta?.title || nov.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {localizedMeta?.patron || nov.patron} · {nov.daysCount} {t.novena.daysSuffix}
                    </p>
                  </div>
                  {p && (
                    <span className="font-mono-tabular text-[11px] font-semibold text-amber-700 dark:text-amber-200 shrink-0">
                      {pct}%
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Main Pane: Active Novena Day & Intentions */}
      <div className="lg:col-span-8 space-y-4">
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/65 dark:bg-white/[0.035] p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs text-amber-700 dark:text-amber-200/90 font-medium">
                {displayCategory} · {displayPatron}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-amber-50 mt-0.5">
                {displayTitle}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {!progress ? (
                <button
                  type="button"
                  onClick={() => handleStartOrSave(false)}
                  className="btn-theme-solid h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" /> {t.novena.startNovena}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRestart}
                  className="btn-theme-glass h-10 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 hover:border-rose-400/50 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> {t.novena.restart}
                </button>
              )}
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {displayIntro}
          </p>

          {/* 9-Day Counter Stepper */}
          <div className="grid grid-cols-9 gap-1.5 pt-2">
            {activeNovena.days.map((d) => {
              const done = completedDays.includes(d.day);
              const selected = d.day === viewingDay;
              return (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setViewingDay(d.day)}
                  className={`h-10 rounded-xl font-mono-tabular text-xs font-semibold cursor-pointer flex items-center justify-center ${
                    selected
                      ? 'btn-theme-active'
                      : done
                        ? 'border border-emerald-400/45 bg-emerald-400/15 text-emerald-700 dark:text-emerald-200 transition-colors'
                        : 'btn-theme-glass text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {d.day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Personal Prayer Intention & Daily Reminder */}
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="novena-intention"
              className="text-xs font-semibold flex items-center gap-1.5 text-slate-800 dark:text-amber-100"
            >
              <HeartHandshake className="w-4 h-4 accent-text" /> {t.novena.personalIntention}
            </label>
            <div className="flex items-center gap-2 text-xs">
              <Bell className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="time"
                aria-label="Daily novena reminder time"
                value={reminderInput}
                onChange={(e) => setReminderInput(e.target.value)}
                className="h-8 px-2 rounded-lg border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/70 font-mono-tabular text-xs"
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="novena-intention"
              type="text"
              maxLength={400}
              value={intentionInput}
              onChange={(e) => setIntentionInput(e.target.value)}
              placeholder={t.novena.intentionPlaceholder}
              className="flex-1 h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/75 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300/40"
            />
            <button
              type="button"
              onClick={() => handleStartOrSave(false)}
              className="btn-theme-glass h-10 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5 accent-text" /> {t.novena.saveIntention}
            </button>
          </div>
          {feedback && (
            <p className="text-xs text-emerald-600 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> {feedback}
            </p>
          )}
        </div>

        {/* Active Day Scripture, Meditation & Prayers */}
        {dayItem && displayDay && (
          <div className="rounded-2xl border border-[rgba(var(--accent-rgb),0.28)] bg-white/75 dark:bg-white/[0.04] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-2xl font-semibold text-slate-900 dark:text-amber-50">
                {displayDay.title}
              </h4>
              <span className="text-xs font-mono-tabular text-amber-800 dark:text-amber-200">
                {translating
                  ? t.novena.translating
                  : `${completedDays.length}/${activeNovena.daysCount} ${t.novena.daysCompleted}`}
              </span>
            </div>

            <div className="rounded-xl theme-accent-surface p-3.5 space-y-1">
              <div className="text-xs font-semibold accent-text">
                {t.novena.scripture} · {displayDay.scriptureRef}
              </div>
              <p className="font-display text-lg italic text-slate-800 dark:text-amber-50">
                “{displayDay.scriptureText}”
              </p>
            </div>

            <div className="space-y-1.5">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.novena.openingPrayer}
              </h5>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {displayOpening}
              </p>
            </div>

            <div className="space-y-1.5">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.novena.dailyMeditation}
              </h5>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {displayDay.meditation}
              </p>
            </div>

            <div className="space-y-1.5">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.novena.dayLabel} {dayItem.day} · {t.novena.dayPrayerClosing}
              </h5>
              <p className="text-sm text-slate-800 dark:text-amber-100/95 leading-relaxed">
                {displayDay.prayer}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                {displayClosing}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleStartOrSave(true)}
                className={`h-11 px-5 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  isDayDone
                    ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-800 dark:text-emerald-200'
                    : 'btn-theme-solid'
                }`}
              >
                <Flame className="w-4 h-4" />
                {isDayDone
                  ? `${t.novena.dayLabel} ${dayItem.day} · ${t.novena.dayCompleted}`
                  : `${t.novena.dayLabel} ${dayItem.day} · ${t.novena.completeDayAdvance}`}
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <button
                  type="button"
                  disabled={viewingDay <= 1}
                  onClick={() => setViewingDay((d) => Math.max(1, d - 1))}
                  className="px-3 py-2 rounded-lg border border-slate-900/10 dark:border-white/10 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  {t.novena.previousDay}
                </button>
                <button
                  type="button"
                  disabled={viewingDay >= activeNovena.daysCount}
                  onClick={() => setViewingDay((d) => Math.min(activeNovena.daysCount, d + 1))}
                  className="px-3 py-2 rounded-lg border border-slate-900/10 dark:border-white/10 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  {t.novena.nextDay}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
