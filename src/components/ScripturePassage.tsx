import React, { useMemo } from 'react';

interface ScripturePassageProps {
  text: string;
  variant?: 'prose' | 'psalm' | 'gospel';
}

interface ParsedVerse {
  verseNum?: string;
  content: string;
}

function parseScriptureVerses(raw: string): ParsedVerse[] {
  const cleaned = (raw || '').trim();
  if (!cleaned) return [];

  // Match leading or space-separated verse numbers followed by verse text (e.g. "1 In the beginning... 2 And...")
  const tokenRegex = /(?:^|\s)(\d{1,3})\s+(?=[^\d\s])/g;
  const matches: Array<{ index: number; numStart: number; num: string; textStart: number }> = [];

  let m: RegExpExecArray | null;
  while ((m = tokenRegex.exec(cleaned)) !== null) {
    const fullStart = m.index;
    const numStr = m[1];
    const numVal = Number(numStr);
    // Guard against mid-sentence numbers (like years "2026" or single stray counts unless sequential or at start)
    if (numVal < 1 || numVal > 176) continue;
    const numStart = cleaned.indexOf(numStr, fullStart);
    const textStart = m.index + m[0].length;
    matches.push({ index: fullStart, numStart, num: numStr, textStart });
  }

  // Require either starting with a verse number or having at least 2 ascending verse markers
  if (matches.length === 0) {
    return [{ content: cleaned }];
  }

  const validMatches: typeof matches = [];
  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i];
    const prev = validMatches[validMatches.length - 1];
    if (!prev) {
      if (cur.index === 0 || matches.length >= 2) {
        validMatches.push(cur);
      }
    } else {
      const curN = Number(cur.num);
      const prevN = Number(prev.num);
      if (curN > prevN && curN - prevN <= 25) {
        validMatches.push(cur);
      }
    }
  }

  if (validMatches.length === 0) {
    return [{ content: cleaned }];
  }

  const verses: ParsedVerse[] = [];
  if (validMatches[0].index > 0) {
    const intro = cleaned.slice(0, validMatches[0].index).trim();
    if (intro) verses.push({ content: intro });
  }

  for (let i = 0; i < validMatches.length; i++) {
    const start = validMatches[i].textStart;
    const end = i + 1 < validMatches.length ? validMatches[i + 1].index : cleaned.length;
    const content = cleaned.slice(start, end).trim();
    if (content) {
      verses.push({
        verseNum: validMatches[i].num,
        content,
      });
    }
  }

  return verses.length > 0 ? verses : [{ content: cleaned }];
}

function groupIntoParagraphs(verses: ParsedVerse[], perParagraph = 3): ParsedVerse[][] {
  if (verses.length <= 4) return [verses];
  const groups: ParsedVerse[][] = [];
  for (let i = 0; i < verses.length; i += perParagraph) {
    groups.push(verses.slice(i, i + perParagraph));
  }
  return groups;
}

export const ScripturePassage: React.FC<ScripturePassageProps> = ({
  text,
  variant = 'prose',
}) => {
  const verses = useMemo(() => parseScriptureVerses(text), [text]);
  const paragraphs = useMemo(
    () => (variant === 'psalm' ? verses.map((v) => [v]) : groupIntoParagraphs(verses, 3)),
    [verses, variant],
  );

  if (verses.length === 0) return null;

  return (
    <div
      className={`${
        variant === 'psalm'
          ? 'font-psalm space-y-2.5 pl-3 sm:pl-5 tracking-[0.01em]'
          : 'font-scripture space-y-3.5 tracking-[0.008em]'
      }`}
    >
      {paragraphs.map((group, pIdx) => (
        <p
          key={pIdx}
          className={`flow-root ${
            variant === 'gospel'
              ? 'text-[18px] sm:text-[19px] leading-[1.82] text-slate-900 dark:text-amber-50/95'
              : variant === 'psalm'
                ? 'text-[14px] sm:text-[15px] leading-[1.75] text-slate-800 dark:text-amber-50/90'
                : 'text-[17px] sm:text-[18.5px] leading-[1.8] text-slate-800 dark:text-slate-100/95'
          } ${variant !== 'psalm' ? 'text-pretty' : ''}`}
        >
          {group.map((v, vIdx) => {
            const isFirstOfPassage = pIdx === 0 && vIdx === 0 && variant !== 'psalm';
            const firstChar = v.content.charAt(0);
            const hasLatinDropCap = isFirstOfPassage && /^[A-Za-zÀ-ÖØ-öø-ÿ]/.test(firstChar);

            return (
              <React.Fragment key={`${pIdx}-${vIdx}`}>
                {variant === 'psalm' && v.verseNum && (
                  <span className="font-liturgical text-[10px] font-bold text-rose-700 dark:text-rose-400 mr-1.5 select-none">
                    ℣.{v.verseNum}
                  </span>
                )}
                {variant !== 'psalm' && v.verseNum && (
                  <sup className="font-liturgical text-[10.5px] font-semibold accent-text mr-1.5 align-super select-none opacity-85">
                    {v.verseNum}
                  </sup>
                )}
                {hasLatinDropCap ? (
                  <>
                    <span className="font-liturgical accent-text float-left text-[2.4rem] leading-[0.82] font-semibold mr-2 mt-1 select-none">
                      {firstChar}
                    </span>
                    {v.content.slice(1)}
                  </>
                ) : (
                  v.content
                )}
                {vIdx < group.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </p>
      ))}
    </div>
  );
};
