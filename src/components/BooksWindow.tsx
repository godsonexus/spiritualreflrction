import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Feather,
  HeartHandshake,
  Library,
  Search,
  Share2,
  Sparkles,
  Square,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { AppLanguage, SoundModeId } from '../types/calender';
import { RENE_STOCKMAN_BOOKS, StockmanBook } from '../data/charismData';
import { LANGUAGE_OPTIONS } from '../data/i18n';
import { getUiText } from '../data/i18nUi';
import { useAutoTranslate } from '../hooks/useAutoTranslate';
import { speakSacredText, stopSacredSpeech } from '../utils/soundSanctuary';
import { LanguageFlag } from './LanguageFlag';
import { DEFAULT_HEADER_BG_PHOTO_ALT } from './LogoEmblem';

interface BooksWindowProps {
  language?: AppLanguage;
  soundMode?: SoundModeId;
  onOpenStockman: () => void;
}

type BooksTab = 'all' | 'charism' | 'spirituality' | 'leadership';

export const BooksWindow: React.FC<BooksWindowProps> = ({
  language = 'en',
  soundMode = 'all',
  onOpenStockman,
}) => {
  const [readingLang, setReadingLang] = useState<AppLanguage>(language);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  const [tab, setTab] = useState<BooksTab>('all');
  const [search, setSearch] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setReadingLang(language);
  }, [language]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      stopSacredSpeech();
    };
  }, []);

  const ui = useMemo(() => getUiText(readingLang), [readingLang]);
  const currentLangMeta = useMemo(
    () => LANGUAGE_OPTIONS.find((l) => l.code === readingLang) || LANGUAGE_OPTIONS[0],
    [readingLang],
  );

  const counts = useMemo(
    () => ({
      all: RENE_STOCKMAN_BOOKS.length,
      charism: RENE_STOCKMAN_BOOKS.filter((b) => b.category === 'charism').length,
      spirituality: RENE_STOCKMAN_BOOKS.filter((b) => b.category === 'spirituality').length,
      leadership: RENE_STOCKMAN_BOOKS.filter((b) => b.category === 'leadership').length,
    }),
    [],
  );

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RENE_STOCKMAN_BOOKS.filter((b) => {
      if (tab !== 'all' && b.category !== tab) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        (b.originalTitle && b.originalTitle.toLowerCase().includes(q)) ||
        b.description.toLowerCase().includes(q) ||
        (b.year && b.year.toLowerCase().includes(q)) ||
        (b.publisher && b.publisher.toLowerCase().includes(q))
      );
    });
  }, [tab, search]);

  const selectedBookRaw = useMemo(
    () => RENE_STOCKMAN_BOOKS.find((b) => b.id === selectedBookId) || null,
    [selectedBookId],
  );

  // Translate list view
  const listPayload = useMemo(
    () =>
      !selectedBookRaw && filteredBooks.length > 0
        ? {
            books: filteredBooks.map((b) => ({
              id: b.id,
              title: b.title,
              description: b.description,
            })),
          }
        : null,
    [selectedBookRaw, filteredBooks],
  );

  const translatedList = useAutoTranslate({
    language: readingLang,
    kind: 'biography',
    cacheKey: `stockman_books_list_${tab}_${filteredBooks.map((b) => b.id).join('_').slice(0, 80)}`,
    payload: listPayload,
    enabled: !selectedBookRaw && filteredBooks.length > 0,
  });

  // Translate detailed reader view for the clicked book
  const readerPayload = useMemo(
    () =>
      selectedBookRaw
        ? {
            title: selectedBookRaw.title,
            description: selectedBookRaw.description,
            overviewParagraphs: selectedBookRaw.overviewParagraphs,
            keyThemes: selectedBookRaw.keyThemes,
            reflectionPrompt: selectedBookRaw.reflectionPrompt,
            labels: {
              overviewHeading: 'Reading Overview & Synopsis',
              themesHeading: 'Core Themes & Takeaways',
              reflectionHeading: 'Reflective Question for Prayer & Study',
              editionHeading: 'Full Published Edition',
              copyrightNote:
                'Full book text is protected by copyright and is not reproduced verbatim here. Use the official site link below to inquire about or obtain the complete published edition.',
              readButton: 'Open Reader',
              backButton: 'Back to Books',
            },
          }
        : null,
    [selectedBookRaw],
  );

  const translatedReader = useAutoTranslate({
    language: readingLang,
    kind: 'biography',
    cacheKey: `stockman_book_reader_${selectedBookRaw?.id || 'none'}`,
    payload: readerPayload,
    enabled: Boolean(selectedBookRaw),
  });

  const displayBooks = useMemo(() => {
    const map = new Map<string, { title: string; description: string }>();
    translatedList.data?.books?.forEach((it) => map.set(it.id, it));
    return filteredBooks.map((book) => {
      const tr = map.get(book.id);
      if (!tr) return book;
      return {
        ...book,
        title: tr.title || book.title,
        description: tr.description || book.description,
      };
    });
  }, [filteredBooks, translatedList.data]);

  const activeBook = useMemo(() => {
    if (!selectedBookRaw) return null;
    const tr = translatedReader.data;
    return {
      ...selectedBookRaw,
      title: tr?.title || selectedBookRaw.title,
      description: tr?.description || selectedBookRaw.description,
      overviewParagraphs: tr?.overviewParagraphs || selectedBookRaw.overviewParagraphs,
      keyThemes: tr?.keyThemes || selectedBookRaw.keyThemes,
      reflectionPrompt: tr?.reflectionPrompt || selectedBookRaw.reflectionPrompt,
      labels: tr?.labels || readerPayload!.labels,
    };
  }, [selectedBookRaw, translatedReader.data, readerPayload]);

  const getCategoryLabel = (category: StockmanBook['category']) => {
    if (category === 'charism') return 'Charism & History';
    if (category === 'spirituality') return 'Spirituality';
    return 'Leadership & Care';
  };

  const handleSpeak = (id: string, text: string) => {
    if (speakingId === id) {
      stopSacredSpeech();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    const ok = speakSacredText(text, readingLang, soundMode, () => {
      setSpeakingId(null);
    });
    if (!ok) setSpeakingId(null);
  };

  const handleCopy = async (book: StockmanBook, extra?: string) => {
    const details = [
      `${book.title} — Bro. René Stockman, F.C.`,
      book.originalTitle ? `Original title: ${book.originalTitle}` : '',
      [book.year, book.publisher, book.isbn ? `ISBN ${book.isbn}` : ''].filter(Boolean).join(' · '),
      '',
      extra || book.description,
    ]
      .filter((line, idx) => line !== '' || idx === 3)
      .join('\n');
    try {
      await navigator.clipboard.writeText(details);
      setCopiedId(book.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShare = async (book: StockmanBook) => {
    const text = `${book.title} — Bro. René Stockman, F.C.\n\n${book.description}\n\n${book.officialUrl}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: book.title, text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // User dismissed share
    }
  };

  const renderLanguagePicker = () => (
    <div ref={langMenuRef} className="relative">
      <button
        type="button"
        onClick={() => setLangMenuOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={langMenuOpen}
        className={`h-9 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
          langMenuOpen ? 'btn-theme-active' : 'btn-theme-glass text-slate-700 dark:text-slate-100'
        }`}
        title="Choose reading language"
      >
        <LanguageFlag code={currentLangMeta.code} className="w-4 h-3" />
        <span>{currentLangMeta.englishName}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 opacity-75 transition-transform duration-150 ${
            langMenuOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {langMenuOpen && (
        <div
          role="menu"
          aria-label="Choose reading language"
          className="absolute right-0 mt-2 w-56 rounded-2xl glass-window p-1.5 z-50 shadow-2xl border border-slate-900/15 dark:border-white/15 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl"
        >
          {LANGUAGE_OPTIONS.map((lang) => {
            const selected = readingLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  stopSacredSpeech();
                  setSpeakingId(null);
                  setReadingLang(lang.code);
                  setLangMenuOpen(false);
                }}
                className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  selected
                    ? 'btn-theme-active font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/[0.06]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <LanguageFlag code={lang.code} className="w-5 h-3.5" />
                  <span className="truncate">
                    {lang.englishName}
                    {lang.nativeName !== lang.englishName ? ` · ${lang.nativeName}` : ''}
                  </span>
                </span>
                {selected && <Check className="w-3.5 h-3.5 accent-text shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  // READER VIEW (when a user clicks any book)
  if (activeBook) {
    const isSpeaking = speakingId === activeBook.id;
    const narrationText = [
      `${activeBook.title}, by Brother René Stockman.`,
      ...activeBook.overviewParagraphs,
      activeBook.labels.themesHeading,
      ...activeBook.keyThemes,
      activeBook.reflectionPrompt,
    ].join(' ');
    const metaParts = [
      activeBook.year,
      activeBook.publisher,
      activeBook.isbn ? `ISBN ${activeBook.isbn}` : '',
    ].filter(Boolean);

    return (
      <div className="space-y-3">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              stopSacredSpeech();
              setSpeakingId(null);
              setSelectedBookId(null);
            }}
            className="btn-theme-glass h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 accent-text" />
            {activeBook.labels.backButton}
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {renderLanguagePicker()}
            <button
              type="button"
              onClick={() => handleSpeak(activeBook.id, narrationText)}
              className="btn-theme-primary h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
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
              onClick={() =>
                handleCopy(
                  activeBook,
                  [
                    ...activeBook.overviewParagraphs,
                    '',
                    activeBook.keyThemes.map((t) => `• ${t}`).join('\n'),
                    '',
                    activeBook.reflectionPrompt,
                  ].join('\n'),
                )
              }
              className="btn-theme-glass h-8 w-8 rounded-xl flex items-center justify-center cursor-pointer"
              title={ui.common.copy}
            >
              {copiedId === activeBook.id ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5 accent-text" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleShare(activeBook)}
              className="btn-theme-glass h-8 w-8 rounded-xl flex items-center justify-center cursor-pointer"
              title={ui.common.share}
            >
              <Share2 className="w-3.5 h-3.5 accent-text" />
            </button>
          </div>
        </div>

        {translatedReader.loading && (
          <div className="text-xs accent-text font-medium">{ui.common.translating}</div>
        )}

        {/* Reader Paper Card */}
        <article className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-5 sm:p-7 space-y-6">
          <header className="space-y-2 pb-4 border-b border-slate-900/10 dark:border-white/10">
            <div className="text-[11px] uppercase tracking-[0.18em] accent-text font-semibold">
              {getCategoryLabel(activeBook.category)}
              {activeBook.year ? ` · ${activeBook.year}` : ''}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-amber-50 leading-tight">
              {activeBook.title}
            </h2>
            {activeBook.originalTitle && (
              <p className="font-scripture italic text-sm text-slate-500 dark:text-slate-400">
                {activeBook.originalTitle}
              </p>
            )}
            <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
              Bro. René Stockman, F.C.
              {metaParts.length > 0 ? ` · ${metaParts.join(' · ')}` : ''}
            </div>
          </header>

          {/* Synopsis / Overview */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] accent-text">
              {activeBook.labels.overviewHeading}
            </h3>
            {activeBook.overviewParagraphs.map((para, idx) => (
              <p
                key={idx}
                className="font-article-body text-[17px] leading-[1.82] text-slate-800 dark:text-slate-100"
              >
                {para}
              </p>
            ))}
          </section>

          {/* Key Themes */}
          <section className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/45 dark:bg-white/[0.02] p-4 sm:p-5 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] accent-text">
              {activeBook.labels.themesHeading}
            </h3>
            <ul className="space-y-2">
              {activeBook.keyThemes.map((theme, idx) => (
                <li
                  key={idx}
                  className="font-article-body text-[16px] leading-relaxed text-slate-700 dark:text-slate-200 flex items-start gap-2.5"
                >
                  <span className="accent-text font-bold mt-0.5">•</span>
                  <span>{theme}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Reflective Question */}
          <section className="rounded-2xl border border-[rgba(var(--accent-rgb),0.32)] bg-[rgba(var(--accent-rgb),0.06)] p-4 sm:p-5 space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] accent-text">
              {activeBook.labels.reflectionHeading}
            </h3>
            <p className="font-scripture italic text-[17px] leading-relaxed text-slate-800 dark:text-amber-50">
              “{activeBook.reflectionPrompt}”
            </p>
          </section>

          {/* Official Published Edition / Link */}
          <footer className="pt-4 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 max-w-xl">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-slate-200">
                {activeBook.labels.editionHeading}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {activeBook.labels.copyrightNote}
              </p>
            </div>

            <a
              href={activeBook.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-theme-solid h-9 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {activeBook.officialLabel}
            </a>
          </footer>
        </article>
      </div>
    );
  }

  // BOOK CATALOG LIST VIEW
  return (
    <div className="space-y-3">
      {/* Masthead */}
      <header className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="text-[10px] uppercase tracking-[0.18em] accent-text font-semibold leading-tight">
            Selected Bibliography · Brothers of Charity
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-amber-50 flex items-center gap-2 sm:gap-2.5 leading-tight">
            <span className="w-8 h-8 rounded-full overflow-hidden border border-[rgba(var(--accent-rgb),0.45)] bg-black shadow-sm shrink-0">
              <img
                src={DEFAULT_HEADER_BG_PHOTO_ALT}
                alt="Bro. René Stockman"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[60%_46%] scale-[1.18] select-none"
              />
            </span>
            <span className="truncate">Books by Bro. René Stockman</span>
          </h2>
          <p className="text-[11.5px] sm:text-xs text-slate-600 dark:text-slate-300 leading-snug line-clamp-1 sm:line-clamp-2">
            Click any book below to open its reading overview, key themes, prayer reflection, audio narration, and official publication link.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 shrink-0">
          {renderLanguagePicker()}
          <button
            type="button"
            onClick={onOpenStockman}
            className="btn-theme-primary h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <UserCheck className="w-3.5 h-3.5 accent-text" />
            Author Biography
          </button>
        </div>
      </header>

      {/* Filter Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all' as BooksTab, label: 'All Books', icon: Library, count: counts.all },
              { id: 'charism' as BooksTab, label: 'Charism & History', icon: Feather, count: counts.charism },
              { id: 'spirituality' as BooksTab, label: 'Spirituality', icon: Sparkles, count: counts.spirituality },
              { id: 'leadership' as BooksTab, label: 'Leadership & Care', icon: HeartHandshake, count: counts.leadership },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'btn-theme-active'
                    : 'btn-theme-glass text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5 accent-text" />
                <span>{item.label}</span>
                <span className="font-mono-tabular text-[11px] opacity-75">({item.count})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter books..."
            className="w-full h-8 pl-8 pr-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/70 dark:bg-slate-950/60 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[rgba(var(--accent-rgb),0.5)]"
          />
        </div>
      </div>

      {translatedList.loading && (
        <div className="text-xs accent-text font-medium">{ui.common.translating}</div>
      )}

      {/* Book List */}
      {displayBooks.length === 0 ? (
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-8 text-center space-y-2">
          <BookOpen className="w-7 h-7 mx-auto accent-text opacity-75" />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No books match your filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayBooks.map((book) => {
            const isSpeaking = speakingId === book.id;
            const metaParts = [book.year, book.publisher, book.isbn ? `ISBN ${book.isbn}` : '']
              .filter(Boolean);

            return (
              <article
                key={book.id}
                onClick={() => setSelectedBookId(book.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedBookId(book.id);
                  }
                }}
                className="group rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] hover:border-[rgba(var(--accent-rgb),0.48)] transition-colors p-5 flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-900/10 dark:border-white/10">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[10.5px] uppercase tracking-[0.16em] accent-text font-semibold">
                        {getCategoryLabel(book.category)}
                        {book.year ? ` · ${book.year}` : ''}
                      </div>
                      <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50 leading-snug group-hover:accent-text transition-colors">
                        {book.title}
                      </h3>
                      {book.originalTitle && (
                        <p className="font-scripture italic text-xs text-slate-500 dark:text-slate-400">
                          {book.originalTitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="font-article-body text-[15px] leading-[1.68] text-slate-700 dark:text-slate-200">
                    {book.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 min-w-0 truncate">
                    {metaParts.length > 0 ? metaParts.join(' · ') : 'Bro. René Stockman, F.C.'}
                  </div>
                  <div
                    className="flex items-center gap-1.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedBookId(book.id)}
                      className="btn-theme-primary h-7 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-3 h-3 accent-text" />
                      Read
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const meta = [book.year, book.publisher].filter(Boolean).join(', ');
                        const text = `${book.title}, by Brother René Stockman.${meta ? ` ${meta}.` : ''} ${book.description}`;
                        handleSpeak(book.id, text);
                      }}
                      className="btn-theme-glass h-7 px-2 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      title={isSpeaking ? ui.common.stop : ui.common.listen}
                    >
                      {isSpeaking ? (
                        <Square className="w-3 h-3 fill-current accent-text" />
                      ) : (
                        <Volume2 className="w-3 h-3 accent-text" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(book)}
                      className="btn-theme-glass h-7 w-7 rounded-lg flex items-center justify-center cursor-pointer"
                      title={ui.common.copy}
                    >
                      {copiedId === book.id ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3 accent-text" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(book)}
                      className="btn-theme-glass h-7 w-7 rounded-lg flex items-center justify-center cursor-pointer"
                      title={ui.common.share}
                    >
                      <Share2 className="w-3 h-3 accent-text" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
