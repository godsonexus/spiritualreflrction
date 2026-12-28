import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Headphones,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  MediaItem,
  MediaKind,
  STOCKMAN_AVATAR_URL,
  extractYouTubeId,
  getMediaCategoryOptions,
  getMediaThumbnailUrl,
  isDirectAudioUrl,
  isDirectVideoUrl,
  isSafeMediaHref,
} from '../data/mediaData';

export interface SaveMediaInput {
  id?: string;
  kind: MediaKind;
  title: string;
  description: string;
  category: string;
  creatorName: string;
  mediaUrl: string;
  thumbnailUrl: string;
  duration: string;
  published: boolean;
}

interface AdminMediaManagerProps {
  firebaseUser: User | null;
  isFirebaseAdmin: boolean;
  adminToken: string | null;
  mediaItems: MediaItem[];
  onSaveMediaItem: (item: SaveMediaInput) => Promise<void>;
  onDeleteMediaItem: (item: MediaItem) => Promise<void>;
  onOpenMediaWindow: () => void;
}

const ACCEPT_BY_KIND: Record<MediaKind, string> = {
  video: 'video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.ogg,.mov,.m4v',
  reel: 'video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.ogg,.mov,.m4v',
  photo: 'image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif',
  audio: 'audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/aac,audio/flac,audio/webm,.mp3,.m4a,.wav,.ogg,.aac,.flac',
};

const HINT_BY_KIND: Record<MediaKind, string> = {
  video: 'MP4, WebM, MOV, or OGG (up to 80 MB) — or paste a YouTube / direct video URL.',
  reel: 'Vertical 9:16 MP4, WebM, MOV, or OGG (up to 80 MB) — or paste a Shorts / YouTube URL.',
  photo: 'PNG, JPG, WebP, or GIF (up to 12 MB) — or paste an image URL.',
  audio: 'MP3, M4A, WAV, OGG, AAC, or FLAC (up to 50 MB) — or paste a direct audio URL.',
};

const KIND_META: Record<
  MediaKind,
  { label: string; plural: string; icon: React.ComponentType<{ className?: string }> }
> = {
  video: { label: 'Video', plural: 'Videos', icon: Video },
  reel: { label: 'Reel', plural: 'Reels', icon: Film },
  photo: { label: 'Picture', plural: 'Pictures', icon: ImageIcon },
  audio: { label: 'Audio', plural: 'Audio', icon: Headphones },
};

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const total = Math.round(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function detectFileDuration(file: File, kind: MediaKind): Promise<string> {
  if (kind === 'photo') return Promise.resolve('');
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const el = document.createElement(kind === 'audio' ? 'audio' : 'video');
    el.preload = 'metadata';
    const cleanup = () => {
      URL.revokeObjectURL(objectUrl);
    };
    const timer = window.setTimeout(() => {
      cleanup();
      resolve('');
    }, 3500);
    el.onloadedmetadata = () => {
      window.clearTimeout(timer);
      const formatted = formatDuration(el.duration);
      cleanup();
      resolve(formatted);
    };
    el.onerror = () => {
      window.clearTimeout(timer);
      cleanup();
      resolve('');
    };
    el.src = objectUrl;
  });
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

async function uploadMediaBinary(
  file: File,
  kind: MediaKind,
  opts: {
    adminToken: string | null;
    firebaseUser: User | null;
    onProgress: (pct: number) => void;
  },
): Promise<{ url: string; size: number; mimeType: string }> {
  const fbIdToken = opts.firebaseUser ? await opts.firebaseUser.getIdToken().catch(() => null) : null;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/media/upload', true);
    xhr.setRequestHeader('X-Media-Kind', kind);
    xhr.setRequestHeader('X-Media-Filename', encodeURIComponent(file.name));
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    if (opts.adminToken) {
      xhr.setRequestHeader('Authorization', `Bearer ${opts.adminToken}`);
    }
    if (fbIdToken) {
      xhr.setRequestHeader('X-Firebase-Id-Token', fbIdToken);
    }

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && evt.total > 0) {
        opts.onProgress(Math.min(100, Math.round((evt.loaded / evt.total) * 100)));
      }
    };

    xhr.onload = () => {
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(xhr.responseText || '{}') as Record<string, unknown>;
      } catch {
        data = {};
      }
      if (xhr.status >= 200 && xhr.status < 300 && typeof data.url === 'string') {
        resolve({
          url: data.url,
          size: Number(data.size || file.size),
          mimeType: String(data.mimeType || file.type || ''),
        });
      } else {
        reject(new Error(typeof data.error === 'string' ? data.error : `Upload failed (HTTP ${xhr.status}).`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading media file.'));
    xhr.send(file);
  });
}

