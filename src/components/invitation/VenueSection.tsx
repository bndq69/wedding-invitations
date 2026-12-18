import React, { useState } from 'react';
import { Bell, BellRing, Calendar, Clock, ExternalLink, Loader2, MapPin } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ThemeConfig } from '../../themes/themes';
import type { WeddingEvent } from '../../types/wedding';
import { buildGoogleCalendarUrl } from '../../utils/calendar';
import {
  isGuestReminderEnabled,
  isPushSupported,
  subscribeGuestReminder,
} from '../../utils/pushNotifications';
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

  const isDemoSlug = !wedding.slug || wedding.slug === 'demo';
  const [reminderEnabled, setReminderEnabled] = useState(() =>
    !isDemoSlug ? isGuestReminderEnabled(wedding.slug) : false
  );
  const [reminderBusy, setReminderBusy] = useState(false);
  const [reminderNote, setReminderNote] = useState('');

  const aqedVenueDisplay = isRtl
    ? wedding.event.aqedVenueAr || t.aqedLabel
    : wedding.event.aqedVenueEn || wedding.event.aqedVenueAr || t.aqedLabel;
  const aqedTimeDisplay = isRtl
    ? wedding.event.aqedTimeAr || ''
    : wedding.event.aqedTimeEn || wedding.event.aqedTimeAr || '';

  const handleEnableReminder = async () => {
    if (isDemoSlug) {
      setReminderNote(
        isRtl
          ? 'هذه معاينة توضيحية — يعمل التذكير على رابط الدعوة الفعلي.'
          : 'This is a demo preview — reminders work on live invitation links.'
      );
      return;
    }
    if (!isPushSupported()) {
      setReminderNote(
        isRtl
          ? 'على هذا المتصفح استخدم زر إضافة للتقويم ليصلك تنبيه قبل الفرح بـ 24 ساعة.'
          : 'Use Add to Calendar on this browser for a 24h reminder.'
      );
      return;
    }
    setReminderBusy(true);
    setReminderNote('');
    try {
      await subscribeGuestReminder(wedding.slug);
      setReminderEnabled(true);
      setReminderNote(
        isRtl ? 'تم! سيصلك إشعار تذكير قبل الفرح بيوم.' : 'Done! You will get a reminder 1 day before.'
      );
    } catch (err) {
      setReminderNote(
        err instanceof Error
          ? err.message
          : isRtl
            ? 'تعذر تفعيل الإشعار، جرب زر إضافة للتقويم.'
            : 'Could not enable notification, try Add to Calendar.'
      );
    } finally {
      setReminderBusy(false);
    }
  };

  return (
    <section className="p-6 sm:p-8 border text-center" style={getSectionCardStyle(theme)}>
      <h2
        className="text-2xl sm:text-3xl font-bold"
        style={{ fontFamily: headingFont, color: theme.accent }}
      >
        {t.detailsTitle}
      </h2>
      <ThemeDivider theme={theme} />

      <div className="space-y-4 mt-4">
        {/* Unified Date, Time & Reminder Card */}
        <div
          className="rounded-xl p-4 sm:p-5 border text-center"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <div className="flex flex-col items-center gap-1.5">
            <Clock className="w-6 h-6" style={{ color: theme.accent }} />
            <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
              {isRtl ? `${t.dateLabel} و${t.timeLabel}` : `${t.dateLabel} & ${t.timeLabel}`}
            </span>
            <p className="font-semibold text-sm sm:text-base">{timeDisplay}</p>
          </div>

          <div
            className="mt-4 pt-4 border-t space-y-3"
            style={{ borderColor: theme.border }}
          >
            <div>
              <p className="text-sm font-bold" style={{ color: theme.accent }}>
                {isRtl ? 'لا تنسَ موعد الفرح' : "Don't miss the wedding"}
              </p>
              <p className="text-xs sm:text-sm mt-1" style={{ color: theme.textMuted }}>
                {isRtl
                  ? 'احفظ الموعد في تقويمك أو فعّل إشعار التذكير المجاني قبل الفرح بيوم.'
                  : 'Save the date to your calendar or enable a free reminder notification.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-2.5">
              <a
                href={buildGoogleCalendarUrl(wedding, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm whitespace-nowrap border transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                }}
              >
                <Calendar className="w-4 h-4 shrink-0" style={{ color: theme.accent }} />
                <span>{t.googleCalendar}</span>
              </a>

              <button
                type="button"
                onClick={handleEnableReminder}
                disabled={reminderBusy || reminderEnabled}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm whitespace-nowrap border cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-80"
                style={{
                  backgroundColor: reminderEnabled ? theme.accent : theme.surface,
                  borderColor: theme.accent,
                  color: reminderEnabled ? theme.accentText : theme.accent,
                }}
              >
                {reminderBusy ? (
                  <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                ) : reminderEnabled ? (
                  <BellRing className="w-4 h-4 shrink-0" />
                ) : (
                  <Bell className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {reminderEnabled
                    ? isRtl
                      ? 'تم تفعيل التذكير'
                      : 'Reminder Enabled'
                    : isRtl
                      ? 'ذكّرني بإشعار قبل الفرح'
                      : 'Notify Me Before'}
                </span>
              </button>
            </div>

            {reminderNote && (
              <p role="status" className="text-xs font-semibold" style={{ color: theme.accent }}>
                {reminderNote}
              </p>
            )}
          </div>
        </div>

        {/* Unified Locations Card (Hall + Optional Aqed Qiran) */}
        <div
          className="rounded-xl p-4 sm:p-5 border text-center"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <div className="flex flex-col items-center gap-2">
            <MapPin className="w-6 h-6" style={{ color: theme.accent }} />
            <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
              {t.venueLabel}
            </span>
            <p className="font-semibold text-sm sm:text-base">
              {venue}
              {city ? ` — ${city}` : ''}
            </p>
            {wedding.event.mapsUrl && (
              <a
                href={wedding.event.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex min-h-[40px] items-center justify-center gap-1.5 px-5 py-2 rounded-xl font-bold text-xs whitespace-nowrap transition-opacity hover:opacity-90"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{t.openMaps}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
          </div>

          {(wedding.event.aqedVenueAr || wedding.event.aqedVenueEn || wedding.event.aqedMapsUrl) && (
            <div
              className="mt-4 pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-start"
              style={{ borderColor: theme.border }}
            >
              <div>
                <span className="text-xs font-bold" style={{ color: theme.accent }}>
                  {t.aqedLabel}
                </span>
                <p className="text-sm font-semibold mt-0.5">
                  {aqedVenueDisplay}
                  {aqedTimeDisplay ? ` · ${aqedTimeDisplay}` : ''}
                </p>
              </div>
              {wedding.event.aqedMapsUrl && (
                <a
                  href={wedding.event.aqedMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border whitespace-nowrap transition-opacity hover:opacity-85"
                  style={{ borderColor: theme.border, color: theme.accent, backgroundColor: theme.surface }}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.openAqedMaps}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
