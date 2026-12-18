import { describe, expect, it } from 'vitest';
import { DEMO_EVENT, DEMO_PHOTOS, DEMO_WISHES } from '../data/demoEvent';
import { THEME_LIST } from '../themes/themes';
import { buildGoogleCalendarUrl, buildIcsContent } from '../utils/calendar';
import { buildOfflineHtmlSnapshot } from '../utils/offlineSnapshot';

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
