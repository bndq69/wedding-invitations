import React from 'react';
import type { ThemeConfig } from '../themes/themes';

export type OrnamentKind = ThemeConfig['ornamentKind'];

export function getDividerSvgString(kind: OrnamentKind, color: string): string {
  switch (kind) {
    case 'boho': // Andalusian Arch
      return `<svg viewBox="0 0 220 26" width="190" height="22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 13H80M140 13H208" stroke="${color}" stroke-width="1" opacity="0.6"/><path d="M88 13C96 5.5 103 3.5 110 2.5C117 3.5 124 5.5 132 13C124 20.5 117 22.5 110 23.5C103 22.5 96 20.5 88 13Z" stroke="${color}" stroke-width="1.25"/><path d="M98 13C103 8.5 106.5 7.5 110 7C113.5 7.5 117 8.5 122 13C117 17.5 113.5 18.5 110 19C106.5 18.5 103 17.5 98 13Z" fill="${color}" fill-opacity="0.22"/><circle cx="110" cy="13" r="2.2" fill="${color}"/></svg>`;
    case 'islamic': // Geometric Arabesque
      return `<svg viewBox="0 0 220 26" width="190" height="22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 13H82M138 13H208" stroke="${color}" stroke-width="1" opacity="0.65"/><rect x="102" y="5" width="16" height="16" stroke="${color}" stroke-width="1.2"/><rect x="102" y="5" width="16" height="16" transform="rotate(45 110 13)" stroke="${color}" stroke-width="1.2"/><circle cx="110" cy="13" r="2.3" fill="${color}"/><path d="M86 13L92 9L96 13L92 17ZM134 13L128 9L124 13L128 17Z" stroke="${color}" stroke-width="1"/></svg>`;
    case 'royal': // Gatsby Art Deco
      return `<svg viewBox="0 0 220 26" width="190" height="22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 13H78M142 13H208" stroke="${color}" stroke-width="1.15"/><path d="M26 16H72M148 16H194" stroke="${color}" stroke-width="0.65" opacity="0.5"/><path d="M88 13L110 3L132 13L110 23Z" stroke="${color}" stroke-width="1.25"/><path d="M99 13L110 7.5L121 13L110 18.5Z" stroke="${color}" stroke-width="0.95" opacity="0.8"/><circle cx="110" cy="13" r="2.2" fill="${color}"/></svg>`;
    case 'floral': // Fine-Line Botanical
      return `<svg viewBox="0 0 220 26" width="190" height="22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 13H84M136 13H204" stroke="${color}" stroke-width="0.95" opacity="0.55"/><path d="M90 13C95 8 102 8 106 13C102 18 95 18 90 13Z" stroke="${color}" stroke-width="1.1" fill="${color}" fill-opacity="0.18"/><path d="M130 13C125 8 118 8 114 13C118 18 125 18 130 13Z" stroke="${color}" stroke-width="1.1" fill="${color}" fill-opacity="0.18"/><path d="M110 4C112 9 112 17 110 22C108 17 108 9 110 4Z" stroke="${color}" stroke-width="1.1"/></svg>`;
    case 'midnight': // Royal Crest
      return `<svg viewBox="0 0 220 26" width="190" height="22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 13H80M140 13H206" stroke="${color}" stroke-width="1" opacity="0.65"/><ellipse cx="110" cy="13" rx="18" ry="8" stroke="${color}" stroke-width="1.2"/><path d="M101 13L110 8L119 13L110 18Z" fill="${color}" fill-opacity="0.24" stroke="${color}" stroke-width="0.95"/><path d="M80 13C84 9 88 9 91 13M140 13C136 9 132 9 129 13" stroke="${color}" stroke-width="1"/></svg>`;
    case 'minimal': // Modern Arch
    default:
      return `<svg viewBox="0 0 220 20" width="175" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="18" y1="10" x2="94" y2="10" stroke="${color}" stroke-width="0.95" opacity="0.55"/><path d="M110 5L115 10L110 15L105 10Z" stroke="${color}" stroke-width="1.15"/><line x1="126" y1="10" x2="202" y2="10" stroke="${color}" stroke-width="0.95" opacity="0.55"/></svg>`;
  }
}

