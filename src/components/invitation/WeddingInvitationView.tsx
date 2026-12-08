import React, { useEffect, useState } from 'react';
import { Globe, Heart, Music, VolumeX } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { THEMES } from '../../themes/themes';
import type {
  AttendanceChoice,
  ThemeId,
  WeddingEvent,
  WeddingPhoto,
  WishEntry,
} from '../../types/wedding';
import { weddingAudio } from '../../utils/weddingAudio';
import {
  getHeroCardStyle,
  ThemeDivider,
  ThemeHeroCorners,
} from '../Ornaments';
import { CelebrationEffects, triggerJoyBurst } from './CelebrationEffects';
import { Countdown } from './Countdown';
import { EnvelopeCover } from './EnvelopeCover';
import { GallerySection } from './GallerySection';
import { RsvpForm } from './RsvpForm';
import { VenueSection } from './VenueSection';
import { WishesWall } from './WishesWall';

export const WeddingInvitationView: React.FC<{
  wedding: WeddingEvent;
  photos: WeddingPhoto[];
  wishes: WishEntry[];
  overrideTheme?: ThemeId;
  showEnvelopeCover?: boolean;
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
  showEnvelopeCover = true,
  onSubmitRsvp,
  onSubmitWish,
  bottomPadding = false,
}) => {
  const { lang, toggleLang, t } = useLanguage();
  const theme = THEMES[overrideTheme ?? wedding.theme] || THEMES['royal-gold'];
  const isRtl = lang === 'ar';

  const [envelopeOpen, setEnvelopeOpen] = useState(!showEnvelopeCover || wedding.status === 'expired');
  const [musicPlaying, setMusicPlaying] = useState(() => weddingAudio.isPlaying());

  useEffect(() => {
    const unsub = weddingAudio.subscribe(setMusicPlaying);
    // Attempt immediate autoplay if browser permits; otherwise starts on first pointer/envelope tap
    void weddingAudio.tryAutoStart();
    return () => {
      unsub();
    };
  }, []);

  useEffect(() => {
    return () => {
      weddingAudio.stop();
    };
  }, []);

  const headingFont = isRtl ? theme.headingFontAr : theme.headingFontEn;
  const bodyFont = isRtl ? theme.bodyFontAr : theme.bodyFontEn;

  const groom = isRtl ? wedding.couple.groomAr : wedding.couple.groomEn;
  const bride = isRtl ? wedding.couple.brideAr : wedding.couple.brideEn;
  const welcome = isRtl ? wedding.event.welcomeAr : wedding.event.welcomeEn;

  const handleOpenEnvelope = () => {
    setEnvelopeOpen(true);
    weddingAudio.start();
    weddingAudio.playCelebrationChime();
    triggerJoyBurst([theme.accent, '#FFFFFF', '#F4D06F', '#E8A5B2']);
  };

  const handleToggleMusic = () => {
    weddingAudio.toggle();
  };

  const handleRsvpWithJoy = async (payload: {
    guestName: string;
    attendance: AttendanceChoice;
    companions: number;
    note: string;
  }) => {
    await onSubmitRsvp(payload);
    weddingAudio.playCelebrationChime();
    if (payload.attendance === 'attending') {
      triggerJoyBurst([theme.accent, '#FFFFFF', '#F4D06F', '#E8A5B2']);
    }
  };

  const handleWishWithJoy = async (payload: { guestName: string; message: string }) => {
    await onSubmitWish(payload);
    weddingAudio.playCelebrationChime();
    triggerJoyBurst([theme.accent, '#FFFFFF', '#F4D06F', '#E8A5B2']);
  };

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
          <Heart className="w-10 h-10 mx-auto" style={{ color: theme.accent }} />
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
      className="relative min-h-screen transition-colors duration-300"
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: bodyFont,
      }}
    >
      <CelebrationEffects theme={theme} />

      {!envelopeOpen && (
        <EnvelopeCover wedding={wedding} theme={theme} onOpen={handleOpenEnvelope} />
      )}

      {/* Top Controls: Music & Language Toggle */}
      <div className="relative z-30 max-w-3xl mx-auto px-4 pt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleToggleMusic}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-all hover:opacity-90"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.accent,
          }}
        >
          {musicPlaying ? (
            <>
              <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                <span className="w-0.5 h-full rounded-full animate-eq-1" style={{ backgroundColor: theme.accent }} />
                <span className="w-0.5 h-full rounded-full animate-eq-2" style={{ backgroundColor: theme.accent }} />
                <span className="w-0.5 h-full rounded-full animate-eq-3" style={{ backgroundColor: theme.accent }} />
              </span>
              <Music className="w-3.5 h-3.5" />
              <span>{t.musicPause}</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5" />
              <span>{t.musicPlay}</span>
            </>
          )}
        </button>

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
        className={`relative z-30 max-w-3xl mx-auto px-4 pt-4 space-y-6 ${
          bottomPadding ? 'pb-32' : 'pb-14'
        }`}
      >
        {/* Hero Card */}
        <section
          className="relative overflow-hidden p-8 sm:p-12 border text-center animate-fade-up"
          style={getHeroCardStyle(theme)}
        >
          <ThemeHeroCorners theme={theme} />
          <div className="relative z-10">
            <p className="text-xs font-semibold mb-3 animate-float-gentle" style={{ color: theme.textMuted }}>
              {t.bismillah}
            </p>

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

            <div className="animate-float-gentle">
              <ThemeDivider theme={theme} />
            </div>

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
          </div>
        </section>

        <div className="animate-fade-up" style={{ animationDelay: '0.08s' }}>
          <VenueSection wedding={wedding} theme={theme} />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '0.14s' }}>
          <GallerySection photos={photos} theme={theme} />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <RsvpForm
            status={wedding.status}
            theme={theme}
            onSubmitRsvp={handleRsvpWithJoy}
          />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '0.26s' }}>
          <WishesWall
            status={wedding.status}
            wishes={wishes}
            theme={theme}
            onSubmitWish={handleWishWithJoy}
          />
        </div>
      </main>
    </div>
  );
};
