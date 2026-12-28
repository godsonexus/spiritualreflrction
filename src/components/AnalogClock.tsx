import React, { useEffect, useId, useState } from 'react';
import { UserPreferences } from '../types/calender';
import { CLOCK_STYLE_OPTIONS } from '../data/preferencesMeta';

interface AnalogClockProps {
  preferences: UserPreferences;
  size?: 'sm' | 'md' | 'lg';
  hideDigitalSummary?: boolean;
}

const ROMAN_NUMERALS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

export const AnalogClock: React.FC<AnalogClockProps> = ({
  preferences,
  size = 'md',
  hideDigitalSummary = false,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const dialGlowId = `dialGlow-${safeId}`;
  const mottoMaskGradId = `mottoMaskGrad-${safeId}`;
  const mottoMaskId = `mottoMask-${safeId}`;

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours();

  const secondAngle = seconds * 6;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const hourAngle = (hours % 12) * 30 + minutes * 0.5;

  const digitalTime = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: preferences.showSeconds ? '2-digit' : undefined,
    hour12: !preferences.clock24h,
  });

  const timezoneName = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';

  const dialSizeClass =
    size === 'lg'
      ? 'w-52 h-52 sm:w-64 sm:h-64'
      : size === 'sm'
        ? 'w-32 h-32 sm:w-36 sm:h-36 xl:w-40 xl:h-40'
        : 'w-44 h-44 sm:w-52 sm:h-52';

  const clockTheme =
    CLOCK_STYLE_OPTIONS.find((s) => s.id === (preferences.clockStyle || 'cathedral')) ||
    CLOCK_STYLE_OPTIONS[0];
  const isLightDial = clockTheme.id === 'ivory';
  const hourMarkStroke = isLightDial ? '#8f5e16' : 'var(--accent-hex)';
  const innerRingStroke = isLightDial ? 'rgba(30,41,59,0.16)' : 'rgba(255,255,255,0.08)';
  const outerRingStroke = isLightDial ? 'rgba(143,94,22,0.38)' : 'rgba(229,193,122,0.28)';
  const numeralPrimaryFill = isLightDial ? '#1e293b' : '#f8e7c2';
  const numeralSecondaryFill = isLightDial ? 'rgba(30,41,59,0.78)' : 'rgba(226,232,240,0.78)';
  const mottoFill = isLightDial ? 'rgba(120,76,20,0.75)' : 'rgba(229,193,122,0.58)';

  return (
    <div className={`flex flex-col items-center ${size === 'sm' ? 'gap-2' : 'gap-3'}`}>
      {/* Luxury 3D Glass Watch Dial */}
      <div
        className={`relative ${dialSizeClass} rounded-full ${size === 'sm' ? 'p-2' : 'p-2.5'} transition-all duration-300`}
        style={{
          background: clockTheme.bezelBg,
          boxShadow:
            '0 22px 48px -12px rgba(0,0,0,0.65), 0 0 36px -10px rgba(var(--accent-rgb), 0.28), inset 0 1px 1px rgba(255,255,255,0.4)',
        }}
      >
        <div
          className="relative w-full h-full rounded-full border border-white/15 overflow-hidden shadow-inner transition-colors duration-300"
          style={{ backgroundColor: clockTheme.dialBg }}
        >
          {/* Top glass reflection sheen */}
          <div
            className="pointer-events-none absolute inset-x-4 top-1 h-1/2 rounded-t-full opacity-25"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 100%)',
            }}
          />

          <svg viewBox="0 0 200 200" className="w-full h-full" aria-label={`Analog clock showing ${digitalTime}`}>
            <defs>
              <radialGradient id={dialGlowId} cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor={isLightDial ? 'rgba(212,175,112,0.16)' : 'rgba(229,193,122,0.14)'} />
                <stop offset="100%" stopColor="rgba(5,8,17,0)" />
              </radialGradient>
              <linearGradient id={mottoMaskGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="18%" stopColor="white" stopOpacity="1" />
                <stop offset="82%" stopColor="white" stopOpacity="1" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <mask id={mottoMaskId} maskUnits="userSpaceOnUse" x="54" y="124" width="92" height="16">
                <rect x="54" y="124" width="92" height="16" fill={`url(#${mottoMaskGradId})`} />
              </mask>
            </defs>

            <circle cx="100" cy="100" r="95" fill={`url(#${dialGlowId})`} />
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke={outerRingStroke}
              strokeWidth="0.8"
            />
            <circle
              cx="100"
              cy="100"
              r="84"
              fill="none"
              stroke={innerRingStroke}
              strokeWidth="0.6"
            />

            {/* Minute ticks */}
            {Array.from({ length: 60 }).map((_, idx) => {
              const isHour = idx % 5 === 0;
              const angle = (idx * 6 * Math.PI) / 180;
              const r1 = isHour ? 79 : 84;
              const r2 = 88;
              const x1 = 100 + r1 * Math.sin(angle);
              const y1 = 100 - r1 * Math.cos(angle);
              const x2 = 100 + r2 * Math.sin(angle);
              const y2 = 100 - r2 * Math.cos(angle);
              return (
                <line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isHour ? hourMarkStroke : clockTheme.tickColor}
                  strokeWidth={isHour ? 1.8 : 0.7}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Hour markers */}
            {preferences.clockNumerals !== 'minimal' &&
              Array.from({ length: 12 }).map((_, idx) => {
                const angle = (idx * 30 * Math.PI) / 180;
                const r = 67;
                const x = 100 + r * Math.sin(angle);
                const y = 100 - r * Math.cos(angle) + 3.5;
                const label =
                  preferences.clockNumerals === 'roman'
                    ? ROMAN_NUMERALS[idx]
                    : idx === 0
                      ? '12'
                      : String(idx);
                return (
                  <text
                    key={idx}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    fill={idx % 3 === 0 ? numeralPrimaryFill : numeralSecondaryFill}
                    fontSize={preferences.clockNumerals === 'roman' ? '8.5' : '9.5'}
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    fontWeight="600"
                  >
                    {label}
                  </text>
                );
              })}

            {/* Flowing Roman motto inside dial */}
            <g mask={`url(#${mottoMaskId})`}>
              <g className="clock-motto-marquee">
                <text
                  x="100"
                  y="134"
                  textAnchor="middle"
                  fill={mottoFill}
                  fontSize="6.5"
                  letterSpacing="1.8"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                >
                  Deus Caritas Est
                </text>
              </g>
            </g>

            {/* Hour hand */}
            <g transform={`rotate(${hourAngle} 100 100)`}>
              <line
                x1="100"
                y1="108"
                x2="100"
                y2="54"
                stroke={clockTheme.handColor}
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <line
                x1="100"
                y1="96"
                x2="100"
                y2="58"
                stroke={hourMarkStroke}
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </g>

            {/* Minute hand */}
            <g transform={`rotate(${minuteAngle} 100 100)`}>
              <line
                x1="100"
                y1="112"
                x2="100"
                y2="34"
                stroke={clockTheme.handColor}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>

            {/* Second hand */}
            {preferences.showSeconds && (
              <g transform={`rotate(${secondAngle} 100 100)`}>
                <line
                  x1="100"
                  y1="116"
                  x2="100"
                  y2="27"
                  stroke={hourMarkStroke}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Center jewel pin */}
            <circle cx="100" cy="100" r="4.5" fill={hourMarkStroke} />
            <circle cx="100" cy="100" r="2" fill={isLightDial ? '#f8fafc' : '#0f172a'} />
          </svg>
        </div>
      </div>

      {/* Crisp tabular digital readout */}
      {!hideDigitalSummary && (
        <div className="text-center">
          <div className="font-mono-tabular text-sm font-medium tracking-wider text-slate-900 dark:text-amber-100/95">
            {digitalTime}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[190px]">
            {timezoneName.replace(/_/g, ' ')}
          </div>
        </div>
      )}
    </div>
  );
};
