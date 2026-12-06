import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { DemoSwitcher } from '../components/invitation/DemoSwitcher';
import { WeddingInvitationView } from '../components/invitation/WeddingInvitationView';
import { DEMO_EVENT, DEMO_PHOTOS, DEMO_WISHES } from '../data/demoEvent';
import { useLanguage } from '../contexts/LanguageContext';
import type { AttendanceChoice, ThemeId, WishEntry } from '../types/wedding';

export const LandingPage: React.FC = () => {
  const { lang } = useLanguage();
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('royal-gold');
  const [demoWishes, setDemoWishes] = useState<WishEntry[]>(DEMO_WISHES);

  const handleDemoRsvp = async (_payload: {
    guestName: string;
    attendance: AttendanceChoice;
    companions: number;
    note: string;
  }) => {
    // Demo mode simulates instant submission locally
    await new Promise((r) => setTimeout(r, 250));
  };

  const handleDemoWish = async (payload: { guestName: string; message: string }) => {
    setDemoWishes((prev) => [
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
      {/* Subtle Top Service Bar */}
      <div className="bg-neutral-950 text-white border-b border-white/10 px-4 py-2.5">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-semibold text-amber-300">
            <Sparkles className="w-4 h-4" />
            <span>
              {lang === 'ar'
                ? 'منصة دعوات الفرح الرقمية — نموذج معاينة تفاعلي للـ 6 ثيمات'
                : 'Digital Wedding Invitations — Interactive 6-Theme Preview'}
            </span>
          </div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 text-neutral-950 font-bold hover:bg-amber-300 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{lang === 'ar' ? 'لوحة تحكم الأدمن' : 'Admin Panel'}</span>
          </Link>
        </div>
      </div>

      <WeddingInvitationView
        wedding={DEMO_EVENT}
        photos={DEMO_PHOTOS}
        wishes={demoWishes}
        overrideTheme={selectedTheme}
        onSubmitRsvp={handleDemoRsvp}
        onSubmitWish={handleDemoWish}
        bottomPadding
      />

      <DemoSwitcher activeTheme={selectedTheme} onSelectTheme={setSelectedTheme} />
    </div>
  );
};
