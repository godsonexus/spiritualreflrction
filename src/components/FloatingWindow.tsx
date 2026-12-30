import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Minus, Move, X } from 'lucide-react';
import { FloatingWindowState } from '../types/calender';

interface FloatingWindowProps {
  win: FloatingWindowState;
  isActive?: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onUpdateGeometry: (patch: Partial<Pick<FloatingWindowState, 'x' | 'y' | 'width' | 'height'>>) => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const FloatingWindow: React.FC<FloatingWindowProps> = ({
  win,
  isActive = false,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onUpdateGeometry,
  icon,
  children,
}) => {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  const dragStateRef = useRef<{
    mode: 'drag' | 'resize';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state) return;

      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;

      if (state.mode === 'drag') {
        const maxX = Math.max(12, window.innerWidth - Math.min(state.origW, window.innerWidth - 16));
        const maxY = Math.max(12, window.innerHeight - 110);
        const nextX = Math.min(maxX, Math.max(8, state.origX + dx));
        const nextY = Math.min(maxY, Math.max(8, state.origY + dy));
        onUpdateGeometry({ x: nextX, y: nextY });
      } else {
        const minW = isMobile ? 290 : 380;
        const minH = 260;
        const maxW = window.innerWidth - state.origX - 12;
        const maxH = window.innerHeight - state.origY - 84;
        const nextW = Math.min(maxW, Math.max(minW, state.origW + dx));
        const nextH = Math.min(maxH, Math.max(minH, state.origH + dy));
        onUpdateGeometry({ width: nextW, height: nextH });
      }
    };

    const onPointerUp = () => {
      dragStateRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [isMobile, onUpdateGeometry]);

  if (!win.isOpen || win.isMinimized) return null;

  const effectiveStyle: React.CSSProperties = win.isMaximized
    ? {
        left: isMobile ? 6 : 16,
        top: isMobile ? 6 : 16,
        width: isMobile ? 'calc(100vw - 12px)' : 'calc(100vw - 32px)',
        height: isMobile ? 'calc(100dvh - 86px)' : 'calc(100dvh - 104px)',
        zIndex: win.zIndex,
      }
    : isMobile
      ? {
          left: Math.min(win.x, Math.max(8, window.innerWidth - Math.min(win.width, window.innerWidth - 16))),
          top: Math.min(win.y, Math.max(8, window.innerHeight - 280)),
          width: Math.min(win.width, window.innerWidth - 16),
          height: Math.min(win.height, window.innerHeight - 110),
          zIndex: win.zIndex,
        }
      : {
          left: win.x,
          top: win.y,
          width: win.width,
          height: win.height,
          zIndex: win.zIndex,
        };

  return (
    <section
      role="dialog"
      aria-label={win.title}
      onPointerDown={onFocus}
      style={effectiveStyle}
      className={`fixed glass-window ${isActive ? 'glass-window-active' : ''} rounded-2xl flex flex-col overflow-hidden transition-[box-shadow,border-color] duration-150`}
    >
      {/* Simple Thin Specular Shine Line */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px z-20"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(var(--accent-rgb), 0.5) 25%, rgba(255, 255, 255, 0.82) 50%, rgba(var(--accent-rgb), 0.5) 75%, transparent 100%)',
        }}
      />

      {/* Draggable Title Bar */}
      <div
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          if (win.isMaximized) return;
          onFocus();
          dragStateRef.current = {
            mode: 'drag',
            startX: e.clientX,
            startY: e.clientY,
            origX: win.x,
            origY: win.y,
            origW: win.width,
            origH: win.height,
          };
        }}
        className="flex items-center justify-between gap-2.5 px-3.5 py-1.5 border-b border-slate-900/10 dark:border-white/10 bg-slate-100/60 dark:bg-white/[0.03] select-none cursor-grab active:cursor-grabbing touch-none shrink-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon && <span className="accent-text shrink-0">{icon}</span>}
          <h2 className="font-display text-base sm:text-[17px] font-semibold tracking-wide text-slate-900 dark:text-amber-50 truncate leading-snug">
            {win.title}
          </h2>
          {!win.isMaximized && (
            <Move className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 hidden sm:inline shrink-0" />
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onMinimize}
            title="Minimize window"
            aria-label="Minimize window"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            title={win.isMaximized ? 'Restore window' : 'Maximize window'}
            aria-label={win.isMaximized ? 'Restore window' : 'Maximize window'}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {win.isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close window"
            aria-label="Close window"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-rose-500/20 hover:text-rose-500 dark:hover:text-rose-300 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Window Body */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-2.5 sm:p-3 flex flex-col">
        <div className="flex-1">{children}</div>
        <footer className="mt-2 pt-1.5 border-t border-slate-900/10 dark:border-white/10 text-center text-[11px] sm:text-xs shrink-0">
          <span className="deus-caritas-animated">Deus Caritas Est</span>
        </footer>
      </div>

      {/* Resize Handle */}
      {!win.isMaximized && (
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            onFocus();
            dragStateRef.current = {
              mode: 'resize',
              startX: e.clientX,
              startY: e.clientY,
              origX: win.x,
              origY: win.y,
              origW: win.width,
              origH: win.height,
            };
          }}
          title="Drag to resize window"
          aria-label="Resize window"
          className="absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize touch-none flex items-end justify-end p-1.5 text-slate-400 dark:text-amber-200/50 hover:text-amber-300"
        >
          <svg viewBox="0 0 12 12" className="w-3 h-3">
            <path d="M11 3 L3 11 M11 7 L7 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </section>
  );
};
