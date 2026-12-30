import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Globe,
  Newspaper,
  Plus,
  Square,
  Volume2,
} from 'lucide-react';
import {
  AppLanguage,
  ArticleItem,
  MagazineIssue,
  SoundModeId,
} from '../types/calender';
import { DEFAULT_MAGAZINE_ISSUE } from '../data/charismData';
import { getLanguageMeta } from '../data/i18n';
import { LanguageFlag } from './LanguageFlag';
import { getUiText } from '../data/i18nUi';
import { useAutoTranslate } from '../hooks/useAutoTranslate';
import { speakSacredText, stopSacredSpeech } from '../utils/soundSanctuary';
import { translatePayload } from '../utils/translateContent';

interface MagazineWindowProps {
  issues: MagazineIssue[];
  articles: ArticleItem[];
  articleLanguage?: AppLanguage;
  soundMode?: SoundModeId;
  isAdmin: boolean;
  onOpenArticleInArticles: () => void;
  onOpenAdminMagazine: () => void;
  onOpenSettingsArticlePrefs: () => void;
}

export const MagazineWindow: React.FC<MagazineWindowProps> = ({
  issues,
  articles,
  articleLanguage = 'en',
  soundMode = 'all',
  isAdmin,
  onOpenArticleInArticles,
  onOpenAdminMagazine,
  onOpenSettingsArticlePrefs,
}) => {
  const ui = useMemo(() => getUiText(articleLanguage), [articleLanguage]);
  const allIssues = useMemo(() => {
    const map = new Map<string, MagazineIssue>();
    map.set(DEFAULT_MAGAZINE_ISSUE.id, DEFAULT_MAGAZINE_ISSUE);
    issues.forEach((i) => map.set(i.id, i));
    return Array.from(map.values());
  }, [issues]);

  const [selectedIssueId, setSelectedIssueId] = useState<string>(allIssues[0].id);
  const [readingFeature, setReadingFeature] = useState<ArticleItem | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [translatedIssue, setTranslatedIssue] = useState<Partial<MagazineIssue> | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState('');

  const activeIssue = useMemo(
    () => allIssues.find((i) => i.id === selectedIssueId) || allIssues[0],
    [allIssues, selectedIssueId],
  );

  useEffect(() => {
    return () => {
      stopSacredSpeech();
    };
  }, []);

  useEffect(() => {
    setTranslatedIssue(null);
    setTranslationError('');
    if (articleLanguage === 'en') return;

    let active = true;
    setTranslating(true);
    translatePayload<Partial<MagazineIssue>>({
      targetLanguage: articleLanguage,
      kind: 'magazine',
      cacheKey: `${activeIssue.id}_${articleLanguage}`,
      payload: {
        title: activeIssue.title,
        subtitle: activeIssue.subtitle || '',
        themeQuote: activeIssue.themeQuote || '',
        editorialNote: activeIssue.editorialNote,
        leadTitle: activeIssue.leadTitle,
        leadContent: activeIssue.leadContent,
      },
    })
      .then((res) => {
        if (active) setTranslatedIssue(res);
      })
      .catch((err) => {
        if (active) {
          setTranslationError(
            err instanceof Error ? err.message : 'Unable to translate magazine issue.',
          );
        }
      })
      .finally(() => {
        if (active) setTranslating(false);
      });

    return () => {
      active = false;
    };
  }, [activeIssue, articleLanguage]);

  const displayTitle = translatedIssue?.title || activeIssue.title;
  const displaySubtitle = translatedIssue?.subtitle ?? activeIssue.subtitle;
  const displayQuote = translatedIssue?.themeQuote ?? activeIssue.themeQuote;
  const displayEditorial = translatedIssue?.editorialNote ?? activeIssue.editorialNote;
  const displayLeadTitle = translatedIssue?.leadTitle || activeIssue.leadTitle;
  const displayLeadContent = translatedIssue?.leadContent || activeIssue.leadContent;

  const langMeta = getLanguageMeta(articleLanguage);

  const featurePayload = useMemo(
    () =>
      readingFeature
        ? {
            title: readingFeature.title,
            subtitle: readingFeature.subtitle || '',
            category: readingFeature.category || '',
            content: readingFeature.content,
          }
        : null,
    [readingFeature],
  );

  const translatedFeature = useAutoTranslate({
    language: articleLanguage,
    kind: 'article',
    cacheKey: readingFeature ? `mag_feat_${readingFeature.id}_${readingFeature.updatedAt || ''}` : 'none',
    payload: featurePayload,
    enabled: Boolean(readingFeature),
  });

  const handleToggleSpeech = (title: string, body: string) => {
    if (speaking) {
      stopSacredSpeech();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const ok = speakSacredText(`${title}. ${body}`, articleLanguage, soundMode, () =>
      setSpeaking(false),
    );
    if (!ok) setSpeaking(false);
  };

  if (readingFeature) {
    const featData = translatedFeature.data || {
      title: readingFeature.title,
      subtitle: readingFeature.subtitle || '',
      category: readingFeature.category || '',
      content: readingFeature.content,
    };
    const paragraphs = featData.content
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              stopSacredSpeech();
              setSpeaking(false);
              setReadingFeature(null);
            }}
            className="btn-theme-glass h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 accent-text" /> {ui.magazine.backToMagazine}
          </button>

          <button
            type="button"
            onClick={() => handleToggleSpeech(featData.title, featData.content)}
            className="btn-theme-primary h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {speaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5 accent-text" />}
            {speaking ? ui.common.stop : ui.common.listen}
          </button>
        </div>

        {translatedFeature.loading && (
          <div className="text-xs accent-text font-medium">{ui.common.translating}</div>
        )}

        <article className="space-y-4">
          <div className="text-[11px] uppercase tracking-[0.16em] accent-text font-semibold">
            {featData.category} · {readingFeature.authorName}
          </div>
          <h2 className="font-display text-3xl font-semibold text-slate-900 dark:text-amber-50 leading-tight">
            {featData.title}
          </h2>
          {featData.subtitle && (
            <p className="font-scripture italic text-lg text-slate-600 dark:text-slate-300">
              {featData.subtitle}
            </p>
          )}
          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-5 sm:p-6 space-y-4">
            {paragraphs.map((para, idx) => (
              <p
                key={idx}
                className="font-article-body text-[18px] leading-[1.82] text-slate-800 dark:text-slate-100"
              >
                {para}
              </p>
            ))}
          </div>
        </article>
      </div>
    );
  }

  const leadParagraphs = displayLeadContent
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3.5">
      {/* Masthead */}
      <header className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-slate-900/15 dark:border-white/15">
        <div className="min-w-0">
          <div className="text-[10.5px] uppercase tracking-[0.2em] accent-text font-semibold flex items-center gap-1.5 leading-tight">
            <Newspaper className="w-3.5 h-3.5" />
            {activeIssue.issueNumber} ·
            <LanguageFlag code={langMeta.code} className="w-4 h-3 inline-block" />
            {langMeta.englishName}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-amber-50 leading-tight mt-0.5">
            {displayTitle}
          </h2>
          {displaySubtitle && (
            <p className="font-scripture italic text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
              {displaySubtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSettingsArticlePrefs}
            className="btn-theme-glass h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5 accent-text" /> {ui.magazine.fontAndLang}
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdminMagazine}
              className="btn-theme-primary h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 accent-text" /> {ui.magazine.publishIssue}
            </button>
          )}
        </div>
      </header>

      {/* Issue Selector (Archive) */}
      {allIssues.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {allIssues.map((iss) => (
            <button
              key={iss.id}
              type="button"
              onClick={() => setSelectedIssueId(iss.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                iss.id === activeIssue.id
                  ? 'btn-theme-active'
                  : 'btn-theme-glass text-slate-600 dark:text-slate-300'
              }`}
            >
              {iss.issueNumber}
            </button>
          ))}
        </div>
      )}

      {(translating || translationError) && (
        <div className="text-xs text-amber-700 dark:text-amber-300">
          {translating
            ? `Translating magazine edition into ${langMeta.englishName}...`
            : translationError}
        </div>
      )}

      {/* Museum Editorial Cover Story Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03]">
          <div className="relative h-56 sm:h-64 overflow-hidden">
            <img
              src={
                activeIssue.coverImageUrl ||
                '/src/assets/images/rome_cloister_twilight_1796991448478.jpg'
              }
              alt={displayTitle}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white space-y-1">
              <div className="text-[10px] uppercase tracking-[0.2em] text-amber-200 font-semibold">
                {ui.magazine.leadCoverEssay} · {activeIssue.leadAuthor}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
                {displayLeadTitle}
              </h3>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-900/10 dark:border-white/10">
              {displayQuote ? (
                <p className="font-scripture italic text-sm text-slate-600 dark:text-slate-300">
                  “{displayQuote}”
                </p>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => handleToggleSpeech(displayLeadTitle, displayLeadContent)}
                className="btn-theme-primary h-8 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
              >
                {speaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5 accent-text" />}
                {speaking ? ui.common.stop : ui.common.listen}
              </button>
            </div>

            <div className="space-y-3.5">
              {leadParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="font-article-body text-[17.5px] sm:text-[18.5px] leading-[1.82] text-slate-800 dark:text-slate-100 flow-root"
                >
                  {idx === 0 && para.length > 1 ? (
                    <>
                      <span className="font-liturgical float-left mr-2.5 mt-1 text-3xl sm:text-4xl leading-none font-semibold accent-text select-none">
                        {para[0]}
                      </span>
                      {para.slice(1)}
                    </>
                  ) : (
                    para
                  )}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Right Editorial & Secondary Stories Column */}
        <aside className="lg:col-span-4 space-y-4">
          {displayEditorial && (
            <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-4 space-y-2">
              <div className="text-[11px] uppercase tracking-[0.18em] accent-text font-semibold">
                {ui.magazine.editorialForeword}
              </div>
              <p className="font-article-body text-[16px] leading-relaxed text-slate-700 dark:text-slate-200">
                {displayEditorial}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-[11px] uppercase tracking-[0.18em] accent-text font-semibold">
                {ui.magazine.featuredColumns} ({articles.length})
              </div>
              <button
                type="button"
                onClick={onOpenArticleInArticles}
                className="text-[11px] font-semibold accent-text hover:underline cursor-pointer"
              >
                {ui.magazine.articlesHub}
              </button>
            </div>

            {articles.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {ui.magazine.emptyColumns}
              </p>
            ) : (
              <div className="space-y-2.5">
                {articles.slice(0, 5).map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setReadingFeature(art)}
                    className="w-full text-left rounded-xl border border-slate-900/10 dark:border-white/10 p-3 hover:border-amber-300/45 transition-colors cursor-pointer space-y-1"
                  >
                    <div className="text-[10px] uppercase tracking-[0.14em] accent-text font-semibold">
                      {art.category} · {art.authorName}
                    </div>
                    <div className="font-display text-lg font-semibold text-slate-900 dark:text-amber-50 leading-snug">
                      {art.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {art.summary || art.content.slice(0, 120)}
                    </p>
                    <div className="text-[11px] accent-text font-semibold flex items-center gap-1 pt-0.5">
                      <BookOpen className="w-3 h-3" /> {ui.magazine.readFeature}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
