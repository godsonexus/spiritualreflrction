import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Lock,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppLanguage, MonthCalendarDay, OfficialEvent, PersonalEvent } from '../types/calender';
import { getLanguageMeta } from '../data/i18n';
import { getUiText } from '../data/i18nUi';
import { useAutoTranslate } from '../hooks/useAutoTranslate';

interface MonthlyCalendarProps {
  language?: AppLanguage;
  selectedDateKey: string;
  todayDateKey: string;
  weekStartsMonday: boolean;
  officialEvents: OfficialEvent[];
  personalEvents: PersonalEvent[];
  onSelectDate: (dateKey: string) => void;
  onAddPersonalEvent: (evt: Omit<PersonalEvent, 'id'>) => Promise<void>;
  onDeletePersonalEvent: (id: string) => Promise<void>;
  compact?: boolean;
}

const COLOR_DOT_MAP: Record<string, string> = {
  green: 'bg-emerald-400',
  white: 'bg-amber-200',
  purple: 'bg-violet-400',
  red: 'bg-rose-400',
  rose: 'bg-pink-300',
};

export const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  language = 'en',
  selectedDateKey,
  todayDateKey,
  weekStartsMonday,
  officialEvents,
  personalEvents,
  onSelectDate,
  onAddPersonalEvent,
  onDeletePersonalEvent,
  compact = false,
}) => {
  const intlLocale = useMemo(() => getLanguageMeta(language).intlLocale, [language]);
  const ui = useMemo(() => getUiText(language), [language]);

  const eventsPayload = useMemo(
    () =>
      officialEvents.length > 0
        ? {
            items: officialEvents.map((e) => ({
              id: e.id,
              title: e.title,
              description: e.description || '',
            })),
          }
        : null,
    [officialEvents],
  );

  const translatedEventsResult = useAutoTranslate({
    language,
    kind: 'calendar',
    cacheKey: `official_${officialEvents.map((e) => `${e.id}_${e.title.slice(0, 8)}`).join('_').slice(0, 110)}`,
    payload: eventsPayload,
    enabled: officialEvents.length > 0,
  });

  const localizedOfficialEvents = useMemo(() => {
    const map = new Map<string, { title: string; description?: string }>();
    translatedEventsResult.data?.items?.forEach((it) => {
      map.set(it.id, it);
    });
    return officialEvents.map((ev) => {
      const tr = map.get(ev.id);
      return tr ? { ...ev, title: tr.title, description: tr.description || ev.description } : ev;
    });
  }, [officialEvents, translatedEventsResult.data]);

  const monthNames = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(intlLocale, { month: 'long' });
    return Array.from({ length: 12 }, (_, idx) => {
      const label = fmt.format(new Date(Date.UTC(2025, idx, 15)));
      return label.charAt(0).toUpperCase() + label.slice(1);
    });
  }, [intlLocale]);
  const [todayYear, todayMonth] = useMemo(() => {
    const [ty, tm] = todayDateKey.split('-').map(Number);
    return [ty || new Date().getFullYear(), tm || new Date().getMonth() + 1];
  }, [todayDateKey]);

  const initialDate = useMemo(() => {
    const clampedKey = selectedDateKey > todayDateKey ? todayDateKey : selectedDateKey;
    const [y, m] = clampedKey.split('-').map(Number);
    return { year: y || todayYear, month: m || todayMonth };
  }, [selectedDateKey, todayDateKey, todayYear, todayMonth]);

  const [viewYear, setViewYear] = useState<number>(initialDate.year);
  const [viewMonth, setViewMonth] = useState<number>(initialDate.month);
  const [days, setDays] = useState<MonthCalendarDay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newNotes, setNewNotes] = useState<string>('');
  const [newReminder, setNewReminder] = useState<string>('08:00');
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    const clampedKey = selectedDateKey > todayDateKey ? todayDateKey : selectedDateKey;
    const [y, m] = clampedKey.split('-').map(Number);
    if (y && m) {
      if (y > todayYear || (y === todayYear && m > todayMonth)) {
        setViewYear(todayYear);
        setViewMonth(todayMonth);
      } else {
        setViewYear(y);
        setViewMonth(m);
      }
    }
  }, [selectedDateKey, todayDateKey, todayYear, todayMonth]);

  useEffect(() => {
    if (viewYear > todayYear) {
      setViewYear(todayYear);
      setViewMonth(todayMonth);
    } else if (viewYear === todayYear && viewMonth > todayMonth) {
      setViewMonth(todayMonth);
    }
  }, [viewYear, viewMonth, todayYear, todayMonth]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/liturgy/month?year=${viewYear}&month=${viewMonth}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.days)) {
          setDays(data.days);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [viewYear, viewMonth]);

  const weekdayHeaders = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(intlLocale, { weekday: 'short' });
    // Jan 5, 2025 is Sunday; Jan 6, 2025 is Monday
    const startDay = weekStartsMonday ? 6 : 5;
    return Array.from({ length: 7 }, (_, i) => {
      const label = fmt.format(new Date(Date.UTC(2025, 0, startDay + i)));
      return label.charAt(0).toUpperCase() + label.slice(1);
    });
  }, [intlLocale, weekStartsMonday]);

  const leadingEmptySlots = useMemo(() => {
    if (days.length === 0) return 0;
    const firstDow = days[0].weekday; // 0 = Sun
    if (weekStartsMonday) {
      return firstDow === 0 ? 6 : firstDow - 1;
    }
    return firstDow;
  }, [days, weekStartsMonday]);

  const isAtCurrentMonth =
    viewYear > todayYear || (viewYear === todayYear && viewMonth >= todayMonth);

  const goPrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (isAtCurrentMonth) return;
    if (viewMonth === 12) {
      const nextY = viewYear + 1;
      if (nextY > todayYear) return;
      setViewMonth(1);
      setViewYear(nextY);
    } else {
      const nextM = viewMonth + 1;
      if (viewYear === todayYear && nextM > todayMonth) return;
      setViewMonth(nextM);
    }
  };

  const selectedDayOfficial = localizedOfficialEvents.filter((e) => e.dateKey === selectedDateKey);
  const selectedDayPersonal = personalEvents.filter((e) => e.dateKey === selectedDateKey);

  const handleSavePersonalEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      await onAddPersonalEvent({
        dateKey: selectedDateKey,
        title: newTitle.trim(),
        notes: newNotes.trim(),
        reminderTime: newReminder,
      });
      setNewTitle('');
      setNewNotes('');
      setShowAddForm(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Month & Year Navigator */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="btn-theme-glass w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            aria-label="Select month"
            value={viewMonth}
            onChange={(e) => {
              const nextM = Number(e.target.value);
              if (viewYear === todayYear && nextM > todayMonth) return;
              setViewMonth(nextM);
            }}
            className="h-8 px-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/70 dark:bg-slate-900/80 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-300/40"
          >
            {monthNames.map((name, index) => {
              const monthNum = index + 1;
              if (viewYear === todayYear && monthNum > todayMonth) {
                return null;
              }
              return (
                <option key={monthNum} value={monthNum}>
                  {name}
                </option>
              );
            })}
          </select>

          <div className="flex items-center rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/70 dark:bg-slate-900/80 h-8 overflow-hidden">
            <button
              type="button"
              onClick={() => setViewYear((y) => Math.max(1900, y - 1))}
              aria-label="Previous year"
              className="px-2.5 h-full hover:bg-slate-900/5 dark:hover:bg-white/10 text-xs font-medium cursor-pointer"
            >
              -
            </button>
            <span className="px-2 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-amber-100">
              {viewYear}
            </span>
            <button
              type="button"
              disabled={viewYear >= todayYear}
              onClick={() =>
                setViewYear((y) => {
                  const nextY = Math.min(todayYear, y + 1);
                  if (nextY === todayYear && viewMonth > todayMonth) {
                    setViewMonth(todayMonth);
                  }
                  return nextY;
                })
              }
              aria-label="Next year"
              className="px-2.5 h-full hover:bg-slate-900/5 dark:hover:bg-white/10 text-xs font-medium cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={goNextMonth}
            disabled={isAtCurrentMonth}
            aria-label="Next month"
            title={isAtCurrentMonth ? ui.calendar.futureLocked : ''}
            className="btn-theme-glass w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectDate(todayDateKey)}
            className="btn-theme-primary h-10 px-4 rounded-xl text-xs font-semibold tracking-wide cursor-pointer whitespace-nowrap"
          >
            {ui.common.today}
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="btn-theme-glass h-10 px-4 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <CalendarPlus className="w-4 h-4 accent-text" />
            {ui.calendar.addEvent}
          </button>
        </div>
      </div>

      {/* Add Personal Spiritual Event Drawer */}
      {showAddForm && (
        <form
          onSubmit={handleSavePersonalEvent}
          className="rounded-2xl border border-amber-300/25 bg-white/75 dark:bg-slate-900/75 p-4 space-y-3"
        >
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span>{ui.calendar.eventFor} {selectedDateKey}</span>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              {ui.common.cancel}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              maxLength={120}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={ui.calendar.titlePlaceholder}
              className="sm:col-span-2 h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300/40"
            />
            <input
              type="time"
              value={newReminder}
              onChange={(e) => setNewReminder(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-amber-300/40"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              maxLength={300}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder={ui.calendar.notesPlaceholder}
              className="flex-1 h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300/40"
            />
            <button
              type="submit"
              disabled={saving}
              className="btn-theme-solid h-10 px-5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {saving ? ui.common.saving : ui.calendar.saveEvent}
            </button>
          </div>
        </form>
      )}

      {/* Weekday Header & Inner Dates Panel */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-7 gap-1.5 px-2.5 sm:px-3.5 text-center">
          {weekdayHeaders.map((dayName) => (
            <div
              key={dayName}
              className="py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {dayName}
            </div>
          ))}
        </div>

        {/* Inner Panel Surrounding Month Dates */}
        <div className="rounded-2xl p-2.5 sm:p-3.5 border border-[rgba(var(--accent-rgb),0.32)] dark:border-[rgba(var(--accent-rgb),0.36)] bg-white/30 dark:bg-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_10px_28px_-18px_rgba(15,23,42,0.18)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_12px_32px_-18px_rgba(0,0,0,0.6)] transition-colors duration-200">
          {loading ? (
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 35 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 sm:h-20 rounded-xl bg-slate-200/50 dark:bg-white/[0.03] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: leadingEmptySlots }).map((_, idx) => (
                <div key={`empty-${idx}`} className="min-h-[54px] sm:min-h-[76px]" />
              ))}

              {days.map((d) => {
                const isFuture = d.dateKey > todayDateKey;
                if (isFuture) {
                  return (
                    <div
                      key={d.dateKey}
                      aria-hidden="true"
                      title="Future dates are locked until their day arrives"
                      className={`rounded-xl p-1.5 sm:p-2 flex items-center justify-center border border-dashed border-slate-900/10 dark:border-white/[0.06] bg-slate-100/35 dark:bg-white/[0.015] select-none ${
                        compact ? 'min-h-[54px] sm:min-h-[68px]' : 'min-h-[60px] sm:min-h-[82px]'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5 text-slate-400/55 dark:text-slate-600/70" />
                    </div>
                  );
                }

                const isToday = d.dateKey === todayDateKey;
                const isSelected = d.dateKey === selectedDateKey;
                const isFeast = d.liturgicalRank === 'Solemnity' || d.liturgicalRank === 'Feast';
                const dayOfficial = localizedOfficialEvents.filter((e) => e.dateKey === d.dateKey);
                const dayPersonal = personalEvents.filter((e) => e.dateKey === d.dateKey);
                const hasEvents = dayOfficial.length > 0 || dayPersonal.length > 0;

                return (
                  <button
                    key={d.dateKey}
                    type="button"
                    onClick={() => onSelectDate(d.dateKey)}
                    className={`group relative rounded-xl p-1.5 sm:p-2 text-left flex flex-col justify-between transition-all duration-150 cursor-pointer ${
                      compact ? 'min-h-[54px] sm:min-h-[68px]' : 'min-h-[60px] sm:min-h-[82px]'
                    } ${
                      isSelected
                        ? 'btn-theme-active'
                        : isToday
                          ? 'theme-accent-surface'
                          : d.isSunday || isFeast
                            ? 'border border-slate-900/10 dark:border-white/15 bg-white/60 dark:bg-white/[0.045] hover:border-[rgba(var(--accent-rgb),0.45)]'
                            : 'border border-slate-900/10 dark:border-white/[0.07] bg-white/40 dark:bg-white/[0.02] hover:border-[rgba(var(--accent-rgb),0.35)]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`font-mono-tabular text-xs sm:text-sm font-semibold ${
                          isToday
                            ? 'text-amber-700 dark:text-amber-200'
                            : d.isSunday || isFeast
                              ? 'text-amber-800 dark:text-amber-100'
                              : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {d.day}
                      </span>
                      <span
                        title={`Liturgical color: ${d.liturgicalColor}`}
                        className={`w-2 h-2 rounded-full ${COLOR_DOT_MAP[d.liturgicalColor] || 'bg-emerald-400'}`}
                      />
                    </div>

                    <div className="mt-1 space-y-0.5 overflow-hidden">
                      <p className="hidden sm:block text-[10px] leading-tight text-slate-600 dark:text-slate-400 line-clamp-2">
                        {dayOfficial[0]?.title || d.saintName || d.celebrationTitle}
                      </p>
                      {hasEvents && (
                        <div className="flex items-center gap-1 pt-0.5">
                          {dayOfficial.length > 0 && (
                            <span className="text-[9px] font-semibold text-amber-700 dark:text-amber-300">
                              ★
                            </span>
                          )}
                          {dayPersonal.length > 0 && (
                            <span className="text-[9px] font-semibold text-sky-600 dark:text-sky-300">
                              • {dayPersonal.length}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Selected Day Events Summary */}
      {(selectedDayOfficial.length > 0 || selectedDayPersonal.length > 0) && (
        <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {ui.calendar.scheduledOn} {selectedDateKey}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {selectedDayOfficial.map((evt) => (
              <div
                key={evt.id}
                className="rounded-xl border border-amber-300/25 bg-amber-300/10 px-3.5 py-2.5 flex items-start gap-2.5"
              >
                <Sparkles className="w-4 h-4 accent-text shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-amber-100 truncate">
                    {evt.title}
                  </p>
                  {evt.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {evt.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {selectedDayPersonal.map((evt) => (
              <div
                key={evt.id}
                className="rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/60 dark:bg-white/[0.04] px-3.5 py-2.5 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {evt.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {evt.reminderTime ? `${ui.calendar.reminder} ${evt.reminderTime}` : ui.calendar.personalDevotion}
                    {evt.notes ? ` · ${evt.notes}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeletePersonalEvent(evt.id)}
                  aria-label="Delete personal event"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400" /> {ui.calendar.ordinaryTime}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-violet-400" /> {ui.calendar.adventLent}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-200" /> {ui.calendar.solemnityFeast}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-400" /> {ui.calendar.martyrsPentecost}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Plus className="w-3 h-3" /> {ui.calendar.hint}
        </span>
      </div>
    </div>
  );
};
