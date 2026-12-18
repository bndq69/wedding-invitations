import type { RsvpEntry, WeddingEvent, WeddingPhoto, WishEntry } from '../types/wedding';

const base = import.meta.env.BASE_URL || '/';

export const LANDING_PALETTE_COLORS = {
  bg: '#3b1230',
  surface: '#4c183e',
  text: '#fbf6ee',
  accent: '#e7c48a',
};

export const DEMO_EVENT: WeddingEvent = {
  slug: 'demo',
  status: 'active',
  theme: 'royal-gold',
  customColors: LANDING_PALETTE_COLORS,
  nameFont: 'ruqaa',
  frameStyle: 'royal-gold',
  particleEffect: 'petals',
  audioMode: 'preset',
  audioTrack: 'zaffah',
  defaultLang: 'ar',
  couple: {
    groomAr: 'أحمد',
    groomEn: 'Ahmed',
    brideAr: 'سارة',
    brideEn: 'Sara',
  },
  event: {
    dateISO: '2026-12-25T20:00',
    timeDisplayAr: 'الجمعة ٢٥ ديسمبر ٢٠٢٦ · الساعة ٨:٠٠ مساءً',
    timeDisplayEn: 'Friday, December 25, 2026 · 8:00 PM',
    venueAr: 'قاعة الماسة — فندق النيل الملكي',
    venueEn: 'Al Masa Ballroom — Royal Nile Hotel',
    cityAr: 'القاهرة، مصر',
    cityEn: 'Cairo, Egypt',
    mapsUrl: 'https://maps.google.com/?q=30.0444,31.2357',
    aqedMapsUrl: 'https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B3%D8%AC%D8%AF%20%D8%A7%D9%84%D8%B4%D8%B1%D8%B7%D8%A9%20%D8%A7%D9%84%D8%AA%D8%AC%D9%85%D8%B9%20%D8%A7%D9%84%D8%AE%D8%A7%D9%85%D8%B3',
    aqedVenueAr: 'مسجد الشرطة — التجمع الخامس',
    aqedVenueEn: 'Al-Shorta Mosque — Fifth Settlement',
    aqedTimeAr: 'العصر · ٤:٠٠ مساءً',
    aqedTimeEn: '4:00 PM',
    welcomeAr: 'نتشرف بدعوتكم لحضور حفل زفافنا ومشاركتنا أجمل ليالي العمر، فرحتنا تكتمل بحضوركم',
    welcomeEn: 'Together with our families, we warmly invite you to share in our joy and celebrate our wedding day',
  },
  schedule: [
    { time: '04:00 م', titleAr: 'عقد القران', titleEn: 'Aqed Qiran Ceremony' },
    { time: '07:30 م', titleAr: 'استقبال الضيوف', titleEn: 'Guest Reception' },
    { time: '08:30 م', titleAr: 'الزفة ودخول العرسان', titleEn: 'Zaffa & Couple Entrance' },
    { time: '09:45 م', titleAr: 'العشاء والتصوير التذكاري', titleEn: 'Dinner & Photos' },
  ],
  guidelines: [
    { textAr: 'تأكيد الحضور المسبق يساعدنا على حسن استقبالكم', textEn: 'Early RSVP helps us prepare for your welcome' },
    { textAr: 'نتمنى لكم سهرة سعيدة وهادئة، اصطحاب الأطفال غير متاح', textEn: 'Adults-only celebration kindly appreciated' },
  ],
  features: {
    rsvp: true,
    wishes: true,
    guestLinks: true,
  },
};

export const DEMO_PHOTOS: WeddingPhoto[] = [
  { id: 'demo-1', order: 1, dataUrl: `${base}demo/photo-1.jpg` },
  { id: 'demo-2', order: 2, dataUrl: `${base}demo/photo-2.jpg` },
  { id: 'demo-3', order: 3, dataUrl: `${base}demo/photo-3.jpg` },
  { id: 'demo-4', order: 4, dataUrl: `${base}demo/photo-4.jpg` },
];

export const DEMO_RSVPS: RsvpEntry[] = [
  {
    id: 'r-demo-1',
    guestName: 'محمود عادل',
    attendance: 'attending',
    companions: 2,
    note: 'ألف مبروك يا أحمد وسارة! جايين بإذن الله',
  },
  {
    id: 'r-demo-2',
    guestName: 'Nourhan Tarek',
    attendance: 'attending',
    companions: 1,
    note: 'Can’t wait to celebrate with you!',
  },
  {
    id: 'r-demo-3',
    guestName: 'كريم حسام',
    attendance: 'attending',
    companions: 0,
    note: '',
  },
  {
    id: 'r-demo-4',
    guestName: 'سلمى إبراهيم',
    attendance: 'declined',
    companions: 0,
    note: 'مسافرة وقت الفرح للأسف، ربنا يسعدكم',
  },
];

export const DEMO_WISHES: WishEntry[] = [
  {
    id: 'w-demo-1',
    guestName: 'محمود عادل',
    message: 'ألف مبروك يا أحمد وسارة، ربنا يبارك لكم ويجمع بينكم في خير وسعادة دايماً يا رب.',
    hidden: false,
  },
  {
    id: 'w-demo-2',
    guestName: 'Nourhan Tarek',
    message: 'Congratulations Ahmed & Sara! Wishing you a very happy and blessed life together.',
    hidden: false,
  },
];
