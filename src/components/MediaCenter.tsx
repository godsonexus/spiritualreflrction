import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BadgeCheck,
  Film,
  Headphones,
  Heart,
  Image as ImageIcon,
  LogIn,
  MessageCircle,
  Play,
  Plus,
  Search,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  INITIAL_SAMPLE_MEDIA_COMMENTS,
  MediaComment,
  MediaItem,
  MediaKind,
  SAMPLE_MEDIA_ITEMS,
  STOCKMAN_AVATAR_URL,
  extractYouTubeId,
  getMediaCategoryOptions,
  getMediaThumbnailUrl,
  getYouTubeEmbedUrl,
  isDirectAudioUrl,
  isDirectVideoUrl,
  isSafeMediaHref,
} from '../data/mediaData';
import { compressArticleImage } from '../utils/articleMedia';
import { DEFAULT_HEADER_BG_PHOTO_ALT } from './LogoEmblem';

interface MediaCenterProps {
  isOpen: boolean;
  firebaseUser: User | null;
  isAdmin: boolean;
  isFirebaseAdmin: boolean;
  readerClientId: string;
  vaultMediaItems?: MediaItem[];
  onDeleteVaultMedia?: (item: MediaItem) => Promise<void>;
  onOpenAdminMedia?: () => void;
  onSignInGoogle: () => Promise<void>;
  onToast: (message: string) => void;
}

const SAMPLE_ENGAGEMENT_STORAGE_KEY = 'sr_media_sample_engagement_v1';

interface SampleEngagementState {
  likes: Record<string, boolean>;
  likeDelta: Record<string, number>;
  shareDelta: Record<string, number>;
  comments: Record<string, MediaComment[]>;
}

function readSampleEngagement(): SampleEngagementState {
  try {
    const raw = localStorage.getItem(SAMPLE_ENGAGEMENT_STORAGE_KEY);
    if (!raw) return { likes: {}, likeDelta: {}, shareDelta: {}, comments: {} };
    const parsed = JSON.parse(raw) as Partial<SampleEngagementState>;
    return {
      likes: parsed.likes || {},
      likeDelta: parsed.likeDelta || {},
      shareDelta: parsed.shareDelta || {},
      comments: parsed.comments || {},
    };
  } catch {
    return { likes: {}, likeDelta: {}, shareDelta: {}, comments: {} };
  }
}

function writeSampleEngagement(next: SampleEngagementState): void {
  try {
    localStorage.setItem(SAMPLE_ENGAGEMENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

function toIsoDate(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const d = (value as { toDate: () => Date }).toDate();
    if (d instanceof Date && !Number.isNaN(d.getTime())) return d.toISOString();
  }
  return new Date().toISOString();
}

function formatRelativeDate(iso: string): string {
  try {
    const date = new Date(iso);
    const diffMs = Date.now() - date.getTime();
    const diffDays = Math.floor(diffMs / 86_400_000);
    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 30) return `${diffDays}d ago`;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch {
    return iso.slice(0, 10);
  }
}

function formatCompactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.max(0, n));
}

