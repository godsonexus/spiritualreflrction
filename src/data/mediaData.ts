export type MediaKind = 'video' | 'reel' | 'photo' | 'audio';

export interface MediaComment {
  id: string;
  mediaId: string;
  ownerId: string;
  authorName: string;
  text: string;
  createdAt: string;
  updatedAt?: string;
}

export interface MediaItem {
  id: string;
  kind: MediaKind;
  title: string;
  description: string;
  category: string;
  creatorName: string;
  mediaUrl: string;
  thumbnailUrl?: string;
  duration?: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  published: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
  source?: 'firestore' | 'sample' | 'vault' | 'both';
}

export const STOCKMAN_AVATAR_URL =
  '/assets/aistudio/Screenshot_20261222_195628_Docs_Reader_-_Word_Office_02d2967e.png';

export function extractYouTubeId(rawUrl: string): string | null {
  const input = (rawUrl || '').trim();
  if (!input) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) return input;
  try {
    const parsed = new URL(input);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const v = parsed.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) =>
        ['embed', 'shorts', 'live', 'v'].includes(p.toLowerCase()),
      );
      if (markerIdx !== -1 && parts[markerIdx + 1]) {
        const id = parts[markerIdx + 1];
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

const UPLOADED_MEDIA_PATH_RE =
  /^\/api\/media-files\/[a-zA-Z0-9_-]+\.(mp4|webm|ogg|mov|mp3|m4a|wav|aac|flac|png|jpg|jpeg|webp|gif)$/i;

export function isDirectVideoUrl(rawUrl: string): boolean {
  const url = (rawUrl || '').trim();
  return (
    /^https?:\/\/.+\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) ||
    /^\/api\/media-files\/[a-zA-Z0-9_-]+\.(mp4|webm|ogg|mov)$/i.test(url)
  );
}

export function isDirectAudioUrl(rawUrl: string): boolean {
  const url = (rawUrl || '').trim();
  return (
    /^https?:\/\/.+\.(mp3|m4a|wav|ogg|aac|flac)(\?.*)?$/i.test(url) ||
    /^\/api\/media-files\/[a-zA-Z0-9_-]+\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(url)
  );
}

export function isSafeMediaHref(rawUrl: string): boolean {
  const url = (rawUrl || '').trim();
  if (!url) return false;
  if (extractYouTubeId(url)) return true;
  if (UPLOADED_MEDIA_PATH_RE.test(url)) return true;
  if (/^https?:\/\//i.test(url)) return true;
  if (/^\/assets\/[a-zA-Z0-9._\-/]+$/.test(url)) return true;
  if (/^\/src\/assets\/[a-zA-Z0-9._\-/]+$/.test(url)) return true;
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(url)) return true;
  return false;
}

