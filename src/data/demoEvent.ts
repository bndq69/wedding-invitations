import type { RsvpEntry, WeddingEvent, WeddingPhoto, WishEntry } from '../types/wedding';

const base = import.meta.env.BASE_URL || '/';

export const DEMO_EVENT: WeddingEvent = {
  slug: 'demo',
  status: 'active',
  theme: 'royal-gold',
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
    aqedMapsUrl: 'https://maps.google.com/?q=30.0480,31.2400',
    aqedVenueAr: 'مسجد الشرطة — التجمع الخامس',
    aqedTimeAr: 'العصر · ٤:٠٠ مساءً',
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
