import { describe, expect, it } from 'vitest';
import { DEMO_EVENT, DEMO_PHOTOS, DEMO_WISHES } from '../data/demoEvent';
import {
  buildVenueMapsUrl,
  DEFAULT_STUDIO_DRAFT,
  draftToWeddingEvent,
} from '../services/studioDraft';
import { THEME_LIST } from '../themes/themes';
import { buildGoogleCalendarUrl, buildIcsContent } from '../utils/calendar';
import { buildOfflineHtmlSnapshot } from '../utils/offlineSnapshot';
import { normalizeWhatsAppNumber } from '../utils/pushNotifications';

describe('Themes Engine', () => {
  it('provides all 6 distinct themes with required tokens', () => {
    expect(THEME_LIST).toHaveLength(6);
    for (const theme of THEME_LIST) {
      expect(theme.bg).toBeTruthy();
      expect(theme.accent).toBeTruthy();
      expect(theme.headingFontAr).toBeTruthy();
      expect(theme.headingFontEn).toBeTruthy();
    }
  });
});

describe('Calendar Utilities', () => {
  it('generates valid ICS content and Google Calendar URL', () => {
    const ics = buildIcsContent(DEMO_EVENT, 'ar');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('أحمد');

    const gcal = buildGoogleCalendarUrl(DEMO_EVENT, 'en');
    expect(gcal).toContain('https://calendar.google.com/calendar/render');
    expect(gcal).toContain('Ahmed');
  });
});

describe('Offline HTML Snapshot', () => {
  it('generates self-contained HTML without external CSS/JS links', async () => {
    const inlineTestPhotos = DEMO_PHOTOS.map((p, idx) => ({
      ...p,
      dataUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><text>${idx}</text></svg>`,
    }));
    const html = await buildOfflineHtmlSnapshot(DEMO_EVENT, inlineTestPhotos, DEMO_WISHES, 'ar');
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('dir="auto"');
    expect(html).toContain('أحمد');
    expect(html).toContain('محمود عادل');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('https://fonts.googleapis.com');
  });
});

describe('Phase 1 — Clean Studio Defaults & Helpers', () => {
  it('starts with no demo couple data, no Cairo coordinates, 2-item schedule, and empty guidelines', () => {
    expect(DEFAULT_STUDIO_DRAFT.groomAr).toBe('');
    expect(DEFAULT_STUDIO_DRAFT.groomEn).toBe('');
    expect(DEFAULT_STUDIO_DRAFT.brideAr).toBe('');
    expect(DEFAULT_STUDIO_DRAFT.brideEn).toBe('');
    expect(DEFAULT_STUDIO_DRAFT.venueAr).toBe('');
    expect(DEFAULT_STUDIO_DRAFT.cityAr).toBe('');
    expect(DEFAULT_STUDIO_DRAFT.mapsUrl).toBe('');
    expect(DEFAULT_STUDIO_DRAFT.slug).toBe('');
    expect(DEFAULT_STUDIO_DRAFT.schedule).toHaveLength(2);
    expect(DEFAULT_STUDIO_DRAFT.guidelines).toHaveLength(0);
  });

  it('never leaks Ahmed/Sara or Cairo coordinates when converting a new draft', () => {
    const { event } = draftToWeddingEvent({
      ...DEFAULT_STUDIO_DRAFT,
      slug: 'omar-nadia',
      groomAr: 'عمر',
      brideAr: 'نادية',
      venueAr: 'قاعة اللؤلؤة',
      cityAr: 'بورسعيد',
    });
    expect(event.couple.groomEn).toBe('عمر');
    expect(event.couple.brideEn).toBe('نادية');
    expect(event.couple.groomEn).not.toBe('Ahmed');
    expect(event.couple.brideEn).not.toBe('Sara');
    expect(event.event.mapsUrl).toContain('google.com/maps/search');
    expect(event.event.mapsUrl).not.toContain('30.0444');
    expect(event.event.mapsUrl).toContain(encodeURIComponent('بورسعيد'));
  });

  it('preserves explicit map URLs and returns empty when no venue/city provided', () => {
    expect(buildVenueMapsUrl('https://maps.google.com/?q=1,2', 'Hall', 'City')).toBe(
      'https://maps.google.com/?q=1,2'
    );
    expect(buildVenueMapsUrl('', '', '')).toBe('');
  });

  it('normalizes Egyptian and international WhatsApp numbers', () => {
    expect(normalizeWhatsAppNumber('01069160401')).toBe('201069160401');
    expect(normalizeWhatsAppNumber('+20 106 916 0401')).toBe('201069160401');
    expect(normalizeWhatsAppNumber('00201069160401')).toBe('201069160401');
  });
});