export function getMediaThumbnailUrl(item: Pick<MediaItem, 'kind' | 'mediaUrl' | 'thumbnailUrl'>): string {
  if (item.thumbnailUrl && isSafeMediaHref(item.thumbnailUrl)) {
    return item.thumbnailUrl;
  }
  const ytId = extractYouTubeId(item.mediaUrl);
  if (ytId) {
    return `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
  }
  if (item.kind === 'photo' && isSafeMediaHref(item.mediaUrl)) {
    return item.mediaUrl;
  }
  return STOCKMAN_AVATAR_URL;
}

export function getYouTubeEmbedUrl(videoId: string, autoplay = false): string {
  const params = new URLSearchParams({
    rel: '0',
    playsinline: '1',
    fs: '1',
    iv_load_policy: '3',
    cc_load_policy: '0',
    enablejsapi: '1',
  });
  if (typeof window !== 'undefined' && window.location?.origin) {
    params.set('origin', window.location.origin);
    params.set('widget_referrer', window.location.href);
  }
  if (autoplay) params.set('autoplay', '1');
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function getMediaCategoryOptions(): string[] {
  return [
    'Talks & Interviews',
    'Spiritual Reflections',
    'Charism & Heritage',
    'Global Mission',
    'Bioethics & Dignity',
    'Community Moments',
  ];
}

// Verified embeddable YouTube videos featuring Bro. René Stockman, F.C. & the Brothers of Charity
export const SAMPLE_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'sample_vid_stockman_21c',
    kind: 'video',
    title: 'Religious Brothers in the 21st Century — Bro. René Stockman, F.C.',
    description:
      'Brother René Stockman reflects on the vocation, mission, and witness of Religious Brothers serving the Church and the most vulnerable in the modern world.',
    category: 'Talks & Interviews',
    creatorName: 'Bro. René Stockman · Xaverian Brothers',
    mediaUrl: 'https://www.youtube.com/watch?v=c4_pTfQJ5Pw',
    thumbnailUrl: 'https://i.ytimg.com/vi/c4_pTfQJ5Pw/hqdefault.jpg',
    duration: '12:40',
    likesCount: 48,
    commentsCount: 2,
    sharesCount: 14,
    published: true,
    createdAt: '2026-11-18T09:00:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_vid_stockman_famvin',
    kind: 'video',
    title: 'Interview with Bro. René Stockman — Superior General of the Brothers of Charity',
    description:
      'An intimate conversation with the famvin Press Office exploring the congregation’s worldwide mission, hospitality, and care for those on the margins.',
    category: 'Talks & Interviews',
    creatorName: 'Bro. René Stockman · famvin Press Office',
    mediaUrl: 'https://www.youtube.com/watch?v=POp-X-UN_vE',
    thumbnailUrl: 'https://i.ytimg.com/vi/POp-X-UN_vE/hqdefault.jpg',
    duration: '08:15',
    likesCount: 62,
    commentsCount: 1,
    sharesCount: 19,
    published: true,
    createdAt: '2026-11-05T10:30:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_vid_stockman_charism',
    kind: 'video',
    title: 'Transmission du Charisme : Br. René Stockman, BC',
    description:
      'How the founding charism of Venerable Fr. Peter Joseph Triest is lived and handed on faithfully to new generations of Brothers and lay collaborators.',
    category: 'Charism & Heritage',
    creatorName: 'Bro. René Stockman · Ozanam.tv',
    mediaUrl: 'https://www.youtube.com/watch?v=IM0r68chNd4',
    thumbnailUrl: 'https://i.ytimg.com/vi/IM0r68chNd4/hqdefault.jpg',
    duration: '09:52',
    likesCount: 39,
    commentsCount: 1,
    sharesCount: 11,
    published: true,
    createdAt: '2026-10-22T08:00:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_vid_stockman_vitadonum',
    kind: 'video',
    title: 'VitaDonum: Br. René Stockman on the Dignity of Human Life',
    description:
      'Brother René Stockman speaks clearly with EWTN Lage Landen about defending human dignity, compassionate palliative care, and Christian ethics.',
    category: 'Bioethics & Dignity',
    creatorName: 'Bro. René Stockman · EWTN Lage Landen',
    mediaUrl: 'https://www.youtube.com/watch?v=jPURTALqu5c',
    thumbnailUrl: 'https://i.ytimg.com/vi/jPURTALqu5c/hqdefault.jpg',
    duration: '24:10',
    likesCount: 74,
    commentsCount: 1,
    sharesCount: 27,
    published: true,
    createdAt: '2026-10-11T15:00:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_vid_rwanda',
    kind: 'video',
    title: 'Care for Children with PTSD in Rwanda — Brothers of Charity',
    description:
      'Inside the compassionate mental health and healing mission led by the Brothers of Charity supporting children and families in Rwanda.',
    category: 'Global Mission',
    creatorName: 'Brothers of Charity · Mission Archive',
    mediaUrl: 'https://www.youtube.com/watch?v=xIG2Hnv642o',
    thumbnailUrl: 'https://i.ytimg.com/vi/xIG2Hnv642o/hqdefault.jpg',
    duration: '06:34',
    likesCount: 55,
    commentsCount: 0,
    sharesCount: 16,
    published: true,
    createdAt: '2026-09-29T12:00:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_vid_india',
    kind: 'video',
    title: 'Brothers of Charity in India — Mission of Love & Service',
    description:
      'A moving look at the growing communities, schools, and pastoral apostolates of the Brothers of Charity across India.',
    category: 'Global Mission',
    creatorName: 'Brothers of Charity · Global Mission',
    mediaUrl: 'https://www.youtube.com/watch?v=XRFXCByThtw',
    thumbnailUrl: 'https://i.ytimg.com/vi/XRFXCByThtw/hqdefault.jpg',
    duration: '07:22',
    likesCount: 41,
    commentsCount: 0,
    sharesCount: 12,
    published: true,
    createdAt: '2026-09-14T11:00:00.000Z',
    source: 'sample',
  },
  // Reels (vertical 9:16 cards featuring Bro. René Stockman reflections)
  {
    id: 'sample_reel_prayer',
    kind: 'reel',
    title: 'The Meaning of Prayer — De zin van het gebed',
    description:
      'Short reflection by Brother René Stockman on discovering quiet intimacy with God in the rhythm of daily prayer.',
    category: 'Spiritual Reflections',
    creatorName: 'Bro. René Stockman',
    mediaUrl: 'https://www.youtube.com/watch?v=MpPgguXoDZ4',
    thumbnailUrl: 'https://i.ytimg.com/vi/MpPgguXoDZ4/hqdefault.jpg',
    duration: '02:18',
    likesCount: 83,
    commentsCount: 1,
    sharesCount: 22,
    published: true,
    createdAt: '2026-12-01T07:30:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_reel_vincent',
    kind: 'reel',
    title: 'Virtuous Life of St. Vincent de Paul — Novena Reflection',
    description:
      'Rev. Dr. René Stockman F.C. shares a concise meditation on humility, simplicity, and practical charity.',
    category: 'Spiritual Reflections',
    creatorName: 'Bro. René Stockman',
    mediaUrl: 'https://www.youtube.com/watch?v=cNbtdEG2LYI',
    thumbnailUrl: 'https://i.ytimg.com/vi/cNbtdEG2LYI/hqdefault.jpg',
    duration: '03:45',
    likesCount: 69,
    commentsCount: 0,
    sharesCount: 18,
    published: true,
    createdAt: '2026-11-26T08:15:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_reel_renewal',
    kind: 'reel',
    title: 'Renewal Process — Brothers of Charity',
    description:
      'A glimpse into the ongoing spiritual and pastoral renewal uniting Brothers of Charity communities worldwide.',
    category: 'Charism & Heritage',
    creatorName: 'Brothers of Charity · Renewed',
    mediaUrl: 'https://www.youtube.com/watch?v=XYqttnLWxqk',
    thumbnailUrl: 'https://i.ytimg.com/vi/XYqttnLWxqk/hqdefault.jpg',
    duration: '01:55',
    likesCount: 51,
    commentsCount: 0,
    sharesCount: 13,
    published: true,
    createdAt: '2026-11-19T16:40:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_reel_interview',
    kind: 'reel',
    title: 'Quick Dialogue — Broeder Stockman',
    description:
      'A brief personal message from Brother René Stockman on keeping charity rooted in compassion and presence.',
    category: 'Talks & Interviews',
    creatorName: 'Bro. René Stockman',
    mediaUrl: 'https://www.youtube.com/watch?v=3688uqs_QS0',
    thumbnailUrl: 'https://i.ytimg.com/vi/3688uqs_QS0/hqdefault.jpg',
    duration: '02:50',
    likesCount: 44,
    commentsCount: 0,
    sharesCount: 10,
    published: true,
    createdAt: '2026-11-12T13:20:00.000Z',
    source: 'sample',
  },
  // Photos (real portraits of Bro. René Stockman only)
  {
    id: 'sample_photo_stockman',
    kind: 'photo',
    title: 'Bro. René Stockman — Superior General',
    description:
      'Official portrait of Brother René Stockman, F.C., Superior General of the Brothers of Charity.',
    category: 'Community Moments',
    creatorName: 'Bro. René Stockman',
    mediaUrl: '/assets/aistudio/file_00000000f2c0821196067f7af15147be_35a5b66c.png',
    thumbnailUrl: '/assets/aistudio/file_00000000f2c0821196067f7af15147be_35a5b66c.png',
    likesCount: 104,
    commentsCount: 1,
    sharesCount: 31,
    published: true,
    createdAt: '2026-12-08T10:00:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_photo_stockman_portrait',
    kind: 'photo',
    title: 'Bro. René Stockman — Deus Caritas Est',
    description:
      'Brother René Stockman, F.C., carrying forward the founding charism of love and service across the global mission.',
    category: 'Charism & Heritage',
    creatorName: 'Bro. René Stockman',
    mediaUrl: '/assets/aistudio/rene-stockman_bf4e382e.jpeg',
    thumbnailUrl: '/assets/aistudio/rene-stockman_bf4e382e.jpeg',
    likesCount: 89,
    commentsCount: 0,
    sharesCount: 24,
    published: true,
    createdAt: '2026-12-04T09:00:00.000Z',
    source: 'sample',
  },
  {
    id: 'sample_photo_stockman_bw',
    kind: 'photo',
    title: 'Bro. René Stockman — Reflection & Prayer',
    description:
      'Monochrome close-up portrait of Brother René Stockman, F.C., reflecting on faith, human dignity, and compassionate care.',
    category: 'Spiritual Reflections',
    creatorName: 'Bro. René Stockman',
    mediaUrl: '/assets/aistudio/Screenshot_20261222_195628_Docs_Reader_-_Word_Office_02d2967e.png',
    thumbnailUrl: '/assets/aistudio/Screenshot_20261222_195628_Docs_Reader_-_Word_Office_02d2967e.png',
    likesCount: 77,
    commentsCount: 0,
    sharesCount: 21,
    published: true,
    createdAt: '2026-11-28T14:00:00.000Z',
    source: 'sample',
  },
];

export const INITIAL_SAMPLE_MEDIA_COMMENTS: Record<string, MediaComment[]> = {
  sample_vid_stockman_21c: [
    {
      id: 'scmt_1',
      mediaId: 'sample_vid_stockman_21c',
      ownerId: 'system_seed',
      authorName: 'Sr. Marie Claire',
      text: 'Thank you Brother René for this inspiring witness on the vocation of Religious Brothers today.',
      createdAt: '2026-11-19T10:12:00.000Z',
    },
    {
      id: 'scmt_2',
      mediaId: 'sample_vid_stockman_21c',
      ownerId: 'system_seed',
      authorName: 'Br. Jean-Luc',
      text: 'Deus Caritas Est! Truly uplifting for our entire community.',
      createdAt: '2026-11-20T14:25:00.000Z',
    },
  ],
  sample_vid_stockman_famvin: [
    {
      id: 'scmt_3',
      mediaId: 'sample_vid_stockman_famvin',
      ownerId: 'system_seed',
      authorName: 'Thomas K.',
      text: 'Such clarity on Christian hospitality and serving the most vulnerable with love.',
      createdAt: '2026-11-06T09:40:00.000Z',
    },
  ],
  sample_vid_stockman_charism: [
    {
      id: 'scmt_4',
      mediaId: 'sample_vid_stockman_charism',
      ownerId: 'system_seed',
      authorName: 'Beatrice V.',
      text: 'Fr. Triest’s spirit truly lives on through these reflections.',
      createdAt: '2026-10-23T17:15:00.000Z',
    },
  ],
  sample_vid_stockman_vitadonum: [
    {
      id: 'scmt_5',
      mediaId: 'sample_vid_stockman_vitadonum',
      ownerId: 'system_seed',
      authorName: 'Dr. Paul M.',
      text: 'A courageous and compassionate defense of the sacredness of every human life.',
      createdAt: '2026-10-12T12:05:00.000Z',
    },
  ],
  sample_reel_prayer: [
    {
      id: 'scmt_6',
      mediaId: 'sample_reel_prayer',
      ownerId: 'system_seed',
      authorName: 'Anna D.',
      text: 'A wonderful daily reminder to enter the silence of prayer.',
      createdAt: '2026-12-02T07:50:00.000Z',
    },
  ],
  sample_photo_stockman: [
    {
      id: 'scmt_7',
      mediaId: 'sample_photo_stockman',
      ownerId: 'system_seed',
      authorName: 'Br. Emmanuel',
      text: 'United in prayer with you, Brother René.',
      createdAt: '2026-12-09T08:10:00.000Z',
    },
  ],
};
