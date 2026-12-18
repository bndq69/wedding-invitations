import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Heart, Loader2 } from 'lucide-react';
import { WeddingInvitationView } from '../components/invitation/WeddingInvitationView';
import { useLanguage } from '../contexts/LanguageContext';
import { getPublicEvent, submitRsvp, submitWish } from '../services/api';
import { recordSessionVisit } from '../utils/trackVisit';
import { setRobotsNoIndex } from '../utils/seo';
import type {
  AttendanceChoice,
  WeddingEvent,
  WeddingPhoto,
  WishEntry,
} from '../types/wedding';

export const InvitationPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const guestParam = searchParams.get('to') || searchParams.get('guest') || undefined;
  const { setLang, t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [wedding, setWedding] = useState<WeddingEvent | null>(null);
  const [pendingState, setPendingState] = useState(false);
  const [photos, setPhotos] = useState<WeddingPhoto[]>([]);
  const [wishes, setWishes] = useState<WishEntry[]>([]);

  useEffect(() => {
    const cleanup = setRobotsNoIndex(true);
    return cleanup;
  }, []);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    async function load() {
      setLoading(true);
      setPendingState(false);
      try {
        const res = await getPublicEvent(slug!);
        if (!active) return;
        setWedding(res.event);
        setLang(res.event.defaultLang || 'ar');
        setPhotos(res.photos);
        setWishes(res.wishes);
        recordSessionVisit(`event:${res.event.slug}`);
      } catch (err) {
        if (!active) return;
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('المراجعة') || msg.includes('pending')) {
          setPendingState(true);
        }
        setWedding(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [slug, setLang]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf6ee] text-[#3b1230]">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (pendingState) {
    return (
      <div
        dir="rtl"
        className="min-h-screen flex items-center justify-center bg-[#fbf6ee] p-6 text-[#2c1a24]"
        style={{ fontFamily: "'Cairo', sans-serif" }}
      >
        <div className="max-w-md w-full rounded-3xl border border-[#c99a5c]/40 bg-white p-8 text-center space-y-4 shadow-sm">
          <Heart className="w-10 h-10 mx-auto text-[#b0526b]" />
          <h1 className="text-xl font-extrabold text-[#3b1230]">{t.pendingTitle}</h1>
          <p className="text-sm text-[#7a6470]">{t.pendingDesc}</p>
          <Link
            to="/"
            className="inline-block rounded-full bg-[#3b1230] px-6 py-2.5 text-xs font-bold text-white"
          >
            العودة إلى فرحتي
          </Link>
        </div>
      </div>
    );
  }

  if (!wedding) {
    return (
      <div
        dir="rtl"
        className="min-h-screen flex items-center justify-center bg-[#fbf6ee] p-6 text-[#2c1a24]"
        style={{ fontFamily: "'Cairo', sans-serif" }}
      >
        <div className="max-w-md w-full rounded-3xl border border-[#c99a5c]/40 bg-white p-8 text-center space-y-3 shadow-sm">
          <h1 className="text-2xl font-extrabold text-[#3b1230]">{t.notFoundTitle}</h1>
          <p className="text-sm text-[#7a6470]">{t.notFoundDesc}</p>
          <Link
            to="/"
            className="inline-block mt-2 rounded-full bg-[#3b1230] px-6 py-2.5 text-xs font-bold text-white"
          >
            العودة إلى فرحتي
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmitRsvp = async (payload: {
    guestName: string;
    attendance: AttendanceChoice;
    companions: number;
    note: string;
  }) => {
    await submitRsvp(wedding.slug, payload);
  };

  const handleSubmitWish = async (payload: { guestName: string; message: string }) => {
    const created = await submitWish(wedding.slug, payload);
    setWishes((prev) => [created, ...prev]);
  };

  return (
    <WeddingInvitationView
      wedding={wedding}
      photos={photos}
      wishes={wishes}
      guestNameParam={guestParam}
      onSubmitRsvp={handleSubmitRsvp}
      onSubmitWish={handleSubmitWish}
    />
  );
};
