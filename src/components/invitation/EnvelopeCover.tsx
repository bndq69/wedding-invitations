import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ThemeConfig } from '../../themes/themes';
import type { WeddingEvent } from '../../types/wedding';
import { getHeroCardStyle, ThemeDivider, ThemeHeroCorners } from '../Ornaments';

export const EnvelopeCover: React.FC<{
  wedding: WeddingEvent;
  theme: ThemeConfig;
  guestName?: string;
  onOpen: () => void;
}> = ({ wedding, theme, guestName, onOpen }) => {
  const { lang, t } = useLanguage();
  const isRtl = lang === 'ar';
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, []);

  const groom = isRtl ? wedding.couple.groomAr : wedding.couple.groomEn;
  const bride = isRtl ? wedding.couple.brideAr : wedding.couple.brideEn;
  const headingFont = isRtl ? theme.headingFontAr : theme.headingFontEn;
  const bodyFont = isRtl ? theme.bodyFontAr : theme.bodyFontEn;

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpen();
    }, 520);
  };

  return (
    <div
      className={`fixed inset-0 z-[48] flex items-center justify-center p-4 transition-all duration-500 ${
        opening ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{ backgroundColor: theme.bg, color: theme.text, fontFamily: bodyFont }}
    >
      <div
        className="relative w-full max-w-md px-8 pt-14 pb-10 sm:px-11 sm:pt-14 sm:pb-11 border text-center overflow-hidden animate-fade-up"
        style={getHeroCardStyle(theme)}
      >
        <ThemeHeroCorners theme={theme} />

        <div className="relative z-10 space-y-5 px-6 sm:px-4">
          <p className="text-xs font-semibold leading-relaxed tracking-wide" style={{ color: theme.textMuted }}>
            {t.bismillah}
          </p>

          <p
            dir="auto"
            className="text-sm font-bold"
            style={{ color: theme.text }}
          >
            {guestName
              ? isRtl
                ? `دعوة خاصة إلى ${guestName}`
                : `Special invitation for ${guestName}`
              : isRtl
                ? 'دعوة خاصة إلى أهلنا وحبايبنا'
                : 'A special invitation for our loved ones'}
          </p>

          <span
            className="inline-block px-4 py-1 rounded-full text-xs font-bold border"
            style={{
              backgroundColor: theme.surfaceAlt,
              borderColor: theme.border,
              color: theme.accent,
            }}
          >
            {t.weddingOf}
          </span>

          <h1
            className="text-4xl sm:text-5xl font-bold leading-tight"
            style={{ fontFamily: headingFont, color: theme.accent }}
          >
            {groom} {t.and} {bride}
          </h1>

          <ThemeDivider theme={theme} />

          <p className="text-sm" style={{ color: theme.textMuted }}>
            {isRtl ? wedding.event.timeDisplayAr : wedding.event.timeDisplayEn}
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleOpen}
              className="min-h-[46px] px-8 py-3.5 rounded-full font-bold text-sm sm:text-base shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer animate-seal-pulse"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              {t.openInvitation}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
