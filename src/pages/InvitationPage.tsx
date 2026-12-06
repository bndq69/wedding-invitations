import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { WeddingInvitationView } from '../components/invitation/WeddingInvitationView';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getEventBySlug,
  getEventPhotos,
  getVisibleWishes,
  submitRsvp,
  submitWish,
} from '../services/weddingService';
import type {
  AttendanceChoice,
  WeddingEvent,
  WeddingPhoto,
  WishEntry,
} from '../types/wedding';

export const InvitationPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { setLang, t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [wedding, setWedding] = useState<WeddingEvent | null>(null);
  const [photos, setPhotos] = useState<WeddingPhoto[]>([]);
  const [wishes, setWishes] = useState<WishEntry[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const evt = await getEventBySlug(slug);
        if (cancelled) return;
        if (!evt) {
          setWedding(null);
          return;
        }
        setWedding(evt);
        setLang(evt.defaultLang || 'ar');
        if (evt.status !== 'expired') {
          const [loadedPhotos, loadedWishes] = await Promise.all([
            getEventPhotos(slug),
            getVisibleWishes(slug),
          ]);
          if (!cancelled) {
            setPhotos(loadedPhotos);
            setWishes(loadedWishes);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (slug) load();
    return () => {
      cancelled = true;
    };
  }, [slug, setLang]);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-amber-300 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!wedding) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl bg-neutral-900 border border-white/10 p-8 space-y-3">
          <h1 className="text-2xl font-bold text-amber-300">{t.notFoundTitle}</h1>
          <p className="text-sm text-neutral-300">{t.notFoundDesc}</p>
        </div>
      </div>
    );
  }

  const handleRsvp = async (payload: {
    guestName: string;
    attendance: AttendanceChoice;
    companions: number;
    note: string;
  }) => {
    await submitRsvp(wedding.slug, payload);
  };

  const handleWish = async (payload: { guestName: string; message: string }) => {
    const id = await submitWish(wedding.slug, payload);
    setWishes((prev) => [
      { id, guestName: payload.guestName.trim(), message: payload.message.trim(), hidden: false },
      ...prev,
    ]);
  };

  return (
    <WeddingInvitationView
      wedding={wedding}
      photos={photos}
      wishes={wishes}
      onSubmitRsvp={handleRsvp}
      onSubmitWish={handleWish}
    />
  );
};
