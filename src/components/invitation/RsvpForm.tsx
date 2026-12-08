import React, { useState } from 'react';
import { CheckCircle2, HeartHandshake } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ThemeConfig } from '../../themes/themes';
import type { AttendanceChoice, EventStatus } from '../../types/wedding';
import { getSectionCardStyle, ThemeDivider } from '../Ornaments';

export const RsvpForm: React.FC<{
  status: EventStatus;
  theme: ThemeConfig;
  onSubmitRsvp: (payload: {
    guestName: string;
    attendance: AttendanceChoice;
    companions: number;
    note: string;
  }) => Promise<void>;
}> = ({ status, theme, onSubmitRsvp }) => {
  const { lang, t } = useLanguage();
  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState<AttendanceChoice>('attending');
  const [companions, setCompanions] = useState(0);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const headingFont = lang === 'ar' ? theme.headingFontAr : theme.headingFontEn;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await onSubmitRsvp({ guestName, attendance, companions, note });
      setSubmitted(true);
      setGuestName('');
      setCompanions(0);
      setNote('');
    } catch {
      setError(
        lang === 'ar'
          ? 'حدث خطأ أثناء الإرسال، حاول مرة أخرى.'
          : 'Failed to send RSVP. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="p-5 sm:p-6 border"
      style={getSectionCardStyle(theme)}
    >
      <div className="text-center">
        <h2
          className="text-xl sm:text-2xl font-bold"
          style={{ fontFamily: headingFont, color: theme.accent }}
        >
          {t.rsvpTitle}
        </h2>
        <p className="text-xs sm:text-sm mt-0.5" style={{ color: theme.textMuted }}>
          {t.rsvpSubtitle}
        </p>
        <div className="my-2">
          <ThemeDivider theme={theme} />
        </div>
      </div>

      {status === 'archived' ? (
        <div
          className="rounded-xl p-4 text-center border mt-2"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <p className="text-xs sm:text-sm font-medium" style={{ color: theme.textMuted }}>
            {t.rsvpClosed}
          </p>
        </div>
      ) : submitted ? (
        <div
          className="rounded-xl p-5 text-center border mt-2 space-y-2"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <CheckCircle2 className="w-8 h-8 mx-auto" style={{ color: theme.accent }} />
          <p className="font-semibold text-sm sm:text-base">{t.rsvpSuccess}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 mt-2 max-w-lg mx-auto">
          {/* Segmented Attendance Choice */}
          <div className="grid grid-cols-2 gap-2">
            {(['attending', 'declined'] as const).map((choice) => {
              const active = attendance === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => setAttendance(choice)}
                  className="py-2 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.accent : theme.surfaceAlt,
                    color: active ? theme.accentText : theme.text,
                    borderColor: active ? theme.accent : theme.border,
                  }}
                >
                  {choice === 'attending' ? t.attending : t.declined}
                </button>
              );
            })}
          </div>

          {/* Name + Compact Companions Selector */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              dir="auto"
              maxLength={120}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder={t.guestNamePlaceholder}
              aria-label={t.guestName}
              className="flex-1 rounded-xl px-3.5 py-2.5 border text-sm focus:outline-none"
              style={{
                backgroundColor: theme.surfaceAlt,
                borderColor: theme.border,
                color: theme.text,
              }}
            />

            {attendance === 'attending' && (
              <div
                className="flex items-center justify-between gap-2 rounded-xl px-3 py-1.5 border shrink-0"
                style={{
                  backgroundColor: theme.surfaceAlt,
                  borderColor: theme.border,
                  color: theme.text,
                }}
              >
                <span className="text-xs whitespace-nowrap" style={{ color: theme.textMuted }}>
                  {lang === 'ar' ? 'مرافقون:' : 'Guests:'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCompanions((c) => Math.max(0, c - 1))}
                    className="w-7 h-7 rounded-lg border text-sm font-bold flex items-center justify-center cursor-pointer"
                    style={{ borderColor: theme.border }}
                    aria-label="Decrease companions"
                  >
                    −
                  </button>
                  <span className="w-5 text-center text-sm font-bold tabular-nums">
                    {companions}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCompanions((c) => Math.min(20, c + 1))}
                    className="w-7 h-7 rounded-lg border text-sm font-bold flex items-center justify-center cursor-pointer"
                    style={{ borderColor: theme.border }}
                    aria-label="Increase companions"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Single-line Optional Note + Submit */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              dir="auto"
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              aria-label={t.noteLabel}
              className="flex-1 rounded-xl px-3.5 py-2.5 border text-sm focus:outline-none"
              style={{
                backgroundColor: theme.surfaceAlt,
                borderColor: theme.border,
                color: theme.text,
              }}
            />

            <button
              type="submit"
              disabled={submitting}
              className="sm:w-auto px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>{submitting ? t.sending : t.submitRsvp}</span>
            </button>
          </div>

          {error && <p className="text-xs text-red-500 text-center">{error}</p>}
        </form>
      )}
    </section>
  );
};
