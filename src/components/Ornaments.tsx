import React from 'react';
import type { ThemeConfig } from '../themes/themes';

export function getDividerSvgString(kind: ThemeConfig['ornamentKind'], color: string): string {
  switch (kind) {
    case 'islamic':
      return `<svg viewBox="0 0 240 28" width="220" height="26" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 14H88M152 14H230" stroke="${color}" stroke-width="1.2" opacity="0.65"/><path d="M120 2L127 9L134 14L127 19L120 26L113 19L106 14L113 9L120 2Z" stroke="${color}" stroke-width="1.4" fill="none"/><circle cx="120" cy="14" r="2.8" fill="${color}"/><path d="M96 14L102 10L106 14L102 18L96 14ZM144 14L138 10L134 14L138 18L144 14Z" stroke="${color}" stroke-width="1" fill="none"/></svg>`;
    case 'floral':
      return `<svg viewBox="0 0 240 28" width="220" height="26" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 14C45 14 70 14 96 14M144 14C170 14 195 14 224 14" stroke="${color}" stroke-width="1" opacity="0.6"/><path d="M120 5C123 10 128 11 128 14C128 17 123 18 120 23C117 18 112 17 112 14C112 11 117 10 120 5Z" stroke="${color}" stroke-width="1.3"/><path d="M106 14C109 11 112 11 115 14C112 17 109 17 106 14ZM134 14C131 11 128 11 125 14C128 17 131 17 134 14Z" fill="${color}" opacity="0.55"/></svg>`;
    case 'royal':
      return `<svg viewBox="0 0 240 28" width="220" height="26" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 14H92M148 14H230" stroke="${color}" stroke-width="1.2"/><path d="M104 14L120 4L136 14L120 24L104 14Z" stroke="${color}" stroke-width="1.4"/><circle cx="120" cy="14" r="3" fill="${color}"/><circle cx="96" cy="14" r="1.8" fill="${color}"/><circle cx="144" cy="14" r="1.8" fill="${color}"/></svg>`;
    case 'boho':
      return `<svg viewBox="0 0 240 28" width="220" height="26" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 14H95M145 14H225" stroke="${color}" stroke-width="1.1" stroke-dasharray="4 3"/><path d="M120 4C126 9 126 19 120 24C114 19 114 9 120 4Z" stroke="${color}" stroke-width="1.3"/><path d="M108 14C112 10 116 12 120 14C124 12 128 10 132 14" stroke="${color}" stroke-width="1.2"/></svg>`;
    case 'midnight':
      return `<svg viewBox="0 0 240 28" width="220" height="26" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 14H95M145 14H226" stroke="${color}" stroke-width="1" opacity="0.65"/><path d="M120 4L122.5 11.5L130 14L122.5 16.5L120 24L117.5 16.5L110 14L117.5 11.5L120 4Z" fill="${color}"/><circle cx="98" cy="14" r="1.5" fill="${color}"/><circle cx="142" cy="14" r="1.5" fill="${color}"/></svg>`;
    case 'minimal':
    default:
      return `<svg viewBox="0 0 240 20" width="180" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="20" y1="10" x2="105" y2="10" stroke="${color}" stroke-width="1.2" opacity="0.5"/><circle cx="120" cy="10" r="3" stroke="${color}" stroke-width="1.4"/><line x1="135" y1="10" x2="220" y2="10" stroke="${color}" stroke-width="1.2" opacity="0.5"/></svg>`;
  }
}

