import { AccentTheme, BackgroundThemeId, ColorThemeId } from '../types/calender';

export interface BackgroundThemePreset {
  id: Exclude<BackgroundThemeId, 'custom'>;
  name: string;
  subtitle: string;
  imageUrl: string;
}

export const BACKGROUND_THEMES: BackgroundThemePreset[] = [
  {
    id: 'jesus',
    name: 'Jesus Christ',
    subtitle: 'The Good Shepherd',
    imageUrl: '/src/assets/images/jesus_sacred_backdrop_1796993247718.jpg',
  },
  {
    id: 'mary',
    name: 'Virgin Mary',
    subtitle: 'Mother of Mercy',
    imageUrl: '/src/assets/images/mary_immaculate_backdrop_1796993248117.jpg',
  },
  {
    id: 'sanctuary',
    name: 'Rome Sanctuary',
    subtitle: 'Candlelit Basilica',
    imageUrl: '/src/assets/images/rome_sanctuary_backdrop_1796991447729.jpg',
  },
  {
    id: 'cloister',
    name: 'Cloister Twilight',
    subtitle: 'Roman Arches',
    imageUrl: '/src/assets/images/rome_cloister_twilight_1796991448478.jpg',
  },
  {
    id: 'minimal',
    name: 'Midnight Glass',
    subtitle: 'Pure Ambient',
    imageUrl: '',
  },
];

export interface ColorPaletteOption {
  id: Exclude<AccentTheme, 'custom'>;
  label: string;
  hex: string;
}

export const COLOR_PALETTES: ColorPaletteOption[] = [
  { id: 'champagne', label: 'Champagne', hex: '#e5c17a' },
  { id: 'silver', label: 'Silver', hex: '#cbd5e1' },
  { id: 'crimson', label: 'Crimson', hex: '#ef6c79' },
  { id: 'emerald', label: 'Emerald', hex: '#6ed4a8' },
  { id: 'violet', label: 'Violet', hex: '#b89ff5' },
  { id: 'azure', label: 'Marian Blue', hex: '#7eb6ff' },
  { id: 'rose', label: 'Gaudete Rose', hex: '#f4a0b8' },
];

export interface ColorThemePreset {
  id: Exclude<ColorThemeId, 'custom'>;
  label: string;
  subtitle: string;
  mode: 'dark' | 'light';
  accentColor: Exclude<AccentTheme, 'custom'>;
  canvasHex: string;
  surfaceHex: string;
  accentHex: string;
}

export const COLOR_THEME_PRESETS: ColorThemePreset[] = [
  {
    id: 'midnight',
    label: 'Midnight Dark',
    subtitle: 'Deep Navy & Gold',
    mode: 'dark',
    accentColor: 'champagne',
    canvasHex: '#050811',
    surfaceHex: '#101628',
    accentHex: '#e5c17a',
  },
  {
    id: 'sanctuary_light',
    label: 'Sanctuary Light',
    subtitle: 'Alabaster & Gold',
    mode: 'light',
    accentColor: 'champagne',
    canvasHex: '#f8fafc',
    surfaceHex: '#ffffff',
    accentHex: '#d4a24c',
  },
  {
    id: 'marian_blue',
    label: 'Marian Sapphire',
    subtitle: 'Royal Blue Glass',
    mode: 'dark',
    accentColor: 'azure',
    canvasHex: '#06132b',
    surfaceHex: '#0e2247',
    accentHex: '#7eb6ff',
  },
  {
    id: 'sacred_crimson',
    label: 'Sacred Crimson',
    subtitle: 'Velvet Burgundy',
    mode: 'dark',
    accentColor: 'crimson',
    canvasHex: '#19060d',
    surfaceHex: '#2f101c',
    accentHex: '#ef6c79',
  },
  {
    id: 'cloister_emerald',
    label: 'Cloister Emerald',
    subtitle: 'Deep Forest Jade',
    mode: 'dark',
    accentColor: 'emerald',
    canvasHex: '#051711',
    surfaceHex: '#0c2b21',
    accentHex: '#6ed4a8',
  },
  {
    id: 'advent_violet',
    label: 'Advent Violet',
    subtitle: 'Liturgical Amethyst',
    mode: 'dark',
    accentColor: 'violet',
    canvasHex: '#120822',
    surfaceHex: '#23133d',
    accentHex: '#b89ff5',
  },
  {
    id: 'parchment',
    label: 'Roman Parchment',
    subtitle: 'Warm Ivory Vellum',
    mode: 'light',
    accentColor: 'champagne',
    canvasHex: '#f6efe0',
    surfaceHex: '#fbf7ee',
    accentHex: '#c89b3c',
  },
  {
    id: 'gaudete_rose',
    label: 'Gaudete Rose',
    subtitle: 'Soft Rose Pearl',
    mode: 'light',
    accentColor: 'rose',
    canvasHex: '#fdf2f6',
    surfaceHex: '#fff9fb',
    accentHex: '#e47c9b',
  },
];

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return [229, 193, 122];
  }
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  weightB: number,
): [number, number, number] {
  const w = Math.min(1, Math.max(0, weightB));
  return [
    Math.round(a[0] * (1 - w) + b[0] * w),
    Math.round(a[1] * (1 - w) + b[1] * w),
    Math.round(a[2] * (1 - w) + b[2] * w),
  ];
}

