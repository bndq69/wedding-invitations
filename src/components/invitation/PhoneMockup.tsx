import React from 'react';
import { Link } from 'react-router-dom';
import type { ThemeConfig } from '../../themes/themes';
import type { ParticleEffect } from '../../types/wedding';
import { getHeroCardStyle, ThemeDivider, ThemeHeroCorners } from '../Ornaments';

const MINI_PARTICLES = [
  { x: '10%', y: '18%', dx1: '22px', dy1: '-18px', dx2: '-12px', dy2: '26px', r1: '45deg', r2: '-70deg', delay: '0s', dur: '5.6s', size: 10 },
  { x: '82%', y: '14%', dx1: '-26px', dy1: '20px', dx2: '14px', dy2: '-16px', r1: '-55deg', r2: '80deg', delay: '0.8s', dur: '6.2s', size: 9 },
  { x: '28%', y: '34%', dx1: '-18px', dy1: '-24px', dx2: '28px', dy2: '14px', r1: '70deg', r2: '-40deg', delay: '1.5s', dur: '5.9s', size: 11 },
  { x: '68%', y: '28%', dx1: '20px', dy1: '24px', dx2: '-22px', dy2: '-18px', r1: '-65deg', r2: '90deg', delay: '0.3s', dur: '6.5s', size: 9 },
  { x: '16%', y: '62%', dx1: '28px', dy1: '-14px', dx2: '-10px', dy2: '-28px', r1: '50deg', r2: '130deg', delay: '1.9s', dur: '5.4s', size: 10 },
  { x: '86%', y: '56%', dx1: '-24px', dy1: '-22px', dx2: '16px', dy2: '20px', r1: '-80deg', r2: '45deg', delay: '1.1s', dur: '6.0s', size: 10 },
  { x: '46%', y: '20%', dx1: '-16px', dy1: '26px', dx2: '24px', dy2: '-12px', r1: '35deg', r2: '-95deg', delay: '2.4s', dur: '6.8s', size: 8 },
  { x: '54%', y: '72%', dx1: '22px', dy1: '-26px', dx2: '-24px', dy2: '12px', r1: '-45deg', r2: '110deg', delay: '0.6s', dur: '5.7s', size: 9 },
  { x: '24%', y: '82%', dx1: '18px', dy1: '-22px', dx2: '30px', dy2: '10px', r1: '85deg', r2: '-30deg', delay: '2.8s', dur: '6.1s', size: 9 },
  { x: '76%', y: '80%', dx1: '-28px', dy1: '-18px', dx2: '12px', dy2: '22px', r1: '-60deg', r2: '75deg', delay: '1.3s', dur: '5.5s', size: 10 },
  { x: '40%', y: '50%', dx1: '24px', dy1: '16px', dx2: '-20px', dy2: '-24px', r1: '100deg', r2: '-50deg', delay: '2.1s', dur: '6.4s', size: 8 },
  { x: '62%', y: '44%', dx1: '-22px', dy1: '-20px', dx2: '18px', dy2: '24px', r1: '-35deg', r2: '95deg', delay: '3.0s', dur: '5.8s', size: 9 },
];

