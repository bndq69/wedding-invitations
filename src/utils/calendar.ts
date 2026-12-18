import type { WeddingEvent, Language } from '../types/wedding';

function toUtcCompact(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeIcsText(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function buildCalendarDetails(wedding: WeddingEvent, lang: Language) {
  const start = new Date(wedding.event.dateISO);
  const validStart = Number.isNaN(start.getTime()) ? new Date() : start;
  const end = new Date(validStart.getTime() + 4 * 60 * 60 * 1000);

  const coupleTitle =
    lang === 'ar'
      ? `حفل زفاف ${wedding.couple.groomAr} و${wedding.couple.brideAr}`
      : `Wedding of ${wedding.couple.groomEn} & ${wedding.couple.brideEn}`;

  const location =
    lang === 'ar'
      ? `${wedding.event.venueAr}${wedding.event.cityAr ? ` - ${wedding.event.cityAr}` : ''}`
      : `${wedding.event.venueEn}${wedding.event.cityEn ? `, ${wedding.event.cityEn}` : ''}`;

  const description =
    lang === 'ar'
      ? `${wedding.event.welcomeAr}\nالموقع: ${wedding.event.mapsUrl}`
      : `${wedding.event.welcomeEn}\nMap: ${wedding.event.mapsUrl}`;

  return {
    start: validStart,
    end,
    title: coupleTitle,
    location,
    description,
  };
}

export function buildGoogleCalendarUrl(wedding: WeddingEvent, lang: Language): string {
  const { start, end, title, location, description } = buildCalendarDetails(wedding, lang);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toUtcCompact(start)}/${toUtcCompact(end)}`,
    details: description,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(wedding: WeddingEvent, lang: Language): string {
  const { start, end, title, location, description } = buildCalendarDetails(wedding, lang);
  const now = toUtcCompact(new Date());
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitations//A01//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${wedding.slug}-${now}@wedding-invitations`,
    `DTSTAMP:${now}`,
    `DTSTART:${toUtcCompact(start)}`,
    `DTEND:${toUtcCompact(end)}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(lang === 'ar' ? `تذكير غداً: ${title}` : `Tomorrow: ${title}`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcsFile(wedding: WeddingEvent, lang: Language): void {
  const content = buildIcsContent(wedding, lang);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${wedding.slug}-wedding.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
