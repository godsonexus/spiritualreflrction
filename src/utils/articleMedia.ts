export type ArticleBlock =
  | { type: 'text'; text: string }
  | { type: 'image'; alt: string; src: string };

const IMAGE_TOKEN_REGEX = /!\[([^\]]*)\]\((https?:\/\/[^\s)]+|data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+)\)/gi;
const STANDALONE_IMAGE_REGEX = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+)\)$/;

const BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'LI',
  'BLOCKQUOTE',
  'TR',
  'SECTION',
  'ARTICLE',
  'HEADER',
  'FOOTER',
  'FIGCAPTION',
]);

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'META', 'LINK', 'NOSCRIPT', 'TITLE', 'HEAD']);

export function isSafeArticleImageUrl(raw: string): boolean {
  const url = (raw || '').trim();
  if (!url) return false;
  if (/^https?:\/\//i.test(url)) return true;
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(url)) return true;
  return false;
}

export function sanitizeAltText(raw: string): string {
  return (raw || '')
    .replace(/[\[\]()\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

export function formatImageToken(alt: string, src: string): string {
  const safeAlt = sanitizeAltText(alt) || 'Article image';
  return `![${safeAlt}](${src.trim()})`;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image failed to load.'));
    img.src = src;
  });
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to read image data.'));
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(blob);
  });
}

export async function compressArticleImage(
  source: File | Blob | string,
  maxWidth = 820,
  quality = 0.72,
): Promise<string> {
  const initialSrc =
    typeof source === 'string' ? source.trim() : await readBlobAsDataUrl(source);

  if (!isSafeArticleImageUrl(initialSrc)) {
    throw new Error('Unsupported image format.');
  }

  // If it's a compact data URL already (< 75 KB), keep it as-is to preserve crispness
  if (initialSrc.startsWith('data:image/') && initialSrc.length <= 75000) {
    return initialSrc;
  }

  try {
    const img = await loadImageElement(initialSrc);
    const naturalW = img.naturalWidth || img.width || 1;
    const naturalH = img.naturalHeight || img.height || 1;
    const scale = naturalW > maxWidth ? maxWidth / naturalW : 1;
    const targetW = Math.max(1, Math.round(naturalW * scale));
    const targetH = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable.');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let result = canvas.toDataURL('image/jpeg', quality);
    if (result.length > 140000) {
      result = canvas.toDataURL('image/jpeg', 0.56);
    }
    if (result.length > 180000) {
      const smallerCanvas = document.createElement('canvas');
      smallerCanvas.width = Math.max(1, Math.round(targetW * 0.7));
      smallerCanvas.height = Math.max(1, Math.round(targetH * 0.7));
      const sCtx = smallerCanvas.getContext('2d');
      if (sCtx) {
        sCtx.fillStyle = '#ffffff';
        sCtx.fillRect(0, 0, smallerCanvas.width, smallerCanvas.height);
        sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
        result = smallerCanvas.toDataURL('image/jpeg', 0.55);
      }
    }
    return result;
  } catch {
    // External https/http images may block canvas CORS export; keep the safe URL directly
    if (/^https?:\/\//i.test(initialSrc)) {
      return initialSrc;
    }
    if (initialSrc.startsWith('data:image/') && initialSrc.length <= 220000) {
      return initialSrc;
    }
    throw new Error('Could not compress pasted image.');
  }
}

export interface PastedDocumentResult {
  text: string;
  imageCount: number;
  skippedCount: number;
}

