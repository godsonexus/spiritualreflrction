import React, { useRef, useState } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import { BrandingConfig } from '../types/calender';
import { DEFAULT_HEADER_BG_PHOTO, LogoEmblem } from './LogoEmblem';
import { DEFAULT_DAILY_QUOTE } from './HeroDateDisplay';

interface LogoCropperProps {
  branding: BrandingConfig;
  onChange: (next: BrandingConfig) => void;
  onSave: (next: BrandingConfig) => Promise<void>;
}

export const LogoCropper: React.FC<LogoCropperProps> = ({ branding, onChange, onSave }) => {
  const headerBgInputRef = useRef<HTMLInputElement | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleHeaderBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a PNG, JPEG, or WebP image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 820;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL('image/webp', 0.85);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        }
        if (dataUrl.length > 240000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        }
        onChange({
          ...branding,
          headerBgDataUrl: dataUrl,
          headerBgOffsetY: 38,
        });
      };
      img.onerror = () => setError('Could not read the selected header background image.');
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await onSave(branding);
      setSuccess('Logo & appearance saved permanently.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save branding.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Permanent Official Logo Preview */}
        <div className="md:col-span-5 flex flex-col items-center gap-3 p-5 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-slate-950/90 text-center">
          <div className="text-[11px] uppercase tracking-wider text-amber-200/80">
            Official Logo (Permanent)
          </div>

          <div className="relative w-32 h-32 flex items-center justify-center">
            <LogoEmblem branding={branding} size="lg" title="Brothers of Charity — Deus Caritas Est" />
          </div>

          <p className="text-[11px] text-slate-300/80 leading-relaxed max-w-[200px]">
            Brothers of Charity crest — permanently locked across the header.
          </p>
        </div>

        {/* Controls */}
        <div className="md:col-span-7 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Application Title
            </label>
            <input
              type="text"
              maxLength={60}
              value={branding.brandName}
              onChange={(e) => onChange({ ...branding, brandName: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/75 dark:bg-slate-950/75 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hero Passing Quote (Right-to-Left)
              </label>
              <button
                type="button"
                onClick={() => onChange({ ...branding, dailyQuote: DEFAULT_DAILY_QUOTE })}
                className="text-[11px] accent-text hover:underline cursor-pointer"
              >
                Reset Default
              </button>
            </div>
            <textarea
              rows={2}
              maxLength={400}
              value={branding.dailyQuote ?? DEFAULT_DAILY_QUOTE}
              onChange={(e) => onChange({ ...branding, dailyQuote: e.target.value })}
              placeholder="Enter spiritual quote flowing right-to-left near today's date (leave empty to hide)..."
              className="w-full p-2.5 rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/75 dark:bg-slate-950/75 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Global Accent Palette
            </label>
            <div className="flex flex-wrap gap-2">
              {(['champagne', 'silver', 'crimson', 'emerald', 'violet'] as const).map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => onChange({ ...branding, accentColor: color })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer whitespace-nowrap ${
                    branding.accentColor === color
                      ? 'btn-theme-active'
                      : 'btn-theme-glass text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}
          {success && <p className="text-xs text-emerald-400">{success}</p>}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-theme-solid h-10 px-5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {saving ? 'Saving Permanently...' : 'Save Logo & Appearance'}
          </button>
        </div>
      </div>

      {/* Right-Side Header Gradient Background Photo (Admin Only) */}
      <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 p-4 space-y-3 bg-white/40 dark:bg-white/[0.02]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              Header Right-Side Background Photo
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Fades smoothly leftward and appears clear on the right side of the upper header panel.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={headerBgInputRef}
              type="file"
              accept="image/*"
              onChange={handleHeaderBgUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => headerBgInputRef.current?.click()}
              className="btn-theme-glass h-8 px-3 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 accent-text" /> Change Photo
            </button>
            {(branding.headerBgDataUrl ||
              (branding.headerBgOffsetY !== undefined && branding.headerBgOffsetY !== 38)) && (
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...branding,
                    headerBgDataUrl: '',
                    headerBgOffsetY: 38,
                  })
                }
                className="h-8 px-2.5 rounded-xl border border-slate-900/15 dark:border-white/15 text-slate-600 dark:text-slate-300 text-[11px] font-medium flex items-center gap-1 hover:border-rose-400/40 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" /> Default
              </button>
            )}
          </div>
        </div>

        {/* Live Mini-Header Preview */}
        <div className="relative h-16 rounded-2xl border border-slate-900/10 dark:border-white/15 bg-slate-900/80 overflow-hidden flex items-center justify-between px-4">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-[50%] sm:w-[38%] pointer-events-none"
            style={{
              WebkitMaskImage:
                'linear-gradient(to left, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.42) 52%, rgba(0,0,0,0) 100%)',
              maskImage:
                'linear-gradient(to left, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.42) 52%, rgba(0,0,0,0) 100%)',
            }}
          >
            <img
              src={branding.headerBgDataUrl || DEFAULT_HEADER_BG_PHOTO}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover blur-[8px] scale-110 opacity-70"
              style={{
                objectPosition: `center ${branding.headerBgOffsetY ?? 38}%`,
              }}
            />
          </div>
          <img
            src={branding.headerBgDataUrl || DEFAULT_HEADER_BG_PHOTO}
            alt="Header background preview"
            referrerPolicy="no-referrer"
            className="absolute inset-y-0 right-0 h-full w-auto max-w-[42%] object-contain object-right pointer-events-none"
            style={{
              WebkitMaskImage:
                'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)',
              maskImage:
                'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)',
            }}
          />
          <span className="relative z-10 font-display text-sm font-bold tracking-[0.14em] text-amber-50">
            {branding.brandName || 'Spiritual Reflections'}
          </span>
          <span className="relative z-10 text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-sm border border-white/25 text-white">
            Preview
          </span>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-1">
            <span>Vertical Focus</span>
            <span className="font-mono-tabular">{branding.headerBgOffsetY ?? 38}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={branding.headerBgOffsetY ?? 38}
            onChange={(e) =>
              onChange({ ...branding, headerBgOffsetY: Number(e.target.value) })
            }
            className="w-full accent-amber-300"
          />
        </div>
      </div>
    </div>
  );
};
