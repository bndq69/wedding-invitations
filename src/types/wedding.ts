export type ThemeId =
  | 'royal-gold'
  | 'floral-classic'
  | 'modern-minimal'
  | 'islamic-ornament'
  | 'boho-terracotta'
  | 'midnight-romance';

export type EventStatus = 'active' | 'archived' | 'expired';

export type Language = 'ar' | 'en';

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
  welcomeAr: string;
  welcomeEn: string;
}

export interface WeddingEvent {
  slug: string;
  status: EventStatus;
  theme: ThemeId;
  defaultLang: Language;
  coupleAuthEmail?: string;
  couple: CoupleInfo;
  event: EventDetails;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WeddingPhoto {
  id: string;
  dataUrl: string;
  order: number;
  createdAt?: unknown;
}

export type AttendanceChoice = 'attending' | 'declined';

export interface RsvpEntry {
  id: string;
  guestName: string;
  attendance: AttendanceChoice;
  companions: number;
  note: string;
  createdAt?: unknown;
}

export interface WishEntry {
  id: string;
  guestName: string;
  message: string;
  hidden: boolean;
  createdAt?: unknown;
}