function rgba([r, g, b]: [number, number, number], alpha: number): string {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function hexToRgbTuple(hex: string): string {
  const [r, g, b] = parseHexRgb(hex);
  return `${r}, ${g}, ${b}`;
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function buildAccentCssVars(accentHex: string): Record<string, string> {
  const baseRgb = parseHexRgb(accentHex);
  const softRgb = mixRgb(baseRgb, [255, 253, 248], 0.34);
  const deepRgb = mixRgb(baseRgb, [15, 23, 42], 0.3);
  const deepLightRgb = mixRgb(baseRgb, [24, 24, 34], 0.42);
  const lum = relativeLuminance(baseRgb);
  // Dark slate ink on luminous golds/pastels; crisp alabaster ink on deep hues
  const onRgb = lum > 0.36 ? '15, 23, 42' : '255, 253, 248';

  return {
    '--accent-hex': accentHex,
    '--accent-rgb': `${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}`,
    '--accent-soft-rgb': `${softRgb[0]}, ${softRgb[1]}, ${softRgb[2]}`,
    '--accent-deep-rgb': `${deepRgb[0]}, ${deepRgb[1]}, ${deepRgb[2]}`,
    '--accent-ink-deep-rgb': `${deepLightRgb[0]}, ${deepLightRgb[1]}, ${deepLightRgb[2]}`,
    '--accent-on-rgb': onRgb,
  };
}

export function resolveAccentHex(
  accentColor: AccentTheme | undefined,
  customAccentHex?: string,
): string {
  if (accentColor === 'custom' && customAccentHex) {
    return customAccentHex;
  }
  const found = COLOR_PALETTES.find((p) => p.id === accentColor);
  return found ? found.hex : COLOR_PALETTES[0].hex;
}

export function buildThemeCssVars(
  colorTheme: ColorThemeId | undefined,
  mode: 'dark' | 'light',
  customThemeHex?: string,
): Record<string, string> {
  let canvasRgb: [number, number, number];
  let surfaceRgb: [number, number, number];

  if (colorTheme === 'custom' && customThemeHex) {
    const picked = parseHexRgb(customThemeHex);
    if (mode === 'dark') {
      canvasRgb = mixRgb([5, 8, 17], picked, 0.28);
      surfaceRgb = mixRgb([14, 20, 38], picked, 0.34);
    } else {
      canvasRgb = mixRgb([248, 250, 252], picked, 0.14);
      surfaceRgb = mixRgb([255, 255, 255], picked, 0.08);
    }
  } else {
    const preset =
      COLOR_THEME_PRESETS.find((p) => p.id === colorTheme) ||
      (mode === 'light' ? COLOR_THEME_PRESETS[1] : COLOR_THEME_PRESETS[0]);
    canvasRgb = parseHexRgb(preset.canvasHex);
    surfaceRgb = parseHexRgb(preset.surfaceHex);
  }

  const deepRgb = mixRgb(canvasRgb, [0, 0, 0], mode === 'dark' ? 0.35 : 0.02);

  if (mode === 'dark') {
    const btnTop = mixRgb(surfaceRgb, [255, 255, 255], 0.12);
    const btnBottom = mixRgb(canvasRgb, surfaceRgb, 0.45);
    const btnHoverTop = mixRgb(surfaceRgb, [255, 255, 255], 0.2);
    const btnHoverBottom = mixRgb(surfaceRgb, canvasRgb, 0.25);

    return {
      '--canvas-bg': `rgb(${canvasRgb[0]}, ${canvasRgb[1]}, ${canvasRgb[2]})`,
      '--scrim-from': rgba(canvasRgb, 0.72),
      '--scrim-via': rgba(surfaceRgb, 0.74),
      '--scrim-to': rgba(deepRgb, 0.88),
      '--surface-start': rgba(surfaceRgb, 0.78),
      '--surface-end': rgba(canvasRgb, 0.86),
      '--window-start': rgba(surfaceRgb, 0.93),
      '--window-end': rgba(deepRgb, 0.96),
      '--dock-start': rgba(mixRgb(surfaceRgb, [255, 255, 255], 0.08), 0.82),
      '--dock-end': rgba(canvasRgb, 0.9),
      '--btn-surface-start': rgba(btnTop, 0.62),
      '--btn-surface-end': rgba(btnBottom, 0.76),
      '--btn-hover-start': rgba(btnHoverTop, 0.74),
      '--btn-hover-end': rgba(btnHoverBottom, 0.84),
      '--btn-border': 'rgba(255, 255, 255, 0.15)',
      '--btn-inner-shine': 'rgba(255, 255, 255, 0.18)',
      '--btn-shadow': 'rgba(0, 0, 0, 0.5)',
    };
  }

  const btnTopLight = mixRgb(surfaceRgb, [255, 255, 255], 0.7);
  const btnBottomLight = mixRgb(canvasRgb, surfaceRgb, 0.28);
  const btnHoverTopLight = [255, 255, 255] as [number, number, number];
  const btnHoverBottomLight = mixRgb(canvasRgb, surfaceRgb, 0.52);

  return {
    '--canvas-bg': `rgb(${canvasRgb[0]}, ${canvasRgb[1]}, ${canvasRgb[2]})`,
    '--scrim-from': rgba(canvasRgb, 0.82),
    '--scrim-via': rgba(surfaceRgb, 0.74),
    '--scrim-to': rgba(canvasRgb, 0.9),
    '--surface-start': rgba(surfaceRgb, 0.9),
    '--surface-end': rgba(canvasRgb, 0.82),
    '--window-start': rgba(surfaceRgb, 0.96),
    '--window-end': rgba(canvasRgb, 0.94),
    '--dock-start': rgba(surfaceRgb, 0.94),
    '--dock-end': rgba(canvasRgb, 0.88),
    '--btn-surface-start': rgba(btnTopLight, 0.92),
    '--btn-surface-end': rgba(btnBottomLight, 0.82),
    '--btn-hover-start': rgba(btnHoverTopLight, 0.98),
    '--btn-hover-end': rgba(btnHoverBottomLight, 0.9),
    '--btn-border': 'rgba(15, 23, 42, 0.12)',
    '--btn-inner-shine': 'rgba(255, 255, 255, 0.94)',
    '--btn-shadow': 'rgba(15, 23, 42, 0.13)',
  };
}

export function resolveBackgroundImageUrl(
  themeId: BackgroundThemeId,
  customUrl?: string,
): string {
  const defaultBackdrop =
    (BACKGROUND_THEMES.find((t) => t.id === 'mary') || BACKGROUND_THEMES[0]).imageUrl;
  if (themeId === 'custom') {
    return customUrl || defaultBackdrop;
  }
  const found = BACKGROUND_THEMES.find((t) => t.id === themeId);
  return found ? found.imageUrl : defaultBackdrop;
}

export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 1600,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
