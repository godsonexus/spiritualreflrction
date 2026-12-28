import fs from 'node:fs';
import path from 'node:path';

export interface BibleBookMeta {
  id: string;
  drKey: string;
  name: string;
  modernName: string;
  testament: 'OT' | 'NT';
  category: string;
  chaptersCount: number;
  order: number;
}

export interface BibleVerse {
  verse: number;
  text: string;
}

export interface BibleChapterResponse {
  book: BibleBookMeta;
  chapter: number;
  verses: BibleVerse[];
}

export interface BibleSearchHit {
  bookId: string;
  bookName: string;
  modernName: string;
  chapter: number;
  verse: number;
  reference: string;
  text: string;
}

type RawBibleData = Record<string, Record<string, Record<string, string>>>;

const BIBLE_BOOK_DEFS: Array<{
  id: string;
  drKey: string;
  modernName: string;
  testament: 'OT' | 'NT';
  category: string;
  aliases: string[];
}> = [
  { id: 'genesis', drKey: 'Genesis', modernName: 'Genesis', testament: 'OT', category: 'Pentateuch', aliases: ['gen', 'gn'] },
  { id: 'exodus', drKey: 'Exodus', modernName: 'Exodus', testament: 'OT', category: 'Pentateuch', aliases: ['exod', 'ex'] },
  { id: 'leviticus', drKey: 'Leviticus', modernName: 'Leviticus', testament: 'OT', category: 'Pentateuch', aliases: ['lev', 'lv'] },
  { id: 'numbers', drKey: 'Numbers', modernName: 'Numbers', testament: 'OT', category: 'Pentateuch', aliases: ['num', 'nm'] },
  { id: 'deuteronomy', drKey: 'Deuteronomy', modernName: 'Deuteronomy', testament: 'OT', category: 'Pentateuch', aliases: ['deut', 'dt'] },
  { id: 'joshua', drKey: 'Josue', modernName: 'Joshua', testament: 'OT', category: 'Historical', aliases: ['josue', 'joshua', 'josh'] },
  { id: 'judges', drKey: 'Judges', modernName: 'Judges', testament: 'OT', category: 'Historical', aliases: ['judg', 'jgs'] },
  { id: 'ruth', drKey: 'Ruth', modernName: 'Ruth', testament: 'OT', category: 'Historical', aliases: ['ru'] },
  { id: '1-samuel', drKey: '1 Kings', modernName: '1 Samuel', testament: 'OT', category: 'Historical', aliases: ['1 samuel', '1 sam', '1 sm', '1 kings dr'] },
  { id: '2-samuel', drKey: '2 Kings', modernName: '2 Samuel', testament: 'OT', category: 'Historical', aliases: ['2 samuel', '2 sam', '2 sm'] },
  { id: '1-kings', drKey: '3 Kings', modernName: '1 Kings', testament: 'OT', category: 'Historical', aliases: ['3 kings', '1 kings', '1 kgs'] },
  { id: '2-kings', drKey: '4 Kings', modernName: '2 Kings', testament: 'OT', category: 'Historical', aliases: ['4 kings', '2 kings', '2 kgs'] },
  { id: '1-chronicles', drKey: '1 Paralipomenon', modernName: '1 Chronicles', testament: 'OT', category: 'Historical', aliases: ['1 paralipomenon', '1 chronicles', '1 chr'] },
  { id: '2-chronicles', drKey: '2 Paralipomenon', modernName: '2 Chronicles', testament: 'OT', category: 'Historical', aliases: ['2 paralipomenon', '2 chronicles', '2 chr'] },
  { id: 'ezra', drKey: '1 Esdras', modernName: 'Ezra', testament: 'OT', category: 'Historical', aliases: ['1 esdras', 'ezra', 'ezr'] },
  { id: 'nehemiah', drKey: '2 Esdras', modernName: 'Nehemiah', testament: 'OT', category: 'Historical', aliases: ['2 esdras', 'nehemiah', 'neh'] },
  { id: 'tobit', drKey: 'Tobias', modernName: 'Tobit', testament: 'OT', category: 'Deuterocanonical', aliases: ['tobias', 'tobit', 'tb'] },
  { id: 'judith', drKey: 'Judith', modernName: 'Judith', testament: 'OT', category: 'Deuterocanonical', aliases: ['jdt'] },
  { id: 'esther', drKey: 'Esther', modernName: 'Esther', testament: 'OT', category: 'Historical', aliases: ['est'] },
  { id: '1-maccabees', drKey: '1 Machabees', modernName: '1 Maccabees', testament: 'OT', category: 'Deuterocanonical', aliases: ['1 machabees', '1 maccabees', '1 mc'] },
  { id: '2-maccabees', drKey: '2 Machabees', modernName: '2 Maccabees', testament: 'OT', category: 'Deuterocanonical', aliases: ['2 machabees', '2 maccabees', '2 mc'] },
  { id: 'job', drKey: 'Job', modernName: 'Job', testament: 'OT', category: 'Wisdom', aliases: ['jb'] },
  { id: 'psalms', drKey: 'Psalms', modernName: 'Psalms', testament: 'OT', category: 'Wisdom', aliases: ['psalm', 'psalms', 'ps', 'pss'] },
  { id: 'proverbs', drKey: 'Proverbs', modernName: 'Proverbs', testament: 'OT', category: 'Wisdom', aliases: ['prov', 'prv'] },
  { id: 'ecclesiastes', drKey: 'Ecclesiastes', modernName: 'Ecclesiastes', testament: 'OT', category: 'Wisdom', aliases: ['eccl', 'qoheleth'] },
  { id: 'song-of-songs', drKey: 'Canticles', modernName: 'Song of Solomon', testament: 'OT', category: 'Wisdom', aliases: ['canticles', 'song of solomon', 'song of songs', 'sg'] },
  { id: 'wisdom', drKey: 'Wisdom', modernName: 'Wisdom', testament: 'OT', category: 'Deuterocanonical', aliases: ['wis', 'wisdom of solomon'] },
  { id: 'sirach', drKey: 'Ecclesiasticus', modernName: 'Sirach', testament: 'OT', category: 'Deuterocanonical', aliases: ['ecclesiasticus', 'sirach', 'sir'] },
  { id: 'isaiah', drKey: 'Isaias', modernName: 'Isaiah', testament: 'OT', category: 'Prophetic', aliases: ['isaias', 'isaiah', 'is', 'isa'] },
  { id: 'jeremiah', drKey: 'Jeremias', modernName: 'Jeremiah', testament: 'OT', category: 'Prophetic', aliases: ['jeremias', 'jeremiah', 'jer'] },
  { id: 'lamentations', drKey: 'Lamentations', modernName: 'Lamentations', testament: 'OT', category: 'Prophetic', aliases: ['lam'] },
  { id: 'baruch', drKey: 'Baruch', modernName: 'Baruch', testament: 'OT', category: 'Deuterocanonical', aliases: ['bar'] },
  { id: 'ezekiel', drKey: 'Ezechiel', modernName: 'Ezekiel', testament: 'OT', category: 'Prophetic', aliases: ['ezechiel', 'ezekiel', 'ezek', 'ez'] },
  { id: 'daniel', drKey: 'Daniel', modernName: 'Daniel', testament: 'OT', category: 'Prophetic', aliases: ['dan', 'dn'] },
  { id: 'hosea', drKey: 'Osee', modernName: 'Hosea', testament: 'OT', category: 'Prophetic', aliases: ['osee', 'hosea', 'hos'] },
  { id: 'joel', drKey: 'Joel', modernName: 'Joel', testament: 'OT', category: 'Prophetic', aliases: ['jl'] },
  { id: 'amos', drKey: 'Amos', modernName: 'Amos', testament: 'OT', category: 'Prophetic', aliases: ['am'] },
  { id: 'obadiah', drKey: 'Abdias', modernName: 'Obadiah', testament: 'OT', category: 'Prophetic', aliases: ['abdias', 'obadiah', 'ob'] },
  { id: 'jonah', drKey: 'Jonas', modernName: 'Jonah', testament: 'OT', category: 'Prophetic', aliases: ['jonas', 'jonah', 'jon'] },
  { id: 'micah', drKey: 'Micheas', modernName: 'Micah', testament: 'OT', category: 'Prophetic', aliases: ['micheas', 'micah', 'mic'] },
  { id: 'nahum', drKey: 'Nahum', modernName: 'Nahum', testament: 'OT', category: 'Prophetic', aliases: ['nah', 'na'] },
  { id: 'habakkuk', drKey: 'Habacuc', modernName: 'Habakkuk', testament: 'OT', category: 'Prophetic', aliases: ['habacuc', 'habakkuk', 'hab'] },
  { id: 'zephaniah', drKey: 'Sophonias', modernName: 'Zephaniah', testament: 'OT', category: 'Prophetic', aliases: ['sophonias', 'zephaniah', 'zeph'] },
  { id: 'haggai', drKey: 'Aggeus', modernName: 'Haggai', testament: 'OT', category: 'Prophetic', aliases: ['aggeus', 'haggai', 'hag'] },
  { id: 'zechariah', drKey: 'Zacharias', modernName: 'Zechariah', testament: 'OT', category: 'Prophetic', aliases: ['zacharias', 'zechariah', 'zech'] },
  { id: 'malachi', drKey: 'Malachias', modernName: 'Malachi', testament: 'OT', category: 'Prophetic', aliases: ['malachias', 'malachi', 'mal'] },
  { id: 'matthew', drKey: 'Matthew', modernName: 'Matthew', testament: 'NT', category: 'Gospels', aliases: ['matt', 'mt'] },
  { id: 'mark', drKey: 'Mark', modernName: 'Mark', testament: 'NT', category: 'Gospels', aliases: ['mk'] },
  { id: 'luke', drKey: 'Luke', modernName: 'Luke', testament: 'NT', category: 'Gospels', aliases: ['lk'] },
  { id: 'john', drKey: 'John', modernName: 'John', testament: 'NT', category: 'Gospels', aliases: ['jn'] },
  { id: 'acts', drKey: 'Acts', modernName: 'Acts of the Apostles', testament: 'NT', category: 'History', aliases: ['acts of the apostles', 'acts'] },
  { id: 'romans', drKey: 'Romans', modernName: 'Romans', testament: 'NT', category: 'Pauline Epistles', aliases: ['rom', 'rm'] },
  { id: '1-corinthians', drKey: '1 Corinthians', modernName: '1 Corinthians', testament: 'NT', category: 'Pauline Epistles', aliases: ['1 cor', '1 corinthians'] },
  { id: '2-corinthians', drKey: '2 Corinthians', modernName: '2 Corinthians', testament: 'NT', category: 'Pauline Epistles', aliases: ['2 cor', '2 corinthians'] },
  { id: 'galatians', drKey: 'Galatians', modernName: 'Galatians', testament: 'NT', category: 'Pauline Epistles', aliases: ['gal'] },
  { id: 'ephesians', drKey: 'Ephesians', modernName: 'Ephesians', testament: 'NT', category: 'Pauline Epistles', aliases: ['eph'] },
  { id: 'philippians', drKey: 'Philippians', modernName: 'Philippians', testament: 'NT', category: 'Pauline Epistles', aliases: ['phil'] },
  { id: 'colossians', drKey: 'Colossians', modernName: 'Colossians', testament: 'NT', category: 'Pauline Epistles', aliases: ['col'] },
  { id: '1-thessalonians', drKey: '1 Thessalonians', modernName: '1 Thessalonians', testament: 'NT', category: 'Pauline Epistles', aliases: ['1 thess', '1 thessalonians'] },
  { id: '2-thessalonians', drKey: '2 Thessalonians', modernName: '2 Thessalonians', testament: 'NT', category: 'Pauline Epistles', aliases: ['2 thess', '2 thessalonians'] },
  { id: '1-timothy', drKey: '1 Timothy', modernName: '1 Timothy', testament: 'NT', category: 'Pauline Epistles', aliases: ['1 tim', '1 timothy'] },
  { id: '2-timothy', drKey: '2 Timothy', modernName: '2 Timothy', testament: 'NT', category: 'Pauline Epistles', aliases: ['2 tim', '2 timothy'] },
  { id: 'titus', drKey: 'Titus', modernName: 'Titus', testament: 'NT', category: 'Pauline Epistles', aliases: ['ti'] },
  { id: 'philemon', drKey: 'Philemon', modernName: 'Philemon', testament: 'NT', category: 'Pauline Epistles', aliases: ['phlm'] },
  { id: 'hebrews', drKey: 'Hebrews', modernName: 'Hebrews', testament: 'NT', category: 'Epistles', aliases: ['heb'] },
  { id: 'james', drKey: 'James', modernName: 'James', testament: 'NT', category: 'Catholic Epistles', aliases: ['jas'] },
  { id: '1-peter', drKey: '1 Peter', modernName: '1 Peter', testament: 'NT', category: 'Catholic Epistles', aliases: ['1 pet', '1 pt', '1 peter'] },
  { id: '2-peter', drKey: '2 Peter', modernName: '2 Peter', testament: 'NT', category: 'Catholic Epistles', aliases: ['2 pet', '2 pt', '2 peter'] },
  { id: '1-john', drKey: '1 John', modernName: '1 John', testament: 'NT', category: 'Catholic Epistles', aliases: ['1 jn', '1 john'] },
  { id: '2-john', drKey: '2 John', modernName: '2 John', testament: 'NT', category: 'Catholic Epistles', aliases: ['2 jn', '2 john'] },
  { id: '3-john', drKey: '3 John', modernName: '3 John', testament: 'NT', category: 'Catholic Epistles', aliases: ['3 jn', '3 john'] },
  { id: 'jude', drKey: 'Jude', modernName: 'Jude', testament: 'NT', category: 'Catholic Epistles', aliases: ['jude'] },
  { id: 'revelation', drKey: 'Apocalypse', modernName: 'Revelation', testament: 'NT', category: 'Apocalyptic', aliases: ['apocalypse', 'revelation', 'rev'] },
];

