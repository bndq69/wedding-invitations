import React from 'react';
import { Globe, Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { THEMES } from '../../themes/themes';
import type {
  AttendanceChoice,
  ThemeId,
  WeddingEvent,
  WeddingPhoto,
  WishEntry,
} from '../../types/wedding';
import { ThemeDivider } from '../Ornaments';
import { Countdown } from './Countdown';
import { GallerySection } from './GallerySection';
import { RsvpForm } from './RsvpForm';
import { VenueSection } from './VenueSection';
import { WishesWall } from './WishesWall';

export const WeddingInvitationView: React.FC<{
  wedding: WeddingEvent;
  photos: WeddingPhoto[];
  wishes: WishEntry[];
  overrideTheme?: ThemeId;
  onSubmitRsvp: (payload: {
    guestName: string;
    attendance: AttendanceChoice;
    companions: number;
    note: string;
  }) => Promise<void>;
  onSubmitWish: (payload: { guestName: string; message: string }) => Promise<void>;
  bottomPadding?: boolean;
}> = ({
  wedding,
  photos,
  wishes,
  overrideTheme,
  onSubmitRsvp,
  onSubmitWish,
  bottomPadding = false,
}) => {
  const { lang, toggleLang, t } = useLanguage();
  const theme = THEMES[overrideTheme ?? wedding.theme] || THEMES['royal-gold'];
  const isRtl = lang === 'ar';

  const headingFont = isRtl ? theme.headingFontAr : theme.headingFontEn;
  const bodyFont = isRtl ? theme.bodyFontAr : theme.bodyFontEn;

  const groom = isRtl ? wedding.couple.groomAr : wedding.couple.groomEn;
  const bride = isRtl ? wedding.couple.brideAr : wedding.couple.brideEn;
  const welcome = isRtl ? wedding.event.welcomeAr : wedding.event.welcomeEn;

  if (wedding.status === 'expired') {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ backgroundColor: theme.bg, color: theme.text, fontFamily: bodyFont }}
      >
        <div
          className="max-w-md w-full rounded-2xl p-8 border text-center space-y-4"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <Sparkles className="w-10 h-10 mx-auto" style={{ color: theme.accent }} />
          <h1
            className="text-2xl font-bold"
            style={{ fontFamily: headingFont, color: theme.accent }}
          >
            {t.expiredTitle}
          </h1>
          <p className="text-sm" style={{ color: theme.textMuted }}>
            {t.expiredDesc}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: bodyFont,
      }}
    >
      {/* Top Language Toggle */}
      <div className="max-w-3xl mx-auto px-4 pt-4 flex justify-end">
        <button
          type="button"
          onClick={toggleLang}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-opacity hover:opacity-85"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.accent,
          }}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
        </button>
      </div>

      <main
        className={`max-w-3xl mx-auto px-4 pt-4 space-y-6 ${
          bottomPadding ? 'pb-28' : 'pb-14'
        }`}
      >
        {/* Hero Card */}
        <section
          className="rounded-3xl p-7 sm:p-10 border text-center shadow-lg"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <span
            className="inline-block px-4 py-1 rounded-full text-xs font-bold border mb-4"
            style={{
              backgroundColor: theme.surfaceAlt,
              borderColor: theme.border,
              color: theme.accent,
            }}
          >
            {t.weddingOf}
          </span>

          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight"
            style={{ fontFamily: headingFont, color: theme.accent }}
          >
            {groom} {t.and} {bride}
          </h1>

          <ThemeDivider theme={theme} />

          <p
            className="text-sm sm:text-base max-w-xl mx-auto leading-relaxed mb-6"
            style={{ color: theme.textMuted }}
          >
            {welcome}
          </p>

          <Countdown
            dateISO={wedding.event.dateISO}
            status={wedding.status}
            theme={theme}
          />
        </section>

        <VenueSection wedding={wedding} theme={theme} />

        <GallerySection photos={photos} theme={theme} />

        <RsvpForm
          status={wedding.status}
          theme={theme}
          onSubmitRsvp={onSubmitRsvp}
        />

        <WishesWall
          status={wedding.status}
          wishes={wishes}
          theme={theme}
          onSubmitWish={onSubmitWish}
        />
      </main>
    </div>
  );
};