export const AdminMediaManager: React.FC<AdminMediaManagerProps> = ({
  firebaseUser,
  isFirebaseAdmin,
  adminToken,
  mediaItems,
  onSaveMediaItem,
  onDeleteMediaItem,
  onOpenMediaWindow,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kind, setKind] = useState<MediaKind>('video');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Talks & Interviews');
  const [creatorName, setCreatorName] = useState('Bro. René Stockman');
  const [description, setDescription] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [duration, setDuration] = useState('');
  const [published, setPublished] = useState(true);

  const [dragActive, setDragActive] = useState(false);
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedInfo, setUploadedInfo] = useState('');
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [listFilter, setListFilter] = useState<'all' | MediaKind>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);

  const resetForm = (nextKind?: MediaKind) => {
    setEditingId(null);
    if (nextKind) setKind(nextKind);
    setTitle('');
    setDescription('');
    setMediaUrl('');
    setThumbnailUrl('');
    setDuration('');
    setPublished(true);
    setUploadedInfo('');
    setUploadProgress(0);
    setErrorMsg('');
  };

  const handleFileUpload = async (file: File | null | undefined, target: 'main' | 'thumb') => {
    if (!file) return;
    setErrorMsg('');
    setFeedback('');

    if (target === 'main') {
      setUploadingMain(true);
      setUploadProgress(0);
      setUploadedInfo('');
      try {
        const [detectedDur, result] = await Promise.all([
          detectFileDuration(file, kind),
          uploadMediaBinary(file, kind, {
            adminToken,
            firebaseUser,
            onProgress: setUploadProgress,
          }),
        ]);
        setMediaUrl(result.url);
        if (kind === 'photo') {
          setThumbnailUrl(result.url);
        }
        if (detectedDur) {
          setDuration(detectedDur);
        }
        if (!title.trim()) {
          const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
          if (baseName) setTitle(baseName.slice(0, 120));
        }
        setUploadedInfo(`${file.name} (${formatFileSize(result.size)}) uploaded and ready to publish.`);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to upload file.');
      } finally {
        setUploadingMain(false);
      }
    } else {
      setUploadingThumb(true);
      try {
        const result = await uploadMediaBinary(file, 'photo', {
          adminToken,
          firebaseUser,
          onProgress: () => {},
        });
        setThumbnailUrl(result.url);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to upload thumbnail image.');
      } finally {
        setUploadingThumb(false);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFileUpload(file, 'main');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFeedback('');

    const cleanTitle = title.trim();
    const cleanUrl = mediaUrl.trim();
    if (!cleanTitle || !cleanUrl) {
      setErrorMsg(`Please enter a title and upload a ${KIND_META[kind].label.toLowerCase()} file or paste a URL.`);
      return;
    }
    if (!isSafeMediaHref(cleanUrl)) {
      setErrorMsg('Please upload a file or enter a valid https:// link or YouTube URL.');
      return;
    }

    const ytId = extractYouTubeId(cleanUrl);
    const cleanThumb =
      thumbnailUrl.trim() ||
      (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : kind === 'photo' ? cleanUrl : '');

    if (cleanThumb && !isSafeMediaHref(cleanThumb)) {
      setErrorMsg('Cover / thumbnail must be an uploaded image or valid https:// link.');
      return;
    }

    if (!adminToken && !(isFirebaseAdmin && firebaseUser?.emailVerified)) {
      setErrorMsg('Sign in with your administrator Google account or unlock the Vault to publish media.');
      return;
    }

    setSaving(true);
    try {
      await onSaveMediaItem({
        id: editingId || undefined,
        kind,
        title: cleanTitle,
        description: description.trim(),
        category: category.trim() || 'Spiritual Reflections',
        creatorName: creatorName.trim() || 'Bro. René Stockman',
        mediaUrl: cleanUrl,
        thumbnailUrl: cleanThumb,
        duration: kind === 'photo' ? '' : duration.trim(),
        published,
      });
      setFeedback(
        editingId
          ? `${KIND_META[kind].label} "${cleanTitle}" updated.`
          : `${KIND_META[kind].label} "${cleanTitle}" uploaded & published to Media!`,
      );
      resetForm();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save media item.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: MediaItem) => {
    setEditingId(item.id);
    setKind(item.kind);
    setTitle(item.title);
    setCategory(item.category || 'Spiritual Reflections');
    setCreatorName(item.creatorName || 'Bro. René Stockman');
    setDescription(item.description || '');
    setMediaUrl(item.mediaUrl || '');
    setThumbnailUrl(item.thumbnailUrl || '');
    setDuration(item.duration || '');
    setPublished(item.published !== false);
    setUploadedInfo('');
    setErrorMsg('');
    setFeedback('');
  };

  const handleTogglePublished = async (item: MediaItem) => {
    setErrorMsg('');
    try {
      await onSaveMediaItem({
        id: item.id,
        kind: item.kind,
        title: item.title,
        description: item.description,
        category: item.category,
        creatorName: item.creatorName,
        mediaUrl: item.mediaUrl,
        thumbnailUrl: item.thumbnailUrl || '',
        duration: item.duration || '',
        published: !item.published,
      });
      setFeedback(`"${item.title}" is now ${item.published ? 'a draft' : 'published'}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update visibility.');
    }
  };

  const handleDelete = async (item: MediaItem) => {
    setDeletingId(item.id);
    setErrorMsg('');
    try {
      await onDeleteMediaItem(item);
      if (editingId === item.id) resetForm();
      setFeedback(`"${item.title}" deleted.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete media item.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredItems = useMemo(() => {
    if (listFilter === 'all') return mediaItems;
    return mediaItems.filter((item) => item.kind === listFilter);
  }, [mediaItems, listFilter]);

  const counts = useMemo(
    () => ({
      all: mediaItems.length,
      video: mediaItems.filter((m) => m.kind === 'video').length,
      reel: mediaItems.filter((m) => m.kind === 'reel').length,
      photo: mediaItems.filter((m) => m.kind === 'photo').length,
      audio: mediaItems.filter((m) => m.kind === 'audio').length,
    }),
    [mediaItems],
  );

  const previewYtId = extractYouTubeId(mediaUrl);
  const previewIsVideo = isDirectVideoUrl(mediaUrl);
  const previewIsAudio = isDirectAudioUrl(mediaUrl);
  const previewCover =
    thumbnailUrl.trim() ||
    (previewYtId
      ? `https://i.ytimg.com/vi/${previewYtId}/hqdefault.jpg`
      : kind === 'photo' && isSafeMediaHref(mediaUrl)
        ? mediaUrl
        : '');

  const ActiveIcon = KIND_META[kind].icon;

  return (
    <div className="space-y-5">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl theme-accent-surface p-4">
        <div className="space-y-0.5">
          <h4 className="text-xs sm:text-sm font-semibold accent-text flex items-center gap-2">
            <Upload className="w-4 h-4 shrink-0" />
            Upload Videos, Reels, Pictures &amp; Audio
          </h4>
          <p className="text-[11px] text-slate-600 dark:text-slate-300">
            Upload files directly from your phone or computer (or paste a YouTube / media URL). Published items appear immediately inside the Media window.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenMediaWindow}
          className="btn-theme-glass h-9 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <ExternalLink className="w-3.5 h-3.5" /> Open Media Window
        </button>
      </div>

      {/* Upload & Metadata Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-900/10 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 p-4 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-amber-100 flex items-center gap-1.5">
            <ActiveIcon className="w-4 h-4 accent-text" />
            {editingId ? `Edit ${KIND_META[kind].label}` : `New ${KIND_META[kind].label} Upload`}
          </h5>
          {editingId && (
            <button
              type="button"
              onClick={() => resetForm()}
              className="text-xs text-slate-500 hover:text-rose-400 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        {/* 4 Media Type Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(['video', 'reel', 'photo', 'audio'] as MediaKind[]).map((typeId) => {
            const meta = KIND_META[typeId];
            const Icon = meta.icon;
            const active = kind === typeId;
            return (
              <button
                key={typeId}
                type="button"
                onClick={() => {
                  setKind(typeId);
                  setErrorMsg('');
                  setUploadedInfo('');
                }}
                className={`h-11 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  active ? 'btn-theme-active' : 'btn-theme-glass'
                }`}
              >
                <Icon className="w-4 h-4" />
                {meta.label}
              </button>
            );
          })}
        </div>

        {/* Drag-and-Drop / Click File Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
            dragActive
              ? 'border-amber-400 bg-amber-500/10'
              : 'border-slate-900/15 dark:border-white/20 bg-slate-900/[0.03] dark:bg-white/[0.03]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT_BY_KIND[kind]}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              void handleFileUpload(file, 'main');
            }}
          />

          <div className="flex flex-col items-center gap-2.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
              {uploadingMain ? (
                <Loader2 className="w-5 h-5 accent-text animate-spin" />
              ) : (
                <ActiveIcon className="w-5 h-5 accent-text" />
              )}
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                {uploadingMain
                  ? `Uploading ${KIND_META[kind].label}... ${uploadProgress}%`
                  : `Drag & drop a ${KIND_META[kind].label.toLowerCase()} here, or browse`}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {HINT_BY_KIND[kind]}
              </p>
            </div>

            {uploadingMain && (
              <div className="w-full max-w-xs h-2 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-sky-400 transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}

            <button
              type="button"
              disabled={uploadingMain}
              onClick={() => fileInputRef.current?.click()}
              className="btn-theme-solid h-9 px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploadingMain ? 'Uploading...' : `Choose ${KIND_META[kind].label} File`}
            </button>

            {uploadedInfo && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {uploadedInfo}
              </p>
            )}
          </div>
        </div>

        {/* Live Preview */}
        {(previewCover || previewIsVideo || previewIsAudio) && (
          <div className="rounded-xl border border-slate-900/10 dark:border-white/15 bg-black/80 p-3 space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Live Preview
            </div>
            {kind === 'audio' && previewIsAudio ? (
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <img
                  src={previewCover || STOCKMAN_AVATAR_URL}
                  alt="Cover preview"
                  className="w-16 h-16 rounded-xl object-cover border border-white/20 shrink-0"
                />
                <audio
                  src={mediaUrl}
                  controls
                  controlsList="nodownload"
                  preload="metadata"
                  className="w-full"
                />
              </div>
            ) : (kind === 'video' || kind === 'reel') && previewIsVideo ? (
              <video
                src={mediaUrl}
                poster={previewCover || undefined}
                controls
                controlsList="nodownload"
                playsInline
                preload="metadata"
                className={`mx-auto rounded-lg bg-black ${
                  kind === 'reel' ? 'max-h-64 aspect-[9/16]' : 'w-full max-h-64 aspect-video'
                }`}
              />
            ) : previewCover ? (
              <img
                src={previewCover}
                alt="Media preview"
                className={`mx-auto rounded-lg object-cover ${
                  kind === 'reel' ? 'max-h-60 aspect-[9/16]' : 'max-h-52 w-full object-contain'
                }`}
              />
            ) : null}
          </div>
        )}

        {/* Direct URL + Cover / Thumbnail Upload */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">
              {kind === 'photo'
                ? 'Picture URL (auto-filled when uploaded)'
                : kind === 'audio'
                  ? 'Audio URL (auto-filled when uploaded)'
                  : 'YouTube or Video URL (auto-filled when uploaded)'}
            </label>
            <input
              type="text"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder={
                kind === 'photo'
                  ? 'https://... or upload above'
                  : kind === 'audio'
                    ? 'https://.../reflection.mp3 or upload above'
                    : 'https://youtube.com/watch?v=... or upload above'
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold">
                {kind === 'audio' ? 'Cover Artwork (optional)' : 'Thumbnail Image (optional)'}
              </label>
              <button
                type="button"
                disabled={uploadingThumb}
                onClick={() => thumbInputRef.current?.click()}
                className="text-[11px] font-semibold accent-text hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3 h-3" />
                {uploadingThumb ? 'Uploading...' : 'Upload Image'}
              </button>
              <input
                ref={thumbInputRef}
                type="file"
                accept={ACCEPT_BY_KIND.photo}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleFileUpload(file, 'thumb');
                }}
              />
            </div>
            <input
              type="text"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="Auto-generated or paste/upload an image"
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
          </div>
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Title</label>
            <input
              type="text"
              required
              maxLength={180}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`e.g., Sunday ${KIND_META[kind].label} — Bro. René Stockman`}
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            >
              {getMediaCategoryOptions().map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {kind === 'photo' ? 'Creator' : 'Duration (MM:SS)'}
            </label>
            {kind === 'photo' ? (
              <input
                type="text"
                maxLength={120}
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
              />
            ) : (
              <input
                type="text"
                maxLength={20}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="Auto or 04:20"
                className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs font-mono-tabular"
              />
            )}
          </div>
        </div>

        {kind !== 'photo' && (
          <div>
            <label className="block text-xs font-semibold mb-1">Creator / Channel</label>
            <input
              type="text"
              maxLength={120}
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold mb-1">Description / Reflection Notes</label>
          <textarea
            rows={3}
            maxLength={3000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write a short reflection, context, or message for viewers and listeners..."
            className="w-full p-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white dark:bg-slate-950/80 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="w-4 h-4 rounded accent-amber-500"
            />
            Publish immediately in Media window
          </label>

          <button
            type="submit"
            disabled={saving || uploadingMain || uploadingThumb}
            className="btn-theme-solid h-10 px-5 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {saving
              ? 'Publishing...'
              : editingId
                ? `Save ${KIND_META[kind].label} Changes`
                : `Publish ${KIND_META[kind].label}`}
          </button>
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-500 dark:text-rose-400 rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2">
            {errorMsg}
          </p>
        )}
        {feedback && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {feedback}
          </p>
        )}
      </form>

      {/* Uploaded Media Library */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-amber-100">
            Uploaded Media Library ({counts.all})
          </h5>
          <div className="flex flex-wrap gap-1">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'video', label: `Videos (${counts.video})` },
                { id: 'reel', label: `Reels (${counts.reel})` },
                { id: 'photo', label: `Pictures (${counts.photo})` },
                { id: 'audio', label: `Audio (${counts.audio})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setListFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  listFilter === f.id ? 'btn-theme-active' : 'btn-theme-glass'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-900/15 dark:border-white/15 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No uploaded {listFilter === 'all' ? 'media items' : KIND_META[listFilter].plural.toLowerCase()} yet. Use the upload form above to add your first item.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredItems.map((item) => {
              const meta = KIND_META[item.kind];
              const Icon = meta.icon;
              const thumb = getMediaThumbnailUrl(item);
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 p-3 flex items-start gap-3"
                >
                  <div className="relative w-20 h-16 rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-white/15">
                    <img
                      src={thumb}
                      alt={item.title}
                      className="w-full h-full object-cover object-top"
                    />
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] font-semibold text-white flex items-center gap-0.5">
                      <Icon className="w-2.5 h-2.5" />
                      {meta.label}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                          {item.title}
                        </p>
                        <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                          {item.category} · {item.creatorName}
                          {item.duration ? ` · ${item.duration}` : ''}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9.5px] font-semibold shrink-0 ${
                          item.published
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : 'bg-slate-500/20 text-slate-500 dark:text-slate-300'
                        }`}
                      >
                        {item.published ? 'Live' : 'Draft'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="btn-theme-glass h-7 px-2 rounded-lg text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleTogglePublished(item)}
                        className="btn-theme-glass h-7 px-2 rounded-lg text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        {item.published ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        {item.published ? 'Hide' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item)}
                        className="h-7 px-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-[10.5px] font-semibold text-rose-600 dark:text-rose-200 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