let rawBibleCache: RawBibleData | null = null;
let booksMetaCache: BibleBookMeta[] | null = null;

function loadBibleData(): RawBibleData {
  if (rawBibleCache) return rawBibleCache;
  const biblePath = path.resolve(process.cwd(), 'data', 'bible', 'EntireBible-DR.json');
  const rawText = fs.readFileSync(biblePath, 'utf-8');
  rawBibleCache = JSON.parse(rawText) as RawBibleData;
  return rawBibleCache;
}

export function getBibleBooks(): BibleBookMeta[] {
  if (booksMetaCache) return booksMetaCache;
  const data = loadBibleData();
  booksMetaCache = BIBLE_BOOK_DEFS.map((def, idx) => {
    const bookData = data[def.drKey] || {};
    const chaptersCount = Object.keys(bookData).length;
    return {
      id: def.id,
      drKey: def.drKey,
      name: def.drKey === def.modernName ? def.modernName : `${def.modernName} (${def.drKey})`,
      modernName: def.modernName,
      testament: def.testament,
      category: def.category,
      chaptersCount,
      order: idx + 1,
    };
  });
  return booksMetaCache;
}

export function resolveBookDef(identifier: string) {
  const normalized = identifier.trim().toLowerCase();
  return BIBLE_BOOK_DEFS.find(
    (b) =>
      b.id === normalized ||
      b.drKey.toLowerCase() === normalized ||
      b.modernName.toLowerCase() === normalized ||
      b.aliases.includes(normalized),
  );
}

