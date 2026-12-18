import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { WeddingInvitationView } from '../components/invitation/WeddingInvitationView';
import { DEMO_EVENT, DEMO_PHOTOS, DEMO_WISHES } from '../data/demoEvent';
import { draftToWeddingEvent, loadStudioDraft } from '../services/studioDraft';
import type { AttendanceChoice, WishEntry } from '../types/wedding';

export const DemoPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const isStudioPreview = searchParams.get('preview') === '1';
  const guestParam = searchParams.get('to') || searchParams.get('guest') || undefined;

  const [{ event, photos }] = useState(() => {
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

  const [wishes, setWishes] = useState<WishEntry[]>(DEMO_WISHES);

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
      <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#c99a5c]/40 bg-[#3b1230]/95 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md">
        <Link to="/" className="text-[#e7c48a] hover:underline whitespace-nowrap">
          ← فرحتي
        </Link>
        <span className="opacity-35">|</span>
        <Link to="/studio" className="hover:text-[#e7c48a] whitespace-nowrap">
          تعديل في الاستوديو
        </Link>
        <span className="opacity-35">|</span>
        <Link to="/demo/dashboard" className="hover:text-[#e7c48a] whitespace-nowrap">
          لوحة العرسان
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
