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
  aqedVenueEn: string;
  aqedTimeAr: string;
  aqedTimeEn: string;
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
  slug: '',
  groomAr: '',
  groomEn: '',
  brideAr: '',
  brideEn: '',
  dateISO: '',
  timeDisplayAr: '',
  timeDisplayEn: '',
  venueAr: '',
  venueEn: '',
  cityAr: '',
  cityEn: '',
  mapsUrl: '',
  aqedMapsUrl: '',
  aqedVenueAr: '',
  aqedVenueEn: '',
  aqedTimeAr: '',
  aqedTimeEn: '',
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
    { time: '08:00 م', titleAr: 'الزفة ودخول العرسان', titleEn: 'Grand Entrance & Zaffa' },
    { time: '09:00 م', titleAr: 'الحفلة والاحتفال', titleEn: 'Party & Celebration' },
  ],
  guidelines: [],
  features: {
    rsvp: true,
    wishes: true,
    guestLinks: true,
  },
  photos: [],
  whatsappContact: '',
};

export function buildVenueMapsUrl(mapsUrl: string, venue: string, city: string): string {
  const explicit = mapsUrl.trim();
  if (explicit) return explicit;
  const query = [venue.trim(), city.trim()].filter(Boolean).join(' ');
  if (!query) return '';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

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
      groomAr: draft.groomAr.trim(),
      groomEn: draft.groomEn.trim() || draft.groomAr.trim(),
      brideAr: draft.brideAr.trim(),
      brideEn: draft.brideEn.trim() || draft.brideAr.trim(),
    },
    event: {
      dateISO: draft.dateISO.trim(),
      timeDisplayAr: draft.timeDisplayAr || formatArabicDateTime(draft.dateISO),
      timeDisplayEn: draft.timeDisplayEn || formatEnglishDateTime(draft.dateISO),
      venueAr: draft.venueAr.trim(),
      venueEn: draft.venueEn.trim() || draft.venueAr.trim(),
      cityAr: draft.cityAr.trim(),
      cityEn: draft.cityEn.trim() || draft.cityAr.trim(),
      mapsUrl: buildVenueMapsUrl(draft.mapsUrl, draft.venueAr, draft.cityAr),
      aqedMapsUrl: draft.aqedMapsUrl.trim(),
      aqedVenueAr: draft.aqedVenueAr.trim(),
      aqedVenueEn: draft.aqedVenueEn.trim(),
      aqedTimeAr: draft.aqedTimeAr.trim(),
      aqedTimeEn: draft.aqedTimeEn.trim(),
      welcomeAr: draft.welcomeAr.trim() || DEFAULT_STUDIO_DRAFT.welcomeAr,
      welcomeEn: draft.welcomeEn.trim() || DEFAULT_STUDIO_DRAFT.welcomeEn,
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