export function getBibleChapter(bookId: string, chapterNum: number): BibleChapterResponse | null {
  const def = resolveBookDef(bookId);
  if (!def) return null;
  const data = loadBibleData();
  const bookObj = data[def.drKey];
  if (!bookObj) return null;
  const chapObj = bookObj[String(chapterNum)];
  if (!chapObj) return null;

  const verses: BibleVerse[] = Object.keys(chapObj)
    .map((vKey) => ({
      verse: Number(vKey),
      text: chapObj[vKey],
    }))
    .filter((v) => Number.isFinite(v.verse))
    .sort((a, b) => a.verse - b.verse);

  const meta = getBibleBooks().find((b) => b.id === def.id)!;
  return {
    book: meta,
    chapter: chapterNum,
    verses,
  };
}

/**
 * Resolves a Scripture reference like "Isaiah 48:17-19" or "Psalms 1:1-4, 6"
 * directly against the complete 73-book Douay-Rheims Bible JSON.
 */
export function getPassageTextByReference(reference: string): { reference: string; text: string } {
  const match = reference.trim().match(/^([1-4]?\s*[A-Za-z\s]+?)\s+(\d+):([\d,\s\-]+)$/);
  if (!match) {
    return { reference, text: '' };
  }
  const bookName = match[1].trim();
  const chapterNum = Number(match[2]);
  const verseSpec = match[3].trim();

  const chapterData = getBibleChapter(bookName, chapterNum);
  if (!chapterData) {
    return { reference, text: '' };
  }

  const requestedVerses = new Set<number>();
  const parts = verseSpec.split(',');
  for (const part of parts) {
    const clean = part.trim();
    if (clean.includes('-')) {
      const [startStr, endStr] = clean.split('-');
      const start = Number(startStr.trim());
      const end = Number(endStr.trim());
      if (Number.isFinite(start) && Number.isFinite(end) && end >= start) {
        for (let v = start; v <= end; v++) {
          requestedVerses.add(v);
        }
      }
    } else {
      const single = Number(clean);
      if (Number.isFinite(single)) {
        requestedVerses.add(single);
      }
    }
  }

  const matched = chapterData.verses.filter((v) => requestedVerses.has(v.verse));
  const formatted = matched.map((v) => `${v.verse} ${v.text}`).join(' ');
  return {
    reference: `${chapterData.book.modernName} ${chapterNum}:${verseSpec}`,
    text: formatted,
  };
}

