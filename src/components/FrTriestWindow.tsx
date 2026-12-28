import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Feather,
  HandHeart,
  Plus,
  Share2,
  Square,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { AppLanguage, SoundModeId, TriestItem } from '../types/calender';
import { DEFAULT_TRIEST_ITEMS } from '../data/charismData';
import { getUiText } from '../data/i18nUi';
import { useAutoTranslate } from '../hooks/useAutoTranslate';
import { speakSacredText, stopSacredSpeech } from '../utils/soundSanctuary';

interface FrTriestWindowProps {
  triestItems: TriestItem[];
  language?: AppLanguage;
  soundMode?: SoundModeId;
  isAdmin: boolean;
  onOpenAdminTriest: () => void;
}

type TriestTab = 'biography' | 'writing' | 'prayer';

export const FrTriestWindow: React.FC<FrTriestWindowProps> = ({
  triestItems,
  language = 'en',
  soundMode = 'all',
  isAdmin,
  onOpenAdminTriest,
}) => {
  const ui = useMemo(() => getUiText(language), [language]);
  const [tab, setTab] = useState<TriestTab>('biography');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSacredSpeech();
    };
  }, []);

  const mergedItems = useMemo(() => {
    const map = new Map<string, TriestItem>();
    DEFAULT_TRIEST_ITEMS.forEach((item) => map.set(item.id, item));
    triestItems.forEach((item) => map.set(item.id, item));
    return Array.from(map.values());
  }, [triestItems]);

  const counts = useMemo(
    () => ({
      biography: mergedItems.filter((i) => i.kind === 'biography').length,
      writing: mergedItems.filter((i) => i.kind === 'writing').length,
      prayer: mergedItems.filter((i) => i.kind === 'prayer').length,
    }),
    [mergedItems],
  );

  const activeItems = useMemo(
    () => mergedItems.filter((i) => i.kind === tab),
    [mergedItems, tab],
  );

  const translationPayload = useMemo(
    () =>
      activeItems.length > 0
        ? {
            items: activeItems.map((it) => ({
              id: it.id,
              title: it.title,
              subtitle: it.subtitle || '',
              periodOrSource: it.periodOrSource || '',
              content: it.content,
            })),
          }
        : null,
    [activeItems],
  );

  const translatedResult = useAutoTranslate({
    language,
    kind: 'biography',
    cacheKey: `triest_${tab}_${activeItems.map((i) => `${i.id}_${i.updatedAt || ''}`).join('_').slice(0, 100)}`,
    payload: translationPayload,
    enabled: activeItems.length > 0,
  });

  const displayItems = useMemo(() => {
    const map = new Map<
      string,
      { title: string; subtitle?: string; periodOrSource?: string; content: string }
    >();
    translatedResult.data?.items?.forEach((it) => map.set(it.id, it));
    return activeItems.map((item) => {
      const tr = map.get(item.id);
      if (!tr) return item;
      return {
        ...item,
        title: tr.title || item.title,
        subtitle: tr.subtitle ?? item.subtitle,
        periodOrSource: tr.periodOrSource ?? item.periodOrSource,
        content: tr.content || item.content,
      };
    });
  }, [activeItems, translatedResult.data]);

  const handleSpeak = (item: TriestItem) => {
    if (speakingId === item.id) {
      stopSacredSpeech();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(item.id);
    const ok = speakSacredText(`${item.title}. ${item.content}`, language, soundMode, () => {
      setSpeakingId(null);
    });
    if (!ok) setSpeakingId(null);
  };

  const handleCopy = async (item: TriestItem) => {
    try {
      await navigator.clipboard.writeText(`${item.title}\n\n${item.content}`);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShare = async (item: TriestItem) => {
    const text = `${item.title} — ${ui.triest.heading}\n\n${item.content}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // User dismissed share
    }
  };

  return (
    <div className="space-y-5">
      {/* Masthead */}
      <header className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-[11px] uppercase tracking-[0.18em] accent-text font-semibold">
            {ui.triest.eyebrow}
          </div>
          <h2 className="font-display text-3xl font-semibold text-slate-900 dark:text-amber-50">
            {ui.triest.heading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {ui.triest.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdminTriest}
          className="btn-theme-primary h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5 accent-text" />
          {isAdmin ? ui.triest.adminAdd : ui.triest.adminCurate}
        </button>
      </header>

      {/* 3 Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'biography' as TriestTab, label: ui.triest.biographyTab, icon: UserCheck, count: counts.biography },
              { id: 'writing' as TriestTab, label: ui.triest.writingsTab, icon: Feather, count: counts.writing },
              { id: 'prayer' as TriestTab, label: ui.triest.prayersTab, icon: HandHeart, count: counts.prayer },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'btn-theme-active'
                    : 'btn-theme-glass text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4 accent-text" />
                <span>{item.label}</span>
                <span className="font-mono-tabular text-[11px] opacity-75">({item.count})</span>
              </button>
            );
          })}
        </div>

        {translatedResult.loading && (
          <span className="text-xs accent-text font-medium">{ui.common.translating}</span>
        )}
      </div>

      {/* Content Cards */}
      {displayItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-8 text-center space-y-2">
          <BookOpen className="w-7 h-7 mx-auto accent-text opacity-75" />
          <p className="text-xs text-slate-500 dark:text-slate-400">{ui.triest.empty}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayItems.map((item) => {
            const isSpeaking = speakingId === item.id;
            const paragraphs = item.content
              .split(/\n{2,}/)
              .map((p) => p.trim())
              .filter(Boolean);

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-900/10 dark:border-white/10">
                  <div className="space-y-0.5">
                    <div className="text-[11px] uppercase tracking-[0.16em] accent-text font-semibold">
                      {item.kind === 'biography'
                        ? ui.triest.biographyBadge
                        : item.kind === 'writing'
                          ? ui.triest.writingBadge
                          : ui.triest.prayerBadge}
                      {item.periodOrSource ? ` · ${item.periodOrSource}` : ''}
                      {item.source !== 'builtin' ? ` · ${ui.triest.adminArchiveBadge}` : ''}
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-amber-50">
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p className="font-scripture italic text-sm text-slate-600 dark:text-slate-300">
                        {item.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSpeak(item)}
                      className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                        isSpeaking ? 'btn-theme-active' : 'btn-theme-glass'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="w-3 h-3 fill-current" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 accent-text" />
                      )}
                      {isSpeaking ? ui.common.stop : ui.common.listen}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="btn-theme-glass h-8 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 accent-text" />
                      )}
                      {copiedId === item.id ? ui.common.copied : ui.common.copy}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(item)}
                      aria-label={ui.common.share}
                      className="btn-theme-glass h-8 w-8 rounded-lg flex items-center justify-center cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 accent-text" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {paragraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className="font-article-body text-[17.5px] leading-[1.8] text-slate-800 dark:text-slate-100 whitespace-pre-line"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
