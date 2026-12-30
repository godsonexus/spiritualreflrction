import React from 'react';
import { BookOpen, Clapperboard, Feather, FileText, Home, Library, Settings } from 'lucide-react';
import { AppLanguage, FloatingWindowState, WindowId } from '../types/calender';
import { getTranslations } from '../data/i18n';
import { DEFAULT_FR_TRIEST_PHOTO } from './LogoEmblem';

export type DockItemId =
  | 'home'
  | 'triest365'
  | 'articles'
  | 'books'
  | 'triest'
  | 'media'
  | 'settings';

interface FloatingDockProps {
  language?: AppLanguage;
  windows: Record<WindowId, FloatingWindowState>;
  activeSection: 'home' | WindowId;
  unreadArticlesCount?: number;
  embedded?: boolean;
  onSelectDock: (id: DockItemId) => void;
}

const DOCK_ITEMS: Array<{
  id: DockItemId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', icon: Home },
  { id: 'triest365', icon: BookOpen },
  { id: 'articles', icon: FileText },
  { id: 'books', icon: Library },
  { id: 'triest', icon: Feather },
  { id: 'media', icon: Clapperboard },
  { id: 'settings', icon: Settings },
];

export const FloatingDock: React.FC<FloatingDockProps> = ({
  language = 'en',
  windows,
  activeSection,
  unreadArticlesCount = 0,
  embedded = false,
  onSelectDock,
}) => {
  const t = getTranslations(language);

  return (
    <nav
      aria-label="Primary spiritual navigation"
      className={
        embedded
          ? 'shrink-0 relative z-30 mt-2 mx-auto w-full max-w-[680px]'
          : 'fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[min(97vw,780px)] px-1'
      }
    >
      <div
        className={`glass-surface dock-panel grid grid-cols-7 ${
          embedded
            ? 'rounded-xl sm:rounded-2xl p-1 gap-0.5 sm:gap-1'
            : 'rounded-2xl p-1.5 gap-0.5 sm:gap-1.5'
        }`}
      >
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const win = windows[item.id];
          const hasVisibleWindows = Object.values(windows).some((w) => w.isOpen && !w.isMinimized);
          const isOpen = win?.isOpen;
          const isActive =
            item.id === 'home'
              ? (win?.isOpen && !win?.isMinimized && activeSection === 'home') ||
                (!win?.isOpen && activeSection === 'home' && !hasVisibleWindows)
              : win?.isOpen && !win?.isMinimized && activeSection === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectDock(item.id)}
              className={`dock-button group relative overflow-hidden flex flex-col items-center justify-center hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none cursor-pointer ${
                embedded
                  ? 'min-h-[36px] sm:min-h-[40px] rounded-lg sm:rounded-xl px-0.5 sm:px-1 py-1 gap-0.5'
                  : 'min-h-[46px] sm:min-h-[52px] rounded-xl px-0.5 sm:px-1.5 py-1.5 gap-0.5'
              } ${
                item.id === 'articles' && unreadArticlesCount > 0 ? 'articles-btn-notify' : ''
              } ${
                isActive
                  ? 'dock-button-active text-slate-900 dark:text-white'
                  : isOpen
                    ? 'text-slate-800 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.id === 'triest' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0 flex items-center justify-center"
                >
                  <img
                    src={DEFAULT_FR_TRIEST_PHOTO}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-auto max-w-none object-contain opacity-[0.42] dark:opacity-[0.5] select-none transition-opacity duration-200 group-hover:opacity-[0.6]"
                    style={{
                      WebkitMaskImage:
                        'radial-gradient(closest-side at 50% 46%, rgba(0,0,0,1) 42%, rgba(0,0,0,0.52) 76%, rgba(0,0,0,0) 100%)',
                      maskImage:
                        'radial-gradient(closest-side at 50% 46%, rgba(0,0,0,1) 42%, rgba(0,0,0,0.52) 76%, rgba(0,0,0,0) 100%)',
                    }}
                  />
                </span>
              )}
              <Icon
                className={`relative z-10 transition-transform duration-150 group-hover:scale-110 ${
                  embedded ? 'w-3.5 h-3.5 sm:w-4 sm:h-4' : 'w-4 h-4 sm:w-5 sm:h-5'
                } ${isActive || isOpen ? 'accent-text' : ''}`}
              />
              <span
                className={`relative z-10 font-semibold tracking-tight sm:tracking-wider whitespace-nowrap leading-none ${
                  embedded ? 'text-[7px] sm:text-[9px]' : 'text-[7.5px] sm:text-[10px]'
                }`}
              >
                {item.id === 'triest365' ? '365' : t.dock[item.id]}
              </span>
              {item.id === 'articles' && unreadArticlesCount > 0 && (
                <span
                  key={unreadArticlesCount}
                  aria-label={`${unreadArticlesCount} new article${unreadArticlesCount === 1 ? '' : 's'}`}
                  className={`article-badge-pop absolute z-20 pointer-events-none inline-flex items-center justify-center ${
                    embedded ? 'top-0.5 right-0.5 sm:right-1.5' : 'top-1 right-1 sm:top-1.5 sm:right-2'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="article-badge-ring absolute inset-0 rounded-full bg-rose-500/75"
                  />
                  <span
                    className={`relative rounded-full bg-gradient-to-br from-rose-500 to-rose-700 text-white font-bold leading-none flex items-center justify-center shadow-lg ring-2 ring-white/90 dark:ring-slate-900/90 tabular-nums ${
                      embedded
                        ? 'min-w-[14px] h-[14px] px-0.5 text-[8px]'
                        : 'min-w-[18px] h-[18px] px-1 text-[9.5px]'
                    }`}
                  >
                    {unreadArticlesCount > 9 ? '9+' : unreadArticlesCount}
                  </span>
                </span>
              )}
              {isOpen && (
                <span
                  aria-hidden="true"
                  className={`absolute z-10 h-0.5 rounded-full ${
                    embedded ? 'bottom-0.5 w-3' : 'bottom-1 w-4'
                  }`}
                  style={{ backgroundColor: 'var(--accent-hex)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