export function searchBible(
  queryText: string,
  testament?: 'OT' | 'NT',
  bookId?: string,
  limitCount = 40,
): BibleSearchHit[] {
  const trimmed = queryText.trim().toLowerCase();
  if (!trimmed || trimmed.length < 2) return [];

  const data = loadBibleData();
  const books = getBibleBooks();
  const results: BibleSearchHit[] = [];
  const cap = Math.min(Math.max(limitCount, 1), 100);

  for (const book of books) {
    if (testament && book.testament !== testament) continue;
    if (bookId && book.id !== bookId) continue;

    const bookObj = data[book.drKey];
    if (!bookObj) continue;

    const chapterKeys = Object.keys(bookObj).sort((a, b) => Number(a) - Number(b));
    for (const chKey of chapterKeys) {
      const chObj = bookObj[chKey];
      const verseKeys = Object.keys(chObj).sort((a, b) => Number(a) - Number(b));
      for (const vKey of verseKeys) {
        const verseText = chObj[vKey];
        if (verseText.toLowerCase().includes(trimmed)) {
          results.push({
            bookId: book.id,
            bookName: book.name,
            modernName: book.modernName,
            chapter: Number(chKey),
            verse: Number(vKey),
            reference: `${book.modernName} ${chKey}:${vKey}`,
            text: verseText,
          });
          if (results.length >= cap) {
            return results;
          }
        }
      }
    }
  }
  return results;
}

