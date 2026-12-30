import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  Image as ImageIcon,
  Maximize2,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { AppLanguage, GalleryItem, UserPreferences } from '../types/calender';
import { DEFAULT_GALLERY_ITEMS } from '../data/preferencesMeta';
import { getUiText } from '../data/i18nUi';
import { useAutoTranslate } from '../hooks/useAutoTranslate';

interface GalleryCenterProps {
  language?: AppLanguage;
  galleryItems: GalleryItem[];
  preferences: UserPreferences;
  isAdmin: boolean;
  onSetBackground: (imageUrl: string, title: string) => void;
  onOpenAdminGallery: () => void;
}

export const GalleryCenter: React.FC<GalleryCenterProps> = ({
  language = 'en',
  galleryItems,
  preferences,
  isAdmin,
  onSetBackground,
  onOpenAdminGallery,
}) => {
  const ui = useMemo(() => getUiText(language), [language]);
  const [category, setCategory] = useState<string>('ALL');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [appliedId, setAppliedId] = useState<string | null>(null);

  const allItems = useMemo(() => {
    const map = new Map<string, GalleryItem>();
    DEFAULT_GALLERY_ITEMS.forEach((item) => map.set(item.id, item));
    galleryItems.forEach((item) => map.set(item.id, item));
    return Array.from(map.values());
  }, [galleryItems]);

  const galleryPayload = useMemo(
    () =>
      allItems.length > 0
        ? {
            items: allItems.map((i) => ({
              id: i.id,
              title: i.title,
              caption: i.caption || '',
              category: i.category || '',
            })),
          }
        : null,
    [allItems],
  );

  const translated = useAutoTranslate({
    language,
    kind: 'gallery',
    cacheKey: `gallery_${allItems.map((i) => i.id).join('_').slice(0, 100)}`,
    payload: galleryPayload,
    enabled: allItems.length > 0,
  });

  const localizedItems = useMemo(() => {
    const map = new Map<string, { title: string; caption?: string; category?: string }>();
    translated.data?.items?.forEach((it) => map.set(it.id, it));
    return allItems.map((item) => {
      const tr = map.get(item.id);
      return tr
        ? {
            ...item,
            title: tr.title || item.title,
            caption: tr.caption ?? item.caption,
            category: tr.category || item.category,
          }
        : item;
    });
  }, [allItems, translated.data]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allItems.forEach((i) => {
      if (i.category) set.add(i.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [allItems]);

  const categoryLabels = useMemo(() => {
    const map: Record<string, string> = {};
    allItems.forEach((orig, idx) => {
      if (orig.category && localizedItems[idx]?.category && !map[orig.category]) {
        map[orig.category] = localizedItems[idx].category;
      }
    });
    return map;
  }, [allItems, localizedItems]);

  const visibleItems = useMemo(
    () =>
      localizedItems.filter((item, idx) => {
        const origCat = allItems[idx]?.category;
        return category === 'ALL' || origCat === category || item.category === category;
      }),
    [localizedItems, allItems, category],
  );

  const handleApplyBackdrop = (item: GalleryItem) => {
    onSetBackground(item.imageUrl, item.title);
    setAppliedId(item.id);
    setTimeout(() => setAppliedId(null), 2200);
  };

  const handleDownloadImage = (item: GalleryItem) => {
    const a = document.createElement('a');
    a.href = item.imageUrl;
    const slug = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
    a.download = `${slug || 'sacred-art'}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900/10 dark:border-white/10">
        <div>
          <h2 className="font-display text-xl sm:text-[22px] font-semibold text-slate-900 dark:text-amber-50 flex items-center gap-2 leading-tight">
            <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 accent-text" />
            {ui.gallery.heading}
          </h2>
          <p className="text-[11.5px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2 leading-snug">
            <span>{ui.gallery.subtitle}</span>
            {translated.loading && (
              <span className="accent-text font-medium">{ui.common.translating}</span>
            )}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onOpenAdminGallery}
            className="btn-theme-primary h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 accent-text" /> {ui.gallery.manage}
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
              category === cat
                ? 'btn-theme-active'
                : 'btn-theme-glass text-slate-600 dark:text-slate-300'
            }`}
          >
            {cat === 'ALL' ? ui.gallery.allArtwork : categoryLabels[cat] || cat}
          </button>
        ))}
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleItems.map((item) => {
          const isCurrentBackdrop =
            preferences.backgroundTheme === 'custom' &&
            preferences.customBackgroundUrl === item.imageUrl;

          return (
            <div
              key={item.id}
              className="group rounded-2xl overflow-hidden border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-900/20">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  aria-label={`Inspect ${item.title}`}
                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-black/55 text-white hover:bg-black/80 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <div className="absolute bottom-2.5 left-3 right-3 text-white">
                  <div className="text-[10px] uppercase tracking-[0.16em] text-amber-200 font-semibold">
                    {item.category}
                  </div>
                  <div className="font-display text-lg font-semibold leading-tight truncate">
                    {item.title}
                  </div>
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                {item.caption && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {item.caption}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleApplyBackdrop(item)}
                    className={`flex-1 h-8 px-2.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                      appliedId === item.id || isCurrentBackdrop
                        ? 'border border-emerald-400/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 transition-colors'
                        : 'btn-theme-primary'
                    }`}
                  >
                    {appliedId === item.id || isCurrentBackdrop ? (
                      <>
                        <Check className="w-3 h-3" /> {ui.gallery.activeBackdrop}
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3 accent-text" /> {ui.gallery.setBackground}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadImage(item)}
                    title="Download image"
                    className="btn-theme-glass h-8 w-8 rounded-lg flex items-center justify-center cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 accent-text" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-3xl w-full rounded-3xl overflow-hidden border border-white/15 bg-slate-950 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative max-h-[68vh] overflow-hidden bg-black flex items-center justify-center">
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close gallery preview"
                className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-black/60 text-white hover:bg-black/85 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-amber-300 font-semibold">
                  {lightboxItem.category}
                </div>
                <h3 className="font-display text-2xl font-semibold text-white">
                  {lightboxItem.title}
                </h3>
                {lightboxItem.caption && (
                  <p className="text-xs text-slate-300 mt-1">{lightboxItem.caption}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleApplyBackdrop(lightboxItem)}
                  className="btn-theme-solid h-9 px-3.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {ui.gallery.setAsAppBackground}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadImage(lightboxItem)}
                  className="h-9 px-3.5 rounded-xl border border-white/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> {ui.common.download}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
