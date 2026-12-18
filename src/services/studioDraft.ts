import type {
  AudioMode,
  CustomColors,
  EventFeatures,
  GuidelineItem,
  NameFont,
  ParticleEffect,
  ScheduleItem,
  ThemeId,
  WeddingEvent,
  WeddingPhoto,
} from '../types/wedding';

export interface StudioDraft {
  slug: string;
  groomAr: string;
  groomEn: string;
  brideAr: string;
  brideEn: string;
  dateISO: string;
  timeDisplayAr: string;
  timeDisplayEn: string;
  venueAr: string;
  venueEn: string;
  cityAr: string;
  cityEn: string;
  mapsUrl: string;
  aqedMapsUrl: string;
  aqedVenueAr: string;
  aqedTimeAr: string;
  welcomeAr: string;
  welcomeEn: string;
  theme: ThemeId;
  customColors: CustomColors | null;
  nameFont: NameFont;
  frameStyle: ThemeId;
  particleEffect: ParticleEffect;
  audioMode: AudioMode;
  audioTrack: string;
  schedule: ScheduleItem[];
  guidelines: GuidelineItem[];
  features: EventFeatures;
  photos: string[]; // compressed Data URLs stored in preview draft
  whatsappContact: string;
}

const STORAGE_KEY = 'far7ty_studio_draft_v1';

export const DEFAULT_STUDIO_DRAFT: StudioDraft = {
  slug: 'ahmed-sara',
  groomAr: 'أحمد',
  groomEn: 'Ahmed',
  brideAr: 'سارة',
  brideEn: 'Sara',
  dateISO: '2026-12-25T20:00',
  timeDisplayAr: 'الجمعة ٢٥ ديسمبر ٢٠٢٦ · الساعة ٨:٠٠ مساءً',
  timeDisplayEn: 'Friday, December 25, 2026 · 8:00 PM',
  venueAr: 'قاعة الماسة — فندق النيل الملكي',
  venueEn: 'Al Masa Ballroom — Royal Nile Hotel',
  cityAr: 'القاهرة، مصر',
  cityEn: 'Cairo, Egypt',
  mapsUrl: 'https://maps.google.com/?q=30.0444,31.2357',
  aqedMapsUrl: '',
  aqedVenueAr: '',
  aqedTimeAr: '',
  welcomeAr: 'نتشرف بدعوتكم لحضور حفل زفافنا ومشاركتنا أجمل ليالي العمر، فرحتنا تكتمل بحضوركم',
  welcomeEn: 'Together with our families, we warmly invite you to share in our joy and celebrate our wedding day',
  theme: 'royal-gold',
  customColors: null,
  nameFont: 'ruqaa',
  frameStyle: 'royal-gold',
  particleEffect: 'petals',
  audioMode: 'preset',
  audioTrack: 'zaffah',
  schedule: [
    { time: '07:30 م', titleAr: 'استقبال الضيوف والترحيب', titleEn: 'Guest Welcome & Reception' },
    { time: '08:15 م', titleAr: 'الزفة ودخول العرسان', titleEn: 'Grand Entrance & Zaffa' },
    { time: '09:30 م', titleAr: 'بوفيه العشاء', titleEn: 'Dinner Buffet' },
    { time: '10:30 م', titleAr: 'الاحتفال والصور التذكارية', titleEn: 'Celebration & Photos' },
  ],
  guidelines: [
    { textAr: 'يرجى تأكيد الحضور قبل موعد الحفل بـ 3 أيام', textEn: 'Please RSVP at least 3 days prior' },
    { textAr: 'نتمنى لكم سهرة سعيدة وهادئة، اصطحاب الأطفال غير متاح', textEn: 'Adults-only celebration kindly appreciated' },
  ],
  features: {
    rsvp: true,
    wishes: true,
    guestLinks: true,
  },
  photos: [],
  whatsappContact: '',
};

export function loadStudioDraft(): StudioDraft {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_DRAFT;
    const parsed = JSON.parse(raw) as Partial<StudioDraft>;
    return {
      ...DEFAULT_STUDIO_DRAFT,
      ...parsed,
      features: { ...DEFAULT_STUDIO_DRAFT.features, ...(parsed.features || {}) },
      schedule: Array.isArray(parsed.schedule) ? parsed.schedule : DEFAULT_STUDIO_DRAFT.schedule,
      guidelines: Array.isArray(parsed.guidelines)
        ? parsed.guidelines
        : DEFAULT_STUDIO_DRAFT.guidelines,
      photos: Array.isArray(parsed.photos) ? parsed.photos : [],
    };
  } catch {
    return DEFAULT_STUDIO_DRAFT;
  }
}

export function saveStudioDraft(draft: StudioDraft): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota warnings if user attached many photos
  }
}

export function clearStudioDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function draftToWeddingEvent(draft: StudioDraft): {
  event: WeddingEvent;
  photos: WeddingPhoto[];
} {
  const event: WeddingEvent = {
    slug: draft.slug || 'preview',
    status: 'active',
    theme: draft.theme,
    customColors: draft.customColors,
    nameFont: draft.nameFont,
    frameStyle: draft.frameStyle,
    particleEffect: draft.particleEffect,
    audioMode: draft.audioMode,
    audioTrack: draft.audioTrack,
    defaultLang: 'ar',
    couple: {
      groomAr: draft.groomAr || DEFAULT_STUDIO_DRAFT.groomAr,
      groomEn: draft.groomEn || draft.groomAr || DEFAULT_STUDIO_DRAFT.groomEn,
      brideAr: draft.brideAr || DEFAULT_STUDIO_DRAFT.brideAr,
      brideEn: draft.brideEn || draft.brideAr || DEFAULT_STUDIO_DRAFT.brideEn,
    },
    event: {
      dateISO: draft.dateISO || DEFAULT_STUDIO_DRAFT.dateISO,
      timeDisplayAr: draft.timeDisplayAr || formatArabicDateTime(draft.dateISO),
      timeDisplayEn: draft.timeDisplayEn || formatEnglishDateTime(draft.dateISO),
      venueAr: draft.venueAr || DEFAULT_STUDIO_DRAFT.venueAr,
      venueEn: draft.venueEn || draft.venueAr || DEFAULT_STUDIO_DRAFT.venueEn,
      cityAr: draft.cityAr || DEFAULT_STUDIO_DRAFT.cityAr,
      cityEn: draft.cityEn || draft.cityAr || DEFAULT_STUDIO_DRAFT.cityEn,
      mapsUrl: draft.mapsUrl,
      aqedMapsUrl: draft.aqedMapsUrl,
      aqedVenueAr: draft.aqedVenueAr,
      aqedTimeAr: draft.aqedTimeAr,
      welcomeAr: draft.welcomeAr || DEFAULT_STUDIO_DRAFT.welcomeAr,
      welcomeEn: draft.welcomeEn || DEFAULT_STUDIO_DRAFT.welcomeEn,
    },
    schedule: draft.schedule,
    guidelines: draft.guidelines,
    features: draft.features,
  };

  const photos: WeddingPhoto[] = draft.photos.map((dataUrl, idx) => ({
    id: `draft-photo-${idx}`,
    dataUrl,
    order: idx,
  }));

  return { event, photos };
}

export function formatArabicDateTime(dateISO: string): string {
  if (!dateISO) return '';
  const d = new Date(dateISO);
  if (Number.isNaN(d.getTime())) return dateISO;
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

export function formatEnglishDateTime(dateISO: string): string {
  if (!dateISO) return '';
  const d = new Date(dateISO);
  if (Number.isNaN(d.getTime())) return dateISO;
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}