export type BibleVersionCode = 'drb' | 'rsvce' | 'nabre' | 'jb' | 'vulgate';

export interface BibleVersionMeta {
  id: BibleVersionCode;
  name: string;
  shortName: string;
  description: string;
}

export const BIBLE_VERSIONS: BibleVersionMeta[] = [
  {
    id: 'drb',
    name: 'Douay-Rheims Catholic Bible (Challoner)',
    shortName: 'Douay-Rheims',
    description: 'Traditional English Catholic canon translated from the Latin Vulgate.',
  },
  {
    id: 'rsvce',
    name: 'Revised Standard Version — Catholic Edition (Modernized)',
    shortName: 'RSV-CE Style',
    description: 'Clear, dignified contemporary English rendering preserving formal Catholic cadence.',
  },
  {
    id: 'nabre',
    name: 'New American Catholic Reading Style',
    shortName: 'NABRE Style',
    description: 'Accessible modern liturgical English used in parish Lectionaries.',
  },
  {
    id: 'jb',
    name: 'Jerusalem Catholic Study Rendering',
    shortName: 'Jerusalem Style',
    description: 'Literary contemporary English rendering inspired by the Jerusalem tradition.',
  },
  {
    id: 'vulgate',
    name: 'Nova Vulgata / Latin Vulgate',
    shortName: 'Latin Vulgate',
    description: 'Sacred Latin edition of the Roman Rite (uses liturgical translation when available).',
  },
];

