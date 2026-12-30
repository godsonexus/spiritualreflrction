import React, { useEffect, useState } from 'react';
import { BookOpen, CalendarDays, Compass, LayoutDashboard, Palette, Sun } from 'lucide-react';
import { DailyLiturgyPackage, UserPreferences } from '../types/calender';
import { getLanguageMeta, getTranslations } from '../data/i18n';
import { AnalogClock } from './AnalogClock';

interface HomeClockWindowProps {
  preferences: UserPreferences;
  liturgy: DailyLiturgyPackage | null;
  onJumpToReadings: () => void;
  onOpenRosary: () => void;
  onOpenCalendar: () => void;
  onOpenThemes: () => void;
  onShowDashboard: () => void;
}

interface SacredHourInfo {
  title: string;
  latin: string;
  prayer: string;
}

function getSacredHour(hour: number): SacredHourInfo {
  if (hour >= 5 && hour < 9) {
    return {
      title: 'Morning Offering & Lauds',
      latin: 'Hora Matutina',
      prayer: 'O Jesus, through the Immaculate Heart of Mary, I offer You my prayers, works, joys, and sufferings of this day.',
    };
  }
  if (hour >= 9 && hour < 12) {
    return {
      title: 'Mid-Morning Sanctification',
      latin: 'Hora Tertia',
      prayer: 'Come, Holy Spirit, fill the hearts of Your faithful and kindle in them the fire of Your love.',
    };
  }
  if (hour >= 12 && hour < 15) {
    return {
      title: 'The Angelus Hour',
      latin: 'Angelus Domini',
      prayer: 'The Angel of the Lord declared unto Mary, and she conceived of the Holy Spirit.',
    };
  }
  if (hour >= 15 && hour < 18) {
    return {
      title: 'Hour of Divine Mercy',
      latin: 'Hora Nona',
      prayer: 'For the sake of His sorrowful Passion, have mercy on us and on the whole world.',
    };
  }
  if (hour >= 18 && hour < 21) {
    return {
      title: 'Evening Vespers & Angelus',
      latin: 'Hora Vespera',
      prayer: 'Let my prayer arise before You like incense, O Lord, the lifting up of my hands as an evening sacrifice.',
    };
  }
  return {
    title: 'Night Watch & Compline',
    latin: 'Completorium',
    prayer: 'Into Your hands, O Lord, I commend my spirit. Protect us while we stay awake, and watch over us as we sleep.',
  };
}

export const HomeClockWindow: React.FC<HomeClockWindowProps> = ({
  preferences,
  liturgy,
  onJumpToReadings,
  onOpenRosary,
  onOpenCalendar,
  onOpenThemes,
  onShowDashboard,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const digitalTime = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: preferences.showSeconds ? '2-digit' : undefined,
    hour12: !preferences.clock24h,
  });

  const t = getTranslations(preferences.language);
  const intlLocale = getLanguageMeta(preferences.language).intlLocale;
  const effectiveLocale = intlLocale === 'la' ? 'en-US' : intlLocale;

  const weekday = now.toLocaleDateString(effectiveLocale, { weekday: 'long' }).toUpperCase();
  const fullDate = now.toLocaleDateString(effectiveLocale, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const timezoneName = (Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time').replace(
    /_/g,
    ' ',
  );
  const offsetMinutes = -now.getTimezoneOffset();
  const offsetSign = offsetMinutes >= 0 ? '+' : '-';
  const absOffset = Math.abs(offsetMinutes);
  const offsetLabel = `UTC${offsetSign}${String(Math.floor(absOffset / 60)).padStart(2, '0')}:${String(
    absOffset % 60,
  ).padStart(2, '0')}`;

  const sacredHour = getSacredHour(now.getHours());

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Luxury Analog Dial */}
        <div className="md:col-span-5 flex flex-col items-center justify-center py-2">
          <AnalogClock preferences={preferences} size="lg" hideDigitalSummary />
        </div>

        {/* Live Digital Readout & Today's Date */}
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] accent-text">
              {weekday} · {fullDate}
            </div>
            <div className="font-mono-tabular text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-amber-50">
              {digitalTime}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {timezoneName} · {offsetLabel}
            </div>
          </div>

          {/* Sacred Hour Devotion Card */}
          <div className="glass-surface rounded-2xl p-4 space-y-1.5 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider accent-text flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5" />
                {sacredHour.title}
              </span>
              <span className="text-[11px] font-display italic text-slate-500 dark:text-slate-400">
                {sacredHour.latin}
              </span>
            </div>
            <p className="font-display text-base italic text-slate-800 dark:text-amber-50/95 leading-relaxed">
              “{sacredHour.prayer}”
            </p>
          </div>

          {liturgy && (
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
              <div className="font-semibold text-slate-900 dark:text-amber-100">
                {liturgy.celebrationTitle}
              </div>
              {liturgy.saintName && (
                <div className="text-slate-500 dark:text-slate-400">
                  {liturgy.saintName} · {liturgy.season}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="pt-4 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onJumpToReadings}
            className="btn-theme-glass h-9 px-3.5 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 accent-text" /> {t.homeClock.todaysReadings}
          </button>
          <button
            type="button"
            onClick={onOpenRosary}
            className="btn-theme-glass h-9 px-3.5 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5 accent-text" /> {t.homeClock.prayRosary}
          </button>
          <button
            type="button"
            onClick={onOpenCalendar}
            className="btn-theme-glass h-9 px-3.5 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <CalendarDays className="w-3.5 h-3.5 accent-text" /> {t.homeClock.calendar}
          </button>
          <button
            type="button"
            onClick={onOpenThemes}
            className="btn-theme-glass h-9 px-3.5 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Palette className="w-3.5 h-3.5 accent-text" /> {t.homeClock.themesColors}
          </button>
        </div>

        <button
          type="button"
          onClick={onShowDashboard}
          className="btn-theme-primary h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <LayoutDashboard className="w-3.5 h-3.5 accent-text" /> {t.homeClock.viewDashboard}
        </button>
      </div>
    </div>
  );
};
