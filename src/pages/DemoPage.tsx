import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { WeddingInvitationView } from '../components/invitation/WeddingInvitationView';
import { useLanguage } from '../contexts/LanguageContext';
import { DEMO_EVENT, DEMO_PHOTOS, DEMO_WISHES } from '../data/demoEvent';
import { getPublicConfig } from '../services/api';
import { draftToWeddingEvent, loadStudioDraft } from '../services/studioDraft';
import type { AttendanceChoice, WishEntry } from '../types/wedding';
import { recordSessionVisit } from '../utils/trackVisit';

const PREVIEW_WISHES: WishEntry[] = [
  {
    id: 'w-preview-1',
    guestName: 'محمود عادل',
    message: 'ألف مبروك! ربنا يبارك لكم ويجمع بينكم في خير وسعادة دايماً يا رب.',
    hidden: false,
  },
  {
    id: 'w-preview-2',
    guestName: 'Nourhan Tarek',
    message: 'Congratulations! Wishing you both a lifetime of love, joy, and blessings.',
    hidden: false,
  },
];

export const DemoPage: React.FC = () => {
  const { lang } = useLanguage();
  const isRtl = lang === 'ar';
  const [searchParams] = useSearchParams();
  const isStudioPreview = searchParams.get('preview') === '1';
  const guestParam = searchParams.get('to') || searchParams.get('guest') || undefined;

  const [{ event: initialEvent, photos }] = useState(() => {
    if (isStudioPreview) {
      const draft = loadStudioDraft();
      const converted = draftToWeddingEvent(draft);
      return {
        event: converted.event,
        photos: converted.photos.length > 0 ? converted.photos : DEMO_PHOTOS,
      };
    }
    return { event: DEMO_EVENT, photos: DEMO_PHOTOS };
  });

  const [event, setEvent] = useState(initialEvent);

  const [wishes, setWishes] = useState<WishEntry[]>(
    isStudioPreview ? PREVIEW_WISHES : DEMO_WISHES
  );

  useEffect(() => {
    if (isStudioPreview) return;
    recordSessionVisit('demo');
    getPublicConfig()
      .then((cfg) => {
        if (!cfg.demoTheme) return;
        setEvent((prev) => ({
          ...prev,
          theme: cfg.demoTheme!,
          frameStyle: cfg.demoTheme!,
          customColors: cfg.demoCustomColors ?? null,
        }));
      })
      .catch(() => {});
  }, [isStudioPreview]);

  const handleDemoRsvp = async (_payload: {
    guestName: string;
    attendance: AttendanceChoice;
    companions: number;
    note: string;
  }) => {
    await new Promise((r) => window.setTimeout(r, 250));
  };

  const handleDemoWish = async (payload: { guestName: string; message: string }) => {
    await new Promise((r) => window.setTimeout(r, 250));
    setWishes((prev) => [
      {
        id: `demo-w-${Date.now()}`,
        guestName: payload.guestName,
        message: payload.message,
        hidden: false,
      },
      ...prev,
    ]);
  };

  return (
    <div className="relative">
      <div className="fixed bottom-3 left-1/2 z-40 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-2 rounded-full border border-[#c99a5c]/40 bg-[#3b1230]/92 px-3 py-1.5 text-[11px] font-bold text-white shadow-xl backdrop-blur-md sm:bottom-4 sm:gap-2.5 sm:px-4 sm:py-2 sm:text-xs">
        <Link to="/" className="text-[#e7c48a] hover:underline whitespace-nowrap">
          {isRtl ? '← فرحتي' : '← Far7ty'}
        </Link>
        <span className="opacity-35">|</span>
        <Link to="/studio" className="hover:text-[#e7c48a] whitespace-nowrap">
          {isRtl ? 'الاستوديو' : 'Studio'}
        </Link>
        <span className="opacity-35">|</span>
        <Link to="/demo/dashboard" className="hover:text-[#e7c48a] whitespace-nowrap">
          {isRtl ? 'لوحة العرسان' : 'Dashboard'}
        </Link>
      </div>

      <WeddingInvitationView
        wedding={event}
        photos={photos}
        wishes={wishes}
        guestNameParam={guestParam}
        onSubmitRsvp={handleDemoRsvp}
        onSubmitWish={handleDemoWish}
        bottomPadding
      />
    </div>
  );
};