export function modernizeVerseText(text: string, version: BibleVersionCode): string {
  if (version === 'drb' || version === 'vulgate') return text;
  let out = text;
  const replacements: Array<[RegExp, string]> = [
    [/\bThou art\b/g, 'You are'],
    [/\bthou art\b/g, 'you are'],
    [/\bThou\b/g, 'You'],
    [/\bthou\b/g, 'you'],
    [/\bThee\b/g, 'You'],
    [/\bthee\b/g, 'you'],
    [/\bThy\b/g, 'Your'],
    [/\bthy\b/g, 'your'],
    [/\bThine\b/g, 'Yours'],
    [/\bthine\b/g, 'yours'],
    [/\bYe\b/g, 'You'],
    [/\bye\b/g, 'you'],
    [/\bSaith\b/g, 'Says'],
    [/\bsaith\b/g, 'says'],
    [/\bHath\b/g, 'Has'],
    [/\bhath\b/g, 'has'],
    [/\bDoth\b/g, 'Does'],
    [/\bdoth\b/g, 'does'],
    [/\bShalt\b/g, 'Shall'],
    [/\bshalt\b/g, 'shall'],
    [/\bWilt\b/g, 'Will'],
    [/\bwilt\b/g, 'will'],
    [/\bDost\b/g, 'Do'],
    [/\bdost\b/g, 'do'],
    [/\bHast\b/g, 'Have'],
    [/\bhast\b/g, 'have'],
    [/\bSpake\b/g, 'Spoke'],
    [/\bspake\b/g, 'spoke'],
    [/\bBegat\b/g, 'Fathered'],
    [/\bbegat\b/g, 'fathered'],
    [/\bUnto\b/g, 'To'],
    [/\bunto\b/g, 'to'],
    [/\bVerily\b/g, 'Truly'],
    [/\bverily\b/g, 'truly'],
    [/\bAmen, amen, I say\b/g, 'Truly, truly, I say'],
    [/\bCometh\b/g, 'Comes'],
    [/\bcometh\b/g, 'comes'],
    [/\bGoeth\b/g, 'Goes'],
    [/\bgoeth\b/g, 'goes'],
    [/\bKnoweth\b/g, 'Knows'],
    [/\bknoweth\b/g, 'knows'],
    [/\bLoveth\b/g, 'Loves'],
    [/\bloveth\b/g, 'loves'],
    [/\bSpeaketh\b/g, 'Speaks'],
    [/\bspeaketh\b/g, 'speaks'],
    [/\bMaketh\b/g, 'Makes'],
    [/\bmaketh\b/g, 'makes'],
    [/\bGiveth\b/g, 'Gives'],
    [/\bgiveth\b/g, 'gives'],
    [/\bBelieveth\b/g, 'Believes'],
    [/\bbelieveth\b/g, 'believes'],
    [/\bAbideth\b/g, 'Abides'],
    [/\babideth\b/g, 'abides'],
    [/\bWherefore\b/g, 'Therefore'],
    [/\bwherefore\b/g, 'therefore'],
    [/\bBrethren\b/g, 'Brothers and sisters'],
    [/\bbrethren\b/g, 'brothers and sisters'],
    [/\bWherein\b/g, 'In which'],
    [/\bwherein\b/g, 'in which'],
  ];

  for (const [pattern, replacement] of replacements) {
    out = out.replace(pattern, replacement);
  }

  if (version === 'nabre' || version === 'jb') {
    out = out
      .replace(/\bcharity\b/g, 'love')
      .replace(/\bCharity\b/g, 'Love')
      .replace(/\bGhost\b/g, 'Spirit')
      .replace(/\bbehold\b/g, 'look')
      .replace(/\bBehold\b/g, 'Look');
  }
  if (version === 'jb') {
    out = out.replace(/\bthe Lord\b/g, 'the LORD');
  }
  return out;
}