/**
 * Corner ornaments are strictly authored in Top-Left coordinates (x=2 hugs left, y=2 hugs top)
 * and mounted with physical CSS left/right + scaleX/scaleY so they NEVER invert in RTL or LTR.
 */
export function getHeroCornerSvg(kind: OrnamentKind, color: string): string {
  switch (kind) {
    case 'boho': // Andalusian bottom corners (arch occupies the top)
      return `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 42V11C2 6 6 2 11 2H42" stroke="${color}" stroke-width="1.25" opacity="0.85"/><path d="M9 32C9 18.5 18.5 9 32 9" stroke="${color}" stroke-width="0.85" opacity="0.55"/><circle cx="10" cy="10" r="1.8" fill="${color}"/></svg>`;
    case 'islamic': // Geometric Arabesque Khatam corner
      return `<svg viewBox="0 0 48 48" width="40" height="40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 44V9H9V2H44" stroke="${color}" stroke-width="1.3"/><path d="M8 36V14L14 8H36" stroke="${color}" stroke-width="0.85" opacity="0.6"/><rect x="10" y="10" width="12" height="12" stroke="${color}" stroke-width="1"/><rect x="10" y="10" width="12" height="12" transform="rotate(45 16 16)" stroke="${color}" stroke-width="1"/><circle cx="16" cy="16" r="1.7" fill="${color}"/></svg>`;
    case 'royal': // Gatsby Art Deco stepped corner + sunburst
      return `<svg viewBox="0 0 48 48" width="40" height="40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 44V13H13V2H44" stroke="${color}" stroke-width="1.45"/><path d="M7 37V17H17V7H37" stroke="${color}" stroke-width="0.85" opacity="0.72"/><path d="M2 24A22 22 0 0 0 24 2" stroke="${color}" stroke-width="0.9" opacity="0.65"/><path d="M13 13L26 26M13 13L29 19M13 13L19 29" stroke="${color}" stroke-width="0.9" opacity="0.65"/><rect x="11.5" y="11.5" width="3.5" height="3.5" fill="${color}"/></svg>`;
    case 'floral': // Fine-line Botanical olive sprig corner
      return `<svg viewBox="0 0 52 52" width="44" height="44" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 46C5 26 17 10 46 5" stroke="${color}" stroke-width="1.05" opacity="0.82"/><path d="M16 16C19 9 27 8 28 14C23 19 18 20 16 16Z" stroke="${color}" stroke-width="1" fill="${color}" fill-opacity="0.16"/><path d="M29 10C33 4 40 4 40 10C35 13 31 13 29 10Z" stroke="${color}" stroke-width="0.95" fill="${color}" fill-opacity="0.12"/><path d="M10 29C4 33 4 40 10 40C13 35 13 31 10 29Z" stroke="${color}" stroke-width="0.95" fill="${color}" fill-opacity="0.12"/><path d="M11 20C6 17 7 11 13 11C14 15 13 19 11 20Z" stroke="${color}" stroke-width="0.95"/><circle cx="22" cy="22" r="1.4" fill="${color}" opacity="0.72"/></svg>`;
    case 'midnight': // Royal Filigree Crest corner
      return `<svg viewBox="0 0 48 48" width="40" height="40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 42V13C2 7 7 2 13 2H42" stroke="${color}" stroke-width="1.3"/><path d="M9 35C9 22 13 14 20 10.5C24 8.5 30 8.5 35 8.5" stroke="${color}" stroke-width="0.9" opacity="0.7"/><path d="M12 22C8 22 6.5 18 9.5 15.5C12.5 13.5 16 16.5 13.5 19.5" stroke="${color}" stroke-width="1"/><path d="M22 12C22 8 18 6.5 15.5 9.5C13.5 12.5 16.5 16 19.5 13.5" stroke="${color}" stroke-width="1"/><circle cx="11" cy="11" r="1.8" fill="${color}"/></svg>`;
    case 'minimal': // Modern Arch minimal corner
    default:
      return `<svg viewBox="0 0 44 44" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 26V10C3 6.1 6.1 3 10 3H26" stroke="${color}" stroke-width="1.15" opacity="0.8"/><circle cx="8.5" cy="8.5" r="1.3" fill="${color}" opacity="0.7"/></svg>`;
  }
}