export const MediaCenter: React.FC<MediaCenterProps> = ({
  isOpen,
  firebaseUser,
  isAdmin,
  isFirebaseAdmin,
  readerClientId,
  vaultMediaItems = [],
  onDeleteVaultMedia,
  onOpenAdminMedia,
  onSignInGoogle,
  onToast,
}) => {
  const [firestoreItems, setFirestoreItems] = useState<MediaItem[]>([]);
  const [sampleEngagement, setSampleEngagement] = useState<SampleEngagementState>(() =>
    readSampleEngagement(),
  );
  const [firestoreLikedIds, setFirestoreLikedIds] = useState<Record<string, boolean>>({});
  const [firestoreComments, setFirestoreComments] = useState<Record<string, MediaComment[]>>({});

  const [filterKind, setFilterKind] = useState<'all' | MediaKind>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeId, setActiveId] = useState<string>(SAMPLE_MEDIA_ITEMS[0].id);
  const [autoplayActive, setAutoplayActive] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentDraft, setCommentDraft] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [likeBusyId, setLikeBusyId] = useState<string | null>(null);

  // Admin-only Add Media modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newKind, setNewKind] = useState<MediaKind>('video');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('Talks & Interviews');
  const [newCreator, setNewCreator] = useState('Bro. René Stockman');
  const [newUrl, setNewUrl] = useState('');
  const [newThumbUrl, setNewThumbUrl] = useState('');
  const [newDuration, setNewDuration] = useState('');
  const [savingNew, setSavingNew] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [addError, setAddError] = useState('');

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const playerAnchorRef = useRef<HTMLDivElement | null>(null);
  const commentsInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (firebaseUser?.displayName && !commentAuthor) {
      setCommentAuthor(firebaseUser.displayName);
    }
  }, [firebaseUser, commentAuthor]);

  // Close only the Add Media modal on Escape key
  useEffect(() => {
    if (!addModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAddModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [addModalOpen]);

  // Real-time Firestore listener for admin-published media
  useEffect(() => {
    if (!isOpen) return;
    const q = isFirebaseAdmin
      ? query(collection(db, 'mediaItems'), limit(60))
      : query(collection(db, 'mediaItems'), where('published', '==', true), limit(60));

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: MediaItem[] = snap.docs.map((d) => {
          const raw = d.data();
          const rawKind = String(raw.kind || 'video');
          const kind: MediaKind =
            rawKind === 'reel' || rawKind === 'photo' || rawKind === 'audio' ? rawKind : 'video';
          return {
            id: d.id,
            kind,
            title: String(raw.title || ''),
            description: String(raw.description || ''),
            category: String(raw.category || 'Spiritual Reflections'),
            creatorName: String(raw.creatorName || 'Bro. René Stockman'),
            mediaUrl: String(raw.mediaUrl || ''),
            thumbnailUrl: raw.thumbnailUrl ? String(raw.thumbnailUrl) : '',
            duration: raw.duration ? String(raw.duration) : '',
            likesCount: Number(raw.likesCount || 0),
            commentsCount: Number(raw.commentsCount || 0),
            sharesCount: Number(raw.sharesCount || 0),
            published: raw.published !== false,
            createdBy: raw.createdBy ? String(raw.createdBy) : undefined,
            createdAt: toIsoDate(raw.createdAt),
            updatedAt: toIsoDate(raw.updatedAt),
            source: 'firestore',
          };
        });
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setFirestoreItems(list);
      },
      () => {
        // Non-blocking: sample library still renders seamlessly if offline
      },
    );
    return () => unsubscribe();
  }, [isOpen, isFirebaseAdmin]);

  // Combine admin Firestore + server vault media (first) + verified Bro. René Stockman sample media
  const allMedia = useMemo<MediaItem[]>(() => {
    const decoratedSamples = SAMPLE_MEDIA_ITEMS.map((item) => {
      const sampleExtraComments = sampleEngagement.comments[item.id] || [];
      const seedComments = INITIAL_SAMPLE_MEDIA_COMMENTS[item.id] || [];
      return {
        ...item,
        likesCount: Math.max(0, item.likesCount + (sampleEngagement.likeDelta[item.id] || 0)),
        sharesCount: Math.max(0, item.sharesCount + (sampleEngagement.shareDelta[item.id] || 0)),
        commentsCount: seedComments.length + sampleExtraComments.length,
      };
    });
    const mergedAdmin = new Map<string, MediaItem>();
    vaultMediaItems.forEach((item) => {
      if (item.published !== false || isAdmin) {
        mergedAdmin.set(item.id, item);
      }
    });
    firestoreItems.forEach((item) => {
      mergedAdmin.set(item.id, item);
    });
    const adminList = Array.from(mergedAdmin.values()).sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || ''),
    );
    return [...adminList, ...decoratedSamples];
  }, [firestoreItems, vaultMediaItems, isAdmin, sampleEngagement]);

  const activeItem = useMemo<MediaItem>(() => {
    return allMedia.find((m) => m.id === activeId) || allMedia[0] || SAMPLE_MEDIA_ITEMS[0];
  }, [allMedia, activeId]);

  // Load Firestore comments & like marker when selecting a Firestore media item
  useEffect(() => {
    if (!isOpen || !activeItem || (activeItem.source !== 'firestore' && activeItem.source !== 'both')) return;
    let mounted = true;
    const loadComments = async () => {
      try {
        const snap = await getDocs(
          query(
            collection(db, 'mediaItems', activeItem.id, 'comments'),
            where('mediaId', '==', activeItem.id),
            limit(60),
          ),
        );
        if (!mounted) return;
        const rows: MediaComment[] = snap.docs
          .map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              mediaId: String(raw.mediaId || activeItem.id),
              ownerId: String(raw.ownerId || ''),
              authorName: String(raw.authorName || 'Reader'),
              text: String(raw.text || ''),
              createdAt: toIsoDate(raw.createdAt),
              updatedAt: toIsoDate(raw.updatedAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setFirestoreComments((prev) => ({ ...prev, [activeItem.id]: rows }));
      } catch {
        // Ignore non-critical comment fetch failure
      }
    };
    const loadLike = async () => {
      if (!firebaseUser?.emailVerified) return;
      try {
        const snap = await getDoc(doc(db, 'mediaItems', activeItem.id, 'likes', firebaseUser.uid));
        if (mounted) {
          setFirestoreLikedIds((prev) => ({ ...prev, [activeItem.id]: snap.exists() }));
        }
      } catch {
        // Ignore
      }
    };
    void loadComments();
    void loadLike();
    return () => {
      mounted = false;
    };
  }, [isOpen, activeItem, firebaseUser]);

  const filteredMedia = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMedia.filter((item) => {
      if (filterKind !== 'all' && item.kind !== filterKind) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.creatorName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allMedia, filterKind, searchQuery]);

  const videosList = useMemo(
    () => filteredMedia.filter((m) => m.kind === 'video'),
    [filteredMedia],
  );
  const reelsList = useMemo(
    () => filteredMedia.filter((m) => m.kind === 'reel'),
    [filteredMedia],
  );
  const photosList = useMemo(
    () => filteredMedia.filter((m) => m.kind === 'photo'),
    [filteredMedia],
  );
  const audiosList = useMemo(
    () => filteredMedia.filter((m) => m.kind === 'audio'),
    [filteredMedia],
  );

  const activeComments = useMemo<MediaComment[]>(() => {
    if (!activeItem) return [];
    if (activeItem.source === 'firestore' || activeItem.source === 'both') {
      return firestoreComments[activeItem.id] || [];
    }
    const seed = INITIAL_SAMPLE_MEDIA_COMMENTS[activeItem.id] || [];
    const custom = sampleEngagement.comments[activeItem.id] || [];
    return [...custom, ...seed].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [activeItem, firestoreComments, sampleEngagement.comments]);

  const isLikedItem = (item: MediaItem): boolean => {
    if (item.source === 'firestore' || item.source === 'both') {
      return Boolean(firestoreLikedIds[item.id]);
    }
    return Boolean(sampleEngagement.likes[item.id]);
  };

  const selectMedia = (item: MediaItem, shouldAutoplay = true) => {
    setActiveId(item.id);
    setAutoplayActive(shouldAutoplay && item.kind !== 'photo');
    setDescExpanded(false);
    playerAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleToggleLike = async (item: MediaItem) => {
    if (likeBusyId === item.id) return;
    setLikeBusyId(item.id);
    try {
      if (item.source === 'firestore' || item.source === 'both') {
        if (!firebaseUser?.emailVerified) {
          onToast('Please sign in with Google to like published media.');
          return;
        }
        const mediaRef = doc(db, 'mediaItems', item.id);
        const likeRef = doc(db, 'mediaItems', item.id, 'likes', firebaseUser.uid);
        const snap = await getDoc(mediaRef);
        const likeSnap = await getDoc(likeRef);
        if (!snap.exists()) return;
        const currLikes = Number(snap.data().likesCount || 0);
        const batch = writeBatch(db);
        if (likeSnap.exists()) {
          batch.delete(likeRef);
          batch.update(mediaRef, {
            likesCount: Math.max(0, currLikes - 1),
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
          setFirestoreLikedIds((prev) => ({ ...prev, [item.id]: false }));
        } else {
          batch.set(likeRef, {
            ownerId: firebaseUser.uid,
            mediaId: item.id,
            createdAt: serverTimestamp(),
          });
          batch.update(mediaRef, {
            likesCount: currLikes + 1,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
          setFirestoreLikedIds((prev) => ({ ...prev, [item.id]: true }));
        }
        return;
      }

      // Instant interactive persistence for sample library
      setSampleEngagement((prev) => {
        const alreadyLiked = Boolean(prev.likes[item.id]);
        const next: SampleEngagementState = {
          ...prev,
          likes: { ...prev.likes, [item.id]: !alreadyLiked },
          likeDelta: {
            ...prev.likeDelta,
            [item.id]: (prev.likeDelta[item.id] || 0) + (alreadyLiked ? -1 : 1),
          },
        };
        writeSampleEngagement(next);
        return next;
      });
    } catch {
      onToast('Could not update like right now. Please try again.');
    } finally {
      setLikeBusyId(null);
    }
  };

  const handleShare = async (item: MediaItem) => {
    const shareText = `${item.title} — ${item.creatorName}\n${item.description}`.slice(0, 320);
    const shareUrl = item.mediaUrl.startsWith('http') ? item.mediaUrl : window.location.href;
    let shared = false;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: item.title, text: shareText, url: shareUrl });
        shared = true;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    if (!shared && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
        shared = true;
      } catch {
        // Ignore clipboard denial
      }
    }
    onToast(shared ? 'Link ready to share!' : 'Share details copied.');

    if (item.source === 'firestore' || item.source === 'both') {
      if (!firebaseUser?.emailVerified) return;
      try {
        const mediaRef = doc(db, 'mediaItems', item.id);
        const snap = await getDoc(mediaRef);
        if (snap.exists()) {
          await updateDoc(mediaRef, {
            sharesCount: Number(snap.data().sharesCount || 0) + 1,
            updatedAt: serverTimestamp(),
          });
        }
      } catch {
        // Non-blocking counter update
      }
    } else {
      setSampleEngagement((prev) => {
        const next: SampleEngagementState = {
          ...prev,
          shareDelta: {
            ...prev.shareDelta,
            [item.id]: (prev.shareDelta[item.id] || 0) + 1,
          },
        };
        writeSampleEngagement(next);
        return next;
      });
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = commentDraft.trim();
    const author = (firebaseUser?.displayName || commentAuthor || '').trim().slice(0, 80);
    if (!text || !author) return;
    setSubmittingComment(true);
    try {
      if (activeItem.source === 'firestore' || activeItem.source === 'both') {
        if (!firebaseUser?.emailVerified) {
          onToast('Please sign in with Google to comment.');
          return;
        }
        const commentId = `mcmt_${Date.now()}`;
        const mediaRef = doc(db, 'mediaItems', activeItem.id);
        const commentRef = doc(db, 'mediaItems', activeItem.id, 'comments', commentId);
        const snap = await getDoc(mediaRef);
        if (!snap.exists()) return;
        const currCount = Number(snap.data().commentsCount || 0);
        const batch = writeBatch(db);
        batch.set(commentRef, {
          id: commentId,
          ownerId: firebaseUser.uid,
          mediaId: activeItem.id,
          authorName: author,
          text: text.slice(0, 1500),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.update(mediaRef, {
          commentsCount: currCount + 1,
          lastCommentId: commentId,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        const created: MediaComment = {
          id: commentId,
          mediaId: activeItem.id,
          ownerId: firebaseUser.uid,
          authorName: author,
          text: text.slice(0, 1500),
          createdAt: new Date().toISOString(),
        };
        setFirestoreComments((prev) => ({
          ...prev,
          [activeItem.id]: [created, ...(prev[activeItem.id] || [])],
        }));
        setCommentDraft('');
        onToast('Comment posted.');
        return;
      }

      const newComment: MediaComment = {
        id: `scmt_${Date.now()}`,
        mediaId: activeItem.id,
        ownerId: firebaseUser?.uid || readerClientId,
        authorName: author,
        text: text.slice(0, 1500),
        createdAt: new Date().toISOString(),
      };
      setSampleEngagement((prev) => {
        const next: SampleEngagementState = {
          ...prev,
          comments: {
            ...prev.comments,
            [activeItem.id]: [newComment, ...(prev.comments[activeItem.id] || [])],
          },
        };
        writeSampleEngagement(next);
        return next;
      });
      setCommentDraft('');
      onToast('Comment posted.');
    } catch {
      onToast('Could not post comment right now.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (comment: MediaComment) => {
    try {
      if (activeItem.source === 'firestore' || activeItem.source === 'both') {
        const mediaRef = doc(db, 'mediaItems', activeItem.id);
        const commentRef = doc(db, 'mediaItems', activeItem.id, 'comments', comment.id);
        const snap = await getDoc(mediaRef);
        const batch = writeBatch(db);
        batch.delete(commentRef);
        if (snap.exists()) {
          batch.update(mediaRef, {
            commentsCount: Math.max(0, Number(snap.data().commentsCount || 0) - 1),
            lastCommentId: comment.id,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        setFirestoreComments((prev) => ({
          ...prev,
          [activeItem.id]: (prev[activeItem.id] || []).filter((c) => c.id !== comment.id),
        }));
        onToast('Comment removed.');
        return;
      }

      setSampleEngagement((prev) => {
        const next: SampleEngagementState = {
          ...prev,
          comments: {
            ...prev.comments,
            [activeItem.id]: (prev.comments[activeItem.id] || []).filter(
              (c) => c.id !== comment.id,
            ),
          },
        };
        writeSampleEngagement(next);
        return next;
      });
      onToast('Comment removed.');
    } catch {
      onToast('Could not delete comment.');
    }
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhoto(true);
    setAddError('');
    try {
      const compressed = await compressArticleImage(file, 960, 0.78);
      if (compressed.length > 450000) {
        setAddError('Image is too large after compression. Please select a smaller photo.');
        return;
      }
      if (newKind === 'photo') {
        setNewUrl(compressed);
      }
      setNewThumbUrl(compressed);
    } catch {
      setAddError('Could not process selected photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePublishMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setAddError('');
    const title = newTitle.trim();
    const url = newUrl.trim();
    if (!title || !url) {
      setAddError('Please provide a title and a valid link or uploaded photo.');
      return;
    }
    if (!isSafeMediaHref(url)) {
      setAddError('Please enter a valid YouTube link, https:// video/photo link, or upload a photo.');
      return;
    }
    const ytId = extractYouTubeId(url);
    const derivedThumb =
      newThumbUrl.trim() ||
      (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : newKind === 'photo' ? url : '');

    if (derivedThumb && !isSafeMediaHref(derivedThumb)) {
      setAddError('Thumbnail must be a valid https:// URL or uploaded image.');
      return;
    }
    if (!isFirebaseAdmin || !firebaseUser?.emailVerified) {
      setAddError('Sign in with Bro. René Stockman’s verified administrator Google account to publish media.');
      return;
    }

    setSavingNew(true);
    try {
      const mediaId = `med_${Date.now()}`;
      const mediaRef = doc(db, 'mediaItems', mediaId);
      await setDoc(mediaRef, {
        id: mediaId,
        kind: newKind,
        title: title.slice(0, 180),
        description: newDesc.trim().slice(0, 3000),
        category: newCategory.trim().slice(0, 80) || 'Spiritual Reflections',
        creatorName: newCreator.trim().slice(0, 120) || 'Bro. René Stockman',
        mediaUrl: url.slice(0, 450000),
        thumbnailUrl: derivedThumb.slice(0, 450000),
        duration: newKind === 'photo' ? '' : newDuration.trim().slice(0, 20),
        likesCount: 0,
        commentsCount: 0,
        sharesCount: 0,
        published: true,
        createdBy: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAddModalOpen(false);
      setNewTitle('');
      setNewDesc('');
      setNewUrl('');
      setNewThumbUrl('');
      setNewDuration('');
      setActiveId(mediaId);
      setAutoplayActive(false);
      onToast(`${newKind === 'video' ? 'Video' : newKind === 'reel' ? 'Reel' : newKind === 'audio' ? 'Audio' : 'Photo'} published to Media!`);
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Unable to publish media item.');
    } finally {
      setSavingNew(false);
    }
  };

  const handleDeleteMediaItem = async (item: MediaItem) => {
    if (!isAdmin || item.source === 'sample') return;
    try {
      if (item.source === 'firestore') {
        await deleteDoc(doc(db, 'mediaItems', item.id));
      } else if (onDeleteVaultMedia) {
        await onDeleteVaultMedia(item);
      } else {
        return;
      }
      onToast('Media item deleted.');
      if (activeId === item.id) {
        setActiveId(SAMPLE_MEDIA_ITEMS[0].id);
      }
    } catch {
      onToast('Could not delete media item.');
    }
  };

  if (!isOpen) return null;

  const activeYouTubeId = extractYouTubeId(activeItem.mediaUrl);
  const activeIsDirectVideo = isDirectVideoUrl(activeItem.mediaUrl);
  const activeIsDirectAudio = isDirectAudioUrl(activeItem.mediaUrl);
  const activeThumb = getMediaThumbnailUrl(activeItem);
  const activeLiked = isLikedItem(activeItem);
  const requiresAuthForActive =
    (activeItem.source === 'firestore' || activeItem.source === 'both') && !firebaseUser?.emailVerified;

  const previewYouTubeId = extractYouTubeId(newUrl);
  const previewThumb =
    newThumbUrl.trim() ||
    (previewYouTubeId
      ? `https://i.ytimg.com/vi/${previewYouTubeId}/hqdefault.jpg`
      : newKind === 'photo' && isSafeMediaHref(newUrl)
        ? newUrl
        : '');

  return (
    <div className="media-water-shell relative rounded-2xl overflow-hidden text-slate-50 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
      {/* Ambient water-glass caustic light orbs clipped inside floating window */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="media-caustic-orb media-caustic-orb-1" />
        <div className="media-caustic-orb media-caustic-orb-2" />
        <div className="media-caustic-orb media-caustic-orb-3" />
      </div>

      {/* Compact Top Glass Toolbar */}
      <div className="media-glass-bar relative z-10 px-2.5 sm:px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-white/45 bg-black shadow shrink-0">
            <img
              src={DEFAULT_HEADER_BG_PHOTO_ALT}
              alt="Bro. René Stockman"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[60%_46%] scale-[1.18] select-none"
            />
          </div>
          <div className="leading-tight min-w-0">
            <div className="text-xs font-bold tracking-wide text-white flex items-center gap-1 whitespace-nowrap">
              MEDIA
              <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-white/15 border border-white/25 text-sky-100">
                Studio
              </span>
            </div>
            <div className="text-[9.5px] text-sky-100/75 truncate hidden sm:block">
              Bro. René Stockman · Brothers of Charity
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="order-3 sm:order-2 w-full sm:w-auto sm:flex-1 sm:max-w-xs relative">
          <Search className="w-3.5 h-3.5 text-sky-100/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search videos, reels, photos..."
            className="w-full h-8 pl-8 pr-7 rounded-full bg-white/[0.11] hover:bg-white/[0.15] focus:bg-white/[0.18] border border-white/25 focus:border-sky-200/70 text-[11px] text-white placeholder:text-sky-100/60 outline-none backdrop-blur-xl transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-sky-100/70 hover:text-white cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Admin-Only Add / Upload Media Buttons */}
        <div className="order-2 sm:order-3 flex items-center gap-1.5">
          {isAdmin && onOpenAdminMedia && (
            <button
              type="button"
              onClick={onOpenAdminMedia}
              className="h-8 px-2.5 sm:px-3 rounded-full bg-white/[0.12] hover:bg-white/[0.2] border border-white/30 text-[11px] font-semibold text-white flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-sky-200" />
              <span className="hidden sm:inline">Upload</span>
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setAddError('');
                setAddModalOpen(true);
              }}
              className="media-shine-btn h-8 px-2.5 sm:px-3 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div
        ref={scrollContainerRef}
        className="relative z-10 p-2 sm:p-3 space-y-3"
      >
        <div className="space-y-3">
          {/* HERO MEDIA PLAYER + COMPACT YOUTUBE-STYLE INTERACTION PANEL */}
          <section ref={playerAnchorRef} className="space-y-2.5 scroll-mt-3">
            <div className="media-shine-frame rounded-2xl p-[1px]">
              <div className="relative rounded-[15px] overflow-hidden bg-slate-950/70 backdrop-blur-2xl">
                {activeItem.kind === 'audio' ? (
                  <div className="relative w-full py-6 px-4 sm:px-7 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 bg-gradient-to-br from-slate-950/90 via-sky-950/55 to-indigo-950/75 overflow-hidden">
                    <img
                      src={activeThumb}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-30 scale-110 pointer-events-none"
                    />
                    <div className="relative media-shine-frame rounded-2xl p-[1px] w-28 h-28 sm:w-36 sm:h-36 shrink-0">
                      <img
                        src={activeThumb}
                        alt={activeItem.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-[15px] object-cover object-top"
                      />
                    </div>
                    <div className="relative flex-1 w-full min-w-0 space-y-3 text-center sm:text-left">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-md border border-white/30 text-[10px] font-semibold text-sky-100">
                        <Headphones className="w-3 h-3 text-sky-200" /> Audio
                        {activeItem.duration ? ` · ${activeItem.duration}` : ''}
                      </span>
                      <div className="text-sm sm:text-base font-bold text-white line-clamp-2">
                        {activeItem.title}
                      </div>
                      {activeIsDirectAudio ? (
                        <audio
                          key={activeItem.id}
                          src={activeItem.mediaUrl}
                          controls
                          controlsList="nodownload"
                          preload="metadata"
                          autoPlay={autoplayActive}
                          className="w-full h-10 rounded-full"
                        />
                      ) : (
                        <div className="text-xs text-sky-100/80">
                          Audio preview unavailable for this link.
                        </div>
                      )}
                    </div>
                  </div>
                ) : activeItem.kind === 'photo' ? (
                  <div className="relative w-full aspect-[16/9] max-h-[380px] flex items-center justify-center bg-gradient-to-br from-slate-950/90 via-sky-950/40 to-slate-950/90">
                    <img
                      src={activeThumb}
                      alt={activeItem.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-md border border-white/30 text-[10px] font-semibold flex items-center gap-1 text-white">
                      <ImageIcon className="w-3 h-3 text-sky-200" /> Photo
                    </span>
                  </div>
                ) : activeItem.kind === 'reel' ? (
                  <div className="relative w-full min-h-[280px] sm:min-h-[340px] flex items-center justify-center py-3 px-2 bg-gradient-to-br from-slate-950/90 via-sky-950/55 to-indigo-950/70">
                    <img
                      src={activeThumb}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-30 scale-110 pointer-events-none"
                    />
                    <div className="relative media-shine-frame rounded-xl p-[1px] w-full max-w-[210px] sm:max-w-[235px] aspect-[9/16] max-h-[380px]">
                      <div className="w-full h-full rounded-[11px] overflow-hidden bg-black">
                        {activeYouTubeId ? (
                          autoplayActive ? (
                            <iframe
                              key={`${activeItem.id}-yt-reel`}
                              src={getYouTubeEmbedUrl(activeYouTubeId, true)}
                              title={activeItem.title}
                              referrerPolicy="strict-origin-when-cross-origin"
                              sandbox="allow-scripts allow-same-origin allow-presentation"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                              allowFullScreen
                              className="w-full h-full border-0"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => setAutoplayActive(true)}
                              aria-label={`Play ${activeItem.title} inside Media`}
                              className="group relative w-full h-full cursor-pointer"
                            >
                              <img
                                src={activeThumb}
                                alt={activeItem.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                                <span className="w-12 h-12 rounded-full bg-white/25 backdrop-blur-md border border-white/70 flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110">
                                  <Play className="w-6 h-6 text-white fill-white ml-0.5" />
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-md border border-white/25 text-[10px] font-semibold text-white">
                                  Tap to play in app
                                </span>
                              </div>
                            </button>
                          )
                        ) : activeIsDirectVideo ? (
                          <video
                            key={activeItem.id}
                            src={activeItem.mediaUrl}
                            poster={activeThumb}
                            controls
                            controlsList="nodownload"
                            disableRemotePlayback
                            playsInline
                            autoPlay={autoplayActive}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={activeThumb}
                            alt={activeItem.title}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    </div>
                    <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/30 text-[11px] font-semibold flex items-center gap-1.5 text-white">
                      <Film className="w-3.5 h-3.5 text-sky-200" /> Reel
                    </span>
                  </div>
                ) : (
                  <div className="relative w-full aspect-video max-h-[390px] bg-black">
                    {activeYouTubeId ? (
                      autoplayActive ? (
                        <iframe
                          key={`${activeItem.id}-yt-video`}
                          src={getYouTubeEmbedUrl(activeYouTubeId, true)}
                          title={activeItem.title}
                          referrerPolicy="strict-origin-when-cross-origin"
                          sandbox="allow-scripts allow-same-origin allow-presentation"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAutoplayActive(true)}
                          aria-label={`Play ${activeItem.title} inside Media`}
                          className="group relative w-full h-full cursor-pointer"
                        >
                          <img
                            src={activeThumb}
                            alt={activeItem.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5">
                            <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/25 backdrop-blur-md border border-white/75 flex items-center justify-center shadow-[0_12px_40px_rgba(56,189,248,0.45)] transition-transform duration-300 group-hover:scale-110">
                              <Play className="w-7 h-7 sm:w-8 sm:h-8 text-white fill-white ml-1" />
                            </span>
                            <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/30 text-[11px] font-semibold text-white">
                              Play inside Media
                            </span>
                          </div>
                        </button>
                      )
                    ) : activeIsDirectVideo ? (
                      <video
                        key={activeItem.id}
                        src={activeItem.mediaUrl}
                        poster={activeThumb}
                        controls
                        controlsList="nodownload"
                        disableRemotePlayback
                        playsInline
                        autoPlay={autoplayActive}
                        className="w-full h-full object-contain bg-black"
                      />
                    ) : (
                      <img
                        src={activeThumb}
                        alt={activeItem.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Active Item Meta & Like / Comment / Share Bar */}
            <div className="media-glass-card rounded-2xl p-3 sm:p-4 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
                <div className="space-y-1.5 min-w-0">
                  <h1 className="text-sm sm:text-lg font-bold text-white leading-snug">
                    {activeItem.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2">
                    <img
                      src={STOCKMAN_AVATAR_URL}
                      alt={activeItem.creatorName}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover object-[50%_20%] border border-white/45 shadow-md shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] sm:text-xs font-semibold text-white flex items-center gap-1">
                        <span className="truncate">{activeItem.creatorName}</span>
                        <BadgeCheck className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                      </div>
                      <div className="text-[10px] text-sky-100/70">
                        {activeItem.category} · {formatRelativeDate(activeItem.createdAt)}
                        {activeItem.duration ? ` · ${activeItem.duration}` : ''}
                      </div>
                    </div>
                  </div>
                </div>

                {/* YouTube-style Action Pill Cluster */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={likeBusyId === activeItem.id}
                    onClick={() => handleToggleLike(activeItem)}
                    className={`h-8 px-3 rounded-full border text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer backdrop-blur-xl ${
                      activeLiked
                        ? 'bg-rose-500/30 border-rose-300/70 text-rose-100 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                        : 'bg-white/[0.11] hover:bg-white/[0.2] border-white/30 text-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${activeLiked ? 'fill-current text-rose-200' : ''}`} />
                    <span>{activeLiked ? 'Liked' : 'Like'}</span>
                    <span className="tabular-nums opacity-90">
                      {formatCompactCount(activeItem.likesCount)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => commentsInputRef.current?.focus()}
                    className="h-8 px-3 rounded-full bg-white/[0.11] hover:bg-white/[0.2] border border-white/30 text-[11px] font-semibold text-white flex items-center gap-1.5 backdrop-blur-xl transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-sky-200" />
                    <span>Comment</span>
                    <span className="tabular-nums opacity-90">
                      {Math.max(activeItem.commentsCount, activeComments.length)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShare(activeItem)}
                    className="h-8 px-3 rounded-full bg-white/[0.11] hover:bg-white/[0.2] border border-white/30 text-[11px] font-semibold text-white flex items-center gap-1.5 backdrop-blur-xl transition-all cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5 text-sky-200" />
                    <span>Share</span>
                    <span className="tabular-nums opacity-90">
                      {formatCompactCount(activeItem.sharesCount)}
                    </span>
                  </button>

                  {isAdmin && activeItem.source !== 'sample' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteMediaItem(activeItem)}
                      title="Delete published media"
                      className="h-8 px-2.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/40 text-[11px] font-semibold text-rose-100 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Description Box */}
              {activeItem.description && (
                <div className="rounded-xl bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-sky-50/90 leading-relaxed">
                  <p className={descExpanded ? '' : 'line-clamp-2'}>{activeItem.description}</p>
                  {activeItem.description.length > 130 && (
                    <button
                      type="button"
                      onClick={() => setDescExpanded((v) => !v)}
                      className="mt-1 text-[11px] font-semibold text-sky-200 hover:text-white cursor-pointer"
                    >
                      {descExpanded ? 'Show less' : 'Show more'}
                    </button>
                  )}
                </div>
              )}

              {/* Comments Section */}
              <div className="pt-2 border-t border-white/15 space-y-3">
                <div className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-sky-200" />
                  <span>
                    {Math.max(activeItem.commentsCount, activeComments.length)}{' '}
                    {Math.max(activeItem.commentsCount, activeComments.length) === 1
                      ? 'Comment'
                      : 'Comments'}
                  </span>
                </div>

                {requiresAuthForActive ? (
                  <div className="rounded-xl bg-white/[0.08] border border-white/20 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-50">
                    <span>Sign in with Google to like or comment on published media.</span>
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      className="media-shine-btn h-8 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" /> Sign In
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitComment} className="flex flex-col sm:flex-row gap-2">
                    {!firebaseUser && (
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={commentAuthor}
                        onChange={(e) => setCommentAuthor(e.target.value)}
                        placeholder="Your name"
                        className="sm:w-44 h-10 px-3.5 rounded-full bg-white/[0.1] border border-white/25 text-xs text-white placeholder:text-sky-100/60 outline-none focus:border-sky-200/70"
                      />
                    )}
                    <input
                      ref={commentsInputRef}
                      type="text"
                      required
                      maxLength={1500}
                      value={commentDraft}
                      onChange={(e) => setCommentDraft(e.target.value)}
                      placeholder="Add a comment..."
                      className="flex-1 h-10 px-4 rounded-full bg-white/[0.1] border border-white/25 text-xs text-white placeholder:text-sky-100/60 outline-none focus:border-sky-200/70"
                    />
                    <button
                      type="submit"
                      disabled={submittingComment}
                      className="media-shine-btn h-10 px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Post
                    </button>
                  </form>
                )}

                {activeComments.length > 0 && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {activeComments.map((c) => {
                      const canDelete =
                        isAdmin ||
                        c.ownerId === readerClientId ||
                        (firebaseUser && c.ownerId === firebaseUser.uid);
                      return (
                        <div
                          key={c.id}
                          className="flex items-start gap-2.5 rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2"
                        >
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-300/45 to-indigo-400/35 border border-white/30 flex items-center justify-center text-[11px] font-bold text-white shrink-0">
                            {(c.authorName || 'R')[0].toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-semibold text-white truncate">
                                {c.authorName}{' '}
                                <span className="font-normal text-sky-100/60 ml-1">
                                  {formatRelativeDate(c.createdAt)}
                                </span>
                              </span>
                              {canDelete && c.ownerId !== 'system_seed' && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(c)}
                                  className="text-rose-200/80 hover:text-rose-200 cursor-pointer"
                                  title="Delete comment"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-sky-50/90 mt-0.5 leading-relaxed whitespace-pre-wrap">
                              {c.text}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* FILTER CHIPS */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: 'All', icon: Sparkles },
                { id: 'video', label: `Videos (${allMedia.filter((m) => m.kind === 'video').length})`, icon: Video },
                { id: 'reel', label: `Reels (${allMedia.filter((m) => m.kind === 'reel').length})`, icon: Film },
                { id: 'photo', label: `Photos (${allMedia.filter((m) => m.kind === 'photo').length})`, icon: ImageIcon },
                { id: 'audio', label: `Audio (${allMedia.filter((m) => m.kind === 'audio').length})`, icon: Headphones },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const selected = filterKind === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilterKind(id)}
                  className={`h-8 px-3 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    selected
                      ? 'media-shine-btn'
                      : 'bg-white/[0.1] hover:bg-white/[0.18] border border-white/25 text-sky-50 backdrop-blur-xl'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {label}
                </button>
              );
            })}
          </div>

          {/* VIDEOS GRID (Compact small thumbnails in a grid even on phone screens) */}
          {(filterKind === 'all' || filterKind === 'video') && videosList.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-sky-200" />
                  Videos
                </h2>
                <span className="text-[10px] text-sky-100/70">
                  {videosList.length} video{videosList.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                {videosList.map((item) => {
                  const thumb = getMediaThumbnailUrl(item);
                  const selected = item.id === activeItem.id;
                  const liked = isLikedItem(item);
                  return (
                    <article
                      key={item.id}
                      className={`group media-glass-card rounded-xl p-1.5 sm:p-2 space-y-1.5 transition-all duration-300 hover:-translate-y-0.5 ${
                        selected ? 'ring-1 ring-sky-200/80 shadow-[0_0_20px_rgba(125,211,252,0.28)]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectMedia(item, true)}
                        className="block w-full text-left cursor-pointer"
                      >
                        <div className="media-shine-frame rounded-lg p-[1px]">
                          <div className="media-shine-sweep relative aspect-video w-full rounded-[7px] overflow-hidden bg-slate-900">
                            <img
                              src={thumb}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-white/10" />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/25 backdrop-blur-md border border-white/60 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                                <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white fill-white ml-0.5" />
                              </span>
                            </div>
                            {item.duration && (
                              <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/75 backdrop-blur-sm border border-white/25 text-[8.5px] sm:text-[9.5px] font-semibold text-white tabular-nums leading-none">
                                {item.duration}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-start gap-1.5 px-0.5">
                        <img
                          src={STOCKMAN_AVATAR_URL}
                          alt=""
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover object-[50%_20%] border border-white/40 shrink-0 mt-0.5"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <button
                            type="button"
                            onClick={() => selectMedia(item, true)}
                            className="text-left text-[10.5px] sm:text-xs font-semibold text-white leading-tight line-clamp-2 hover:text-sky-200 cursor-pointer"
                          >
                            {item.title}
                          </button>
                          <div className="text-[9px] sm:text-[10px] text-sky-100/70 truncate">
                            {item.creatorName}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-white/15 px-0.5 text-[9.5px] sm:text-[10.5px] text-sky-100/80">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleLike(item)}
                            className={`flex items-center gap-0.5 cursor-pointer transition-colors ${
                              liked ? 'text-rose-200 font-semibold' : 'hover:text-white'
                            }`}
                          >
                            <Heart className={`w-3 h-3 ${liked ? 'fill-current' : ''}`} />
                            <span className="tabular-nums">{formatCompactCount(item.likesCount)}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              selectMedia(item, false);
                              setTimeout(() => commentsInputRef.current?.focus(), 200);
                            }}
                            className="flex items-center gap-0.5 hover:text-white cursor-pointer"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span className="tabular-nums">{item.commentsCount}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShare(item)}
                            className="flex items-center gap-0.5 hover:text-white cursor-pointer"
                          >
                            <Share2 className="w-3 h-3" />
                            <span className="tabular-nums">{formatCompactCount(item.sharesCount)}</span>
                          </button>
                        </div>
                        {isAdmin && item.source === 'firestore' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteMediaItem(item)}
                            className="text-rose-200/80 hover:text-rose-200 cursor-pointer"
                            title="Delete video"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* REELS SHELF (Compact vertical 9:16 grid even on phone screens) */}
          {(filterKind === 'all' || filterKind === 'reel') && reelsList.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-sky-200" />
                  Reels
                </h2>
                <span className="text-[10px] text-sky-100/70">
                  {reelsList.length} short{reelsList.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5">
                {reelsList.map((item) => {
                  const thumb = getMediaThumbnailUrl(item);
                  const selected = item.id === activeItem.id;
                  const liked = isLikedItem(item);
                  return (
                    <article
                      key={item.id}
                      className={`group relative rounded-xl transition-all duration-300 hover:-translate-y-0.5 ${
                        selected ? 'ring-1 ring-sky-200/80 shadow-[0_0_20px_rgba(125,211,252,0.3)]' : ''
                      }`}
                    >
                      <div className="media-shine-frame rounded-xl p-[1px]">
                        <div className="media-shine-sweep relative aspect-[9/16] rounded-[11px] overflow-hidden bg-slate-900">
                          <button
                            type="button"
                            onClick={() => selectMedia(item, true)}
                            className="absolute inset-0 w-full h-full cursor-pointer"
                          >
                            <img
                              src={thumb}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/15 to-white/10" />
                          </button>

                          {item.duration && (
                            <span className="pointer-events-none absolute top-1.5 right-1.5 px-1 py-0.5 rounded bg-black/60 backdrop-blur-sm border border-white/25 text-[8.5px] font-semibold text-white tabular-nums leading-none">
                              {item.duration}
                            </span>
                          )}

                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/25 backdrop-blur-md border border-white/60 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                              <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white fill-white ml-0.5" />
                            </span>
                          </div>

                          <div className="absolute bottom-0 left-0 right-0 p-1.5 sm:p-2 space-y-1">
                            <button
                              type="button"
                              onClick={() => selectMedia(item, true)}
                              className="text-left text-[9.5px] sm:text-[11px] font-semibold text-white leading-tight line-clamp-2 drop-shadow cursor-pointer"
                            >
                              {item.title}
                            </button>
                            <div className="flex items-center justify-between text-[8.5px] sm:text-[9.5px] text-sky-100/90">
                              <button
                                type="button"
                                onClick={() => handleToggleLike(item)}
                                className={`flex items-center gap-0.5 cursor-pointer ${
                                  liked ? 'text-rose-200 font-semibold' : 'hover:text-white'
                                }`}
                              >
                                <Heart className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${liked ? 'fill-current' : ''}`} />
                                <span className="tabular-nums">{formatCompactCount(item.likesCount)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  selectMedia(item, false);
                                  setTimeout(() => commentsInputRef.current?.focus(), 200);
                                }}
                                className="flex items-center gap-0.5 hover:text-white cursor-pointer"
                              >
                                <MessageCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                <span className="tabular-nums">{item.commentsCount}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleShare(item)}
                                className="flex items-center gap-0.5 hover:text-white cursor-pointer"
                              >
                                <Share2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* PHOTOS GRID (Compact 2-column grid even on phone screens) */}
          {(filterKind === 'all' || filterKind === 'photo') && photosList.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-sky-200" />
                  Photos
                </h2>
                <span className="text-[10px] text-sky-100/70">
                  {photosList.length} photo{photosList.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                {photosList.map((item) => {
                  const thumb = getMediaThumbnailUrl(item);
                  const selected = item.id === activeItem.id;
                  const liked = isLikedItem(item);
                  return (
                    <article
                      key={item.id}
                      className={`group media-glass-card rounded-xl p-1.5 sm:p-2 space-y-1.5 transition-all duration-300 hover:-translate-y-0.5 ${
                        selected ? 'ring-1 ring-sky-200/80 shadow-[0_0_20px_rgba(125,211,252,0.28)]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectMedia(item, false)}
                        className="block w-full text-left cursor-pointer"
                      >
                        <div className="media-shine-frame rounded-lg p-[1px]">
                          <div className="media-shine-sweep relative aspect-[4/3] w-full rounded-[7px] overflow-hidden bg-slate-900">
                            <img
                              src={thumb}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/10" />
                          </div>
                        </div>
                      </button>

                      <div className="px-0.5 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => selectMedia(item, false)}
                          className="text-left text-[10.5px] sm:text-xs font-semibold text-white line-clamp-1 hover:text-sky-200 cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <div className="text-[9px] sm:text-[10px] text-sky-100/70 truncate">
                          {item.creatorName}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-white/15 px-0.5 text-[9.5px] sm:text-[10.5px] text-sky-100/80">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleLike(item)}
                            className={`flex items-center gap-0.5 cursor-pointer ${
                              liked ? 'text-rose-200 font-semibold' : 'hover:text-white'
                            }`}
                          >
                            <Heart className={`w-3 h-3 ${liked ? 'fill-current' : ''}`} />
                            <span className="tabular-nums">{formatCompactCount(item.likesCount)}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              selectMedia(item, false);
                              setTimeout(() => commentsInputRef.current?.focus(), 200);
                            }}
                            className="flex items-center gap-0.5 hover:text-white cursor-pointer"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span className="tabular-nums">{item.commentsCount}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShare(item)}
                            className="flex items-center gap-0.5 hover:text-white cursor-pointer"
                          >
                            <Share2 className="w-3 h-3" />
                            <span className="tabular-nums">{formatCompactCount(item.sharesCount)}</span>
                          </button>
                        </div>
                        {isAdmin && item.source === 'firestore' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteMediaItem(item)}
                            className="text-rose-200/80 hover:text-rose-200 cursor-pointer"
                            title="Delete photo"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* AUDIO GRID (Compact multi-column grid with glass-water cover cards) */}
          {(filterKind === 'all' || filterKind === 'audio') && audiosList.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                  <Headphones className="w-4 h-4 text-sky-200" />
                  Audio
                </h2>
                <span className="text-[10px] text-sky-100/70">
                  {audiosList.length} track{audiosList.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                {audiosList.map((item) => {
                  const thumb = getMediaThumbnailUrl(item);
                  const selected = item.id === activeItem.id;
                  const liked = isLikedItem(item);
                  return (
                    <article
                      key={item.id}
                      className={`group media-glass-card rounded-xl p-1.5 sm:p-2 space-y-1.5 transition-all duration-300 hover:-translate-y-0.5 ${
                        selected ? 'ring-1 ring-sky-200/80 shadow-[0_0_20px_rgba(125,211,252,0.28)]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectMedia(item, true)}
                        className="block w-full text-left cursor-pointer"
                      >
                        <div className="media-shine-frame rounded-lg p-[1px]">
                          <div className="media-shine-sweep relative aspect-square w-full rounded-[7px] overflow-hidden bg-slate-900">
                            <img
                              src={thumb}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-white/10" />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/25 backdrop-blur-md border border-white/60 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                                <Headphones className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                              </span>
                            </div>
                            {item.duration && (
                              <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/75 backdrop-blur-sm border border-white/25 text-[8.5px] sm:text-[9.5px] font-semibold text-white tabular-nums leading-none">
                                {item.duration}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      <div className="px-0.5 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => selectMedia(item, true)}
                          className="text-left text-[10.5px] sm:text-xs font-semibold text-white line-clamp-1 hover:text-sky-200 cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <div className="text-[9px] sm:text-[10px] text-sky-100/70 truncate">
                          {item.creatorName}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-white/15 px-0.5 text-[9.5px] sm:text-[10.5px] text-sky-100/80">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleLike(item)}
                            className={`flex items-center gap-0.5 cursor-pointer ${
                              liked ? 'text-rose-200 font-semibold' : 'hover:text-white'
                            }`}
                          >
                            <Heart className={`w-3 h-3 ${liked ? 'fill-current' : ''}`} />
                            <span className="tabular-nums">{formatCompactCount(item.likesCount)}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              selectMedia(item, false);
                              setTimeout(() => commentsInputRef.current?.focus(), 200);
                            }}
                            className="flex items-center gap-0.5 hover:text-white cursor-pointer"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span className="tabular-nums">{item.commentsCount}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShare(item)}
                            className="flex items-center gap-0.5 hover:text-white cursor-pointer"
                          >
                            <Share2 className="w-3 h-3" />
                            <span className="tabular-nums">{formatCompactCount(item.sharesCount)}</span>
                          </button>
                        </div>
                        {isAdmin && item.source !== 'sample' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteMediaItem(item)}
                            className="text-rose-200/80 hover:text-rose-200 cursor-pointer"
                            title="Delete audio"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {filteredMedia.length === 0 && (
            <div className="media-glass-card rounded-2xl p-10 text-center space-y-2">
              <Search className="w-7 h-7 mx-auto text-sky-200/80" />
              <p className="text-sm font-semibold text-white">No matching media found</p>
              <p className="text-xs text-sky-100/70">Try clearing your search or choosing another filter.</p>
            </div>
          )}
        </div>
      </div>

      {/* ADMIN-ONLY ADD MEDIA MODAL (Portaled to document.body above floating windows) */}
      {isAdmin && addModalOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddModalOpen(false);
          }}
        >
          <div className="media-shine-frame rounded-3xl p-[1px] w-full max-w-lg max-h-[90vh] flex flex-col">
            <form
              onSubmit={handlePublishMedia}
              className="media-glass-modal rounded-[23px] p-5 space-y-4 overflow-y-auto"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Plus className="w-4 h-4 text-sky-200" />
                    Add Media (Admin Only)
                  </h3>
                  <p className="text-[11px] text-sky-100/70">
                    Publish a YouTube video, Reel, Photo, or Audio link for all readers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 flex items-center justify-center text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Media Type Picker */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'video', label: 'Video', icon: Video },
                    { id: 'reel', label: 'Reel', icon: Film },
                    { id: 'photo', label: 'Photo', icon: ImageIcon },
                    { id: 'audio', label: 'Audio', icon: Headphones },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setNewKind(id);
                      setAddError('');
                    }}
                    className={`h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      newKind === id
                        ? 'media-shine-btn'
                        : 'bg-white/[0.08] border border-white/20 text-sky-100 hover:bg-white/[0.15]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-sky-100 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={180}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., Sunday Reflection by Bro. René Stockman"
                    className="w-full h-10 px-3 rounded-xl bg-white/[0.1] border border-white/25 text-xs text-white placeholder:text-sky-100/50 outline-none focus:border-sky-200/70"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-semibold text-sky-100">
                      {newKind === 'photo'
                        ? 'Photo URL or Upload'
                        : newKind === 'audio'
                          ? 'Direct Audio URL (or use Admin Upload for MP3/WAV/M4A)'
                          : 'YouTube Link or Direct Video URL'}
                    </label>
                    <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-200 hover:text-white cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingPhoto ? 'Uploading...' : newKind === 'photo' ? 'Upload Photo' : newKind === 'audio' ? 'Upload Cover' : 'Upload Thumbnail'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleUploadPhoto}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    required
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder={
                      newKind === 'photo'
                        ? 'https://... or click Upload Photo'
                        : newKind === 'audio'
                          ? 'https://.../audio.mp3'
                          : 'https://www.youtube.com/watch?v=... or https://youtu.be/...'
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white/[0.1] border border-white/25 text-xs text-white placeholder:text-sky-100/50 outline-none focus:border-sky-200/70"
                  />
                </div>

                {previewThumb && (
                  <div className="media-shine-frame rounded-xl p-[1px]">
                    <div className="aspect-video rounded-[11px] overflow-hidden bg-black/50">
                      <img
                        src={previewThumb}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-sky-100 mb-1">
                      Category
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-slate-900/90 border border-white/25 text-xs text-white outline-none focus:border-sky-200/70"
                    >
                      {getMediaCategoryOptions().map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-sky-100 mb-1">
                      Creator / Channel
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={newCreator}
                      onChange={(e) => setNewCreator(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-white/[0.1] border border-white/25 text-xs text-white outline-none focus:border-sky-200/70"
                    />
                  </div>
                </div>

                {newKind !== 'photo' && (
                  <div>
                    <label className="block text-[11px] font-semibold text-sky-100 mb-1">
                      Duration (optional, e.g. 05:30)
                    </label>
                    <input
                      type="text"
                      maxLength={20}
                      value={newDuration}
                      onChange={(e) => setNewDuration(e.target.value)}
                      placeholder="05:30"
                      className="w-full h-10 px-3 rounded-xl bg-white/[0.1] border border-white/25 text-xs text-white placeholder:text-sky-100/50 outline-none focus:border-sky-200/70"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-sky-100 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={3000}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Share a short reflection or context for this video, reel, or photo..."
                    className="w-full p-3 rounded-xl bg-white/[0.1] border border-white/25 text-xs text-white placeholder:text-sky-100/50 outline-none focus:border-sky-200/70"
                  />
                </div>
              </div>

              {addError && (
                <div className="rounded-xl bg-rose-500/20 border border-rose-300/40 px-3 py-2 text-xs text-rose-100">
                  {addError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="h-10 px-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-xs font-semibold text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNew || uploadingPhoto}
                  className="media-shine-btn h-10 px-5 rounded-full text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {savingNew ? 'Publishing...' : 'Publish to Media'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
};
