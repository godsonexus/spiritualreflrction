import React from 'react';
import { BrandingConfig } from '../types/calender';

export const DEFAULT_HEADER_PHOTO =
  '/assets/aistudio/file_00000000f07c8211abfafa767988011b_0695e2f6.png';

export const DEFAULT_HEADER_BG_PHOTO =
  '/assets/aistudio/rene-stockman_bf4e382e.jpeg';

export const DEFAULT_HEADER_BG_PHOTO_ALT =
  '/assets/aistudio/Screenshot_20261222_195628_Docs_Reader_-_Word_Office_02d2967e.png';

export const DEFAULT_FR_TRIEST_PHOTO =
  '/assets/aistudio/brecht53_0-205x300_bee865ed.jpg';

interface LogoEmblemProps {
  branding: BrandingConfig;
  size?: 'sm' | 'header' | 'md' | 'lg';
  onClick?: () => void;
  title?: string;
}

export const LogoEmblem: React.FC<LogoEmblemProps> = ({
  size = 'lg',
  onClick,
  title = 'Brothers of Charity — Deus Caritas Est',
}) => {
  const dims =
    size === 'sm'
      ? 'w-10 h-10'
      : size === 'header'
        ? 'w-11 h-11 sm:w-[56px] sm:h-[56px]'
        : size === 'md'
          ? 'w-14 h-14'
          : 'w-20 h-20 md:w-24 md:h-24';

  const shapeClass = 'rounded-full';

  const sharedStyle: React.CSSProperties = {
    background: '#081226',
    border: '1px solid rgba(250, 204, 21, 0.45)',
    boxShadow:
      '0 4px 12px -4px rgba(0, 0, 0, 0.42), 0 0 0 1px rgba(255, 255, 255, 0.14) inset',
  };

  const content = (
    <img
      src={DEFAULT_HEADER_PHOTO}
      alt="Brothers of Charity — Deus Caritas Est"
      referrerPolicy="no-referrer"
      className="w-full h-full object-cover select-none pointer-events-none"
      style={{
        objectPosition: '50% 47.5%',
        transform: 'translateY(1.2%) scale(1.06)',
      }}
    />
  );

  if (!onClick) {
    return (
      <div
        title={title}
        className={`relative ${dims} ${shapeClass} flex items-center justify-center overflow-hidden shrink-0`}
        style={sharedStyle}
      >
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`group relative ${dims} ${shapeClass} flex items-center justify-center overflow-hidden transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60 cursor-pointer shrink-0`}
      style={sharedStyle}
    >
      {content}
    </button>
  );
};
