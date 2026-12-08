import React, { useState } from 'react';
import { Heart, Send } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ThemeConfig } from '../../themes/themes';
import type { EventStatus, WishEntry } from '../../types/wedding';
import { getSectionCardStyle, ThemeDivider } from '../Ornaments';

export const WishesWall: React.FC<{
  status: EventStatus;
  wishes: WishEntry[];
  theme: ThemeConfig;
  onSubmitWish: (payload: { guestName: string; message: string }) => Promise<void>;
}> = ({ status, wishes, theme, onSubmitWish }) => {
  const { lang, t } = useLanguage();
  const [guestName, setGuestName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const headingFont = lang === 'ar' ? theme.headingFontAr : theme.headingFontEn;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !message.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await onSubmitWish({ guestName, message });
      setGuestName('');
      setMessage('');
      setSuccess(true);
      window.setTimeout(() => setSuccess(false), 3500);
    } catch {
      setError(lang === 'ar' ? 'تعذر إرسال التهنئة.' : 'Failed to post wish.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="p-6 sm:p-8 border"
      style={getSectionCardStyle(theme)}
    >
      <div className="text-center">
        <h2
          className="text-2xl sm:text-3xl font-bold"
          style={{ fontFamily: headingFont, color: theme.accent }}
        >
          {t.wishesTitle}
        </h2>
        <p className="text-sm mt-1" style={{ color: theme.textMuted }}>
          {t.wishesSubtitle}
        </p>
        <ThemeDivider theme={theme} />
      </div>

      {status === 'active' && (
        <form onSubmit={handleSubmit} className="space-y-3 mt-4 max-w-lg mx-auto">
          <input
            type="text"
            required
            maxLength={120}
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder={t.guestNamePlaceholder}
            className="w-full rounded-xl px-4 py-2.5 border text-sm focus:outline-none"
            style={{
              backgroundColor: theme.surfaceAlt,
              borderColor: theme.border,
              color: theme.text,
            }}
          />
          <textarea
            required
            rows={3}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.wishPlaceholder}
            className="w-full rounded-xl px-4 py-2.5 border text-sm focus:outline-none"
            style={{
              backgroundColor: theme.surfaceAlt,
              borderColor: theme.border,
              color: theme.text,
            }}
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
          {success && (
            <p className="text-xs font-semibold text-center" style={{ color: theme.accent }}>
              {t.wishSuccess}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? t.sending : t.submitWish}</span>
          </button>
        </form>
      )}

      <div className="mt-6 space-y-3 max-w-2xl mx-auto">
        {wishes.length === 0 ? (
          <p className="text-center text-sm py-4" style={{ color: theme.textMuted }}>
            {t.noWishesYet}
          </p>
        ) : (
          wishes.map((w) => (
            <div
              key={w.id}
              className="rounded-xl p-4 border"
              style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Heart className="w-4 h-4 shrink-0" style={{ color: theme.accent }} />
                <span dir="auto" className="font-bold text-sm" style={{ color: theme.accent }}>
                  {w.guestName}
                </span>
              </div>
              <p dir="auto" className="text-sm leading-relaxed whitespace-pre-line">
                {w.message}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
