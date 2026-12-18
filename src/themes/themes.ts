import type { CustomColors, NameFont, ThemeId } from '../types/wedding';

export interface ThemeConfig {
  id: ThemeId;
  nameAr: string;
  shortNameAr: string;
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
    shortNameAr: 'ملكي',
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
    shortNameAr: 'وردي',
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
    shortNameAr: 'مودرن',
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
    shortNameAr: 'إسلامي',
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
    shortNameAr: 'دافئ',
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
    shortNameAr: 'ليلي',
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

export interface FrameOption {
  id: ThemeId;
  kind: ThemeConfig['ornamentKind'];
  labelAr: string;
  labelEn: string;
}

export const FRAME_OPTIONS: FrameOption[] = [
  { id: 'boho-terracotta', kind: 'boho', labelAr: 'قوس أندلسي', labelEn: 'Andalusian Arch' },
  { id: 'islamic-ornament', kind: 'islamic', labelAr: 'أرابيسك هندسي', labelEn: 'Arabesque Star' },
  { id: 'royal-gold', kind: 'royal', labelAr: 'آرت ديكو فاخر', labelEn: 'Luxury Art Deco' },
  { id: 'floral-classic', kind: 'floral', labelAr: 'أغصان نباتية', labelEn: 'Fine Botanical' },
  { id: 'midnight-romance', kind: 'midnight', labelAr: 'ملكي متوّج', labelEn: 'Royal Crest' },
  { id: 'modern-minimal', kind: 'minimal', labelAr: 'بوابة مودرن', labelEn: 'Modern Arch' },
];

export const NAME_FONT_MAP: Record<NameFont, { labelAr: string; labelEn: string; cssAr: string; cssEn: string }> = {
  ruqaa: {
    labelAr: 'خط الرقعة',
    labelEn: 'Aref Ruqaa',
    cssAr: "'Aref Ruqaa', serif",
    cssEn: "'Great Vibes', cursive",
  },
  amiri: {
    labelAr: 'أميري كلاسيك',
    labelEn: 'Amiri',
    cssAr: "'Amiri', serif",
    cssEn: "'Playfair Display', serif",
  },
  cairo: {
    labelAr: 'كايرو مودرن',
    labelEn: 'Cairo',
    cssAr: "'Cairo', sans-serif",
    cssEn: "'Inter', sans-serif",
  },
  tajawal: {
    labelAr: 'تجول ناعم',
    labelEn: 'Tajawal',
    cssAr: "'Tajawal', sans-serif",
    cssEn: "'Inter', sans-serif",
  },
};

export function resolveTheme(
  themeId: ThemeId,
  customColors?: CustomColors | null,
  nameFont?: NameFont,
  frameStyle?: ThemeId
): ThemeConfig {
  const base = THEMES[themeId] || THEMES['royal-gold'];
  const fontCfg = nameFont ? NAME_FONT_MAP[nameFont] : null;
  const frameCfg = frameStyle ? THEMES[frameStyle] : null;

  const bg = customColors?.bg || base.bg;
  const surface = customColors?.surface || base.surface;
  const text = customColors?.text || base.text;
  const accent = customColors?.accent || base.accent;
  const hasCustomSurface = Boolean(customColors?.bg || customColors?.surface);

  return {
    ...base,
    bg,
    surface,
    surfaceAlt: hasCustomSurface
      ? `color-mix(in srgb, ${bg} 78%, ${surface} 22%)`
      : base.surfaceAlt,
    text,
    textMuted: customColors?.text
      ? `color-mix(in srgb, ${text} 74%, transparent)`
      : base.textMuted,
    accent,
    border: customColors?.accent
      ? `color-mix(in srgb, ${accent} 38%, transparent)`
      : base.border,
    headingFontAr: fontCfg ? fontCfg.cssAr : base.headingFontAr,
    headingFontEn: fontCfg ? fontCfg.cssEn : base.headingFontEn,
    ornamentKind: frameCfg ? frameCfg.ornamentKind : base.ornamentKind,
  };
}
