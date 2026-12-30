import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  FileText,
  Heart,
  LogIn,
  MessageCircle,
  Search,
  Send,
  Share2,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { AppLanguage, ArticleComment, ArticleItem } from '../types/calender';
import { getLanguageMeta } from '../data/i18n';
import { LanguageFlag } from './LanguageFlag';
import { useAutoTranslate } from '../hooks/useAutoTranslate';
import { translatePayload } from '../utils/translateContent';
import {
  getFirstArticleImage,
  parseArticleBlocks,
  protectImagesForTranslation,
  restoreImagesAfterTranslation,
  stripImagesForSummary,
} from '../utils/articleMedia';

interface ArticlesUiCopy {
  heading: string;
  subtitle: string;
  searchPlaceholder: string;
  allCategories: string;
  emptyTitle: string;
  emptyBody: string;
  writeFirstHint: string;
  backToList: string;
  readArticle: string;
  byLabel: string;
  likeLabel: string;
  likedLabel: string;
  commentLabel: string;
  shareLabel: string;
  commentsHeading: string;
  noComments: string;
  namePlaceholder: string;
  commentPlaceholder: string;
  postComment: string;
  signInPrompt: string;
  signInButton: string;
  deleteComment: string;
  draftBadge: string;
}

const ARTICLES_COPY: Record<string, ArticlesUiCopy> = {
  en: {
    heading: 'Pastoral & Spiritual Articles',
    subtitle: 'Reflections, letters, and teachings published by the administrator',
    searchPlaceholder: 'Search articles by title, author, or topic...',
    allCategories: 'All',
    emptyTitle: 'No articles published yet',
    emptyBody: 'Articles authored in the Administrator Panel will appear here for everyone to read, like, comment on, and share.',
    writeFirstHint: 'Open Admin Panel → Articles',
    backToList: 'All Articles',
    readArticle: 'Read Article',
    byLabel: 'By',
    likeLabel: 'Like',
    likedLabel: 'Liked',
    commentLabel: 'Comments',
    shareLabel: 'Share',
    commentsHeading: 'Reader Comments',
    noComments: 'No comments yet. Be the first to share a reflection.',
    namePlaceholder: 'Your name',
    commentPlaceholder: 'Write a thoughtful comment...',
    postComment: 'Post Comment',
    signInPrompt: 'Sign in with Google to leave a like or comment on cloud articles.',
    signInButton: 'Sign In',
    deleteComment: 'Delete comment',
    draftBadge: 'Draft',
  },
  fr: {
    heading: 'Articles Spirituels et Pastoraux',
    subtitle: 'Réflexions, lettres et enseignements publiés par l’administrateur',
    searchPlaceholder: 'Rechercher un article par titre, auteur ou thème...',
    allCategories: 'Tous',
    emptyTitle: 'Aucun article publié pour le moment',
    emptyBody: 'Les articles publiés par l’administrateur apparaîtront ici afin que chacun puisse les lire, aimer, commenter et partager.',
    writeFirstHint: 'Ouvrir Admin → Articles',
    backToList: 'Tous les articles',
    readArticle: 'Lire l’article',
    byLabel: 'Par',
    likeLabel: 'J’aime',
    likedLabel: 'Aimé',
    commentLabel: 'Commentaires',
    shareLabel: 'Partager',
    commentsHeading: 'Commentaires des lecteurs',
    noComments: 'Aucun commentaire pour l’instant. Soyez le premier à réagir.',
    namePlaceholder: 'Votre nom',
    commentPlaceholder: 'Écrivez un commentaire bienveillant...',
    postComment: 'Publier',
    signInPrompt: 'Connectez-vous avec Google pour aimer ou commenter cet article.',
    signInButton: 'Connexion',
    deleteComment: 'Supprimer',
    draftBadge: 'Brouillon',
  },
  it: {
    heading: 'Articoli Spirituali e Pastorali',
    subtitle: 'Riflessioni, lettere e insegnamenti pubblicati dall’amministratore',
    searchPlaceholder: 'Cerca articoli per titolo, autore o tema...',
    allCategories: 'Tutti',
    emptyTitle: 'Nessun articolo pubblicato al momento',
    emptyBody: 'Gli articoli creati dall’amministratore appariranno qui per essere letti, apprezzati, commentati e condivisi.',
    writeFirstHint: 'Apri Admin → Articoli',
    backToList: 'Tutti gli articoli',
    readArticle: 'Leggi articolo',
    byLabel: 'Di',
    likeLabel: 'Mi piace',
    likedLabel: 'Piaciuto',
    commentLabel: 'Commenti',
    shareLabel: 'Condividi',
    commentsHeading: 'Commenti dei lettori',
    noComments: 'Ancora nessun commento. Lascia il primo pensiero.',
    namePlaceholder: 'Il tuo nome',
    commentPlaceholder: 'Scrivi un commento...',
    postComment: 'Pubblica',
    signInPrompt: 'Accedi con Google per mettere Mi piace o commentare.',
    signInButton: 'Accedi',
    deleteComment: 'Elimina',
    draftBadge: 'Bozza',
  },
  zh: {
    heading: '灵修与牧灵文章',
    subtitle: '由管理员发布的默想、书信与教导',
    searchPlaceholder: '按标题、作者或主题搜索文章...',
    allCategories: '全部',
    emptyTitle: '暂未发布任何文章',
    emptyBody: '管理员发布文章后，所有读者均可在此阅读、点赞、评论并分享。',
    writeFirstHint: '打开管理面板 → 文章',
    backToList: '返回文章列表',
    readArticle: '阅读全文',
    byLabel: '作者：',
    likeLabel: '点赞',
    likedLabel: '已赞',
    commentLabel: '评论',
    shareLabel: '分享',
    commentsHeading: '读者评论',
    noComments: '暂无评论，欢迎留下您的感言。',
    namePlaceholder: '您的姓名',
    commentPlaceholder: '写下您的评论...',
    postComment: '发表评论',
    signInPrompt: '使用 Google 登录后即可点赞或发表评论。',
    signInButton: '登录',
    deleteComment: '删除评论',
    draftBadge: '草稿',
  },
  sw: {
    heading: 'Makala ya Kiroho na Kichungaji',
    subtitle: 'Tafakari, barua, na mafundisho yaliyochapishwa na msimamizi',
    searchPlaceholder: 'Tafuta makala kwa kichwa, mwandishi, au mada...',
    allCategories: 'Zote',
    emptyTitle: 'Hakuna makala zilizochapishwa bado',
    emptyBody: 'Makala yanayoandikwa na msimamizi yataonekana hapa ili watu wasome, wapende, watoe maoni, na washiriki.',
    writeFirstHint: 'Fungua Msimamizi → Makala',
    backToList: 'Makala Zote',
    readArticle: 'Soma Makala',
    byLabel: 'Na',
    likeLabel: 'Penda',
    likedLabel: 'Imependwa',
    commentLabel: 'Maoni',
    shareLabel: 'Shiriki',
    commentsHeading: 'Maoni ya Wasomaji',
    noComments: 'Bado hakuna maoni. Kuwa wa kwanza kushiriki mawazo yako.',
    namePlaceholder: 'Jina lako',
    commentPlaceholder: 'Andika maoni yako...',
    postComment: 'Tuma Maoni',
    signInPrompt: 'Ingia na Google ili kupenda au kuandika maoni.',
    signInButton: 'Ingia',
    deleteComment: 'Futa maoni',
    draftBadge: 'Rasimu',
  },
  nl: {
    heading: 'Spirituele & Pastorale Artikelen',
    subtitle: 'Overwegingen, brieven en beschouwingen door de beheerder gepubliceerd',
    searchPlaceholder: 'Zoek artikelen op titel, auteur of onderwerp...',
    allCategories: 'Alle',
    emptyTitle: 'Nog geen artikelen gepubliceerd',
    emptyBody: 'Artikelen die door de beheerder zijn geplaatst verschijnen hier om te lezen, waarderen, becommentariëren en delen.',
    writeFirstHint: 'Open Beheer → Artikelen',
    backToList: 'Alle artikelen',
    readArticle: 'Lees artikel',
    byLabel: 'Door',
    likeLabel: 'Vind ik leuk',
    likedLabel: 'Geliked',
    commentLabel: 'Reacties',
    shareLabel: 'Delen',
    commentsHeading: 'Reacties van lezers',
    noComments: 'Nog geen reacties. Wees de eerste om te reageren.',
    namePlaceholder: 'Uw naam',
    commentPlaceholder: 'Schrijf een reactie...',
    postComment: 'Plaats reactie',
    signInPrompt: 'Log in met Google om te liken of een reactie te plaatsen.',
    signInButton: 'Inloggen',
    deleteComment: 'Verwijder reactie',
    draftBadge: 'Concept',
  },
  de: {
    heading: 'Geistliche & Pastorale Artikel',
    subtitle: 'Betrachtungen, Briefe und Impulse des Administrators',
    searchPlaceholder: 'Artikel nach Titel, Autor oder Thema suchen...',
    allCategories: 'Alle',
    emptyTitle: 'Noch keine Artikel veröffentlicht',
    emptyBody: 'Vom Administrator erstellte Artikel erscheinen hier zum Lesen, Liken, Kommentieren und Teilen.',
    writeFirstHint: 'Admin-Bereich → Artikel',
    backToList: 'Alle Artikel',
    readArticle: 'Artikel lesen',
    byLabel: 'Von',
    likeLabel: 'Gefällt mir',
    likedLabel: 'Gefällt mir',
    commentLabel: 'Kommentare',
    shareLabel: 'Teilen',
    commentsHeading: 'Leserkommentare',
    noComments: 'Noch keine Kommentare. Schreiben Sie den ersten Beitrag.',
    namePlaceholder: 'Ihr Name',
    commentPlaceholder: 'Schreiben Sie einen Kommentar...',
    postComment: 'Kommentar senden',
    signInPrompt: 'Melden Sie sich mit Google an, um zu liken oder zu kommentieren.',
    signInButton: 'Anmelden',
    deleteComment: 'Kommentar löschen',
    draftBadge: 'Entwurf',
  },
  es: {
    heading: 'Artículos Espirituales y Pastorales',
    subtitle: 'Reflexiones, cartas y enseñanzas publicadas por el administrador',
    searchPlaceholder: 'Buscar artículos por título, autor o tema...',
    allCategories: 'Todos',
    emptyTitle: 'Aún no hay artículos publicados',
    emptyBody: 'Los artículos creados por el administrador aparecerán aquí para que todos puedan leerlos, dar me gusta, comentar y compartir.',
    writeFirstHint: 'Abrir Admin → Artículos',
    backToList: 'Todos los artículos',
    readArticle: 'Leer artículo',
    byLabel: 'Por',
    likeLabel: 'Me gusta',
    likedLabel: 'Te gusta',
    commentLabel: 'Comentarios',
    shareLabel: 'Compartir',
    commentsHeading: 'Comentarios de lectores',
    noComments: 'Aún no hay comentarios. Sé el primero en compartir tu reflexión.',
    namePlaceholder: 'Tu nombre',
    commentPlaceholder: 'Escribe un comentario...',
    postComment: 'Publicar comentario',
    signInPrompt: 'Inicia sesión con Google para dar me gusta o comentar.',
    signInButton: 'Acceder',
    deleteComment: 'Eliminar',
    draftBadge: 'Borrador',
  },
};

