import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Save,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppLanguage, SoundModeId } from '../types/calender';
import { getRosaryPrayers, getTranslations } from '../data/i18n';
import { translatePayload } from '../utils/translateContent';
import {
  playSacredChime,
  shouldSpeakVoice,
  speakSacredText,
  stopSacredSpeech,
} from '../utils/soundSanctuary';
import {
  buildRosarySequence,
  DecadeMystery,
  getRecommendedMysteryForDay,
  MYSTERY_SETS,
  MysterySetKey,
  RosaryStep,
} from '../data/rosaryData';

interface RosaryCenterProps {
  language?: AppLanguage;
  initialMystery?: MysterySetKey;
  initialStepIndex?: number;
  completedCount: number;
  soundEnabled: boolean;
  soundMode?: SoundModeId;
  onSaveProgress: (data: {
    mysterySet: MysterySetKey;
    currentStepIndex: number;
    completedCount: number;
    paused: boolean;
  }) => Promise<void>;
}

interface BeadCoord {
  stepIndex: number;
  cx: number;
  cy: number;
  r: number;
  kind: 'cross' | 'large' | 'small' | 'centerpiece' | 'closing';
}

export const RosaryCenter: React.FC<RosaryCenterProps> = ({
  language = 'en',
  initialMystery,
  initialStepIndex = 0,
  completedCount,
  soundEnabled,
  soundMode = 'all',
  onSaveProgress,
}) => {
  const svgId = useId().replace(/:/g, '');
  const [mysterySet, setMysterySet] = useState<MysterySetKey>(
    () => initialMystery || getRecommendedMysteryForDay(),
  );
  const [stepIndex, setStepIndex] = useState<number>(initialStepIndex);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [audioNarration, setAudioNarration] = useState<boolean>(false);
  const [paceSeconds, setPaceSeconds] = useState<number>(12);
  const [totalCompleted, setTotalCompleted] = useState<number>(completedCount);
  const [saveNotice, setSaveNotice] = useState<string>('');
  const [translatedDecades, setTranslatedDecades] = useState<DecadeMystery[] | undefined>(undefined);
  const [translatingDecades, setTranslatingDecades] = useState<boolean>(false);
  const autoTimerRef = useRef<number | null>(null);

  const t = useMemo(() => getTranslations(language), [language]);
  const rosaryPrayers = useMemo(() => getRosaryPrayers(language), [language]);

  useEffect(() => {
    let active = true;
    if (language === 'en') {
      setTranslatedDecades(undefined);
      setTranslatingDecades(false);
      return;
    }

    setTranslatingDecades(true);
    translatePayload<{ decades: DecadeMystery[] }>({
      targetLanguage: language,
      kind: 'rosary_mystery',
      cacheKey: mysterySet,
      payload: { decades: MYSTERY_SETS[mysterySet].decades },
    })
      .then((res) => {
        if (active && Array.isArray(res?.decades) && res.decades.length === 5) {
          setTranslatedDecades(res.decades);
        }
      })
      .catch(() => {
        if (active) setTranslatedDecades(undefined);
      })
      .finally(() => {
        if (active) setTranslatingDecades(false);
      });

    return () => {
      active = false;
    };
  }, [language, mysterySet]);

  const steps = useMemo(
    () => buildRosarySequence(mysterySet, language, translatedDecades),
    [mysterySet, language, translatedDecades],
  );
  const currentStep: RosaryStep = steps[Math.min(stepIndex, steps.length - 1)];

  useEffect(() => {
    setTotalCompleted(completedCount);
  }, [completedCount]);

  // Compute SVG bead coordinates for all 67 steps in a compact Rosary oval + drop stem
  const beadCoords = useMemo<BeadCoord[]>(() => {
    const coords: BeadCoord[] = [];
    // Intro stem (steps 0..5): cross -> 1 OF -> 3 HMs -> centerpiece
    const stemPositions: Array<{ cx: number; cy: number; r: number; kind: BeadCoord['kind'] }> = [
      { cx: 160, cy: 364, r: 10, kind: 'cross' },
      { cx: 160, cy: 329, r: 6.5, kind: 'large' },
      { cx: 160, cy: 310, r: 4.5, kind: 'small' },
      { cx: 160, cy: 293, r: 4.5, kind: 'small' },
      { cx: 160, cy: 276, r: 4.5, kind: 'small' },
      { cx: 160, cy: 249, r: 9, kind: 'centerpiece' },
    ];
    stemPositions.forEach((pos, idx) => {
      coords.push({ stepIndex: idx, ...pos });
    });

    // Oval crown: 5 decades * 12 steps = 60 beads (steps 6..65), clockwise starting just left of centerpiece
    const totalLoopBeads = 60;
    const rx = 110;
    const ry = 100;
    const centerX = 160;
    const centerY = 136;

    for (let i = 0; i < totalLoopBeads; i++) {
      const sIdx = 6 + i;
      const step = steps[sIdx];
      // Start at bottom (PI/2) and move clockwise
      const angle = Math.PI / 2 + ((i + 0.5) / totalLoopBeads) * Math.PI * 2;
      const cx = centerX + rx * Math.cos(angle);
      const cy = centerY + ry * Math.sin(angle);
      const isLarge = step?.beadType === 'large' || step?.beadType === 'centerpiece';
      coords.push({
        stepIndex: sIdx,
        cx,
        cy,
        r: isLarge ? 6.2 : 4.2,
        kind: step?.beadType || 'small',
      });
    }

    // Closing medal above centerpiece
    coords.push({
      stepIndex: steps.length - 1,
      cx: 160,
      cy: 221,
      r: 6.5,
      kind: 'closing',
    });

    return coords;
  }, [steps]);

  const speakText = (text: string) => {
    if (!audioNarration || !shouldSpeakVoice(soundMode)) {
      return;
    }
    speakSacredText(text, language, soundMode);
  };

  useEffect(() => {
    if (audioNarration && currentStep) {
      speakText(`${currentStep.prayerName}. ${currentStep.prayerText}`);
    }
    return () => {
      stopSacredSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, audioNarration, mysterySet, language, soundMode]);

  useEffect(() => {
    if (!isAutoPlaying) {
      if (autoTimerRef.current) window.clearInterval(autoTimerRef.current);
      return;
    }
    autoTimerRef.current = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsAutoPlaying(false);
          return prev;
        }
        playSacredChime(soundMode, soundEnabled);
        return prev + 1;
      });
    }, paceSeconds * 1000);

    return () => {
      if (autoTimerRef.current) window.clearInterval(autoTimerRef.current);
    };
  }, [isAutoPlaying, paceSeconds, steps.length, soundEnabled, soundMode]);

  const goStep = (next: number) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, next));
    setStepIndex(clamped);
    playSacredChime(soundMode, soundEnabled);
    if (clamped === steps.length - 1 && stepIndex < steps.length - 1) {
      const updated = totalCompleted + 1;
      setTotalCompleted(updated);
      onSaveProgress({
        mysterySet,
        currentStepIndex: clamped,
        completedCount: updated,
        paused: true,
      });
    }
  };

  const handleSave = async () => {
    await onSaveProgress({
      mysterySet,
      currentStepIndex: stepIndex,
      completedCount: totalCompleted,
      paused: !isAutoPlaying,
    });
    setSaveNotice(t.rosary.savedNotice);
    setTimeout(() => setSaveNotice(''), 2500);
  };

  const progressPct = Math.round(((stepIndex + 1) / steps.length) * 100);
  const localizedMysteryInfo = rosaryPrayers.mysteries[mysterySet];
  const goldGradId = `beadGold-${svgId}`;
  const doneGradId = `beadDone-${svgId}`;
  const idleGradId = `beadIdle-${svgId}`;

  return (
    <div className="space-y-3">
      {/* Compact Mystery Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(MYSTERY_SETS) as MysterySetKey[]).map((key) => {
            const active = mysterySet === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMysterySet(key);
                  setStepIndex(0);
                  setIsAutoPlaying(false);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  active
                    ? 'btn-theme-active'
                    : 'btn-theme-glass text-slate-600 dark:text-slate-300'
                }`}
              >
                {rosaryPrayers.mysteries[key].short}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular whitespace-nowrap">
          {t.rosary.completed}: <strong className="text-slate-900 dark:text-amber-200">{totalCompleted}</strong>
        </div>
      </div>

      {/* Rearranged Split: Prayer Focus First on Mobile, Side-by-Side on Window/Tablet+ */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-start">
        {/* Primary Column: Active Prayer Text First + Compact Controls + Decade Meditation */}
        <div className="order-1 md:order-2 md:col-span-8 space-y-2.5 min-w-0">
          {/* Compact Step & Progress Strip */}
          <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3 py-2 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800 dark:text-amber-100 truncate">
                {currentStep.label}
              </span>
              <span className="font-mono-tabular text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                {t.rosary.stepOf} {stepIndex + 1}/{steps.length} · {progressPct}%
              </span>
            </div>
            <div className="w-full h-1 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: 'var(--accent-hex)',
                }}
              />
            </div>
          </div>

          {/* Primary Active Prayer Text (Elevated for Instant Clear Reading) */}
          <div className="rounded-2xl border border-amber-400/25 dark:border-amber-200/20 bg-white/85 dark:bg-white/[0.06] p-3.5 sm:p-4 space-y-2 shadow-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-1.5 border-b border-slate-900/8 dark:border-white/10 pb-2">
              <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-amber-50 leading-snug">
                {currentStep.prayerName}
              </h3>
              <span className="text-[11px] font-medium text-amber-800 dark:text-amber-200/80 whitespace-nowrap">
                {localizedMysteryInfo.name}
              </span>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-line">
              {currentStep.prayerText}
            </p>
          </div>

          {/* Compact Single-Row Playback & Utility Controls */}
          <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-2.5 py-2 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goStep(stepIndex - 1)}
                  disabled={stepIndex === 0}
                  className="btn-theme-glass h-9 px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5" /> {t.rosary.prev}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((p) => !p)}
                  className="btn-theme-solid h-9 px-3 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> {t.rosary.pause}
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> {t.rosary.autoPray}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => goStep(stepIndex + 1)}
                  disabled={stepIndex === steps.length - 1}
                  className="btn-theme-glass h-9 px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  {t.rosary.next} <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAudioNarration((a) => !a)}
                  title="Toggle spoken prayer narration"
                  className={`h-9 px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1 cursor-pointer ${
                    audioNarration
                      ? 'btn-theme-active'
                      : 'btn-theme-glass text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {audioNarration ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  {t.rosary.audio}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  title="Save Rosary progress"
                  className="btn-theme-glass h-9 px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> {t.rosary.save}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setStepIndex(0);
                  }}
                  title={t.rosary.restart}
                  aria-label={t.rosary.restart}
                  className="btn-theme-glass h-9 w-9 rounded-xl flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {isAutoPlaying && (
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                <span>{t.rosary.pacePerBead}</span>
                <input
                  type="range"
                  min={4}
                  max={30}
                  value={paceSeconds}
                  onChange={(e) => setPaceSeconds(Number(e.target.value))}
                  className="accent-amber-300 flex-1 max-w-[160px]"
                />
                <span className="font-mono-tabular">{paceSeconds}s</span>
              </div>
            )}

            {saveNotice && (
              <p className="text-xs text-emerald-600 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> {saveNotice}
              </p>
            )}
          </div>

          {/* Compact Decade Meditation Context */}
          {currentStep.meditation && (
            <div className="rounded-xl border border-amber-300/25 bg-amber-300/10 px-3 py-2.5 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-amber-900 dark:text-amber-200/90">
                <span className="font-semibold">
                  {currentStep.meditation.number}. {currentStep.meditation.title}
                </span>
                <span className="text-[11px]">
                  {rosaryPrayers.fruitLabel}: {currentStep.meditation.fruit} · {currentStep.meditation.scriptureRef}
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-snug">
                {translatingDecades ? t.rosary.translating : currentStep.meditation.meditation}
              </p>
            </div>
          )}
        </div>

        {/* Squeezed Chaplet Column */}
        <div className="order-2 md:order-1 md:col-span-4 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-slate-950/90 dark:bg-[#060a16]/90 p-2.5 sm:p-3 flex flex-col items-center">
          <div className="w-full flex items-center justify-between gap-1 text-[10px] text-amber-200/80 mb-1.5">
            <span className="truncate font-medium">{localizedMysteryInfo.name}</span>
            <span className="font-mono-tabular whitespace-nowrap shrink-0">{localizedMysteryInfo.days}</span>
          </div>

          <svg viewBox="38 24 244 362" className="w-full max-w-[180px] sm:max-w-[205px] select-none">
            <defs>
              <radialGradient id={goldGradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fff9e6" />
                <stop offset="55%" stopColor="#e5c17a" />
                <stop offset="100%" stopColor="#7a5722" />
              </radialGradient>
              <radialGradient id={doneGradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#926a2b" />
              </radialGradient>
              <radialGradient id={idleGradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#1e293b" />
              </radialGradient>
            </defs>

            {/* Connecting chaplet chain */}
            <ellipse
              cx="160"
              cy="136"
              rx="110"
              ry="100"
              fill="none"
              stroke="rgba(229,193,122,0.28)"
              strokeWidth="1.5"
            />
            <line
              x1="160"
              y1="236"
              x2="160"
              y2="361"
              stroke="rgba(229,193,122,0.28)"
              strokeWidth="1.5"
            />

            {/* Interactive Beads */}
            {beadCoords.map((bead) => {
              const isCurrent = bead.stepIndex === stepIndex;
              const isDone = bead.stepIndex < stepIndex;

              if (bead.kind === 'cross') {
                return (
                  <g
                    key={bead.stepIndex}
                    onClick={() => goStep(bead.stepIndex)}
                    className="cursor-pointer"
                  >
                    <title>{rosaryPrayers.signOfCrossCreedTitle}</title>
                    <rect
                      x={bead.cx - 14}
                      y={bead.cy - 18}
                      width="28"
                      height="34"
                      fill="transparent"
                    />
                    <rect
                      x={bead.cx - 3.5}
                      y={bead.cy - 15}
                      width="7"
                      height="29"
                      rx="2"
                      fill={isCurrent ? `url(#${goldGradId})` : isDone ? '#caa258' : '#475569'}
                    />
                    <rect
                      x={bead.cx - 11}
                      y={bead.cy - 8}
                      width="22"
                      height="6"
                      rx="2"
                      fill={isCurrent ? `url(#${goldGradId})` : isDone ? '#caa258' : '#475569'}
                    />
                  </g>
                );
              }

              return (
                <g
                  key={bead.stepIndex}
                  onClick={() => goStep(bead.stepIndex)}
                  className="cursor-pointer"
                >
                  <title>{steps[bead.stepIndex]?.label}</title>
                  <circle cx={bead.cx} cy={bead.cy} r={Math.max(bead.r + 3.5, 8)} fill="transparent" />
                  {isCurrent && (
                    <circle
                      cx={bead.cx}
                      cy={bead.cy}
                      r={bead.r + 5}
                      fill="rgba(229,193,122,0.24)"
                      stroke="rgba(253,230,138,0.85)"
                      strokeWidth="1.1"
                    />
                  )}
                  <circle
                    cx={bead.cx}
                    cy={bead.cy}
                    r={bead.r}
                    fill={
                      isCurrent
                        ? `url(#${goldGradId})`
                        : isDone
                          ? `url(#${doneGradId})`
                          : `url(#${idleGradId})`
                    }
                    stroke={isCurrent ? '#fff7df' : 'rgba(255,255,255,0.22)'}
                    strokeWidth={isCurrent ? '1.3' : '0.6'}
                  />
                </g>
              );
            })}
          </svg>

          <p className="text-[10px] text-slate-400 text-center mt-1 leading-tight">
            {t.rosary.tapBeadHint}
          </p>
        </div>
      </div>
    </div>
  );
};
