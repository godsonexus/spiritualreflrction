import {
  BibleVersionId,
  ClockStyleId,
  FontFamilyChoice,
  GalleryItem,
} from '../types/calender';

export const FONT_FAMILY_OPTIONS: Array<{
  id: FontFamilyChoice;
  label: string;
  preview: string;
  cssFamily: string;
}> = [
  {
    id: 'jakarta',
    label: 'Plus Jakarta Sans',
    preview: 'Clean Contemporary Sans',
    cssFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  {
    id: 'eb_garamond',
    label: 'EB Garamond',
    preview: 'Classic Liturgical Serif',
    cssFamily: "'EB Garamond', Georgia, serif",
  },
  {
    id: 'cormorant',
    label: 'Cormorant Garamond',
    preview: 'Refined Editorial Display',
    cssFamily: "'Cormorant Garamond', Georgia, serif",
  },
  {
    id: 'cardo',
    label: 'Cardo',
    preview: 'Scholarly Psalm Typeface',
    cssFamily: "'Cardo', Georgia, serif",
  },
  {
    id: 'cinzel',
    label: 'Cinzel',
    preview: 'Roman Monumental Capitals',
    cssFamily: "'Cinzel', Georgia, serif",
  },
];

export const CLOCK_STYLE_OPTIONS: Array<{
  id: ClockStyleId;
  label: string;
  subtitle: string;
  dialBg: string;
  bezelBg: string;
  handColor: string;
  tickColor: string;
}> = [
  {
    id: 'cathedral',
    label: 'Cathedral Midnight',
    subtitle: 'Deep navy sapphire face with champagne gold hands',
    dialBg: 'rgba(7, 11, 24, 0.92)',
    bezelBg: 'linear-gradient(145deg, rgba(255,255,255,0.22) 0%, rgba(15,23,42,0.45) 50%, rgba(var(--accent-rgb), 0.25) 100%)',
    handColor: '#f8fafc',
    tickColor: 'rgba(226,232,240,0.4)',
  },
  {
    id: 'ivory',
    label: 'Roman Ivory',
    subtitle: 'Warm alabaster porcelain dial with antique bronze markings',
    dialBg: '#f6efe2',
    bezelBg: 'linear-gradient(145deg, rgba(255,255,255,0.85) 0%, rgba(212,175,112,0.45) 100%)',
    handColor: '#1e293b',
    tickColor: 'rgba(51,65,85,0.45)',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Chrono',
    subtitle: 'Matte black horology dial with crisp silver indices',
    dialBg: '#09090b',
    bezelBg: 'linear-gradient(145deg, rgba(148,163,184,0.35) 0%, rgba(9,9,11,0.85) 100%)',
    handColor: '#e2e8f0',
    tickColor: 'rgba(148,163,184,0.45)',
  },
  {
    id: 'gold',
    label: 'Basilica Gold',
    subtitle: 'Warm amber-lit sanctuary dial with gilded numerals',
    dialBg: '#231709',
    bezelBg: 'linear-gradient(145deg, rgba(245,208,138,0.55) 0%, rgba(120,76,20,0.65) 100%)',
    handColor: '#fef3c7',
    tickColor: 'rgba(253,230,138,0.48)',
  },
];

export const BIBLE_VERSION_OPTIONS: Array<{
  id: BibleVersionId;
  name: string;
  shortName: string;
  description: string;
}> = [
  {
    id: 'drb',
    name: 'Douay-Rheims Catholic Bible (Challoner)',
    shortName: 'Douay-Rheims',
    description: 'Traditional English Catholic canon translated from the Latin Vulgate.',
  },
  {
    id: 'rsvce',
    name: 'RSV Catholic Edition Style (Modern English)',
    shortName: 'RSV-CE Style',
    description: 'Clear contemporary Catholic prose preserving formal cadence.',
  },
  {
    id: 'nabre',
    name: 'New American Catholic Reading Style',
    shortName: 'NABRE Style',
    description: 'Accessible modern liturgical English for daily reading.',
  },
  {
    id: 'jb',
    name: 'Jerusalem Catholic Study Style',
    shortName: 'Jerusalem Style',
    description: 'Literary contemporary rendering inspired by the Jerusalem tradition.',
  },
  {
    id: 'vulgate',
    name: 'Nova Vulgata / Latin Vulgate',
    shortName: 'Latin Vulgate',
    description: 'Sacred Latin tradition of the Roman Rite.',
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal_rome_sanctuary',
    title: 'Roman Candlelit Sanctuary',
    caption: 'Quiet sanctuary light evoking evening prayer in Rome.',
    category: 'Rome Heritage',
    imageUrl: '/src/assets/images/rome_sanctuary_backdrop_1796991447729.jpg',
    published: true,
    source: 'builtin',
  },
  {
    id: 'gal_rome_cloister',
    title: 'Cloister Arches at Twilight',
    caption: 'Monastic stone arches inviting stillness, recollection, and fraternal charity.',
    category: 'Rome Heritage',
    imageUrl: '/src/assets/images/rome_cloister_twilight_1796991448478.jpg',
    published: true,
    source: 'builtin',
  },
  {
    id: 'gal_jesus_shepherd',
    title: 'Christ the Good Shepherd',
    caption: 'Luminous sacred meditation on Christ guiding His flock in mercy.',
    category: 'Sacred Art',
    imageUrl: '/src/assets/images/jesus_sacred_backdrop_1796993247718.jpg',
    published: true,
    source: 'builtin',
  },
  {
    id: 'gal_mary_immaculate',
    title: 'Virgin Mary, Mother of Mercy',
    caption: 'Devotional image honoring Our Lady, Queen of the Most Holy Rosary.',
    category: 'Marian Art',
    imageUrl: '/src/assets/images/mary_immaculate_backdrop_1796993248117.jpg',
    published: true,
    source: 'builtin',
  },
  {
    id: 'gal_marian_icon',
    title: 'Marian Icon Medallion',
    caption: 'Classical devotional iconography of Mary and the Christ Child.',
    category: 'Marian Art',
    imageUrl: '/src/assets/images/marian_icon_art_1796991451622.jpg',
    published: true,
    source: 'builtin',
  },
  {
    id: 'gal_sacred_heart',
    title: 'Sacred Heart of Jesus',
    caption: 'A visual witness to "Deus Caritas Est" — God is Love.',
    category: 'Sacred Art',
    imageUrl: '/src/assets/images/sacred_heart_art_1796991449988.jpg',
    published: true,
    source: 'builtin',
  },
];