export function getHeroTopCapSvg(kind: OrnamentKind, color: string): string {
  switch (kind) {
    case 'boho': // Andalusian ogive arch header
      return `<svg viewBox="0 0 280 62" class="w-full h-auto block" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 62V42C12 22 66 15 140 3C214 15 268 22 268 42V62" stroke="${color}" stroke-width="1.3" opacity="0.82"/><path d="M24 62V44C24 28 74 21 140 10C206 21 256 28 256 44V62" stroke="${color}" stroke-width="0.75" opacity="0.45"/><path d="M140 3L144.5 10L140 17L135.5 10Z" fill="${color}"/><path d="M120 14C128 11 134 13 140 17C146 13 152 11 160 14" stroke="${color}" stroke-width="1" opacity="0.78"/></svg>`;
    case 'islamic': // Khatam star medallion
      return `<svg viewBox="0 0 280 30" class="w-full h-auto block" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M48 15H114M166 15H232" stroke="${color}" stroke-width="0.85" opacity="0.55"/><rect x="131" y="6" width="18" height="18" stroke="${color}" stroke-width="1.15"/><rect x="131" y="6" width="18" height="18" transform="rotate(45 140 15)" stroke="${color}" stroke-width="1.15"/><circle cx="140" cy="15" r="2.4" fill="${color}"/></svg>`;
    case 'royal': // Gatsby sunburst fan pediment
      return `<svg viewBox="0 0 280 28" class="w-full h-auto block" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M108 23L140 5L172 23" stroke="${color}" stroke-width="1.2"/><path d="M120 23L140 12L160 23" stroke="${color}" stroke-width="0.9" opacity="0.72"/><path d="M140 5V23M126 14L140 23M154 14L140 23" stroke="${color}" stroke-width="0.8" opacity="0.6"/><circle cx="140" cy="5" r="2" fill="${color}"/></svg>`;
    case 'floral': // Arched olive twig top wreath
      return `<svg viewBox="0 0 280 28" class="w-full h-auto block" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M96 18C115 18 127 14 140 9C153 14 165 18 184 18" stroke="${color}" stroke-width="0.95" opacity="0.75"/><path d="M120 15C123 9.5 130 8.5 133 13C128 17.5 123 17.5 120 15Z" stroke="${color}" stroke-width="0.95" fill="${color}" fill-opacity="0.16"/><path d="M160 15C157 9.5 150 8.5 147 13C152 17.5 157 17.5 160 15Z" stroke="${color}" stroke-width="0.95" fill="${color}" fill-opacity="0.16"/><circle cx="140" cy="7.5" r="1.9" fill="${color}"/></svg>`;
    case 'midnight': // Royal Crown Crest
      return `<svg viewBox="0 0 280 30" class="w-full h-auto block" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M84 19H114M166 19H196" stroke="${color}" stroke-width="0.85" opacity="0.52"/><path d="M122 22L126 9L134 15.5L140 5.5L146 15.5L154 9L158 22Z" stroke="${color}" stroke-width="1.2" fill="${color}" fill-opacity="0.14"/><line x1="122" y1="25.5" x2="158" y2="25.5" stroke="${color}" stroke-width="1.1"/><circle cx="140" cy="4" r="1.5" fill="${color}"/></svg>`;
    case 'minimal': // Minimal diamond crest
    default:
      return `<svg viewBox="0 0 280 26" class="w-full h-auto block" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M140 6L146 13L140 20L134 13Z" stroke="${color}" stroke-width="1.15" fill="${color}" fill-opacity="0.16"/><circle cx="140" cy="13" r="1.6" fill="${color}"/></svg>`;
  }
}