interface ArticlesCenterProps {
  language?: AppLanguage;
  articleLanguage?: AppLanguage;
  articles: ArticleItem[];
  activeDateKey?: string;
  todayDateKey?: string;
  commentsByArticle: Record<string, ArticleComment[]>;
  likedArticleIds: Record<string, boolean>;
  firebaseUser: User | null;
  readerClientId: string;
  isAdmin: boolean;
  onSignInGoogle: () => Promise<void>;
  onOpenAdminArticles: () => void;
  onOpenArticlePrefs?: () => void;
  onSelectArticle: (article: ArticleItem) => Promise<void>;
  onToggleLike: (article: ArticleItem) => Promise<void>;
  onAddComment: (article: ArticleItem, authorName: string, text: string) => Promise<void>;
  onDeleteComment: (article: ArticleItem, comment: ArticleComment) => Promise<void>;
  onShareArticle: (article: ArticleItem) => Promise<void>;
}

export const ArticlesCenter: React.FC<ArticlesCenterProps> = ({
  language = 'en',
  articleLanguage,
  articles,
  activeDateKey,
  todayDateKey,
  commentsByArticle,
  likedArticleIds,
  firebaseUser,
  readerClientId,
  isAdmin,
  onSignInGoogle,
  onOpenAdminArticles,
  onOpenArticlePrefs,
  onSelectArticle,
  onToggleLike,
  onAddComment,
  onDeleteComment,
  onShareArticle,
}) => {
  const effectiveArticleLang: AppLanguage = articleLanguage || language;
  const copy = ARTICLES_COPY[language] || ARTICLES_COPY.en;
  const intlLocale = getLanguageMeta(language).intlLocale;
  const articleLangMeta = getLanguageMeta(effectiveArticleLang);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('__all__');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [translatedArticle, setTranslatedArticle] = useState<{
    id: string;
    lang: AppLanguage;
    title: string;
    subtitle?: string;
    content: string;
  } | null>(null);
  const [translatingArticle, setTranslatingArticle] = useState(false);
  const [articleTranslateError, setArticleTranslateError] = useState('');

  useEffect(() => {
    if (firebaseUser?.displayName && !commentAuthor) {
      setCommentAuthor(firebaseUser.displayName);
    }
  }, [firebaseUser, commentAuthor]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    articles.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [articles]);

  const feedPayload = useMemo(
    () =>
      articles.length > 0
        ? {
            items: articles.slice(0, 30).map((a) => ({
              id: a.id,
              title: a.title,
              subtitle: a.subtitle || '',
              category: a.category || '',
              summary: stripImagesForSummary(a.summary || a.content, 220),
            })),
          }
        : null,
    [articles],
  );

  const translatedFeed = useAutoTranslate({
    language: effectiveArticleLang,
    kind: 'article',
    cacheKey: `feed_${articles.slice(0, 30).map((a) => `${a.id}_${a.updatedAt || ''}`).join('_').slice(0, 100)}`,
    payload: feedPayload,
    enabled: articles.length > 0,
  });

  const localizedFeedMap = useMemo(() => {
    const map = new Map<
      string,
      { title: string; subtitle?: string; category?: string; summary?: string }
    >();
    translatedFeed.data?.items?.forEach((it) => map.set(it.id, it));
    return map;
  }, [translatedFeed.data]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((art) => {
      if (selectedCategory !== '__all__' && art.category !== selectedCategory) return false;
      if (!q) return true;
      const tr = localizedFeedMap.get(art.id);
      return (
        art.title.toLowerCase().includes(q) ||
        (art.subtitle || '').toLowerCase().includes(q) ||
        art.authorName.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        (tr?.title || '').toLowerCase().includes(q) ||
        (tr?.summary || '').toLowerCase().includes(q)
      );
    });
  }, [articles, searchQuery, selectedCategory, localizedFeedMap]);

  const activeArticle = useMemo(
    () => (selectedId ? articles.find((a) => a.id === selectedId) || null : null),
    [articles, selectedId],
  );

  useEffect(() => {
    setTranslatedArticle(null);
    setArticleTranslateError('');
    if (!activeArticle || effectiveArticleLang === 'en') {
      setTranslatingArticle(false);
      return;
    }

    let active = true;
    setTranslatingArticle(true);
    const { text: protectedContent, tokens: imageTokens } = protectImagesForTranslation(
      activeArticle.content,
    );
    translatePayload<{ title: string; subtitle?: string; content: string }>({
      targetLanguage: effectiveArticleLang,
      kind: 'article',
      cacheKey: `${activeArticle.id}_${effectiveArticleLang}_${activeArticle.updatedAt || ''}`,
      payload: {
        title: activeArticle.title,
        subtitle: activeArticle.subtitle || '',
        content: protectedContent,
      },
    })
      .then((res) => {
        if (active && res) {
          setTranslatedArticle({
            id: activeArticle.id,
            lang: effectiveArticleLang,
            title: res.title || activeArticle.title,
            subtitle: res.subtitle ?? activeArticle.subtitle,
            content: restoreImagesAfterTranslation(res.content || protectedContent, imageTokens),
          });
        }
      })
      .catch((err) => {
        if (active) {
          setArticleTranslateError(
            err instanceof Error ? err.message : 'Unable to translate this article right now.',
          );
        }
      })
      .finally(() => {
        if (active) setTranslatingArticle(false);
      });

    return () => {
      active = false;
    };
  }, [activeArticle, effectiveArticleLang]);

  const activeComments = useMemo(() => {
    if (!activeArticle) return [];
    const loaded = commentsByArticle[activeArticle.id];
    if (loaded && loaded.length > 0) return loaded;
    return activeArticle.comments || [];
  }, [activeArticle, commentsByArticle]);

  const formatDate = (iso?: string) => {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat(intlLocale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const handleOpenArticle = async (article: ArticleItem) => {
    setSelectedId(article.id);
    await onSelectArticle(article);
  };

  if (activeArticle) {
    const isLiked =
      typeof likedArticleIds[activeArticle.id] === 'boolean'
        ? likedArticleIds[activeArticle.id]
        : Boolean(
            activeArticle.likedByClientIds?.includes(readerClientId) ||
              (firebaseUser && activeArticle.likedByClientIds?.includes(firebaseUser.uid)),
          );
    const requiresGoogleAuthForActions = activeArticle.source === 'firestore' && !firebaseUser;
    const activeTranslation =
      translatedArticle &&
      translatedArticle.id === activeArticle.id &&
      translatedArticle.lang === effectiveArticleLang
        ? translatedArticle
        : null;
    const displayTitle = activeTranslation?.title || activeArticle.title;
    const displaySubtitle = activeTranslation?.subtitle ?? activeArticle.subtitle;
    const displayContent = activeTranslation?.content || activeArticle.content;

    const blocks = parseArticleBlocks(displayContent);
    const firstTextIdx = blocks.findIndex((b) => b.type === 'text');

    return (
      <div className="space-y-3">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="btn-theme-glass h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 accent-text" />
            {copy.backToList}
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            {onOpenArticlePrefs && (
              <button
                type="button"
                onClick={onOpenArticlePrefs}
                className="btn-theme-glass h-8 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <LanguageFlag code={articleLangMeta.code} className="w-4 h-3" /> {articleLangMeta.englishName}
              </button>
            )}
            <span className="px-2.5 py-0.5 rounded-lg border border-amber-300/35 bg-amber-300/10 accent-text font-semibold">
              {activeArticle.category}
            </span>
            {!activeArticle.published && (
              <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 font-semibold">
                {copy.draftBadge}
              </span>
            )}
          </div>
        </div>

        {(translatingArticle || articleTranslateError) && (
          <div className="text-xs text-amber-700 dark:text-amber-300">
            {translatingArticle
              ? `Translating article into ${articleLangMeta.englishName}...`
              : articleTranslateError}
          </div>
        )}

        {/* Article Header & Editorial Body */}
        <article className="space-y-4">
          <header className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-amber-50 leading-tight">
              {displayTitle}
            </h2>
            {displaySubtitle && (
              <p className="font-scripture italic text-base sm:text-lg text-slate-600 dark:text-slate-300">
                {displaySubtitle}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
              <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-amber-100/90">
                <UserIcon className="w-3.5 h-3.5 accent-text" />
                {copy.byLabel} {activeArticle.authorName}
              </span>
              {(activeArticle.scheduledDate || activeArticle.createdAt) && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 opacity-70" />
                  {activeArticle.scheduledDate
                    ? formatDate(`${activeArticle.scheduledDate}T12:00:00`)
                    : formatDate(activeArticle.createdAt)}
                </span>
              )}
            </div>
          </header>

          <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.025] p-5 sm:p-6 space-y-5">
            {blocks.map((block, idx) =>
              block.type === 'image' ? (
                <figure
                  key={`img-${idx}`}
                  className="my-2 overflow-hidden rounded-xl border border-slate-900/10 dark:border-white/15 bg-black/5 dark:bg-black/25 shadow-sm"
                >
                  <img
                    src={block.src}
                    alt={block.alt || displayTitle}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[520px] object-contain mx-auto bg-black/[0.02] dark:bg-black/30"
                    loading="lazy"
                  />
                  {block.alt && block.alt !== 'Article image' && (
                    <figcaption className="px-3.5 py-2 text-xs italic text-slate-600 dark:text-slate-300 border-t border-slate-900/10 dark:border-white/10 text-center">
                      {block.alt}
                    </figcaption>
                  )}
                </figure>
              ) : (
                <p
                  key={`txt-${idx}`}
                  className="font-article-body text-[17.5px] sm:text-[18.5px] leading-[1.82] text-slate-800 dark:text-slate-100 whitespace-pre-line flow-root"
                >
                  {idx === firstTextIdx && block.text.length > 1 ? (
                    <>
                      <span className="font-liturgical float-left mr-2.5 mt-1 text-3xl sm:text-4xl leading-none font-semibold accent-text select-none">
                        {block.text[0]}
                      </span>
                      {block.text.slice(1)}
                    </>
                  ) : (
                    block.text
                  )}
                </p>
              ),
            )}
          </div>
        </article>

        {/* Like, Comment, Share Engagement Bar */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-900/10 dark:border-white/10">
          <button
            type="button"
            disabled={likeBusy}
            onClick={async () => {
              setLikeBusy(true);
              try {
                await onToggleLike(activeArticle);
              } finally {
                setLikeBusy(false);
              }
            }}
            className={`h-10 px-4 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              isLiked
                ? 'border-rose-400/60 bg-rose-500/15 text-rose-500 dark:text-rose-300'
                : 'border-slate-900/10 dark:border-white/15 bg-white/60 dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 hover:border-rose-400/45'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            <span>{isLiked ? copy.likedLabel : copy.likeLabel}</span>
            <span className="font-mono-tabular opacity-85">({activeArticle.likesCount})</span>
          </button>

          <a
            href="#article-comments-section"
            className="btn-theme-glass h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 accent-text" />
            <span>{copy.commentLabel}</span>
            <span className="font-mono-tabular opacity-85">
              ({Math.max(activeArticle.commentsCount, activeComments.length)})
            </span>
          </a>

          <button
            type="button"
            onClick={() => onShareArticle(activeArticle)}
            className="btn-theme-glass h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 accent-text" />
            <span>{copy.shareLabel}</span>
            <span className="font-mono-tabular opacity-85">({activeArticle.sharesCount})</span>
          </button>
        </div>

        {/* Comments Section */}
        <section
          id="article-comments-section"
          className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 sm:p-5 space-y-4"
        >
          <h3 className="text-sm font-semibold flex items-center gap-2 text-slate-900 dark:text-amber-50">
            <MessageCircle className="w-4 h-4 accent-text" />
            {copy.commentsHeading} ({Math.max(activeArticle.commentsCount, activeComments.length)})
          </h3>

          {requiresGoogleAuthForActions ? (
            <div className="rounded-xl theme-accent-surface p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-700 dark:text-slate-100">{copy.signInPrompt}</span>
              <button
                type="button"
                onClick={onSignInGoogle}
                className="btn-theme-solid h-8 px-3 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" /> {copy.signInButton}
              </button>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const effectiveName = (
                  firebaseUser?.displayName ||
                  commentAuthor ||
                  ''
                ).trim();
                const trimmedText = commentText.trim();
                if (!effectiveName || !trimmedText) return;
                setSubmittingComment(true);
                try {
                  await onAddComment(activeArticle, effectiveName, trimmedText);
                  setCommentText('');
                } finally {
                  setSubmittingComment(false);
                }
              }}
              className="space-y-2.5"
            >
              {!firebaseUser && (
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder={copy.namePlaceholder}
                  className="w-full h-9 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <textarea
                  rows={2}
                  required
                  maxLength={1500}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={copy.commentPlaceholder}
                  className="flex-1 p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
                />
                <button
                  type="submit"
                  disabled={submittingComment}
                  className="btn-theme-solid h-10 sm:h-auto px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  {copy.postComment}
                </button>
              </div>
            </form>
          )}

          {activeComments.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
              {copy.noComments}
            </p>
          ) : (
            <div className="space-y-2.5">
              {activeComments.map((c) => {
                const canDelete =
                  isAdmin ||
                  c.ownerId === readerClientId ||
                  (firebaseUser && c.ownerId === firebaseUser.uid);
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.03] px-3.5 py-2.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-slate-800 dark:text-amber-100">
                        {c.authorName}
                      </span>
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        {c.createdAt && <span>{formatDate(c.createdAt)}</span>}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => onDeleteComment(activeArticle, c)}
                            title={copy.deleteComment}
                            className="text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {c.text}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900/10 dark:border-white/10">
        <div>
          <h2 className="font-display text-xl sm:text-[22px] font-semibold text-slate-900 dark:text-amber-50 flex items-center gap-2 leading-tight">
            <FileText className="w-4 h-4 sm:w-5 sm:h-5 accent-text" />
            {copy.heading}
          </h2>
          <p className="text-[11.5px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2 leading-snug">
            <span>{copy.subtitle}</span>
            {activeDateKey && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[rgba(var(--accent-rgb),0.3)] bg-[rgba(var(--accent-rgb),0.1)] accent-text text-[10.5px] font-semibold">
                <Calendar className="w-3 h-3" />
                {activeDateKey === todayDateKey
                  ? `Today · ${formatDate(`${activeDateKey}T12:00:00`)}`
                  : formatDate(`${activeDateKey}T12:00:00`)}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onOpenArticlePrefs && (
            <button
              type="button"
              onClick={onOpenArticlePrefs}
              className="btn-theme-glass h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LanguageFlag code={articleLangMeta.code} className="w-4 h-3" />
              {articleLangMeta.englishName}
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdminArticles}
              className="btn-theme-primary h-8 px-3 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {copy.writeFirstHint}
            </button>
          )}
        </div>
      </div>

      {/* Search & Category Filter */}
      {articles.length > 0 && (
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/75 dark:bg-slate-950/75 text-xs"
            />
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('__all__')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                  selectedCategory === '__all__'
                    ? 'btn-theme-active'
                    : 'btn-theme-glass text-slate-600 dark:text-slate-300'
                }`}
              >
                {copy.allCategories}
              </button>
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
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Article Feed */}
      {filteredArticles.length === 0 ? (
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-8 text-center space-y-2.5">
          <BookOpen className="w-8 h-8 mx-auto accent-text opacity-75" />
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50">
            {copy.emptyTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            {copy.emptyBody}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filteredArticles.map((art) => {
            const isLiked =
              typeof likedArticleIds[art.id] === 'boolean'
                ? likedArticleIds[art.id]
                : Boolean(
                    art.likedByClientIds?.includes(readerClientId) ||
                      (firebaseUser && art.likedByClientIds?.includes(firebaseUser.uid)),
                  );
            return (
              <article
                key={art.id}
                className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.03] p-4 sm:p-5 space-y-3 hover:border-amber-300/45 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg border border-amber-300/35 bg-amber-300/10 accent-text font-semibold">
                      {localizedFeedMap.get(art.id)?.category || art.category}
                    </span>
                    {!art.published && (
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 font-semibold">
                        {copy.draftBadge}
                      </span>
                    )}
                  </div>
                  {(art.scheduledDate || art.createdAt) && (
                    <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 opacity-75" />
                      {art.scheduledDate
                        ? formatDate(`${art.scheduledDate}T12:00:00`)
                        : formatDate(art.createdAt)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenArticle(art)}
                  className="text-left block w-full space-y-1 group cursor-pointer"
                >
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-amber-50 group-hover:text-amber-300 transition-colors">
                    {localizedFeedMap.get(art.id)?.title || art.title}
                  </h3>
                  {(localizedFeedMap.get(art.id)?.subtitle || art.subtitle) && (
                    <p className="font-scripture italic text-sm text-slate-600 dark:text-slate-300">
                      {localizedFeedMap.get(art.id)?.subtitle || art.subtitle}
                    </p>
                  )}
                </button>

                {(() => {
                  const thumb = getFirstArticleImage(art.content);
                  if (!thumb) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => handleOpenArticle(art)}
                      className="block w-full overflow-hidden rounded-xl border border-slate-900/10 dark:border-white/10 bg-black/5 cursor-pointer"
                    >
                      <img
                        src={thumb.src}
                        alt={thumb.alt || art.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-40 object-cover transition-transform duration-300 hover:scale-[1.02]"
                        loading="lazy"
                      />
                    </button>
                  );
                })()}

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {localizedFeedMap.get(art.id)?.summary ||
                    stripImagesForSummary(art.summary || art.content, 220)}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-900/10 dark:border-white/10">
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {copy.byLabel} {art.authorName}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleLike(art)}
                      className={`flex items-center gap-1 cursor-pointer transition-colors ${
                        isLiked ? 'text-rose-500 dark:text-rose-300 font-semibold' : 'hover:text-rose-400'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                      <span className="font-mono-tabular">{art.likesCount}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenArticle(art)}
                      className="flex items-center gap-1 hover:text-amber-300 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="font-mono-tabular">{art.commentsCount}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onShareArticle(art)}
                      className="flex items-center gap-1 hover:text-amber-300 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span className="font-mono-tabular">{art.sharesCount}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenArticle(art)}
                    className="btn-theme-primary h-8 px-3.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {copy.readArticle}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