export function MiniParticleOverlay({
  effect,
  color,
}: {
  effect: ParticleEffect;
  color: string;
}) {
  if (effect === 'none') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
    >
      <style>{`
        @keyframes phoneParticleDrift {
          0% {
            transform: translate3d(0px, 0px, 0) scale(0.75) rotate(0deg);
            opacity: 0;
          }
          20% {
            opacity: 0.85;
          }
          50% {
            transform: translate3d(var(--dx1), var(--dy1), 0) scale(1.05) rotate(var(--r1));
            opacity: 0.9;
          }
          80% {
            opacity: 0.78;
          }
          100% {
            transform: translate3d(var(--dx2), var(--dy2), 0) scale(0.8) rotate(var(--r2));
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .phone-particle-item { animation: none !important; opacity: 0.35 !important; }
        }
      `}</style>
      {MINI_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="phone-particle-item absolute"
          style={
            {
              left: p.x,
              top: p.y,
              color,
              '--dx1': p.dx1,
              '--dy1': p.dy1,
              '--dx2': p.dx2,
              '--dy2': p.dy2,
              '--r1': p.r1,
              '--r2': p.r2,
              animation: `phoneParticleDrift ${p.dur} ease-in-out ${p.delay} infinite`,
            } as React.CSSProperties
          }
        >
          {effect === 'hearts' && (
            <svg width={p.size} height={p.size} viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 14s-5.5-3.4-6.8-6.9C.3 4.8 1.9 2.5 4.3 2.5c1.5 0 2.8.8 3.7 2 .9-1.2 2.2-2 3.7-2 2.4 0 4 2.3 3.1 4.6C13.5 10.6 8 14 8 14z" />
            </svg>
          )}
          {effect === 'sparkles' && (
            <svg width={p.size} height={p.size} viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
            </svg>
          )}
          {effect === 'bubbles' && (
            <span
              className="block rounded-full border border-current opacity-75"
              style={{ width: p.size, height: p.size, backgroundColor: 'currentColor' }}
            />
          )}
          {effect === 'petals' && (
            <svg width={p.size} height={p.size} viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1C12 3 14 8 8 15C2 8 4 3 8 1Z" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}

export const PhoneMockup: React.FC<{
  groomAr: string;
  brideAr: string;
  venueAr: string;
  cityAr: string;
  timeDisplayAr?: string;
  countdown?: { d: number; h: number; m: number; s: number };
  theme?: ThemeConfig;
  particleEffect?: ParticleEffect;
  ctaLabel?: string;
  ctaTo?: string;
  onCtaClick?: () => void;
  photos?: string[];
  compactOnMobile?: boolean;
  variant?: 'full' | 'mobileInline';
}> = ({
  groomAr,
  brideAr,
  venueAr,
  cityAr,
  timeDisplayAr,
  countdown,
  theme,
  particleEffect = 'none',
  ctaLabel,
  ctaTo,
  onCtaClick,
  photos = [],
  compactOnMobile = false,
  variant = 'full',
}) => {
  const isInline = variant === 'mobileInline';
  const bg = theme?.bg || '#3b1230';
  const surface = theme?.surface || '#4c183e';
  const text = theme?.text || '#fbf6ee';
  const textMuted = theme?.textMuted || 'rgba(251, 246, 238, 0.78)';
  const accent = theme?.accent || '#e7c48a';
  const accentText = theme?.accentText || '#2c1a24';
  const border = theme?.border || 'rgba(201, 154, 92, 0.35)';
  const headingFont = theme?.headingFontAr || "'Aref Ruqaa', serif";

  return (
    <div
      className={`relative mx-auto ${
        isInline
          ? 'w-full'
          : `rounded-[44px] bg-[#1d0d18] p-3 shadow-[0_24px_60px_rgba(59,18,48,0.22)] ${
              compactOnMobile ? 'w-[min(300px,86vw)] sm:w-[330px]' : 'w-[min(330px,86vw)]'
            }`
      }`}
    >
      {/* Top Notch (Desktop / Window bezel only; hidden on actual mobile phone view) */}
      {!isInline && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-3 z-30 h-[22px] w-[110px] -translate-x-1/2 rounded-b-2xl bg-[#1d0d18]"
        />
      )}

      {/* Inner Invitation Card */}
      <div
        dir="rtl"
        className={`relative flex flex-col items-center justify-between overflow-hidden text-center transition-colors duration-300 ${
          isInline
            ? 'min-h-[340px] border px-5 pb-5 pt-12'
            : 'h-[min(560px,calc(100vh-165px))] min-h-[470px] rounded-[34px] px-6 pb-6 pt-10'
        }`}
        style={
          isInline && theme
            ? {
                ...getHeroCardStyle(theme),
                backgroundColor: bg,
                color: text,
              }
            : { backgroundColor: bg, color: text }
        }
      >
        {/* Inner Frame / Theme Ornaments */}
        {theme ? (
          isInline ? (
            <ThemeHeroCorners theme={theme} topOffsetPx={0} />
          ) : (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2.5 bottom-2.5 top-[22px] border opacity-70"
                style={{
                  borderColor: border,
                  borderRadius:
                    theme.ornamentKind === 'boho' || theme.ornamentKind === 'minimal'
                      ? '120px 120px 22px 22px / 70px 70px 22px 22px'
                      : theme.ornamentKind === 'royal'
                        ? '8px'
                        : '22px',
                }}
              />
              <ThemeHeroCorners theme={theme} topOffsetPx={16} />
            </>
          )
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 rounded-[24px] border opacity-35"
            style={{ borderColor: accent }}
          />
        )}

        <MiniParticleOverlay effect={particleEffect} color={accent} />

        <div className={`relative z-10 w-full ${isInline ? 'space-y-1 pt-1' : 'space-y-1.5 pt-4'}`}>
          <p className="text-[11px] font-semibold" style={{ color: accent }}>
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <p className="text-[11px]" style={{ color: textMuted }}>
            دعوة خاصة إلى أهلنا وحبايبنا
          </p>
        </div>

        <div
          className={`relative z-10 w-full my-auto ${
            isInline ? 'space-y-2 py-1.5' : 'space-y-3 py-3'
          }`}
        >
          <h2
            className={`font-bold leading-snug ${
              isInline ? 'text-2xl' : 'text-3xl sm:text-[34px]'
            }`}
            style={{ fontFamily: headingFont, color: accent }}
          >
            {groomAr || 'العريس'} و {brideAr || 'العروسة'}
          </h2>

          {theme ? (
            <div className={isInline ? '-my-2 scale-[0.82]' : ''}>
              <ThemeDivider theme={theme} />
            </div>
          ) : (
            <div
              className="mx-auto w-20 border-t opacity-45"
              style={{ borderColor: accent }}
              aria-hidden="true"
            />
          )}

          <div
            className={`rounded-2xl border text-xs ${
              isInline ? 'px-3 py-2 space-y-0.5' : 'px-4 py-3 space-y-1'
            }`}
            style={{ backgroundColor: surface, borderColor: border }}
          >
            <p className="font-bold leading-snug">{venueAr || 'قاعة الفرح'}</p>
            {timeDisplayAr && (
              <p className="text-[10px] sm:text-[11px] leading-snug" style={{ color: textMuted }}>
                {timeDisplayAr}
              </p>
            )}
            {cityAr && (
              <p className="text-[10px] sm:text-[11px] font-semibold" style={{ color: accent }}>
                {cityAr}
              </p>
            )}
          </div>

          {photos.length > 0 && (
            <div className={`grid grid-cols-3 gap-1.5 pt-0.5 ${isInline ? 'max-w-[180px] mx-auto' : ''}`}>
              {photos.slice(0, 3).map((src, i) => (
                <div
                  key={i}
                  className="aspect-square overflow-hidden rounded-xl border"
                  style={{ borderColor: border }}
                >
                  <img src={src} alt={`معاينة ${i + 1}`} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}

          {countdown && (
            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
              {[
                { label: 'يوم', val: countdown.d },
                { label: 'ساعة', val: countdown.h },
                { label: 'دقيقة', val: countdown.m },
                { label: 'ثانية', val: countdown.s },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-xl border ${isInline ? 'py-1' : 'py-2'}`}
                  style={{ backgroundColor: surface, borderColor: border }}
                >
                  <div
                    className={`font-extrabold tabular-nums ${isInline ? 'text-xs' : 'text-sm'}`}
                    style={{ color: accent }}
                  >
                    {String(item.val).padStart(2, '0')}
                  </div>
                  <div className="text-[9px] sm:text-[10px]" style={{ color: textMuted }}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {ctaLabel && (
          <div className="relative z-10 w-full">
            {ctaTo ? (
              <Link
                to={ctaTo}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-5 py-2.5 text-sm font-extrabold shadow-md transition hover:brightness-105"
                style={{ backgroundColor: accent, color: accentText }}
              >
                {ctaLabel}
              </Link>
            ) : (
              <button
                type="button"
                onClick={onCtaClick}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-5 py-2.5 text-sm font-extrabold shadow-md transition hover:brightness-105 cursor-pointer"
                style={{ backgroundColor: accent, color: accentText }}
              >
                {ctaLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
