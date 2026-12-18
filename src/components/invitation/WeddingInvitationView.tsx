import React, { useEffect, useState } from 'react';
import { Clock, Globe, Heart, ListChecks, Music, VolumeX } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { resolveTheme } from '../../themes/themes';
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
  getSectionCardStyle,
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

function formatScheduleTime(raw: string, isRtl: boolean): string {
  if (isRtl || !raw) return raw;
  const westernDigits = raw.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  return westernDigits
    .replace(/\s*م\.?\s*$/i, ' PM')
    .replace(/\s*ص\.?\s*$/i, ' AM')
    .trim();
}

export const WeddingInvitationView: React.FC<{
  wedding: WeddingEvent;
  photos: WeddingPhoto[];
  wishes: WishEntry[];
  overrideTheme?: ThemeId;
  showEnvelopeCover?: boolean;
  guestNameParam?: string;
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
  guestNameParam,
  onSubmitRsvp,
  onSubmitWish,
  bottomPadding = false,
}) => {
  const { lang, toggleLang, t } = useLanguage();
  const theme = resolveTheme(
    overrideTheme ?? wedding.theme,
    wedding.customColors,
    wedding.nameFont,
    wedding.frameStyle
  );
  const isRtl = lang === 'ar';

  const [envelopeOpen, setEnvelopeOpen] = useState(!showEnvelopeCover);
  const [musicPlaying, setMusicPlaying] = useState(() => weddingAudio.isPlaying());

  const groom = isRtl ? wedding.couple.groomAr : wedding.couple.groomEn;
  const bride = isRtl ? wedding.couple.brideAr : wedding.couple.brideEn;
  const welcome = isRtl ? wedding.event.welcomeAr : wedding.event.welcomeEn;

  useEffect(() => {
    document.title = `${t.weddingOf} — ${groom} ${t.and} ${bride}`;
  }, [t.weddingOf, t.and, groom, bride]);

  useEffect(() => {
    weddingAudio.configure(wedding.audioMode, wedding.audioTrack);
    const unsub = weddingAudio.subscribe(setMusicPlaying);
    void weddingAudio.tryAutoStart();
    return () => {
      unsub();
    };
  }, [wedding.audioMode, wedding.audioTrack]);

  useEffect(() => {
    return () => {
      weddingAudio.stop();
    };
  }, []);

  const headingFont = isRtl ? theme.headingFontAr : theme.headingFontEn;
  const bodyFont = isRtl ? theme.bodyFontAr : theme.bodyFontEn;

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

  if (wedding.status === 'pending') {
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
          <h1 className="text-2xl font-bold" style={{ fontFamily: headingFont, color: theme.accent }}>
            {t.pendingTitle}
          </h1>
          <p className="text-sm" style={{ color: theme.textMuted }}>
            {t.pendingDesc}
          </p>
        </div>
      </div>
    );
  }

  if (wedding.status === 'archived') {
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
          <h1 className="text-2xl font-bold" style={{ fontFamily: headingFont, color: theme.accent }}>
            {groom} {t.and} {bride}
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: theme.textMuted }}>
            {isRtl
              ? 'انتهت مناسبة هذا الفرح السعيد وتمت أرشفة الدعوة. بارك الله لهما وبارك عليهما وجمع بينهما في خير.'
              : 'This wedding celebration has passed and the invitation has been archived. Wishing the couple a lifetime of happiness.'}
          </p>
        </div>
      </div>
    );
  }

  const schedule = (wedding.schedule || []).filter((s) => s.titleAr?.trim());
  const guidelines = (wedding.guidelines || []).filter((g) => g.textAr?.trim());
  const showRsvp = wedding.features?.rsvp !== false;
  const showWishes = wedding.features?.wishes !== false;
  const personalizedGuest =
    wedding.features?.guestLinks !== false && guestNameParam ? guestNameParam.trim() : '';

  return (
    <div
      className={`relative transition-colors duration-300 ${
        envelopeOpen ? 'min-h-screen' : 'h-screen overflow-hidden'
      }`}
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: bodyFont,
      }}
    >
      <CelebrationEffects theme={theme} effect={wedding.particleEffect || 'petals'} />

      {!envelopeOpen && (
        <EnvelopeCover
          wedding={wedding}
          theme={theme}
          guestName={personalizedGuest || undefined}
          onOpen={handleOpenEnvelope}
        />
      )}

      {/* Top Controls: Music & Language Toggle */}
      <div className="relative z-30 max-w-3xl mx-auto px-4 pt-4 flex items-center justify-between gap-2">
        {wedding.audioMode !== 'none' ? (
          <button
            type="button"
            onClick={handleToggleMusic}
            className="inline-flex min-h-[40px] items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-all hover:opacity-90"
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
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={toggleLang}
          className="inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-opacity hover:opacity-85"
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
          bottomPadding ? 'pb-28' : 'pb-14'
        }`}
      >
        {/* Hero Card */}
        <section
          className={`relative overflow-hidden px-7 pb-9 sm:px-12 sm:pb-12 border text-center animate-fade-up ${
            theme.ornamentKind === 'boho'
              ? 'pt-20 sm:pt-20'
              : 'pt-16 sm:pt-16'
          }`}
          style={getHeroCardStyle(theme)}
        >
          <ThemeHeroCorners theme={theme} />
          <div className="relative z-10 px-2">
            <p className="text-xs font-semibold mb-3 animate-float-gentle" style={{ color: theme.textMuted }}>
              {t.bismillah}
            </p>

            {personalizedGuest && (
              <p
                dir="auto"
                className="mb-3 inline-block rounded-full px-4 py-1.5 text-xs font-bold border"
                style={{
                  backgroundColor: theme.surfaceAlt,
                  borderColor: theme.border,
                  color: theme.text,
                }}
              >
                {isRtl
                  ? `${personalizedGuest}، فرحتنا تكتمل بحضوركم`
                  : `${personalizedGuest}, our joy is complete with you`}
              </p>
            )}

            <div>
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
            </div>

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

            <Countdown dateISO={wedding.event.dateISO} status={wedding.status} theme={theme} />
          </div>
        </section>

        <div className="animate-fade-up" style={{ animationDelay: '0.06s' }}>
          <VenueSection wedding={wedding} theme={theme} />
        </div>

        {/* Day Schedule */}
        {schedule.length > 0 && (
          <section className="p-6 sm:p-8 border animate-fade-up" style={getSectionCardStyle(theme)}>
            <div className="text-center">
              <h2
                className="text-2xl sm:text-3xl font-bold"
                style={{ fontFamily: headingFont, color: theme.accent }}
              >
                {t.scheduleTitle}
              </h2>
              <ThemeDivider theme={theme} />
            </div>
            <div className="mt-4 space-y-2.5 max-w-lg mx-auto">
              {schedule.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-4 rounded-xl border px-4 py-3"
                  style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
                >
                  <span className="font-semibold text-sm">
                    {isRtl ? item.titleAr : item.titleEn || item.titleAr}
                  </span>
                  <span
                    dir={isRtl ? undefined : 'ltr'}
                    className="inline-flex items-center gap-1.5 text-xs font-bold shrink-0"
                    style={{ color: theme.accent }}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {formatScheduleTime(item.time, isRtl)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Event Guidelines */}
        {guidelines.length > 0 && (
          <section className="p-6 sm:p-8 border animate-fade-up" style={getSectionCardStyle(theme)}>
            <div className="text-center">
              <h2
                className="text-2xl sm:text-3xl font-bold"
                style={{ fontFamily: headingFont, color: theme.accent }}
              >
                {t.guidelinesTitle}
              </h2>
              <ThemeDivider theme={theme} />
            </div>
            <ul className="mt-4 space-y-2.5 max-w-lg mx-auto text-sm">
              {guidelines.map((g, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl border px-4 py-3"
                  style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
                >
                  <ListChecks className="w-4 h-4 mt-0.5 shrink-0" style={{ color: theme.accent }} />
                  <span>{isRtl ? g.textAr : g.textEn || g.textAr}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="animate-fade-up" style={{ animationDelay: '0.12s' }}>
          <GallerySection photos={photos} theme={theme} />
        </div>

        {showRsvp && (
          <div className="animate-fade-up" style={{ animationDelay: '0.18s' }}>
            <RsvpForm status={wedding.status} theme={theme} onSubmitRsvp={handleRsvpWithJoy} />
          </div>
        )}

        {showWishes && (
          <div className="animate-fade-up" style={{ animationDelay: '0.24s' }}>
            <WishesWall
              status={wedding.status}
              wishes={wishes}
              theme={theme}
              onSubmitWish={handleWishWithJoy}
            />
          </div>
        )}
      </main>
    </div>
  );
};
