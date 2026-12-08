import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Heart, LayoutDashboard, MailOpen, MessageCircle, X } from 'lucide-react';
import { DemoSwitcher } from '../components/invitation/DemoSwitcher';
import { triggerJoyBurst } from '../components/invitation/CelebrationEffects';
import { EnvelopeCover } from '../components/invitation/EnvelopeCover';
import { WeddingInvitationView } from '../components/invitation/WeddingInvitationView';
import { useLanguage } from '../contexts/LanguageContext';
import { DEMO_EVENT, DEMO_PHOTOS, DEMO_WISHES } from '../data/demoEvent';
import { THEMES } from '../themes/themes';
import type { AttendanceChoice, ThemeId, WishEntry } from '../types/wedding';
import { weddingAudio } from '../utils/weddingAudio';

export const LandingPage: React.FC = () => {
  const { lang } = useLanguage();
  const isRtl = lang === 'ar';
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('royal-gold');
  const [demoWishes, setDemoWishes] = useState<WishEntry[]>(DEMO_WISHES);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [replayEnvelope, setReplayEnvelope] = useState(false);

  const [coupleNames, setCoupleNames] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);

  const activeThemeObj = THEMES[selectedTheme];
  const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[^\d]/g, '');

  const buildOrderMessage = () => {
    const themeName = isRtl ? activeThemeObj.nameAr : activeThemeObj.nameEn;
    if (isRtl) {
      return `مرحباً، أرغب في طلب دعوة فرح.\n• الشكل المختار: ${themeName}\n• أسماء العرسان: ${coupleNames || 'سيتم تحديدها'}\n• الموعد: ${weddingDate || 'سيتم تحديده'}`;
    }
    return `Hello, I would like to order a Wedding Invitation.\n• Selected Style: ${themeName}\n• Couple Names: ${coupleNames || 'TBD'}\n• Wedding Date: ${weddingDate || 'TBD'}`;
  };

  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildOrderMessage())}`
    : `https://wa.me/?text=${encodeURIComponent(buildOrderMessage())}`;

  const handleCopyOrder = async () => {
    await navigator.clipboard.writeText(buildOrderMessage());
    setCopiedMsg(true);
    window.setTimeout(() => setCopiedMsg(false), 2000);
  };

  const handleDemoRsvp = async (_payload: {
    guestName: string;
    attendance: AttendanceChoice;
    companions: number;
    note: string;
  }) => {
    await new Promise((r) => setTimeout(r, 200));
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
      {/* Authentic Wedding Brand Header Bar */}
      <header className="sticky top-0 z-30 bg-neutral-950/92 backdrop-blur-md text-white border-b border-white/10 px-4 py-2.5">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <Heart className="w-4 h-4 shrink-0 fill-amber-300" />
            <span>
              {isRtl ? 'أفراحنا — بطاقات دعوة الزفاف' : 'Afrahna — Wedding Invitations'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setReplayEnvelope(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <MailOpen className="w-3.5 h-3.5 text-amber-300" />
              <span>{isRtl ? 'فتح الغلاف' : 'Envelope View'}</span>
            </button>

            <Link
              to={`/demo/dashboard?theme=${selectedTheme}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold transition-colors whitespace-nowrap"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-amber-300" />
              <span>{isRtl ? 'لوحة العرسان' : 'Couple Dashboard'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setBookingOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-400 text-neutral-950 font-bold hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{isRtl ? 'اطلب دعوتك الآن' : 'Order Invitation'}</span>
            </button>
          </div>
        </div>
      </header>

      {replayEnvelope && (
        <EnvelopeCover
          wedding={DEMO_EVENT}
          theme={activeThemeObj}
          onOpen={() => {
            setReplayEnvelope(false);
            weddingAudio.start();
            weddingAudio.playCelebrationChime();
            triggerJoyBurst([activeThemeObj.accent, '#FFFFFF', '#F4D06F', '#E8A5B2']);
          }}
        />
      )}

      <WeddingInvitationView
        wedding={DEMO_EVENT}
        photos={DEMO_PHOTOS}
        wishes={demoWishes}
        overrideTheme={selectedTheme}
        showEnvelopeCover
        onSubmitRsvp={handleDemoRsvp}
        onSubmitWish={handleDemoWish}
        bottomPadding
      />

      <DemoSwitcher activeTheme={selectedTheme} onSelectTheme={setSelectedTheme} />

      {/* Customer Booking Modal */}
      {bookingOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setBookingOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-neutral-900 border border-white/15 text-white p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-amber-300">
                {isRtl ? 'احجز بطاقة فرحك الآن' : 'Book Your Wedding Card'}
              </h2>
              <button
                type="button"
                onClick={() => setBookingOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className="text-neutral-300">
                {isRtl ? 'الشكل المختار:' : 'Selected Style:'}
              </span>
              <span className="inline-flex items-center gap-2 font-bold text-amber-300">
                <span
                  className="w-3 h-3 rounded-full border border-white/30"
                  style={{ backgroundColor: activeThemeObj.accent }}
                />
                {isRtl ? activeThemeObj.nameAr : activeThemeObj.nameEn}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-neutral-300 mb-1">
                  {isRtl ? 'أسماء العرسان' : 'Couple Names'}
                </label>
                <input
                  type="text"
                  value={coupleNames}
                  onChange={(e) => setCoupleNames(e.target.value)}
                  placeholder={isRtl ? 'مثال: أحمد وسارة' : 'e.g. Ahmed & Sara'}
                  className="w-full rounded-xl bg-neutral-800 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-300 mb-1">
                  {isRtl ? 'تاريخ الفرح (تقريبي)' : 'Wedding Date'}
                </label>
                <input
                  type="date"
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="w-full rounded-xl bg-neutral-800 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isRtl ? 'إرسال الطلب عبر واتساب' : 'Send Order via WhatsApp'}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyOrder}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedMsg ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>{isRtl ? 'تم نسخ تفاصيل الطلب' : 'Order details copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>{isRtl ? 'نسخ رسالة الحجز' : 'Copy Booking Message'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
