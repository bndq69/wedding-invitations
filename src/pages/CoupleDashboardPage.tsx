import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Globe,
  Heart,
  Link2,
  Loader2,
  Lock,
  LogOut,
  MessageSquareHeart,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import { CoupleEditSection } from '../components/dashboard/CoupleEditSection';
import { PushToggleButton } from '../components/PushToggleButton';
import { useLanguage } from '../contexts/LanguageContext';
import { DEMO_EVENT, DEMO_PHOTOS, DEMO_RSVPS, DEMO_WISHES } from '../data/demoEvent';
import {
  coupleLogin,
  deleteWish,
  getCoupleDashboard,
  toggleWishVisibility,
} from '../services/api';
import { THEMES } from '../themes/themes';
import type { RsvpEntry, ThemeId, WeddingEvent, WeddingPhoto, WishEntry } from '../types/wedding';
import { downloadOfflineHtmlSnapshot } from '../utils/offlineSnapshot';
import { setRobotsNoIndex } from '../utils/seo';

function getCoupleTokenKey(slug: string): string {
  return `far7ty_couple_token_${slug}`;
}

type DashboardTab = 'rsvps' | 'wishes' | 'edit';

export const CoupleDashboardPage: React.FC<{ isDemo?: boolean }> = ({ isDemo = false }) => {
  const { slug: routeSlug = '' } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { lang, toggleLang, t } = useLanguage();

  const [slugInput, setSlugInput] = useState(routeSlug);
  const activeSlug = (routeSlug || slugInput).trim().toLowerCase();

  const demoThemeParam = searchParams.get('theme') as ThemeId | null;
  const resolvedDemoTheme: ThemeId =
    demoThemeParam && THEMES[demoThemeParam] ? demoThemeParam : DEMO_EVENT.theme;

  const [token, setToken] = useState<string | null>(() =>
    !isDemo && routeSlug ? sessionStorage.getItem(getCoupleTokenKey(routeSlug)) : null
  );
  const [loadingData, setLoadingData] = useState(false);
  const [wedding, setWedding] = useState<WeddingEvent | null>(
    isDemo ? { ...DEMO_EVENT, theme: resolvedDemoTheme } : null
  );
  const [photos, setPhotos] = useState<WeddingPhoto[]>(isDemo ? DEMO_PHOTOS : []);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>(isDemo ? DEMO_RSVPS : []);
  const [wishes, setWishes] = useState<WishEntry[]>(isDemo ? DEMO_WISHES : []);

  const [activeTab, setActiveTab] = useState<DashboardTab>('rsvps');
  const [isAuthorized, setIsAuthorized] = useState(isDemo);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [exportingHtml, setExportingHtml] = useState(false);
  const [customGuestName, setCustomGuestName] = useState('');
  const [copiedGuestLink, setCopiedGuestLink] = useState(false);

  useEffect(() => {
    document.title =
      lang === 'ar' ? `فرحتي — ${t.coupleDashboardTitle}` : `Far7ty — ${t.coupleDashboardTitle}`;
  }, [lang, t.coupleDashboardTitle]);

  useEffect(() => {
    return setRobotsNoIndex(true);
  }, []);

  const loadProtectedData = useCallback(async (eventSlug: string, authToken: string) => {
    setLoadingData(true);
    try {
      const res = await getCoupleDashboard(eventSlug, authToken);
      setWedding(res.event);
      setPhotos(res.photos);
      setRsvps(res.rsvps);
      setWishes(res.wishes);
      setIsAuthorized(true);
    } catch {
      sessionStorage.removeItem(getCoupleTokenKey(eventSlug));
      setToken(null);
      setIsAuthorized(false);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isDemo) {
      setWedding({ ...DEMO_EVENT, theme: resolvedDemoTheme });
      setPhotos(DEMO_PHOTOS);
      setRsvps(DEMO_RSVPS);
      setWishes(DEMO_WISHES);
      setIsAuthorized(true);
      return;
    }
    if (routeSlug && token) {
      void loadProtectedData(routeSlug, token);
    }
  }, [isDemo, routeSlug, token, resolvedDemoTheme, loadProtectedData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSlug) {
      setAuthError(lang === 'ar' ? 'أدخل رابط الدعوة المختصر.' : 'Please enter the invitation slug.');
      return;
    }
    setLoggingIn(true);
    setAuthError('');
    try {
      const res = await coupleLogin(activeSlug, password);
      sessionStorage.setItem(getCoupleTokenKey(res.slug), res.token);
      setToken(res.token);
      setPassword('');
      if (!routeSlug) {
        navigate(`/${res.slug}/dashboard`, { replace: true });
      }
      await loadProtectedData(res.slug, res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : t.wrongPassword);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    if (isDemo) return;
    if (activeSlug) sessionStorage.removeItem(getCoupleTokenKey(activeSlug));
    setToken(null);
    setIsAuthorized(false);
  };

  const handleToggleWish = async (wish: WishEntry) => {
    if (!isDemo && token && wedding) {
      await toggleWishVisibility(wedding.slug, wish.id, !wish.hidden, token);
    }
    setWishes((prev) =>
      prev.map((w) => (w.id === wish.id ? { ...w, hidden: !w.hidden } : w))
    );
  };

  const handleDeleteWish = async (wishId: string) => {
    if (!isDemo && token && wedding) {
      await deleteWish(wedding.slug, wishId, token);
    }
    setWishes((prev) => prev.filter((w) => w.id !== wishId));
  };

  const handleExportHtml = async () => {
    if (!wedding) return;
    setExportingHtml(true);
    try {
      await downloadOfflineHtmlSnapshot(wedding, photos, wishes, lang);
    } finally {
      setExportingHtml(false);
    }
  };

  const stats = useMemo(() => {
    const attending = rsvps.filter((r) => r.attendance === 'attending');
    const declined = rsvps.filter((r) => r.attendance === 'declined');
    const totalPeople = attending.reduce((sum, r) => sum + 1 + (r.companions || 0), 0);
    return {
      confirmed: attending.length,
      totalPeople,
      declined: declined.length,
      wishes: wishes.length,
    };
  }, [rsvps, wishes]);

  if (loadingData) {
    return (
      <div className="min-h-screen bg-[#1f0a19] text-[#e7c48a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthorized || !wedding) {
    return (
      <div
        className="min-h-screen bg-[#1f0a19] text-white flex items-center justify-center p-4"
        style={{ fontFamily: "'Cairo', sans-serif" }}
      >
        <div className="w-full max-w-md rounded-3xl bg-[#2d0f25] border border-[#c99a5c]/30 p-7 space-y-5 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#e7c48a] font-bold">
              <Lock className="w-5 h-5" />
              <h1>{t.coupleDashboardTitle}</h1>
            </div>
            <button
              type="button"
              onClick={toggleLang}
              className="px-3 py-1.5 rounded-full bg-white/10 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
          </div>

          <p className="text-sm text-white/75 text-center">{t.enterCouplePassword}</p>

          <form onSubmit={handleLogin} className="space-y-4">
            {!routeSlug && (
              <div>
                <label htmlFor="couple-slug" className="block text-xs text-white/80 mb-1.5">
                  {lang === 'ar' ? 'رابط الدعوة المختصر (Slug)' : 'Invitation Slug'}
                </label>
                <input
                  id="couple-slug"
                  type="text"
                  required
                  dir="ltr"
                  value={slugInput}
                  onChange={(e) =>
                    setSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
                  }
                  placeholder="ahmed-sara"
                  className="w-full rounded-xl bg-black/30 border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#e7c48a]"
                />
              </div>
            )}

            <div>
              <label htmlFor="couple-password" className="block text-xs text-white/80 mb-1.5">
                {t.passwordPlaceholder}
              </label>
              <input
                id="couple-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#e7c48a]"
              />
            </div>

            {authError && (
              <p role="alert" className="text-xs text-rose-300 text-center">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] text-[#2c1a24] font-extrabold text-sm hover:brightness-105 transition cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? '...' : t.unlockDashboard}
            </button>
          </form>

          <div className="text-center pt-2">
            <Link
              to={routeSlug ? `/${routeSlug}` : '/'}
              className="text-xs text-white/70 hover:text-[#e7c48a] inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{routeSlug ? t.backToInvitation : 'فرحتي'}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const coupleTitle =
    lang === 'ar'
      ? `${wedding.couple.groomAr} و ${wedding.couple.brideAr}`
      : `${wedding.couple.groomEn} & ${wedding.couple.brideEn}`;

  const tabs: Array<{ id: DashboardTab; labelAr: string; labelEn: string; icon: typeof Users }> = [
    { id: 'rsvps', labelAr: 'الحضور والروابط', labelEn: 'RSVPs', icon: Users },
    { id: 'wishes', labelAr: 'التهاني والذكرى', labelEn: 'Wishes', icon: MessageSquareHeart },
    { id: 'edit', labelAr: 'تعديل الدعوة', labelEn: 'Edit', icon: Edit3 },
  ];

  return (
    <div
      className="min-h-screen bg-[#1f0a19] text-slate-100 pb-16"
      style={{ fontFamily: "'Cairo', sans-serif" }}
    >
      <header className="bg-[#2d0f25] border-b border-[#c99a5c]/25 px-4 py-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs text-[#e7c48a] font-semibold">{t.coupleDashboardTitle}</p>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-white">{coupleTitle}</h1>
              {!isDemo && (
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold border whitespace-nowrap ${
                    wedding.status === 'active'
                      ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                      : wedding.status === 'pending'
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                        : 'bg-slate-500/20 border-slate-400/40 text-slate-200'
                  }`}
                >
                  {wedding.status === 'active'
                    ? lang === 'ar'
                      ? 'نشطة'
                      : 'Active'
                    : wedding.status === 'pending'
                      ? lang === 'ar'
                        ? 'في انتظار التفعيل'
                        : 'Pending Activation'
                      : lang === 'ar'
                        ? 'مؤرشفة'
                        : 'Archived'}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isDemo && token && <PushToggleButton token={token} variant="dark" />}
            <Link
              to={isDemo ? '/demo' : `/${wedding.slug}`}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold inline-flex items-center"
            >
              {t.backToInvitation}
            </Link>
            <button
              type="button"
              onClick={toggleLang}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
            {!isDemo && (
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.logout}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {isDemo && (
          <div className="rounded-2xl bg-[#c99a5c]/15 border border-[#c99a5c]/40 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-[#f5ead9]">
            <Heart className="w-4 h-4 text-[#e7c48a] shrink-0" />
            <span>
              {lang === 'ar'
                ? 'نموذج توضيحي للوحة العرسان — جربوا متابعة الحضور، إنشاء روابط بالاسم، تعديل تفاصيل الفرح والصور، وتنزيل بطاقة الذكرى أوفلاين.'
                : 'Sample Couple Dashboard — try managing RSVPs, personalized links, editing wedding details/photos, and downloading the offline HTML keepsake.'}
            </span>
          </div>
        )}

        {!isDemo && wedding.status === 'pending' && (
          <div
            role="status"
            className="rounded-2xl bg-amber-500/15 border border-amber-400/40 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-amber-100"
          >
            <Heart className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              {lang === 'ar'
                ? 'دعوتكم في انتظار التفعيل حالياً — يمكنكم تعديل التفاصيل والصور الآن، ولن تظهر الدعوة للضيوف إلا بعد تفعيلها من الإدارة.'
                : 'Your invitation is currently pending activation — you can edit details and photos now, and guests will see it once activated by the admin.'}
            </span>
          </div>
        )}

        {!isDemo &&
          wedding.status === 'active' &&
          (() => {
            const eventMs = new Date(wedding.event.dateISO).getTime();
            const dayMs = 24 * 60 * 60 * 1000;
            const elapsed = Number.isFinite(eventMs) ? Date.now() - eventMs : -1;
            if (elapsed < 0 || elapsed >= 7 * dayMs) return null;
            const daysLeft = Math.max(1, Math.ceil((7 * dayMs - elapsed) / dayMs));
            return (
              <div
                role="status"
                className="rounded-2xl bg-[#c99a5c]/20 border border-[#e7c48a]/50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#fbf6ee]"
              >
                <div className="space-y-0.5">
                  <p className="font-extrabold text-[#e7c48a]">
                    {lang === 'ar'
                      ? `ألف مبروك! متبقي ${daysLeft} يوم قبل أرشفة الدعوة تلقائياً`
                      : `Congratulations! ${daysLeft} day(s) left before automatic archiving`}
                  </p>
                  <p className="text-white/80 text-xs">
                    {lang === 'ar'
                      ? 'حمّلوا نسخة الذكرى أوفلاين (HTML) الآن لتحتفظوا ببيانات الفرح والصور والتهاني معكم للأبد.'
                      : 'Download your offline HTML keepsake now to keep your wedding details, photos, and wishes forever.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportHtml}
                  disabled={exportingHtml}
                  className="shrink-0 min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] text-[#2c1a24] text-xs font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {exportingHtml
                    ? lang === 'ar'
                      ? 'جاري التجهيز...'
                      : 'Preparing...'
                    : lang === 'ar'
                      ? 'تحميل نسخة الذكرى أوفلاين'
                      : 'Download Offline Keepsake'}
                </button>
              </div>
            );
          })()}

        {!isDemo && wedding.status === 'archived' && (
          <div
            role="status"
            className="rounded-2xl bg-slate-500/20 border border-slate-400/40 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-slate-100"
          >
            <span>
              {lang === 'ar'
                ? 'تمت أرشفة هذه الدعوة بعد انتهاء مناسبة الفرح السعيد. لا تزال نسخة الذكرى متاحة للتحميل.'
                : 'This invitation has been archived after the wedding celebration. Your offline keepsake is still available to download.'}
            </span>
            <button
              type="button"
              onClick={handleExportHtml}
              disabled={exportingHtml}
              className="shrink-0 min-h-[40px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {lang === 'ar' ? 'تحميل الذكرى HTML' : 'Download HTML'}
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#2d0f25] border border-white/10 p-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[48px] rounded-xl px-2 sm:px-3 py-2 text-[11px] sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] text-[#2c1a24] shadow'
                    : 'text-white/80 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-center leading-tight">{lang === 'ar' ? tab.labelAr : tab.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: RSVPs & Personalized Links */}
        {activeTab === 'rsvps' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-[#2d0f25] border border-white/10 p-4">
                <p className="text-xs text-white/70">{t.confirmedCount}</p>
                <p className="text-3xl font-bold text-emerald-400 mt-1">{stats.confirmed}</p>
              </div>
              <div className="rounded-2xl bg-[#2d0f25] border border-white/10 p-4">
                <p className="text-xs text-white/70">{t.totalAttendees}</p>
                <p className="text-3xl font-bold text-[#e7c48a] mt-1">{stats.totalPeople}</p>
              </div>
              <div className="rounded-2xl bg-[#2d0f25] border border-white/10 p-4">
                <p className="text-xs text-white/70">{t.declinedCount}</p>
                <p className="text-3xl font-bold text-rose-400 mt-1">{stats.declined}</p>
              </div>
              <div className="rounded-2xl bg-[#2d0f25] border border-white/10 p-4">
                <p className="text-xs text-white/70">{t.wishesCount}</p>
                <p className="text-3xl font-bold text-sky-300 mt-1">{stats.wishes}</p>
              </div>
            </div>

            {wedding.features?.guestLinks !== false && (
              <section className="rounded-2xl bg-[#2d0f25] border border-[#c99a5c]/30 p-5 space-y-3">
                <div className="flex items-center gap-2 font-bold text-[#e7c48a] text-sm">
                  <Link2 className="w-4 h-4" />
                  <h2>
                    {lang === 'ar' ? 'إرسال دعوة خاصة باسم الضيف' : 'Create Personalized Guest Link'}
                  </h2>
                </div>
                <p className="text-xs text-white/70">
                  {lang === 'ar'
                    ? 'اكتب اسم الضيف أو العائلة ليظهر ترحيب خاص باسمه على غلاف الدعوة وداخل البطاقة.'
                    : 'Enter a guest or family name to personalize the envelope greeting and invitation.'}
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    dir="auto"
                    aria-label={lang === 'ar' ? 'اسم الضيف للدعوة الخاصة' : 'Guest name for link'}
                    value={customGuestName}
                    onChange={(e) => setCustomGuestName(e.target.value)}
                    placeholder={
                      lang === 'ar' ? 'مثال: خالي محمد وحرمه' : 'e.g. Uncle Mohamed & Family'
                    }
                    className="flex-1 rounded-xl bg-black/30 border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#e7c48a]"
                  />
                  {(() => {
                    const targetSlug = isDemo ? 'demo' : wedding.slug;
                    const trimmed = customGuestName.trim();
                    const link = trimmed
                      ? `${window.location.origin}/${targetSlug}?to=${encodeURIComponent(trimmed)}`
                      : `${window.location.origin}/${targetSlug}`;
                    const waText = trimmed
                      ? `يسعدنا دعوتكم يا ${trimmed} لحضور حفل زفاف ${wedding.couple.groomAr} و${wedding.couple.brideAr}، تفضلوا بفتح الدعوة:\n${link}`
                      : `يسعدنا دعوتكم لحضور حفل زفاف ${wedding.couple.groomAr} و${wedding.couple.brideAr}:\n${link}`;
                    return (
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(link);
                            setCopiedGuestLink(true);
                            window.setTimeout(() => setCopiedGuestLink(false), 2000);
                          }}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedGuestLink ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {copiedGuestLink
                              ? lang === 'ar'
                                ? 'تم النسخ'
                                : 'Copied'
                              : lang === 'ar'
                                ? 'نسخ الرابط'
                                : 'Copy Link'}
                          </span>
                        </button>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'إرسال واتساب' : 'WhatsApp'}</span>
                        </a>
                      </div>
                    );
                  })()}
                </div>
              </section>
            )}

            <section className="rounded-2xl bg-[#2d0f25] border border-white/10 overflow-hidden">
              <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2 font-bold">
                <Users className="w-4 h-4 text-[#e7c48a]" />
                <h2>{t.rsvpListTitle}</h2>
              </div>

              {rsvps.length === 0 ? (
                <div className="py-8 text-center text-sm text-white/60">
                  {lang === 'ar' ? 'لا توجد ردود حضور بعد.' : 'No RSVPs yet.'}
                </div>
              ) : (
                <>
                  <div className="divide-y divide-white/10 md:hidden">
                    {rsvps.map((r) => (
                      <div key={r.id} className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span dir="auto" className="font-bold text-sm text-white">
                            {r.guestName}
                          </span>
                          <span
                            className={`shrink-0 whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold ${
                              r.attendance === 'attending'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {r.attendance === 'attending' ? t.attending : t.declined}
                          </span>
                        </div>
                        <div className="text-xs text-white/70">
                          {t.companionsCount}:{' '}
                          <strong className="text-white">
                            {r.attendance === 'attending' ? r.companions : 0}
                          </strong>
                        </div>
                        {r.note && (
                          <p dir="auto" className="text-xs text-white/80 rounded-lg bg-black/20 p-2.5">
                            {r.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-black/25 text-white/80 text-xs">
                        <tr>
                          <th className="py-3 px-4 text-start">{t.guestName}</th>
                          <th className="py-3 px-4 text-start">{t.attendanceStatus}</th>
                          <th className="py-3 px-4 text-start">{t.companionsCount}</th>
                          <th className="py-3 px-4 text-start">{t.noteLabel}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {rsvps.map((r) => (
                          <tr key={r.id} className="hover:bg-white/5">
                            <td className="py-3 px-4 font-semibold">
                              <span dir="auto" className="inline-block">
                                {r.guestName}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-block whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold ${
                                  r.attendance === 'attending'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {r.attendance === 'attending' ? t.attending : t.declined}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              {r.attendance === 'attending' ? r.companions : 0}
                            </td>
                            <td className="py-3 px-4 text-white/80">
                              <span dir="auto" className="inline-block">
                                {r.note || '—'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: Wishes Moderation & Offline Keepsake */}
        {activeTab === 'wishes' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-[#2d0f25] border border-[#c99a5c]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-base text-[#e7c48a]">
                  {lang === 'ar' ? 'نسخة الذكرى الدائمة (أوفلاين)' : 'Offline Keepsake Card'}
                </h2>
                <p className="text-xs text-white/70 mt-1">
                  {lang === 'ar'
                    ? 'احفظ صفحة الفرح كاملة بالصور والتهاني كملف HTML يعمل بدون إنترنت.'
                    : 'Download your full wedding page with photos and wishes as an offline HTML file.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportHtml}
                disabled={exportingHtml}
                className="min-h-[48px] py-3 px-6 rounded-xl bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] hover:brightness-105 text-[#2c1a24] font-extrabold text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>{exportingHtml ? t.exportingHtml : t.exportOfflineHtml}</span>
              </button>
            </div>

            <section className="rounded-2xl bg-[#2d0f25] border border-white/10 p-5 space-y-4">
              <h2 className="font-bold text-base">{t.wishesListTitle}</h2>
              {wishes.length === 0 ? (
                <p className="text-sm text-white/60 text-center py-4">{t.noWishesYet}</p>
              ) : (
                <div className="space-y-3">
                  {wishes.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-xl bg-black/20 border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span dir="auto" className="font-bold text-[#e7c48a] text-sm">
                            {w.guestName}
                          </span>
                          {w.hidden && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px]">
                              {t.hiddenBadge}
                            </span>
                          )}
                        </div>
                        <p dir="auto" className="text-sm text-white/90 whitespace-pre-line">
                          {w.message}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleWish(w)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          {w.hidden ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                          <span>{w.hidden ? t.showWish : t.hideWish}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteWish(w.id)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.deleteWish}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 3: Edit Wedding Details, Design, Audio & Photos */}
        {activeTab === 'edit' && (
          <CoupleEditSection
            wedding={wedding}
            photos={photos}
            token={token}
            isDemo={isDemo}
            lang={lang}
            onWeddingUpdated={setWedding}
            onPhotosUpdated={setPhotos}
          />
        )}
      </main>
    </div>
  );
};