export async function extractPastedDocumentContent(
  clipboardData: DataTransfer,
): Promise<PastedDocumentResult | null> {
  const html = clipboardData.getData('text/html');
  const clipboardImageFiles: File[] = [];

  if (clipboardData.items && clipboardData.items.length > 0) {
    for (let i = 0; i < clipboardData.items.length; i += 1) {
      const item = clipboardData.items[i];
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) clipboardImageFiles.push(file);
      }
    }
  } else if (clipboardData.files && clipboardData.files.length > 0) {
    for (let i = 0; i < clipboardData.files.length; i += 1) {
      const file = clipboardData.files[i];
      if (file.type.startsWith('image/')) {
        clipboardImageFiles.push(file);
      }
    }
  }

  // Case 1: Pasted HTML document (Word, Google Docs, Docs Reader, webpages)
  if (html && /<img[\s>]/i.test(html)) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const parts: string[] = [];
    let currentText = '';
    let imageCount = 0;
    let skippedCount = 0;
    let fallbackFileIndex = 0;

    const flushText = () => {
      const cleaned = currentText
        .replace(/[ \t\u00a0]+/g, ' ')
        .replace(/\n[ \t]+/g, '\n')
        .trim();
      if (cleaned) {
        parts.push(cleaned);
      }
      currentText = '';
    };

    const walk = async (node: Node): Promise<void> => {
      if (node.nodeType === Node.TEXT_NODE) {
        currentText += node.textContent || '';
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;

      const el = node as Element;
      const tag = el.tagName.toUpperCase();
      if (SKIP_TAGS.has(tag)) return;

      if (tag === 'BR') {
        currentText += '\n';
        return;
      }

      if (tag === 'IMG') {
        flushText();
        const rawSrc = (el.getAttribute('src') || el.getAttribute('data-src') || '').trim();
        const alt = sanitizeAltText(el.getAttribute('alt') || el.getAttribute('title') || '');

        if (isSafeArticleImageUrl(rawSrc)) {
          try {
            const compressed = await compressArticleImage(rawSrc);
            parts.push(formatImageToken(alt, compressed));
            imageCount += 1;
            return;
          } catch {
            skippedCount += 1;
            return;
          }
        }

        // If Word/Docs put a file:/// local image URI alongside a clipboard image blob, use the blob
        if (fallbackFileIndex < clipboardImageFiles.length) {
          try {
            const file = clipboardImageFiles[fallbackFileIndex++];
            const compressed = await compressArticleImage(file);
            parts.push(formatImageToken(alt, compressed));
            imageCount += 1;
            return;
          } catch {
            skippedCount += 1;
            return;
          }
        }

        skippedCount += 1;
        return;
      }

      const isBlock = BLOCK_TAGS.has(tag);
      if (isBlock && currentText.trim()) {
        flushText();
      }
      if (tag === 'LI') {
        currentText += '• ';
      }

      const children = Array.from(el.childNodes);
      for (const child of children) {
        await walk(child);
      }

      if (isBlock) {
        flushText();
      }
    };

    await walk(doc.body);
    flushText();

    // If HTML had no usable images but clipboard also carries raw image blobs, append them
    if (imageCount === 0 && fallbackFileIndex < clipboardImageFiles.length) {
      for (let i = fallbackFileIndex; i < clipboardImageFiles.length; i += 1) {
        try {
          const compressed = await compressArticleImage(clipboardImageFiles[i]);
          parts.push(formatImageToken('Article image', compressed));
          imageCount += 1;
        } catch {
          skippedCount += 1;
        }
      }
    }

    if (imageCount > 0 || skippedCount > 0) {
      return {
        text: parts.join('\n\n'),
        imageCount,
        skippedCount,
      };
    }
  }

  // Case 2: Raw copied image(s) (screenshot, Copy Image, etc.)
  if (clipboardImageFiles.length > 0) {
    const parts: string[] = [];
    const plainText = clipboardData.getData('text/plain')?.trim();
    if (plainText) parts.push(plainText);
    let imageCount = 0;
    let skippedCount = 0;

    for (const file of clipboardImageFiles) {
      try {
        const compressed = await compressArticleImage(file);
        parts.push(formatImageToken(file.name.replace(/\.[^.]+$/, '') || 'Article image', compressed));
        imageCount += 1;
      } catch {
        skippedCount += 1;
      }
    }

    if (imageCount > 0 || skippedCount > 0) {
      return {
        text: parts.join('\n\n'),
        imageCount,
        skippedCount,
      };
    }
  }

  return null;
}

export function parseArticleBlocks(content: string): ArticleBlock[] {
  if (!content) return [];
  const blocks: ArticleBlock[] = [];

  // Normalize any inline image tokens onto their own lines so they render cleanly in order
  const normalized = content.replace(IMAGE_TOKEN_REGEX, (match) => `\n\n${match}\n\n`);
  const segments = normalized
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const seg of segments) {
    const imgMatch = STANDALONE_IMAGE_REGEX.exec(seg);
    if (imgMatch && isSafeArticleImageUrl(imgMatch[2])) {
      blocks.push({
        type: 'image',
        alt: sanitizeAltText(imgMatch[1]),
        src: imgMatch[2],
      });
    } else {
      blocks.push({ type: 'text', text: seg });
    }
  }

  return blocks;
}

export function stripImagesForSummary(content: string, maxLen = 200): string {
  return (content || '')
    .replace(IMAGE_TOKEN_REGEX, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function getFirstArticleImage(content: string): { alt: string; src: string } | null {
  IMAGE_TOKEN_REGEX.lastIndex = 0;
  const match = IMAGE_TOKEN_REGEX.exec(content || '');
  if (match && isSafeArticleImageUrl(match[2])) {
    return { alt: sanitizeAltText(match[1]), src: match[2] };
  }
  return null;
}

export function protectImagesForTranslation(content: string): {
  text: string;
  tokens: Map<string, string>;
} {
  const tokens = new Map<string, string>();
  let idx = 0;
  const text = (content || '').replace(IMAGE_TOKEN_REGEX, (full) => {
    const placeholder = `[[ARTICLE_IMAGE_${idx++}]]`;
    tokens.set(placeholder, full);
    return placeholder;
  });
  return { text, tokens };
}

export function restoreImagesAfterTranslation(
  translated: string,
  tokens: Map<string, string>,
): string {
  let result = translated || '';
  tokens.forEach((originalToken, placeholder) => {
    if (result.includes(placeholder)) {
      result = result.replace(placeholder, originalToken);
    } else {
      // Ensure image is never lost even if translator altered whitespace/brackets
      const idxMatch = placeholder.match(/\d+/);
      const looseRegex = idxMatch
        ? new RegExp(`\\[\\[\\s*ARTICLE_IMAGE_${idxMatch[0]}\\s*\\]\\]`, 'i')
        : null;
      if (looseRegex && looseRegex.test(result)) {
        result = result.replace(looseRegex, originalToken);
      } else {
        result = `${result}\n\n${originalToken}`;
      }
    }
  });
  return result;
}

export function removeImageTokenAtIndex(content: string, targetIndex: number): string {
  let idx = 0;
  const updated = (content || '').replace(IMAGE_TOKEN_REGEX, (full) => {
    const current = idx++;
    return current === targetIndex ? '' : full;
  });
  return updated.replace(/\n{3,}/g, '\n\n').trim();
}

export function extractArticleImages(content: string): Array<{ alt: string; src: string }> {
  const images: Array<{ alt: string; src: string }> = [];
  IMAGE_TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = IMAGE_TOKEN_REGEX.exec(content || '')) !== null) {
    if (isSafeArticleImageUrl(match[2])) {
      images.push({ alt: sanitizeAltText(match[1]) || 'Article image', src: match[2] });
    }
  }
  return images;
}
