import React from 'react';
import { AppLanguage } from '../types/calender';

interface LanguageFlagProps {
  code: AppLanguage;
  className?: string;
}

/**
 * Crisp inline SVG flags so every language shows a true color flag
 * consistently across Windows, Linux, macOS, Android, and iOS.
 */
export const LanguageFlag: React.FC<LanguageFlagProps> = ({
  code,
  className = 'w-5 h-3.5',
}) => {
  const renderArtwork = () => {
    switch (code) {
      case 'en':
        // United Kingdom (Union Jack)
        return (
          <>
            <rect width="60" height="40" fill="#012169" />
            <path d="M0 0L60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
            <path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="4.5" />
            <path d="M30 0V40M0 20H60" stroke="#fff" strokeWidth="12" />
            <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7" />
          </>
        );
      case 'fr':
        // France
        return (
          <>
            <rect width="20" height="40" x="0" fill="#002395" />
            <rect width="20" height="40" x="20" fill="#ffffff" />
            <rect width="20" height="40" x="40" fill="#ED2939" />
          </>
        );
      case 'it':
        // Italy
        return (
          <>
            <rect width="20" height="40" x="0" fill="#009246" />
            <rect width="20" height="40" x="20" fill="#ffffff" />
            <rect width="20" height="40" x="40" fill="#CE2B37" />
          </>
        );
      case 'zh':
        // China
        return (
          <>
            <rect width="60" height="40" fill="#DE2910" />
            <polygon
              points="12,5 13.8,10.5 19.6,10.5 14.9,13.9 16.7,19.4 12,16 7.3,19.4 9.1,13.9 4.4,10.5 10.2,10.5"
              fill="#FFDE00"
            />
            <circle cx="24" cy="7" r="2" fill="#FFDE00" />
            <circle cx="27.5" cy="11.5" r="2" fill="#FFDE00" />
            <circle cx="27.5" cy="17.5" r="2" fill="#FFDE00" />
            <circle cx="24" cy="22" r="2" fill="#FFDE00" />
          </>
        );
      case 'sw':
        // Tanzania
        return (
          <>
            <polygon points="0,0 60,0 0,40" fill="#1EB53A" />
            <polygon points="60,0 60,40 0,40" fill="#00A3DD" />
            <line x1="0" y1="40" x2="60" y2="0" stroke="#FCD116" strokeWidth="16" />
            <line x1="0" y1="40" x2="60" y2="0" stroke="#000000" strokeWidth="10.5" />
          </>
        );
      case 'nl':
        // Netherlands
        return (
          <>
            <rect width="60" height="13.4" y="0" fill="#AE1C28" />
            <rect width="60" height="13.4" y="13.3" fill="#ffffff" />
            <rect width="60" height="13.4" y="26.6" fill="#21468B" />
          </>
        );
      case 'de':
        // Germany
        return (
          <>
            <rect width="60" height="13.4" y="0" fill="#000000" />
            <rect width="60" height="13.4" y="13.3" fill="#DD0000" />
            <rect width="60" height="13.4" y="26.6" fill="#FFCE00" />
          </>
        );
      case 'es':
        // Spain
        return (
          <>
            <rect width="60" height="10" y="0" fill="#AA151B" />
            <rect width="60" height="20" y="10" fill="#F1BF00" />
            <rect width="60" height="10" y="30" fill="#AA151B" />
            <rect x="13" y="15" width="7" height="10" rx="2.5" fill="#AA151B" opacity="0.9" />
            <rect x="14.5" y="16.5" width="4" height="7" rx="1.2" fill="#F1BF00" opacity="0.6" />
          </>
        );
      case 'la':
        // Vatican City (for Lingua Latina)
        return (
          <>
            <rect width="30" height="40" x="0" fill="#FFE000" />
            <rect width="30" height="40" x="30" fill="#ffffff" />
            <path d="M39 27L51 15M51 27L39 15" stroke="#B8860B" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="45" cy="14" r="3.4" fill="#D4AF37" stroke="#8B6508" strokeWidth="0.9" />
            <circle cx="45" cy="21" r="2.2" fill="#ffffff" stroke="#B8860B" strokeWidth="1" />
          </>
        );
      default:
        return <rect width="60" height="40" fill="#94a3b8" />;
    }
  };

  return (
    <svg
      viewBox="0 0 60 40"
      aria-hidden="true"
      className={`${className} shrink-0 rounded-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.18)] ring-1 ring-black/15 dark:ring-white/25 overflow-hidden`}
      preserveAspectRatio="xMidYMid slice"
    >
      {renderArtwork()}
    </svg>
  );
};
