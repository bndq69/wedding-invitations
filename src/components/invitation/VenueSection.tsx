import React from 'react';
import { Calendar, Clock, ExternalLink, MapPin } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ThemeConfig } from '../../themes/themes';
import type { WeddingEvent } from '../../types/wedding';
import { buildGoogleCalendarUrl } from '../../utils/calendar';
import { getSectionCardStyle, ThemeDivider } from '../Ornaments';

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
    <section className="p-6 sm:p-8 border text-center" style={getSectionCardStyle(theme)}>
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
            {isRtl ? `${t.dateLabel} و${t.timeLabel}` : `${t.dateLabel} & ${t.timeLabel}`}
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

      {(wedding.event.aqedVenueAr || wedding.event.aqedMapsUrl) && (
        <div
          className="mt-4 rounded-xl p-4 border flex flex-col sm:flex-row items-center justify-between gap-3 text-right"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <div>
            <span className="text-xs font-bold" style={{ color: theme.accent }}>
              {t.aqedLabel}
            </span>
            <p className="text-sm font-semibold mt-0.5">
              {wedding.event.aqedVenueAr || t.aqedLabel}
              {wedding.event.aqedTimeAr ? ` · ${wedding.event.aqedTimeAr}` : ''}
            </p>
          </div>
          {wedding.event.aqedMapsUrl && (
            <a
              href={wedding.event.aqedMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border whitespace-nowrap"
              style={{ borderColor: theme.border, color: theme.accent, backgroundColor: theme.surface }}
            >
              <MapPin className="w-3.5 h-3.5" />
              {t.openAqedMaps}
            </a>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 mt-6">
        {wedding.event.mapsUrl && (
          <a
            href={wedding.event.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm whitespace-nowrap transition-opacity hover:opacity-90"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <MapPin className="w-4 h-4 shrink-0" />
            <span>{t.openMaps}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        )}

        <a
          href={buildGoogleCalendarUrl(wedding, lang)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm whitespace-nowrap border transition-opacity hover:opacity-85"
          style={{
            backgroundColor: theme.surfaceAlt,
            borderColor: theme.border,
            color: theme.text,
          }}
        >
          <Calendar className="w-4 h-4 shrink-0" style={{ color: theme.accent }} />
          <span>{t.googleCalendar}</span>
        </a>
      </div>
    </section>
  );
};