export function getHeroCornerSvg(kind: ThemeConfig['ornamentKind'], color: string): string {
  switch (kind) {
    case 'royal':
      return `<svg viewBox="0 0 64 64" width="52" height="52" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 52V12C4 7.58 7.58 4 12 4H52" stroke="${color}" stroke-width="1.6"/><path d="M11 42V14C11 12.34 12.34 11 14 11H42" stroke="${color}" stroke-width="1" opacity="0.6"/><path d="M14 14L22 22M4 4L14 14" stroke="${color}" stroke-width="1.2"/><circle cx="14" cy="14" r="2.2" fill="${color}"/></svg>`;
    case 'floral':
      return `<svg viewBox="0 0 72 72" width="60" height="60" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 58C8 30 22 12 56 8" stroke="${color}" stroke-width="1.3" opacity="0.7"/><path d="M18 22C24 14 34 14 32 24C24 28 18 26 18 22Z" fill="${color}" opacity="0.35"/><path d="M12 36C18 32 26 36 22 44C14 44 10 40 12 36Z" fill="${color}" opacity="0.28"/><circle cx="24" cy="20" r="4" stroke="${color}" stroke-width="1.2"/><circle cx="38" cy="13" r="2.5" fill="${color}" opacity="0.5"/></svg>`;
    case 'islamic':
      return `<svg viewBox="0 0 68 68" width="56" height="56" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 56V18L18 6H56" stroke="${color}" stroke-width="1.5"/><path d="M14 46V20L20 14H46" stroke="${color}" stroke-width="1" opacity="0.55"/><path d="M24 16L29 21L24 26L19 21L24 16Z" stroke="${color}" stroke-width="1.2"/><circle cx="24" cy="21" r="1.8" fill="${color}"/></svg>`;
    case 'boho':
      return `<svg viewBox="0 0 68 68" width="54" height="54" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 56C10 34 26 14 54 10" stroke="${color}" stroke-width="1.3" stroke-dasharray="3 3"/><path d="M16 32C21 25 30 25 32 30C27 36 18 36 16 32Z" stroke="${color}" stroke-width="1.2" opacity="0.8"/><path d="M28 18C32 13 40 13 42 18C38 22 30 22 28 18Z" fill="${color}" opacity="0.3"/></svg>`;
    case 'midnight':
      return `<svg viewBox="0 0 64 64" width="52" height="52" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22 10L24 16L30 18L24 20L22 26L20 20L14 18L20 16L22 10Z" fill="${color}" opacity="0.75"/><circle cx="38" cy="15" r="1.8" fill="${color}" opacity="0.55"/><circle cx="14" cy="34" r="1.5" fill="${color}" opacity="0.55"/><circle cx="46" cy="24" r="1" fill="${color}" opacity="0.45"/></svg>`;
    case 'minimal':
    default:
      return `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 28V4H28" stroke="${color}" stroke-width="1.3" opacity="0.65"/></svg>`;
  }
}

export function getHeroCardStyle(theme: ThemeConfig): React.CSSProperties {
  switch (theme.ornamentKind) {
    case 'royal':
      return {
        backgroundColor: theme.surface,
        borderColor: theme.accent,
        boxShadow: `inset 0 0 0 6px ${theme.surface}, inset 0 0 0 7px ${theme.border}, 0 20px 50px rgba(0,0,0,0.45)`,
        borderRadius: '1.5rem',
      };
    case 'floral':
      return {
        backgroundColor: theme.surface,
        borderColor: theme.border,
        boxShadow: `inset 0 0 0 8px ${theme.surface}, inset 0 0 0 9px ${theme.border}, 0 18px 40px rgba(216,167,177,0.18)`,
        borderRadius: '2rem',
      };
    case 'islamic':
      return {
        backgroundColor: theme.surface,
        borderColor: '#C49A3B',
        boxShadow: `inset 0 0 0 5px ${theme.surface}, inset 0 0 0 6.5px rgba(15, 81, 50, 0.35), 0 18px 40px rgba(15,81,50,0.08)`,
        borderRadius: '2rem 2rem 1.25rem 1.25rem',
      };
    case 'boho':
      return {
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderStyle: 'dashed',
        boxShadow: '0 16px 36px rgba(58, 38, 30, 0.08)',
        borderRadius: '4.5rem 4.5rem 1.5rem 1.5rem',
      };
    case 'midnight':
      return {
        background: `radial-gradient(circle at top, rgba(192,199,214,0.12), ${theme.surface} 65%)`,
        borderColor: theme.border,
        boxShadow: '0 0 40px rgba(192,199,214,0.14), inset 0 0 0 1px rgba(255,255,255,0.06)',
        borderRadius: '1.75rem',
      };
    case 'minimal':
    default:
      return {
        backgroundColor: theme.surface,
        borderColor: theme.border,
        boxShadow: '0 8px 24px rgba(30, 36, 27, 0.05)',
        borderRadius: '0.5rem',
      };
  }
}

export function getSectionCardStyle(theme: ThemeConfig): React.CSSProperties {
  if (theme.ornamentKind === 'minimal') {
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

export const ThemeHeroCorners: React.FC<{ theme: ThemeConfig }> = ({ theme }) => {
  const cornerColor = theme.ornamentKind === 'islamic' ? '#C49A3B' : theme.accent;
  const svg = getHeroCornerSvg(theme.ornamentKind, cornerColor);
  return (
    <>
      <div
        className="pointer-events-none select-none absolute top-3 start-3 opacity-85"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div
        className="pointer-events-none select-none absolute top-3 end-3 opacity-85"
        style={{ transform: 'scaleX(-1)' }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div
        className="pointer-events-none select-none absolute bottom-3 start-3 opacity-85"
        style={{ transform: 'scaleY(-1)' }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div
        className="pointer-events-none select-none absolute bottom-3 end-3 opacity-85"
        style={{ transform: 'scale(-1, -1)' }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </>
  );
};
