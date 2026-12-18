export type ThemeId =
  | 'royal-gold'
  | 'floral-classic'
  | 'modern-minimal'
  | 'islamic-ornament'
  | 'boho-terracotta'
  | 'midnight-romance';

export type EventStatus = 'pending' | 'active' | 'archived';

export type Language = 'ar' | 'en';

export type NameFont = 'ruqaa' | 'amiri' | 'cairo' | 'tajawal';

export type FrameStyle = ThemeId;

export type ParticleEffect = 'petals' | 'hearts' | 'sparkles' | 'bubbles' | 'none';

export type AudioMode = 'preset' | 'custom' | 'none';

export interface CustomColors {
  bg?: string;
  surface?: string;
  text?: string;
  accent?: string;
}

export interface CoupleInfo {
  groomAr: string;
  groomEn: string;
  brideAr: string;
  brideEn: string;
}

export interface EventDetails {
  dateISO: string; // e.g. "2026-12-25T20:00"
  timeDisplayAr: string;
  timeDisplayEn: string;
  venueAr: string;
  venueEn: string;
  cityAr: string;
  cityEn: string;
  mapsUrl: string;
  aqedMapsUrl?: string;
  aqedVenueAr?: string;
  aqedVenueEn?: string;
  aqedTimeAr?: string;
  aqedTimeEn?: string;
  welcomeAr: string;
  welcomeEn: string;
}

export interface ScheduleItem {
  time: string;
  titleAr: string;
  titleEn?: string;
}

export interface GuidelineItem {
  textAr: string;
  textEn?: string;
}

export interface EventFeatures {
  rsvp: boolean;
  wishes: boolean;
  guestLinks: boolean;
}

export interface WeddingEvent {
  slug: string;
  status: EventStatus;
  theme: ThemeId;
  customColors?: CustomColors | null;
  nameFont?: NameFont;
  frameStyle?: FrameStyle;
  particleEffect?: ParticleEffect;
  audioMode?: AudioMode;
  audioTrack?: string;
  defaultLang: Language;
  couple: CoupleInfo;
  event: EventDetails;
  schedule?: ScheduleItem[];
  guidelines?: GuidelineItem[];
  features?: EventFeatures;
  whatsappContact?: string;
  showInShowcase?: boolean;
  rsvpCount?: number;
  wishCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface WeddingPhoto {
  id: string;
  dataUrl: string; // Supports both R2 `/media/...` URLs and local preview Data URLs
  order: number;
  createdAt?: string;
}

export type AttendanceChoice = 'attending' | 'declined';

export interface RsvpEntry {
  id: string;
  guestName: string;
  attendance: AttendanceChoice;
  companions: number;
  note: string;
  createdAt?: string;
}

export interface WishEntry {
  id: string;
  guestName: string;
  message: string;
  hidden: boolean;
  createdAt?: string;
}
