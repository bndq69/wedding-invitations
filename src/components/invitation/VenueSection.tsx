import React from 'react';
import { Calendar, Clock, Download, ExternalLink, MapPin } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ThemeConfig } from '../../themes/themes';
import type { WeddingEvent } from '../../types/wedding';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../../utils/calendar';
import { ThemeDivider } from '../Ornaments';

export const VenueSection: React.FC<{
  wedding: WeddingEvent;
  theme: ThemeConfig;
}> = ({ wedding, theme }) => {
  const { lang, t } = useLanguage();
  const isRtl = lang === 'ar';
  const timeDisplay = isRtl ? wedding.event.timeDisplayAr : wedding.event.timeDisplayEn;
  const venue = isRtl ? wedding.event.venueAr : wedding.event.venueEn;
  const city = isRtl ? wedding.event.cityAr : wedding.event.cityEn;
  const headingFont = isRtl ? theme.headingFontAr : theme.headingFontEn;

  return (
    <section
      className="rounded-2xl p-6 sm:p-8 border text-center"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <h2
        className="text-2xl sm:text-3xl font-bold"
        style={{ fontFamily: headingFont, color: theme.accent }}
      >
        {t.detailsTitle}
      </h2>
      <ThemeDivider theme={theme} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        <div
          className="rounded-xl p-4 border flex flex-col items-center gap-2"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <Clock className="w-6 h-6" style={{ color: theme.accent }} />
          <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
            {t.dateLabel} &amp; {t.timeLabel}
          </span>
          <p className="font-semibold text-sm sm:text-base">{timeDisplay}</p>
        </div>

        <div
          className="rounded-xl p-4 border flex flex-col items-center gap-2"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <MapPin className="w-6 h-6" style={{ color: theme.accent }} />
          <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
            {t.venueLabel}
          </span>
          <p className="font-semibold text-sm sm:text-base">
            {venue}
            {city ? ` — ${city}` : ''}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mt-6">
        {wedding.event.mapsUrl && (
          <a
            href={wedding.event.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <MapPin className="w-4 h-4" />
            <span>{t.openMaps}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        <button
          type="button"
          onClick={() => downloadIcsFile(wedding, lang)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm border transition-opacity hover:opacity-85 cursor-pointer"
          style={{
            backgroundColor: theme.surfaceAlt,
            borderColor: theme.border,
            color: theme.text,
          }}
        >
          <Download className="w-4 h-4" style={{ color: theme.accent }} />
          <span>{t.downloadIcs}</span>
        </button>

        <a
          href={buildGoogleCalendarUrl(wedding, lang)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm border transition-opacity hover:opacity-85"
          style={{
            backgroundColor: theme.surfaceAlt,
            borderColor: theme.border,
            color: theme.text,
          }}
        >
          <Calendar className="w-4 h-4" style={{ color: theme.accent }} />
          <span>{t.googleCalendar}</span>
        </a>
      </div>
    </section>
  );
};
