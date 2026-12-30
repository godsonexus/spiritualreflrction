import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Mail,
  Printer,
  Share2,
} from 'lucide-react';
import { AppLanguage, DailyLiturgyPackage } from '../types/calender';
import { buildCommonCatholicPrayers } from '../data/commonPrayersData';
import { getUiText } from '../data/i18nUi';

interface ShareCenterProps {
  language?: AppLanguage;
  selectedDateKey: string;
  liturgy: DailyLiturgyPackage | null;
  dailyQuote?: string;
}

export const ShareCenter: React.FC<ShareCenterProps> = ({
  language = 'en',
  selectedDateKey,
  liturgy,
  dailyQuote,
}) => {
  const ui = useMemo(() => getUiText(language), [language]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const appUrl = typeof window !== 'undefined' ? window.location.href : '';

  const shareItems = [
    {
      id: 'liturgy',
      title: `${ui.share.readingsTitle} (${selectedDateKey})`,
      description: liturgy?.celebrationTitle || ui.share.readingsDesc,
      payload: liturgy
        ? `${liturgy.celebrationTitle} (${selectedDateKey})\n\nFirst Reading (${liturgy.firstReadingRef}):\n${liturgy.firstReadingText}\n\nPsalm (${liturgy.psalmRef}): ${liturgy.psalmResponse}\n\nGospel (${liturgy.gospelRef}):\n${liturgy.gospelText}`
        : `Spiritual Calendar — ${selectedDateKey}`,
    },
    {
      id: 'reflection',
      title: ui.share.reflectionTitle,
      description: liturgy?.reflectionTitle || ui.share.reflectionDesc,
      payload: liturgy
        ? `${liturgy.reflectionTitle} (${selectedDateKey})\n\n${liturgy.reflectionBody}\n\n${liturgy.practicalLesson}\n\n${liturgy.shortPrayer}`
        : `Daily Spiritual Reflection — ${selectedDateKey}`,
    },
    {
      id: 'quote',
      title: ui.share.quoteTitle,
      description: ui.share.quoteDesc,
      payload:
        dailyQuote ||
        'Divine Love flourishes in Charity, It implies going to the poor and meeting Jesus in them. (Bro. René Stockman)',
    },
    {
      id: 'app',
      title: ui.share.inviteTitle,
      description: ui.share.inviteDesc,
      payload: `Spiritual Calendar: ${appUrl}`,
    },
  ];

  const handleNativeShare = async (title: string, text: string) => {
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url: appUrl });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopiedKey(title);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // User dismissed share
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-3">
      <div className="pb-2 border-b border-slate-900/10 dark:border-white/10">
        <h2 className="font-display text-xl sm:text-[22px] font-semibold text-slate-900 dark:text-amber-50 flex items-center gap-2 leading-tight">
          <Share2 className="w-4 h-4 sm:w-5 sm:h-5 accent-text" />
          {ui.share.heading}
        </h2>
        <p className="text-[11.5px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
          {ui.share.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {shareItems.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1">
              <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-3 pt-1 leading-relaxed">
                {item.payload}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => handleNativeShare(item.title, item.payload)}
                className="btn-theme-primary h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5 accent-text" /> {ui.common.share}
              </button>
              <button
                type="button"
                onClick={() => handleCopy(item.id, item.payload)}
                className="btn-theme-glass h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {copiedKey === item.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5 accent-text" />
                )}
                {copiedKey === item.id ? ui.common.copied : ui.common.copy}
              </button>
              <a
                href={`mailto:?subject=${encodeURIComponent(item.title)}&body=${encodeURIComponent(item.payload)}`}
                className="btn-theme-glass h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5 accent-text" /> {ui.common.email}
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface DownloadCenterProps {
  selectedDateKey: string;
  liturgy: DailyLiturgyPackage | null;
  language?: AppLanguage;
}

function triggerTextDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const DownloadCenter: React.FC<DownloadCenterProps> = ({
  selectedDateKey,
  liturgy,
  language = 'en',
}) => {
  const ui = useMemo(() => getUiText(language), [language]);
  const [downloadedMsg, setDownloadedMsg] = useState('');

  const notify = (label: string) => {
    setDownloadedMsg(`Downloaded ${label}`);
    setTimeout(() => setDownloadedMsg(''), 2500);
  };

  const handleDownloadLiturgyTxt = () => {
    const body = liturgy
      ? [
          `SPIRITUAL CALENDAR — ${selectedDateKey}`,
          `${liturgy.celebrationTitle} (${liturgy.liturgicalRank})`,
          `Season: ${liturgy.season} · Cycle ${liturgy.sundayCycle} · Year ${liturgy.weekdayCycle}`,
          liturgy.saintName ? `Saint: ${liturgy.saintName} — ${liturgy.saintBio}` : '',
          '',
          `FIRST READING (${liturgy.firstReadingRef})`,
          liturgy.firstReadingText,
          '',
          `RESPONSORIAL PSALM (${liturgy.psalmRef})`,
          liturgy.psalmResponse ? `R. ${liturgy.psalmResponse}` : '',
          liturgy.psalmText,
          '',
          liturgy.secondReadingRef ? `SECOND READING (${liturgy.secondReadingRef})\n${liturgy.secondReadingText}\n` : '',
          `GOSPEL (${liturgy.gospelRef})`,
          liturgy.gospelText,
          '',
          `DAILY REFLECTION: ${liturgy.reflectionTitle}`,
          liturgy.reflectionBody,
          '',
          `PRACTICAL LESSON: ${liturgy.practicalLesson}`,
          `CLOSING PRAYER: ${liturgy.shortPrayer}`,
        ]
          .filter((x) => x !== undefined)
          .join('\n')
      : `Spiritual Calendar — ${selectedDateKey}`;

    triggerTextDownload(`spiritual-calendar-${selectedDateKey}.txt`, body);
    notify(`spiritual-calendar-${selectedDateKey}.txt`);
  };

  const handleDownloadBookletHtml = () => {
    const escapeHtml = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = `<!doctype html>
<html lang="${escapeHtml(String(language || 'en').replace(/[^a-zA-Z-]/g, '').slice(0, 10) || 'en')}">
<head>
<meta charset="utf-8" />
<title>Spiritual Calendar · ${escapeHtml(selectedDateKey)}</title>
<style>
  body { font-family: Georgia, serif; max-width: 720px; margin: 40px auto; padding: 0 24px; color: #1e293b; line-height: 1.7; }
  h1, h2 { color: #0f172a; }
  .meta { text-transform: uppercase; letter-spacing: 0.14em; font-size: 12px; color: #926018; }
  .box { background: #f8f5ee; border: 1px solid #e5d4b3; padding: 16px 20px; border-radius: 10px; margin: 20px 0; }
</style>
</head>
<body>
  <div class="meta">Spiritual Calendar · Brothers of Charity Heritage · ${escapeHtml(selectedDateKey)}</div>
  <h1>${escapeHtml(liturgy?.celebrationTitle || 'Daily Catholic Liturgy')}</h1>
  <p><em>${escapeHtml(liturgy?.saintName || '')} ${liturgy?.saintBio ? '— ' + escapeHtml(liturgy.saintBio) : ''}</em></p>
  <h2>First Reading · ${escapeHtml(liturgy?.firstReadingRef || '')}</h2>
  <p>${escapeHtml(liturgy?.firstReadingText || '').replace(/\n/g, '<br/>')}</p>
  <h2>Responsorial Psalm · ${escapeHtml(liturgy?.psalmRef || '')}</h2>
  <p><strong>℟. ${escapeHtml(liturgy?.psalmResponse || '')}</strong></p>
  <p>${escapeHtml(liturgy?.psalmText || '').replace(/\n/g, '<br/>')}</p>
  ${liturgy?.secondReadingRef ? `<h2>Second Reading · ${escapeHtml(liturgy.secondReadingRef)}</h2><p>${escapeHtml(liturgy.secondReadingText || '')}</p>` : ''}
  <h2>Gospel · ${escapeHtml(liturgy?.gospelRef || '')}</h2>
  <p>${escapeHtml(liturgy?.gospelText || '').replace(/\n/g, '<br/>')}</p>
  <div class="box">
    <h2>${escapeHtml(liturgy?.reflectionTitle || 'Daily Reflection')}</h2>
    <p>${escapeHtml(liturgy?.reflectionBody || '').replace(/\n/g, '<br/>')}</p>
    <p><strong>Practical Lesson:</strong> ${escapeHtml(liturgy?.practicalLesson || '')}</p>
    <p><em>${escapeHtml(liturgy?.shortPrayer || '')}</em></p>
  </div>
</body>
</html>`;
    triggerTextDownload(`spiritual-folio-${selectedDateKey}.html`, html, 'text/html;charset=utf-8');
    notify(`spiritual-folio-${selectedDateKey}.html`);
  };

  const handleDownloadCommonPrayers = () => {
    const list = buildCommonCatholicPrayers(language);
    const content = [
      'CATHOLIC COMMON PRAYERS TREASURY — SPIRITUAL CALENDAR',
      '======================================================',
      '',
      ...list.map((p) => `${p.title}${p.latinTitle ? ` (${p.latinTitle})` : ''}\n${'-'.repeat(40)}\n${p.text}\n`),
    ].join('\n');
    triggerTextDownload(`common-catholic-prayers-${language}.txt`, content);
    notify(`common-catholic-prayers-${language}.txt`);
  };

  return (
    <div className="space-y-3">
      <div className="pb-2 border-b border-slate-900/10 dark:border-white/10">
        <h2 className="font-display text-xl sm:text-[22px] font-semibold text-slate-900 dark:text-amber-50 flex items-center gap-2 leading-tight">
          <Download className="w-4 h-4 sm:w-5 sm:h-5 accent-text" />
          {ui.download.heading}
        </h2>
        <p className="text-[11.5px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
          {ui.download.subtitle}
        </p>
      </div>

      {downloadedMsg && (
        <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-300">
          {downloadedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-[0.16em] accent-text font-semibold">
              Plain Text (.TXT)
            </div>
            <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50">
              {ui.download.txtTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {ui.download.txtDesc} ({selectedDateKey})
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadLiturgyTxt}
            className="btn-theme-solid h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" /> {ui.download.txtBtn}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-[0.16em] accent-text font-semibold">
              Formatted Booklet (.HTML)
            </div>
            <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50">
              {ui.download.folioTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {ui.download.folioDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadBookletHtml}
            className="btn-theme-primary h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 accent-text" /> {ui.download.folioBtn}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-[0.16em] accent-text font-semibold">
              Prayer Book (.TXT)
            </div>
            <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50">
              {ui.download.prayersTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {ui.download.prayersDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadCommonPrayers}
            className="btn-theme-primary h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 accent-text" /> {ui.download.prayersBtn}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-[0.16em] accent-text font-semibold">
              Print / Save PDF
            </div>
            <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50">
              {ui.download.printTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {ui.download.printDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-theme-glass h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 accent-text" /> {ui.download.printBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
