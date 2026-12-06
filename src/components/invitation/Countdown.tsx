import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ThemeConfig } from '../../themes/themes';
import type { EventStatus } from '../../types/wedding';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calcTimeLeft(dateISO: string): TimeLeft {
  const target = new Date(dateISO).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isPast: false,
  };
}

export const Countdown: React.FC<{
  dateISO: string;
  status: EventStatus;
  theme: ThemeConfig;
}> = ({ dateISO, status, theme }) => {
  const { t } = useLanguage();
  const [left, setLeft] = useState<TimeLeft>(() => calcTimeLeft(dateISO));

  useEffect(() => {
    setLeft(calcTimeLeft(dateISO));
    const timer = window.setInterval(() => {
      setLeft(calcTimeLeft(dateISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [dateISO]);

  if (status === 'archived') {
    return (
      <div
        className="rounded-2xl p-5 text-center border"
        style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
      >
        <p className="text-base sm:text-lg font-semibold" style={{ color: theme.accent }}>
          {t.archivedBanner}
        </p>
      </div>
    );
  }

  if (left.isPast) {
    return (
      <div
        className="rounded-2xl p-5 text-center border"
        style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
      >
        <p className="text-base sm:text-lg font-semibold" style={{ color: theme.accent }}>
          {t.weddingDayMsg}
        </p>
      </div>
    );
  }

  const units = [
    { label: t.days, val: left.days },
    { label: t.hours, val: left.hours },
    { label: t.minutes, val: left.minutes },
    { label: t.seconds, val: left.seconds },
  ];

  return (
    <div className="space-y-3 text-center">
      <p className="text-sm font-medium tracking-wide" style={{ color: theme.textMuted }}>
        {t.countdownTitle}
      </p>
      <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-md mx-auto">
        {units.map((u) => (
          <div
            key={u.label}
            className="rounded-xl py-3 px-2 border flex flex-col items-center justify-center"
            style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
          >
            <span
              className="text-2xl sm:text-3xl font-bold tabular-nums"
              style={{ color: theme.accent }}
            >
              {String(u.val).padStart(2, '0')}
            </span>
            <span className="text-xs mt-1" style={{ color: theme.textMuted }}>
              {u.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