export function getFrameIconSvg(kind: OrnamentKind, color: string): string {
  switch (kind) {
    case 'boho':
      return `<svg viewBox="0 0 24 28" width="20" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 25V13C4 7 8 4 12 2.5C16 4 20 7 20 13V25H4Z" stroke="${color}" stroke-width="1.5"/><path d="M7.5 23V14C7.5 9.5 9.8 7.5 12 6C14.2 7.5 16.5 9.5 16.5 14V23" stroke="${color}" stroke-width="0.9" opacity="0.65"/></svg>`;
    case 'islamic':
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="12" height="12" stroke="${color}" stroke-width="1.4"/><rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" stroke="${color}" stroke-width="1.4"/><circle cx="12" cy="12" r="2" fill="${color}"/></svg>`;
    case 'royal':
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 20V8H8V3H20" stroke="${color}" stroke-width="1.5"/><path d="M3 14A11 11 0 0 0 14 3" stroke="${color}" stroke-width="1.1"/><path d="M8 8L18 18" stroke="${color}" stroke-width="1.1"/></svg>`;
    case 'floral':
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 20C6 12 12 6 20 4" stroke="${color}" stroke-width="1.3"/><path d="M9 10C11 6 15 6 15 10C12 13 10 13 9 10Z" stroke="${color}" stroke-width="1.1" fill="${color}" fill-opacity="0.2"/><path d="M7 16C4 14 5 10 8 11C9 13 9 15 7 16Z" stroke="${color}" stroke-width="1.1" fill="${color}" fill-opacity="0.2"/></svg>`;
    case 'midnight':
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 17L6.5 8L10.5 12.5L12 5L13.5 12.5L17.5 8L20 17Z" stroke="${color}" stroke-width="1.4" fill="${color}" fill-opacity="0.16"/><line x1="4" y1="20" x2="20" y2="20" stroke="${color}" stroke-width="1.4"/></svg>`;
    case 'minimal':
    default:
      return `<svg viewBox="0 0 24 28" width="20" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 25V11A8 8 0 0 1 20 11V25Z" stroke="${color}" stroke-width="1.5"/><path d="M12 7L14 9.5L12 12L10 9.5Z" fill="${color}"/></svg>`;
  }
}

export function getHeroCardStyle(theme: ThemeConfig): React.CSSProperties {
  switch (theme.ornamentKind) {
    case 'royal':
      return {
        backgroundColor: theme.surface,
        borderColor: theme.accent,
        boxShadow: `inset 0 0 0 6px ${theme.surface}, inset 0 0 0 7px ${theme.border}, 0 20px 50px rgba(0,0,0,0.45)`,
        borderRadius: '0.5rem',
      };
    case 'floral':
      return {
        backgroundColor: theme.surface,
        borderColor: theme.border,
        boxShadow: `inset 0 0 0 7px ${theme.surface}, inset 0 0 0 8px ${theme.border}, 0 18px 40px rgba(216,167,177,0.18)`,
        borderRadius: '1.75rem',
      };
    case 'islamic':
      return {
        backgroundColor: theme.surface,
        borderColor: '#C49A3B',
        boxShadow: `inset 0 0 0 6px ${theme.surface}, inset 0 0 0 7.5px rgba(196, 154, 59, 0.4), 0 18px 40px rgba(15,81,50,0.08)`,
        borderRadius: '1.15rem',
      };
    case 'boho':
      return {
        backgroundColor: theme.surface,
        borderColor: theme.accent,
        boxShadow: `inset 0 0 0 5px ${theme.surface}, inset 0 0 0 6px ${theme.border}, 0 16px 36px rgba(58, 38, 30, 0.1)`,
        borderRadius: '9rem 9rem 1.25rem 1.25rem / 5.5rem 5.5rem 1.25rem 1.25rem',
      };
    case 'midnight':
      return {
        backgroundColor: theme.surface,
        backgroundImage: `radial-gradient(circle at top, rgba(192,199,214,0.12), ${theme.surface} 65%)`,
        borderColor: theme.accent,
        boxShadow: `inset 0 0 0 6px ${theme.surface}, inset 0 0 0 7px ${theme.border}, 0 0 40px rgba(192,199,214,0.14)`,
        borderRadius: '1.35rem',
      };
    case 'minimal':
    default:
      return {
        backgroundColor: theme.surface,
        borderColor: theme.accent,
        boxShadow: `inset 0 0 0 5px ${theme.surface}, inset 0 0 0 6px ${theme.border}, 0 10px 28px rgba(30, 36, 27, 0.06)`,
        borderRadius: '8rem 8rem 0.75rem 0.75rem',
      };
  }
}

