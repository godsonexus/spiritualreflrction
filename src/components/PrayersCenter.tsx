import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  HandHeart,
  Plus,
  Search,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import { AppLanguage, PrayerItem, SoundModeId } from '../types/calender';
import { buildCommonCatholicPrayers } from '../data/commonPrayersData';
import { getUiText } from '../data/i18nUi';
import { speakSacredText, stopSacredSpeech } from '../utils/soundSanctuary';
import { translatePayload } from '../utils/translateContent';

interface PrayersCenterProps {
  initialTab?: 'all' | 'common';
  language?: AppLanguage;
  soundMode?: SoundModeId;
  customPrayers: PrayerItem[];
  isAdmin: boolean;
  onOpenAdminLibrary: () => void;
}

export const PrayersCenter: React.FC<PrayersCenterProps> = ({
  initialTab = 'common',
  language = 'en',
  soundMode = 'all',
  customPrayers,
  isAdmin,
  onOpenAdminLibrary,
}) => {
  const ui = useMemo(() => getUiText(language), [language]);
  const [activeTab, setActiveTab] = useState<'common' | 'library'>(
    initialTab === 'common' ? 'common' : 'library',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [translatedMap, setTranslatedMap] = useState<
    Record<string, { title: string; category?: string; text: string }>
  >({});
  const [translatingId, setTranslatingId] = useState<string | null>(null);
  const [batchTranslating, setBatchTranslating] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab === 'common' ? 'common' : 'library');
  }, [initialTab]);

  useEffect(() => {
    return () => {
      stopSacredSpeech();
    };
  }, []);

  const commonPrayers = useMemo(() => buildCommonCatholicPrayers(language), [language]);

  const allPrayers = useMemo(() => {
    const map = new Map<string, PrayerItem & { latinTitle?: string; isCommon?: boolean }>();
    commonPrayers.forEach((p) => map.set(p.id, p));
    customPrayers.forEach((p) => map.set(p.id, p));
    return Array.from(map.values());
  }, [commonPrayers, customPrayers]);

  const sourceList = activeTab === 'common' ? commonPrayers : allPrayers;

  // Auto-translate all visible prayers when language !== 'en'
  useEffect(() => {
    if (language === 'en' || sourceList.length === 0) {
      setBatchTranslating(false);
      return;
    }

    const missing = sourceList.filter((p) => !translatedMap[`${p.id}_${language}`]);
    if (missing.length === 0) return;

    let active = true;
    setBatchTranslating(true);

    const payload = {
      items: missing.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category || '',
        text: p.text,
      })),
    };
    const cacheKey = `${activeTab}_${missing.map((m) => m.id).join('_').slice(0, 120)}`;

    translatePayload<{
      items: Array<{ id: string; title: string; category?: string; text: string }>;
    }>({
      targetLanguage: language,
      kind: 'prayer',
      cacheKey,
      payload,
    })
      .then((res) => {
        if (!active || !Array.isArray(res?.items)) return;
        setTranslatedMap((prev) => {
          const next = { ...prev };
          res.items.forEach((item, idx) => {
            const target = missing[idx];
            const idKey = item?.id || target?.id;
            if (idKey && item?.title && item?.text) {
              next[`${idKey}_${language}`] = {
                title: item.title,
                category: item.category || target?.category,
                text: item.text,
              };
            }
          });
          return next;
        });
      })
      .catch(() => {
        // Non-blocking fallback to built-in/English text
      })
      .finally(() => {
        if (active) setBatchTranslating(false);
      });

    return () => {
      active = false;
    };
  }, [language, activeTab, sourceList]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    sourceList.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [sourceList]);

  const categoryLabels = useMemo(() => {
    const map: Record<string, string> = {};
    sourceList.forEach((p) => {
      const tr = translatedMap[`${p.id}_${language}`];
      if (p.category && tr?.category && !map[p.category]) {
        map[p.category] = tr.category;
      }
    });
    return map;
  }, [sourceList, translatedMap, language]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sourceList.filter((p) => {
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (!q) return true;
      const tr = translatedMap[`${p.id}_${language}`];
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.text.toLowerCase().includes(q) ||
        (tr?.title || '').toLowerCase().includes(q) ||
        (tr?.text || '').toLowerCase().includes(q)
      );
    });
  }, [sourceList, searchQuery, selectedCategory, translatedMap, language]);

  const handleSpeak = (id: string, title: string, text: string) => {
    if (speakingId === id) {
      stopSacredSpeech();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    const started = speakSacredText(`${title}. ${text}`, language, soundMode, () => {
      setSpeakingId(null);
    });
    if (!started) {
      setSpeakingId(null);
    }
  };

  const handleCopy = async (id: string, title: string, text: string) => {
    const full = `${title}\n\n${text}`;
    try {
      await navigator.clipboard.writeText(full);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleShare = async (title: string, text: string) => {
    const full = `${title}\n\n${text}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: full });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(full);
      }
    } catch {
      // User cancelled
    }
  };

  const handleTranslatePrayer = async (prayer: PrayerItem) => {
    if (language === 'en') return;
    setTranslatingId(prayer.id);
    try {
      const res = await translatePayload<{ title: string; category?: string; text: string }>({
        targetLanguage: language,
        kind: 'prayer',
        cacheKey: `${prayer.id}_${language}`,
        payload: { title: prayer.title, category: prayer.category, text: prayer.text },
      });
      setTranslatedMap((prev) => ({
        ...prev,
        [`${prayer.id}_${language}`]: res,
      }));
    } catch {
      // Non-blocking fallback
    } finally {
      setTranslatingId(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900/10 dark:border-white/10">
        <div>
          <h2 className="font-display text-xl sm:text-[22px] font-semibold text-slate-900 dark:text-amber-50 flex items-center gap-2 leading-tight">
            <HandHeart className="w-4 h-4 sm:w-5 sm:h-5 accent-text" />
            {activeTab === 'common' ? ui.prayers.commonTitle : ui.prayers.allTitle}
          </h2>
          <p className="text-[11.5px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2 leading-snug">
            <span>{ui.prayers.subtitle}</span>
            {batchTranslating && (
              <span className="accent-text font-medium">{ui.common.translating}</span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-xl border border-slate-900/10 dark:border-white/15 p-0.5 bg-slate-900/[0.03] dark:bg-white/[0.03]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('common');
                setSelectedCategory('ALL');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                activeTab === 'common'
                  ? 'btn-theme-active'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors'
              }`}
            >
              {ui.prayers.commonTab} ({commonPrayers.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('library');
                setSelectedCategory('ALL');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                activeTab === 'library'
                  ? 'btn-theme-active'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors'
              }`}
            >
              {ui.prayers.allTab} ({allPrayers.length})
            </button>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdminLibrary}
              className="btn-theme-primary h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 accent-text" /> {ui.prayers.addPrayer}
            </button>
          )}
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={ui.prayers.searchPlaceholder}
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/75 dark:bg-slate-950/75 text-xs"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'btn-theme-active'
                  : 'btn-theme-glass text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat === 'ALL' ? ui.prayers.allCategories : categoryLabels[cat] || cat}
            </button>
          ))}
        </div>
      </div>

      {/* Prayer Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          {ui.prayers.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filtered.map((prayer) => {
            const tr = translatedMap[`${prayer.id}_${language}`];
            const displayTitle = tr?.title || prayer.title;
            const displayCategory = tr?.category || prayer.category;
            const displayText = tr?.text || prayer.text;
            const isSpeaking = speakingId === prayer.id;
            const latinTitle = 'latinTitle' in prayer ? prayer.latinTitle : undefined;

            return (
              <article
                key={prayer.id}
                className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.16em] accent-text font-semibold">
                      {displayCategory}
                      {latinTitle ? ` · ${latinTitle}` : ''}
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-amber-50 mt-0.5">
                      {displayTitle}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {language !== 'en' && !tr && !batchTranslating && (
                      <button
                        type="button"
                        disabled={translatingId === prayer.id}
                        onClick={() => handleTranslatePrayer(prayer)}
                        className="btn-theme-glass h-8 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        {translatingId === prayer.id
                          ? ui.prayers.translating
                          : ui.prayers.translate}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSpeak(prayer.id, displayTitle, displayText)}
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
                      onClick={() => handleCopy(prayer.id, displayTitle, displayText)}
                      className="btn-theme-glass h-8 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === prayer.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 accent-text" />
                      )}
                      {copiedId === prayer.id ? ui.common.copied : ui.common.copy}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(displayTitle, displayText)}
                      aria-label={ui.common.share}
                      className="btn-theme-glass h-8 w-8 rounded-lg flex items-center justify-center cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 accent-text" />
                    </button>
                  </div>
                </div>

                <p className="font-scripture text-[17px] sm:text-[18px] leading-[1.78] text-slate-800 dark:text-slate-100 whitespace-pre-line">
                  {displayText}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
