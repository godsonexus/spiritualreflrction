import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Heart,
  History,
  Search,
  Share2,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  AppLanguage,
  BibleBookMeta,
  BibleNote,
  BibleVerse,
  BibleVersionId,
  SoundModeId,
} from '../types/calender';
import { BIBLE_VERSION_OPTIONS } from '../data/preferencesMeta';
import { getUiText } from '../data/i18nUi';
import { useAutoTranslate } from '../hooks/useAutoTranslate';
import { speakSacredText, stopSacredSpeech } from '../utils/soundSanctuary';

interface BibleLibraryProps {
  language?: AppLanguage;
  notes: BibleNote[];
  bibleVersion?: BibleVersionId;
  soundMode?: SoundModeId;
  onChangeBibleVersion?: (version: BibleVersionId) => void;
  onSaveNote: (note: Omit<BibleNote, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  initialReference?: string;
}

interface SearchHit {
  bookId: string;
  bookName: string;
  modernName: string;
  chapter: number;
  verse: number;
  reference: string;
  text: string;
}

export const BibleLibrary: React.FC<BibleLibraryProps> = ({
  language = 'en',
  notes,
  bibleVersion,
  soundMode = 'all',
  onChangeBibleVersion,
  onSaveNote,
  onDeleteNote,
  initialReference,
}) => {
  const ui = useMemo(() => getUiText(language), [language]);
  const [books, setBooks] = useState<BibleBookMeta[]>([]);
  const [testamentFilter, setTestamentFilter] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [bookSearch, setBookSearch] = useState<string>('');
  const [selectedBookId, setSelectedBookId] = useState<string>('john');
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [verses, setVerses] = useState<BibleVerse[]>([]);
  const [loadingChapter, setLoadingChapter] = useState<boolean>(true);
  const [localVersion, setLocalVersion] = useState<BibleVersionId>(bibleVersion || 'drb');
  const [versionNote, setVersionNote] = useState<string>('');

  const [keyword, setKeyword] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'reader' | 'search' | 'saved'>('reader');
  const [shareMessage, setShareMessage] = useState<string>('');
  const [speakingTarget, setSpeakingTarget] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSacredSpeech();
    };
  }, []);

  useEffect(() => {
    if (bibleVersion) setLocalVersion(bibleVersion);
  }, [bibleVersion]);

  const activeVersion: BibleVersionId = bibleVersion || localVersion;

  useEffect(() => {
    stopSacredSpeech();
    setSpeakingTarget(null);
  }, [selectedBookId, selectedChapter, activeVersion, language]);
  const activeVersionMeta = useMemo(
    () => BIBLE_VERSION_OPTIONS.find((v) => v.id === activeVersion) || BIBLE_VERSION_OPTIONS[0],
    [activeVersion],
  );

  const handleVersionChange = (nextVersion: BibleVersionId) => {
    setLocalVersion(nextVersion);
    onChangeBibleVersion?.(nextVersion);
  };

  useEffect(() => {
    fetch('/api/bible/books')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.books)) {
          setBooks(data.books);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!initialReference || books.length === 0) return;
    const match = initialReference.match(/^([1-4]?\s*[A-Za-z\s]+?)\s+(\d+)/);
    if (!match) return;
    const targetName = match[1].trim().toLowerCase();
    const targetCh = Number(match[2]);
    const found = books.find(
      (b) =>
        b.modernName.toLowerCase() === targetName ||
        b.drKey.toLowerCase() === targetName ||
        b.id === targetName,
    );
    if (found) {
      setSelectedBookId(found.id);
      setSelectedChapter(Math.min(found.chaptersCount, Math.max(1, targetCh)));
      setActiveTab('reader');
    }
  }, [initialReference, books]);

  const currentBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) || books[0],
    [books, selectedBookId],
  );

  useEffect(() => {
    if (!selectedBookId) return;
    let active = true;
    setLoadingChapter(true);
    setVersionNote('');
    fetch(
      `/api/bible/chapter/${encodeURIComponent(selectedBookId)}/${selectedChapter}?version=${encodeURIComponent(activeVersion)}`,
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.verses)) {
          setVerses(data.verses);
        }
        setVersionNote(typeof data.versionNote === 'string' ? data.versionNote : '');
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingChapter(false);
      });
    return () => {
      active = false;
    };
  }, [selectedBookId, selectedChapter, activeVersion]);

  const chapterPayload = useMemo(
    () =>
      verses.length > 0 && currentBook
        ? {
            bookName: currentBook.name,
            category: currentBook.category,
            verses: verses.map((v) => ({ verse: v.verse, text: v.text })),
          }
        : null,
    [verses, currentBook],
  );

  const translatedChapter = useAutoTranslate({
    language,
    kind: 'bible',
    cacheKey: `${activeVersion}_${selectedBookId}_${selectedChapter}`,
    payload: chapterPayload,
    enabled: !loadingChapter && verses.length > 0 && activeVersion !== 'vulgate',
  });

  const displayBookName = translatedChapter.data?.bookName || currentBook?.name || '';
  const displayCategory = translatedChapter.data?.category || currentBook?.category || '';
  const displayVerses: BibleVerse[] = useMemo(() => {
    if (!translatedChapter.data?.verses || translatedChapter.data.verses.length !== verses.length) {
      return verses;
    }
    return translatedChapter.data.verses.map((tv, idx) => ({
      verse: verses[idx].verse,
      text: tv.text || verses[idx].text,
    }));
  }, [translatedChapter.data, verses]);

  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      if (testamentFilter !== 'ALL' && b.testament !== testamentFilter) return false;
      if (bookSearch.trim()) {
        const q = bookSearch.trim().toLowerCase();
        return (
          b.name.toLowerCase().includes(q) ||
          b.modernName.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [books, testamentFilter, bookSearch]);

  const handleKeywordSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim().length < 2) return;
    setSearching(true);
    setActiveTab('search');
    try {
      const params = new URLSearchParams({ q: keyword.trim(), limit: '50' });
      if (testamentFilter !== 'ALL') params.set('testament', testamentFilter);
      const res = await fetch(`/api/bible/search?${params.toString()}`);
      const data = await res.json();
      setSearchResults(Array.isArray(data.results) ? data.results : []);
    } finally {
      setSearching(false);
    }
  };

  const openChapter = (bookId: string, chapter: number) => {
    setSelectedBookId(bookId);
    setSelectedChapter(chapter);
    setActiveTab('reader');
    const targetBook = books.find((b) => b.id === bookId);
    if (targetBook) {
      onSaveNote({
        kind: 'history',
        book: targetBook.modernName,
        chapter,
        reference: `${targetBook.modernName} ${chapter}`,
      }).catch(() => {});
    }
  };

  const handleShareVerse = async (verse: BibleVerse) => {
    const ref = `${currentBook?.modernName || selectedBookId} ${selectedChapter}:${verse.verse}`;
    const text = `“${verse.text}” — ${ref} (${activeVersionMeta.shortName})`;
    try {
      if (navigator.share) {
        await navigator.share({ title: ref, text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      setShareMessage(`Copied ${ref}`);
      setTimeout(() => setShareMessage(''), 2200);
    } catch {
      setShareMessage(`Selected ${ref}`);
      setTimeout(() => setShareMessage(''), 2200);
    }
  };

  const scriptureLectorStyle =
    'Warm, reverent, dignified human Scripture lector proclaiming Sacred Scripture calmly and clearly with natural breathing, gentle cadence, and unhurried pauses between sentences.';

  const handleToggleChapterSpeech = () => {
    if (speakingTarget === 'chapter') {
      stopSacredSpeech();
      setSpeakingTarget(null);
      return;
    }
    if (displayVerses.length === 0) return;
    const spokenLang: AppLanguage = activeVersion === 'vulgate' ? 'la' : language;
    const text = `${displayBookName}, ${ui.bible.chapter} ${selectedChapter}. ${displayVerses
      .map((v) => v.text)
      .join(' ')}`;
    setSpeakingTarget('chapter');
    const started = speakSacredText(
      text,
      spokenLang,
      soundMode,
      () => setSpeakingTarget((curr) => (curr === 'chapter' ? null : curr)),
      { style: scriptureLectorStyle },
    );
    if (!started) setSpeakingTarget(null);
  };

  const handleToggleVerseSpeech = (verse: BibleVerse) => {
    const targetKey = `verse-${verse.verse}`;
    if (speakingTarget === targetKey) {
      stopSacredSpeech();
      setSpeakingTarget(null);
      return;
    }
    const spokenLang: AppLanguage = activeVersion === 'vulgate' ? 'la' : language;
    setSpeakingTarget(targetKey);
    const started = speakSacredText(
      verse.text,
      spokenLang,
      soundMode,
      () => setSpeakingTarget((curr) => (curr === targetKey ? null : curr)),
      { style: scriptureLectorStyle },
    );
    if (!started) setSpeakingTarget(null);
  };

  const bookmarks = notes.filter((n) => n.kind === 'bookmark');
  const favorites = notes.filter((n) => n.kind === 'favorite');
  const history = notes.filter((n) => n.kind === 'history');

  return (
    <div className="space-y-2.5">
      {/* Top Search & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('reader')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
              activeTab === 'reader'
                ? 'btn-theme-active'
                : 'btn-theme-glass text-slate-600 dark:text-slate-300'
            }`}
          >
            {ui.bible.readerTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
              activeTab === 'search'
                ? 'btn-theme-active'
                : 'btn-theme-glass text-slate-600 dark:text-slate-300'
            }`}
          >
            {ui.bible.searchTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
              activeTab === 'saved'
                ? 'btn-theme-active'
                : 'btn-theme-glass text-slate-600 dark:text-slate-300'
            }`}
          >
            {ui.bible.savedTab} ({bookmarks.length + favorites.length})
          </button>
        </div>

        <form onSubmit={handleKeywordSearch} className="flex items-center gap-1.5 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={ui.bible.searchPlaceholder}
              className="w-full h-8 pl-8 pr-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/75 dark:bg-slate-950/75 text-xs focus:outline-none focus:ring-2 focus:ring-[rgba(var(--accent-rgb),0.45)]"
            />
          </div>
          <button
            type="submit"
            className="btn-theme-solid h-8 px-3.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {ui.common.search}
          </button>
        </form>
      </div>

      {shareMessage && (
        <div className="text-xs text-emerald-600 dark:text-emerald-300 font-medium">
          {shareMessage}
        </div>
      )}

      {activeTab === 'reader' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Book List (All 73 Catholic Canon Books) */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-3 space-y-2.5">
            <div className="flex items-center gap-1">
              {(['ALL', 'OT', 'NT'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTestamentFilter(tf)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                    testamentFilter === tf
                      ? 'btn-theme-active'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors'
                  }`}
                >
                  {tf === 'ALL' ? ui.bible.all73 : tf === 'OT' ? ui.bible.old46 : ui.bible.new27}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              placeholder={ui.bible.filterBooks}
              className="w-full h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/80 dark:bg-slate-950/70 text-xs focus:outline-none"
            />

            <div className="max-h-[380px] overflow-y-auto space-y-1 pr-1">
              {filteredBooks.map((b) => {
                const selected = b.id === selectedBookId;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => openChapter(b.id, 1)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'btn-theme-active font-semibold'
                        : 'hover:bg-slate-900/5 dark:hover:bg-white/[0.04] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="truncate">
                      {b.order}. {b.name}
                    </span>
                    <span className="font-mono-tabular text-[10px] text-slate-400 shrink-0">
                      {b.chaptersCount} ch
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Chapter Reader */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.035] p-3.5 sm:p-4 space-y-3">
            {currentBook && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900/10 dark:border-white/10">
                  <div>
                    <div className="text-[10.5px] uppercase tracking-wider text-amber-700 dark:text-amber-200/80">
                      {activeVersionMeta.name} · {displayCategory}
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-amber-50 leading-tight">
                      {displayBookName} · {ui.bible.chapter} {selectedChapter}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      aria-label="Bible version"
                      value={activeVersion}
                      onChange={(e) => handleVersionChange(e.target.value as BibleVersionId)}
                      className="h-8 px-2 rounded-xl border border-amber-300/40 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-amber-100"
                    >
                      {BIBLE_VERSION_OPTIONS.map((ver) => (
                        <option key={ver.id} value={ver.id}>
                          {ver.shortName}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={selectedChapter <= 1}
                      onClick={() => openChapter(currentBook.id, selectedChapter - 1)}
                      aria-label="Previous chapter"
                      className="btn-theme-glass w-8 h-8 rounded-xl flex items-center justify-center disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <select
                      aria-label="Select chapter"
                      value={selectedChapter}
                      onChange={(e) => openChapter(currentBook.id, Number(e.target.value))}
                      className="h-8 px-2 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-mono-tabular"
                    >
                      {Array.from({ length: currentBook.chaptersCount }).map((_, idx) => (
                        <option key={idx + 1} value={idx + 1}>
                          Ch. {idx + 1}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={selectedChapter >= currentBook.chaptersCount}
                      onClick={() => openChapter(currentBook.id, selectedChapter + 1)}
                      aria-label="Next chapter"
                      className="btn-theme-glass w-9 h-9 rounded-xl flex items-center justify-center disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={loadingChapter || displayVerses.length === 0}
                      onClick={handleToggleChapterSpeech}
                      title={
                        speakingTarget === 'chapter'
                          ? 'Stop Bible narration'
                          : 'Listen to chapter in human voice'
                      }
                      className={`${
                        speakingTarget === 'chapter' ? 'btn-theme-active' : 'btn-theme-glass'
                      } h-9 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-40`}
                    >
                      {speakingTarget === 'chapter' ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" /> Stop
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 accent-text" /> Listen
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveNote({
                          kind: 'bookmark',
                          book: currentBook.modernName,
                          chapter: selectedChapter,
                          reference: `${currentBook.modernName} ${selectedChapter}`,
                        })
                      }
                      title="Bookmark this chapter"
                      className="btn-theme-primary h-9 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Bookmark className="w-3.5 h-3.5 accent-text" /> {ui.bible.bookmark}
                    </button>
                  </div>
                </div>

                {versionNote && (
                  <div className="rounded-xl theme-accent-surface px-3 py-2 text-[11px] text-slate-700 dark:text-slate-200">
                    {versionNote}
                  </div>
                )}

                {translatedChapter.loading && (
                  <div className="text-xs accent-text font-medium">
                    {ui.bible.translatingChapter}
                  </div>
                )}

                {loadingChapter ? (
                  <div className="space-y-2.5 py-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-4 rounded bg-slate-200/60 dark:bg-white/[0.05] animate-pulse"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2">
                    {displayVerses.map((v) => (
                      <div
                        key={v.verse}
                        className="group flex items-start justify-between gap-3 rounded-xl p-2 hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                      >
                        <p className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                          <span className="font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-300 mr-2">
                            {v.verse}
                          </span>
                          {v.text}
                        </p>
                        <div
                          className={`flex items-center gap-1 transition-opacity shrink-0 ${
                            speakingTarget === `verse-${v.verse}`
                              ? 'opacity-100'
                              : 'opacity-70 sm:opacity-0 sm:group-hover:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleVerseSpeech(v)}
                            title={
                              speakingTarget === `verse-${v.verse}`
                                ? 'Stop verse narration'
                                : 'Listen to verse in human voice'
                            }
                            className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                              speakingTarget === `verse-${v.verse}`
                                ? 'bg-[rgba(var(--accent-rgb),0.22)] accent-text'
                                : 'hover:bg-amber-300/20 text-slate-400 hover:text-amber-200'
                            }`}
                          >
                            {speakingTarget === `verse-${v.verse}` ? (
                              <Square className="w-3.5 h-3.5 fill-current" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onSaveNote({
                                kind: 'favorite',
                                book: currentBook.modernName,
                                chapter: selectedChapter,
                                verse: v.verse,
                                reference: `${currentBook.modernName} ${selectedChapter}:${v.verse}`,
                                excerpt: v.text.slice(0, 220),
                              })
                            }
                            title="Save favorite verse"
                            className="p-1.5 rounded-lg hover:bg-amber-300/20 text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Heart className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShareVerse(v)}
                            title="Copy or share verse"
                            className="p-1.5 rounded-lg hover:bg-amber-300/20 text-slate-400 hover:text-amber-200 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {activeTab === 'search' && (
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/65 dark:bg-white/[0.035] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-amber-50">
              {ui.bible.searchResultsFor} {keyword ? `“${keyword}”` : ''}
            </h3>
            <span className="text-xs font-mono-tabular text-slate-500">
              {searching ? ui.bible.searching : `${searchResults.length} ${ui.bible.verses}`}
            </span>
          </div>
          {searchResults.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              {ui.bible.searchEmpty}
            </p>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {searchResults.map((hit) => (
                <button
                  key={`${hit.bookId}-${hit.chapter}-${hit.verse}`}
                  type="button"
                  onClick={() => openChapter(hit.bookId, hit.chapter)}
                  className="w-full text-left rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-3.5 hover:border-amber-300/45 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-200">
                    {hit.reference} · {hit.bookName}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200 mt-1">{hit.text}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: ui.bible.bookmarks, icon: Bookmark, items: bookmarks },
            { title: ui.bible.favorites, icon: Heart, items: favorites },
            { title: ui.bible.history, icon: History, items: history },
          ].map((col) => {
            const Icon = col.icon;
            return (
              <div
                key={col.title}
                className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/65 dark:bg-white/[0.035] p-4 space-y-3"
              >
                <h4 className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2 text-slate-700 dark:text-amber-100">
                  <Icon className="w-4 h-4 accent-text" /> {col.title}
                </h4>
                {col.items.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {ui.bible.noEntries}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {col.items.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-2.5 flex items-start justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const matched = books.find(
                              (b) => b.modernName.toLowerCase() === item.book.toLowerCase(),
                            );
                            if (matched) openChapter(matched.id, item.chapter);
                          }}
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-amber-700 dark:text-amber-200 flex items-center gap-1">
                            <BookOpen className="w-3 h-3 shrink-0" /> {item.reference}
                          </div>
                          {item.excerpt && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                              {item.excerpt}
                            </p>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteNote(item.id)}
                          aria-label="Remove saved note"
                          className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
