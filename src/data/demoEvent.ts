import type { WeddingEvent, WeddingPhoto, WishEntry } from '../types/wedding';

function svgCardDataUrl(bg: string, accent: string, label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="${bg}"/><rect x="28" y="28" width="744" height="544" fill="none" stroke="${accent}" stroke-width="3" opacity="0.7"/><circle cx="400" cy="270" r="85" fill="none" stroke="${accent}" stroke-width="2" opacity="0.65"/><text x="400" y="282" font-family="Georgia, serif" font-size="36" fill="${accent}" text-anchor="middle">${label}</text><text x="400" y="345" font-family="sans-serif" font-size="18" fill="${accent}" opacity="0.8" text-anchor="middle">A &amp; S</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const DEMO_EVENT: WeddingEvent = {
  slug: 'demo-ahmed-sara',
  status: 'active',
  theme: 'royal-gold',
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
    welcomeAr: 'بكل الحب والسرور نتشرف بدعوتكم لحضور حفل زفافنا ومشاركتنا أجمل لحظات العمر',
    welcomeEn: 'With joyful hearts, we invite you to celebrate our wedding day with us',
  },
};

export const DEMO_PHOTOS: WeddingPhoto[] = [
  { id: 'demo-1', order: 1, dataUrl: svgCardDataUrl('#1B1813', '#D4AF37', '01 · Engagement') },
  { id: 'demo-2', order: 2, dataUrl: svgCardDataUrl('#231E18', '#E5C66E', '02 · Memories') },
  { id: 'demo-3', order: 3, dataUrl: svgCardDataUrl('#161922', '#D4AF37', '03 · Moments') },
  { id: 'demo-4', order: 4, dataUrl: svgCardDataUrl('#211B1D', '#D8A7B1', '04 · Forever') },
];

export const DEMO_WISHES: WishEntry[] = [
  {
    id: 'w-demo-1',
    guestName: 'محمود عادل',
    message: 'ألف مبروك يا أحمد وسارة! ربنا يتمملكم على خير ويسعدكم دايماً.',
    hidden: false,
  },
  {
    id: 'w-demo-2',
    guestName: 'Nourhan Tarek',
    message: 'Wishing you a lifetime filled with love, laughter, and endless blessings!',
    hidden: false,
  },
];
