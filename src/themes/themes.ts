import type { ThemeId } from '../types/wedding';

export interface ThemeConfig {
  id: ThemeId;
  nameAr: string;
  nameEn: string;
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  accent: string;
  accentText: string;
  border: string;
  headingFontAr: string;
  bodyFontAr: string;
  headingFontEn: string;
  bodyFontEn: string;
  ornamentKind: 'royal' | 'floral' | 'minimal' | 'islamic' | 'boho' | 'midnight';
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  'royal-gold': {
    id: 'royal-gold',
    nameAr: 'ملكي ذهبي وأسود',
    nameEn: 'Royal Gold',
    isDark: true,
    bg: '#111111',
    surface: '#1A1814',
    surfaceAlt: '#242018',
    text: '#F7F3E9',
    textMuted: '#C7BBA0',
    accent: '#D4AF37',
    accentText: '#111111',
    border: 'rgba(212, 175, 55, 0.35)',
    headingFontAr: "'Amiri', serif",
    bodyFontAr: "'Cairo', sans-serif",
    headingFontEn: "'Playfair Display', serif",
    bodyFontEn: "'Inter', sans-serif",
    ornamentKind: 'royal',
  },
  'floral-classic': {
    id: 'floral-classic',
    nameAr: 'كلاسيك وردي وبيج',
    nameEn: 'Floral Classic',
    isDark: false,
    bg: '#FDF8F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F9ECEE',
    text: '#3D2B2E',
    textMuted: '#7A5E63',
    accent: '#D8A7B1',
    accentText: '#2F1B1E',
    border: 'rgba(216, 167, 177, 0.45)',
    headingFontAr: "'Amiri', serif",
    bodyFontAr: "'Tajawal', sans-serif",
    headingFontEn: "'Playfair Display', serif",
    bodyFontEn: "'Inter', sans-serif",
    ornamentKind: 'floral',
  },
  'modern-minimal': {
    id: 'modern-minimal',
    nameAr: 'مودرن مينيمال',
    nameEn: 'Modern Minimal',
    isDark: false,
    bg: '#FFFFFF',
    surface: '#F7F8F5',
    surfaceAlt: '#EFF2EB',
    text: '#1E241B',
    textMuted: '#5B6454',
    accent: '#556B2F',
    accentText: '#FFFFFF',
    border: 'rgba(85, 107, 47, 0.25)',
    headingFontAr: "'Cairo', sans-serif",
    bodyFontAr: "'Cairo', sans-serif",
    headingFontEn: "'Inter', sans-serif",
    bodyFontEn: "'Inter', sans-serif",
    ornamentKind: 'minimal',
  },
  'islamic-ornament': {
    id: 'islamic-ornament',
    nameAr: 'إسلامي وزخارف عربية',
    nameEn: 'Islamic Ornament',
    isDark: false,
    bg: '#FAF7F0',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF5F0',
    text: '#132A1F',
    textMuted: '#4A6355',
    accent: '#0F5132',
    accentText: '#FFFFFF',
    border: 'rgba(196, 154, 59, 0.45)',
    headingFontAr: "'Amiri', serif",
    bodyFontAr: "'Tajawal', sans-serif",
    headingFontEn: "'Playfair Display', serif",
    bodyFontEn: "'Inter', sans-serif",
    ornamentKind: 'islamic',
  },
  'boho-terracotta': {
    id: 'boho-terracotta',
    nameAr: 'بوهيمي دافي',
    nameEn: 'Boho Terracotta',
    isDark: false,
    bg: '#F6EFE8',
    surface: '#FFFBF7',
    surfaceAlt: '#EFE2D6',
    text: '#3A261E',
    textMuted: '#785A4E',
    accent: '#C06C52',
    accentText: '#FFFFFF',
    border: 'rgba(192, 108, 82, 0.38)',
    headingFontAr: "'Amiri', serif",
    bodyFontAr: "'Cairo', sans-serif",
    headingFontEn: "'Playfair Display', serif",
    bodyFontEn: "'Inter', sans-serif",
    ornamentKind: 'boho',
  },
  'midnight-romance': {
    id: 'midnight-romance',
    nameAr: 'ليلي رومانسي',
    nameEn: 'Midnight Romance',
    isDark: true,
    bg: '#0B132B',
    surface: '#141E3C',
    surfaceAlt: '#1C294E',
    text: '#F1F5F9',
    textMuted: '#B0BCD4',
    accent: '#C0C7D6',
    accentText: '#0B132B',
    border: 'rgba(192, 199, 214, 0.32)',
    headingFontAr: "'Amiri', serif",
    bodyFontAr: "'Cairo', sans-serif",
    headingFontEn: "'Playfair Display', serif",
    bodyFontEn: "'Inter', sans-serif",
    ornamentKind: 'midnight',
  },
};

export const THEME_LIST: ThemeConfig[] = Object.values(THEMES);
