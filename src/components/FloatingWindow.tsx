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

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const RESIZE_CURSORS: Record<ResizeDir, string> = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  nw: 'nwse-resize',
  se: 'nwse-resize',
};

const RESIZE_HANDLES: { dir: ResizeDir; className: string; label: string }[] = [
  { dir: 'n', className: 'top-0 inset-x-3.5 h-1.5 cursor-ns-resize z-30', label: 'Resize window from top edge' },
  { dir: 's', className: 'bottom-0 inset-x-3.5 h-2 cursor-ns-resize z-30', label: 'Resize window from bottom edge' },
  { dir: 'w', className: 'left-0 inset-y-3.5 w-2 cursor-ew-resize z-30', label: 'Resize window from left edge' },
  { dir: 'e', className: 'right-0 inset-y-3.5 w-2 cursor-ew-resize z-30', label: 'Resize window from right edge' },
  { dir: 'nw', className: 'top-0 left-0 w-3.5 h-3.5 cursor-nwse-resize z-40', label: 'Resize window from top-left corner' },
  { dir: 'ne', className: 'top-0 right-0 w-3.5 h-3.5 cursor-nesw-resize z-40', label: 'Resize window from top-right corner' },
  { dir: 'sw', className: 'bottom-0 left-0 w-4 h-4 cursor-nesw-resize z-40', label: 'Resize window from bottom-left corner' },
];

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

  const sectionRef = useRef<HTMLElement | null>(null);
  const dragStateRef = useRef<{
    mode: 'drag' | 'resize';
    dir?: ResizeDir;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);
  const bodyRestoreRef = useRef<{ cursor: string; userSelect: string } | null>(null);

  const restoreBodyInteraction = () => {
    if (bodyRestoreRef.current) {
      document.body.style.cursor = bodyRestoreRef.current.cursor;
      document.body.style.userSelect = bodyRestoreRef.current.userSelect;
      bodyRestoreRef.current = null;
    }
  };

  const lockBodyInteraction = (cursor: string) => {
    if (!bodyRestoreRef.current) {
      bodyRestoreRef.current = {
        cursor: document.body.style.cursor,
        userSelect: document.body.style.userSelect,
      };
    }
    document.body.style.cursor = cursor;
    document.body.style.userSelect = 'none';
  };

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
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (state.mode === 'drag') {
        const maxX = Math.max(12, vw - Math.min(state.origW, vw - 16));
        const maxY = Math.max(12, vh - 110);
        const nextX = Math.min(maxX, Math.max(8, state.origX + dx));
        const nextY = Math.min(maxY, Math.max(8, state.origY + dy));
        onUpdateGeometry({ x: nextX, y: nextY });
        return;
      }

      const dir = state.dir || 'se';
      const minW = isMobile ? 290 : 380;
      const minH = 260;
      const padLeft = isMobile ? 6 : 8;
      const padTop = isMobile ? 6 : 8;
      const padRight = isMobile ? 6 : 12;
      const padBottom = isMobile ? 76 : 84;

      const patch: Partial<Pick<FloatingWindowState, 'x' | 'y' | 'width' | 'height'>> = {};

      if (dir.includes('e')) {
        const maxW = Math.max(minW, vw - padRight - state.origX);
        patch.width = Math.min(maxW, Math.max(minW, state.origW + dx));
      } else if (dir.includes('w')) {
        const origRight = state.origX + state.origW;
        const maxLeft = Math.max(padLeft, origRight - minW);
        const nextX = Math.min(maxLeft, Math.max(padLeft, state.origX + dx));
        patch.x = nextX;
        patch.width = origRight - nextX;
      }

      if (dir.includes('s')) {
        const maxH = Math.max(minH, vh - padBottom - state.origY);
        patch.height = Math.min(maxH, Math.max(minH, state.origH + dy));
      } else if (dir.includes('n')) {
        const origBottom = state.origY + state.origH;
        const maxTop = Math.max(padTop, origBottom - minH);
        const nextY = Math.min(maxTop, Math.max(padTop, state.origY + dy));
        patch.y = nextY;
        patch.height = origBottom - nextY;
      }

      onUpdateGeometry(patch);
    };

    const endInteraction = () => {
      if (!dragStateRef.current) return;
      dragStateRef.current = null;
      restoreBodyInteraction();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endInteraction);
    window.addEventListener('pointercancel', endInteraction);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endInteraction);
      window.removeEventListener('pointercancel', endInteraction);
      restoreBodyInteraction();
    };
  }, [isMobile, onUpdateGeometry]);

  const startResize = (dir: ResizeDir) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    e.preventDefault();
    onFocus();
    const rect = sectionRef.current?.getBoundingClientRect();
    dragStateRef.current = {
      mode: 'resize',
      dir,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect ? rect.left : win.x,
      origY: rect ? rect.top : win.y,
      origW: rect ? rect.width : win.width,
      origH: rect ? rect.height : win.height,
    };
    lockBodyInteraction(RESIZE_CURSORS[dir]);
  };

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
      ref={sectionRef}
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
          lockBodyInteraction('grabbing');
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

      {/* All-Sides & Corner Resize Handles */}
      {!win.isMaximized && (
        <>
          {RESIZE_HANDLES.map(({ dir, className, label }) => (
            <div
              key={dir}
              data-resize-handle={dir}
              onPointerDown={startResize(dir)}
              aria-label={label}
              title="Drag to resize window"
              className={`absolute ${className} touch-none`}
            />
          ))}
          <div
            data-resize-handle="se"
            onPointerDown={startResize('se')}
            title="Drag to resize window"
            aria-label="Resize window from bottom-right corner"
            className="absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize z-40 touch-none flex items-end justify-end p-1.5 text-slate-400 dark:text-amber-200/50 hover:text-amber-300"
          >
            <svg viewBox="0 0 12 12" className="w-3 h-3">
              <path d="M11 3 L3 11 M11 7 L7 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
        </>
      )}
    </section>
  );
};
