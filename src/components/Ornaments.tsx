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

export const ThemeDivider: React.FC<{ theme: ThemeConfig }> = ({ theme }) => (
  <div
    className="flex justify-center my-4 select-none"
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: getDividerSvgString(theme.ornamentKind, theme.accent) }}
  />
);
