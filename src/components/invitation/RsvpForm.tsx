import React, { useState } from 'react';
import { CheckCircle2, HeartHandshake } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ThemeConfig } from '../../themes/themes';
import type { AttendanceChoice, EventStatus } from '../../types/wedding';
import { ThemeDivider } from '../Ornaments';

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
      setError(lang === 'ar' ? 'حدث خطأ أثناء الإرسال، حاول مرة أخرى.' : 'Failed to send RSVP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="rounded-2xl p-6 sm:p-8 border"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <div className="text-center">
        <h2
          className="text-2xl sm:text-3xl font-bold"
          style={{ fontFamily: headingFont, color: theme.accent }}
        >
          {t.rsvpTitle}
        </h2>
        <p className="text-sm mt-1" style={{ color: theme.textMuted }}>
          {t.rsvpSubtitle}
        </p>
        <ThemeDivider theme={theme} />
      </div>

      {status === 'archived' ? (
        <div
          className="rounded-xl p-5 text-center border mt-3"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <p className="text-sm font-medium" style={{ color: theme.textMuted }}>
            {t.rsvpClosed}
          </p>
        </div>
      ) : submitted ? (
        <div
          className="rounded-xl p-6 text-center border mt-3 space-y-3"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <CheckCircle2 className="w-10 h-10 mx-auto" style={{ color: theme.accent }} />
          <p className="font-semibold text-base">{t.rsvpSuccess}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 mt-4 max-w-lg mx-auto">
          <div>
            <label className="block text-sm font-medium mb-1.5">{t.guestName}</label>
            <input
              type="text"
              required
              maxLength={120}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder={t.guestNamePlaceholder}
              className="w-full rounded-xl px-4 py-3 border text-sm focus:outline-none"
              style={{
                backgroundColor: theme.surfaceAlt,
                borderColor: theme.border,
                color: theme.text,
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">{t.attendanceStatus}</label>
            <div className="grid grid-cols-2 gap-3">
              {(['attending', 'declined'] as const).map((choice) => {
                const active = attendance === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setAttendance(choice)}
                    className="py-3 px-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer"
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
          </div>

          {attendance === 'attending' && (
            <div>
              <label className="block text-sm font-medium mb-1.5">{t.companionsCount}</label>
              <input
                type="number"
                min={0}
                max={20}
                value={companions}
                onChange={(e) => setCompanions(Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
                className="w-full rounded-xl px-4 py-3 border text-sm focus:outline-none"
                style={{
                  backgroundColor: theme.surfaceAlt,
                  borderColor: theme.border,
                  color: theme.text,
                }}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1.5">{t.noteLabel}</label>
            <textarea
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="w-full rounded-xl px-4 py-2.5 border text-sm focus:outline-none"
              style={{
                backgroundColor: theme.surfaceAlt,
                borderColor: theme.border,
                color: theme.text,
              }}
            />
          </div>

          {error && <p className="text-xs text-red-500 text-center">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <HeartHandshake className="w-4 h-4" />
            <span>{submitting ? t.sending : t.submitRsvp}</span>
          </button>
        </form>
      )}
    </section>
  );
};