export function getSectionCardStyle(theme: ThemeConfig): React.CSSProperties {
  if (theme.ornamentKind === 'minimal') {
    return {
      backgroundColor: theme.surface,
      borderColor: theme.border,
      borderRadius: '0.75rem',
    };
  }
  if (theme.ornamentKind === 'royal') {
    return {
      backgroundColor: theme.surface,
      borderColor: theme.border,
      borderRadius: '0.5rem',
    };
  }
  if (theme.ornamentKind === 'boho') {
    return {
      backgroundColor: theme.surface,
      borderColor: theme.border,
      borderRadius: '1.75rem',
    };
  }
  return {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderRadius: '1.25rem',
  };
}

export const ThemeDivider: React.FC<{ theme: ThemeConfig }> = ({ theme }) => (
  <div
    className="flex justify-center my-4 select-none"
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: getDividerSvgString(theme.ornamentKind, theme.accent) }}
  />
);

export const ThemeHeroCorners: React.FC<{
  theme: ThemeConfig;
  topOffsetPx?: number;
}> = ({ theme, topOffsetPx = 0 }) => {
  const cornerColor = theme.ornamentKind === 'islamic' ? '#C49A3B' : theme.accent;
  const cornerSvg = getHeroCornerSvg(theme.ornamentKind, cornerColor);
  const topCapSvg = getHeroTopCapSvg(theme.ornamentKind, cornerColor);
  const isArchTop = theme.ornamentKind === 'boho' || theme.ornamentKind === 'minimal';
  const topPos = `${8 + topOffsetPx}px`;

  return (
    <>
      {/* Architectural Top Arch / Crest Header */}
      <div
        className="pointer-events-none select-none absolute inset-x-3 flex justify-center opacity-85"
        style={{ top: topPos }}
        aria-hidden="true"
      >
        <div
          className="w-full max-w-[220px] sm:max-w-[260px]"
          dangerouslySetInnerHTML={{ __html: topCapSvg }}
        />
      </div>

      {/* Physical Left/Right placement guarantees zero RTL inversion */}
      {!isArchTop && (
        <>
          <div
            className="pointer-events-none select-none absolute left-2.5 opacity-85"
            style={{ top: topPos }}
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: cornerSvg }}
          />
          <div
            className="pointer-events-none select-none absolute right-2.5 opacity-85"
            style={{ top: topPos, transform: 'scaleX(-1)' }}
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: cornerSvg }}
          />
        </>
      )}

      <div
        className="pointer-events-none select-none absolute bottom-2.5 left-2.5 opacity-85"
        style={{ transform: 'scaleY(-1)' }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: cornerSvg }}
      />
      <div
        className="pointer-events-none select-none absolute bottom-2.5 right-2.5 opacity-85"
        style={{ transform: 'scale(-1, -1)' }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: cornerSvg }}
      />
    </>
  );
};
