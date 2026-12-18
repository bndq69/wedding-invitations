import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  Loader2,
  LogOut,
  MessageCircle,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { EventFormModal } from '../components/admin/EventFormModal';
import { PushToggleButton } from '../components/PushToggleButton';
import {
  adminLogin,
  deleteAdminEvent,
  getAdminEvents,
  getAdminStats,
  getPublicConfig,
  updateAdminEvent,
  updateAdminSettings,
  type AdminVisitStats,
} from '../services/api';
import { LANDING_PALETTE_COLORS } from '../data/demoEvent';
import { THEME_LIST, THEMES } from '../themes/themes';
import type { CustomColors, EventStatus, ThemeId, WeddingEvent } from '../types/wedding';
import { normalizeWhatsAppNumber } from '../utils/pushNotifications';
import { setRobotsNoIndex } from '../utils/seo';

const ADMIN_TOKEN_KEY = 'far7ty_admin_token';

export const AdminPage: React.FC = () => {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(ADMIN_TOKEN_KEY));
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [visitStats, setVisitStats] = useState<AdminVisitStats | null>(null);
  const [demoChoice, setDemoChoice] = useState<string>('landing');
  const [savingDemoTheme, setSavingDemoTheme] = useState(false);
  const [demoThemeSaved, setDemoThemeSaved] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [filter, setFilter] = useState<'all' | EventStatus>('all');
  const [modalEvent, setModalEvent] = useState<WeddingEvent | null | undefined>(undefined);
  const [recentPasswords, setRecentPasswords] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    document.title = 'فرحتي — لوحة تحكم الأدمن';
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    return setRobotsNoIndex(true);
  }, []);

  const refreshEvents = useCallback(async (authToken: string) => {
    setLoadingEvents(true);
    try {
      const [list, stats, cfg] = await Promise.all([
        getAdminEvents(authToken),
        getAdminStats(authToken).catch(() => null),
        getPublicConfig().catch(() => null),
      ]);
      setEvents(list);
      if (stats) setVisitStats(stats);
      if (cfg?.demoTheme) {
        setDemoChoice(cfg.demoCustomColors ? 'landing' : cfg.demoTheme);
      }
    } catch {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      setToken(null);
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void refreshEvents(token);
    }
  }, [token, refreshEvents]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await adminLogin(password);
      sessionStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'بيانات الدخول غير صحيحة.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken(null);
    setEvents([]);
  };

  const buildCoupleWhatsAppUrl = (ev: WeddingEvent): string | null => {
    const phone = normalizeWhatsAppNumber(ev.whatsappContact || '');
    if (!phone) return null;
    const guestUrl = `${window.location.origin}/${ev.slug}`;
    const dashUrl = `${window.location.origin}/${ev.slug}/dashboard`;
    const msg = `ألف مبروك ${ev.couple.groomAr} و ${ev.couple.brideAr}!\nتم تفعيل دعوتكم الرقمية بنجاح على منصة فرحتي:\nرابط الدعوة للضيوف: ${guestUrl}\nرابط لوحة متابعة الحضور والتهاني: ${dashUrl}`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  };

  const handleActivate = async (ev: WeddingEvent) => {
    if (!token) return;
    await updateAdminEvent(ev.slug, { status: 'active' }, token);
    setEvents((prev) =>
      prev.map((item) => (item.slug === ev.slug ? { ...item, status: 'active' } : item))
    );
    const waUrl = buildCoupleWhatsAppUrl(ev);
    if (waUrl) {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSaveDemoTheme = async () => {
    if (!token) return;
    setSavingDemoTheme(true);
    setDemoThemeSaved(false);
    try {
      const demoTheme: ThemeId =
        demoChoice === 'landing' ? 'royal-gold' : (demoChoice as ThemeId);
      const demoCustomColors: CustomColors | null =
        demoChoice === 'landing' ? LANDING_PALETTE_COLORS : null;
      await updateAdminSettings({ demoTheme, demoCustomColors }, token);
      setDemoThemeSaved(true);
      window.setTimeout(() => setDemoThemeSaved(false), 2500);
    } finally {
      setSavingDemoTheme(false);
    }
  };

  const handleToggleShowcase = async (ev: WeddingEvent) => {
    if (!token) return;
    const nextValue = ev.showInShowcase === false;
    await updateAdminEvent(ev.slug, { showInShowcase: nextValue }, token);
    setEvents((prev) =>
      prev.map((item) => (item.slug === ev.slug ? { ...item, showInShowcase: nextValue } : item))
    );
  };

  const handleDelete = async (slug: string) => {
    if (!token) return;
    if (!window.confirm(`هل أنت متأكد من حذف دعوة "${slug}" وجميع صورها وردودها نهائياً؟`)) {
      return;
    }
    await deleteAdminEvent(slug, token);
    setEvents((prev) => prev.filter((e) => e.slug !== slug));
  };

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(''), 2000);
  };

  const baseOrigin = window.location.origin;

  if (!token) {
    return (
      <div
        className="min-h-screen bg-[#1f0a19] text-white flex items-center justify-center p-4"
        dir="rtl"
        style={{ fontFamily: "'Cairo', sans-serif" }}
      >
        <div className="w-full max-w-md rounded-3xl bg-[#2d0f25] border border-[#c99a5c]/30 p-7 space-y-5 shadow-2xl">
          <div className="flex items-center gap-2 text-[#e7c48a] font-bold text-lg">
            <ShieldCheck className="w-6 h-6" />
            <h1>لوحة تحكم الأدمن</h1>
          </div>
          <p className="text-sm text-white/75">
            أدخل كلمة مرور الأدمن لمراجعة الحجوزات وتفعيل الدعوات وإدارة البيانات.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-xs text-white/80 mb-1.5">
                كلمة مرور الأدمن
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#e7c48a]"
                dir="ltr"
              />
            </div>
            {loginError && (
              <p role="alert" className="text-xs text-rose-300 text-center">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] text-[#2c1a24] font-extrabold text-sm hover:brightness-105 cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'جاري الدخول...' : 'دخول لوحة الأدمن'}
            </button>
          </form>

          <div className="text-center">
            <Link to="/" className="text-xs text-white/70 hover:text-[#e7c48a]">
              العودة للرئيسية
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredEvents = filter === 'all' ? events : events.filter((e) => e.status === filter);

  return (
    <div
      className="min-h-screen bg-[#1f0a19] text-slate-100 pb-16"
      dir="rtl"
      style={{ fontFamily: "'Cairo', sans-serif" }}
    >
      <header className="bg-[#2d0f25] border-b border-[#c99a5c]/25 px-4 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#e7c48a] font-bold">
            <ShieldCheck className="w-5 h-5" />
            <h1 className="text-lg sm:text-xl">إدارة منصة فرحتي (Cloudflare D1)</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PushToggleButton token={token} variant="dark" />
            <Link
              to="/"
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
            >
              الرئيسية
            </Link>
            <button
              type="button"
              onClick={() => setModalEvent(null)}
              className="px-4 py-2 rounded-xl bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] text-[#2c1a24] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء دعوة جديدة</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-5">
        {visitStats && (
          <section className="rounded-2xl border border-[#c99a5c]/30 bg-[#2d0f25] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[#e7c48a]">إحصائيات الزيارات</h2>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-center">
              {[
                { label: 'إجمالي الزيارات', value: visitStats.totalViews },
                { label: 'زيارات اليوم', value: visitStats.todayViews },
                { label: 'الرئيسية', value: visitStats.homeViews },
                { label: 'الاستوديو', value: visitStats.studioViews },
                { label: 'الديمو', value: visitStats.demoViews },
                { label: 'الدعوات', value: visitStats.eventViews },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/10 bg-[#1f0a19]/70 px-3 py-2.5"
                >
                  <div className="text-lg font-extrabold text-[#e7c48a] tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-[11px] text-white/75">{stat.label}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-2xl border border-[#c99a5c]/30 bg-[#2d0f25] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-[#e7c48a]">ثيم الدعوة التجريبية (/demo)</h2>
            <p className="text-[11px] text-white/70">غيّر شكل الدعوة التجريبية للزوار في أي وقت</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="اختيار ثيم الدعوة التجريبية"
              value={demoChoice}
              onChange={(e) => setDemoChoice(e.target.value)}
              className="min-h-[38px] rounded-xl border border-white/15 bg-[#1f0a19] px-3 text-xs font-bold text-white outline-none"
            >
              <option value="landing">ألوان الصفحة (برغندي وذهبي)</option>
              {THEME_LIST.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nameAr}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleSaveDemoTheme}
              disabled={savingDemoTheme}
              className="min-h-[38px] rounded-xl bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] px-4 text-xs font-extrabold text-[#2c1a24] cursor-pointer disabled:opacity-60"
            >
              {savingDemoTheme ? 'جاري الحفظ...' : demoThemeSaved ? 'تم الحفظ ✓' : 'حفظ الثيم'}
            </button>
          </div>
        </section>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `الكل (${events.length})` },
              {
                id: 'pending',
                label: `بانتظار التفعيل (${events.filter((e) => e.status === 'pending').length})`,
              },
              {
                id: 'active',
                label: `مفعلة (${events.filter((e) => e.status === 'active').length})`,
              },
              {
                id: 'archived',
                label: `مؤرشفة (${events.filter((e) => e.status === 'archived').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#e7c48a] text-[#2c1a24]'
                  : 'bg-[#2d0f25] border border-white/10 text-white/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loadingEvents ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#e7c48a]" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-2xl bg-[#2d0f25] border border-white/10 p-10 text-center space-y-3">
            <p className="text-white/75">لا توجد دعوات في هذا التصنيف.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEvents.map((ev) => {
              const guestUrl = `${baseOrigin}/${ev.slug}`;
              const dashUrl = `${baseOrigin}/${ev.slug}/dashboard`;
              const theme = THEMES[ev.theme];
              const savedPass = recentPasswords[ev.slug];

              return (
                <div
                  key={ev.slug}
                  className="rounded-2xl bg-[#2d0f25] border border-white/10 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-white">
                          {ev.couple.groomAr} و {ev.couple.brideAr}
                        </h2>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            ev.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : ev.status === 'pending'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-slate-500/25 text-slate-300'
                          }`}
                        >
                          {ev.status === 'active'
                            ? 'مفعلة'
                            : ev.status === 'pending'
                              ? 'بانتظار التفعيل'
                              : 'مؤرشفة'}
                        </span>
                      </div>
                      <p className="text-xs text-white/60 mt-1" dir="ltr">
                        /{ev.slug} · {theme?.nameAr}
                      </p>
                      {ev.whatsappContact && (
                        <p className="text-xs text-[#e7c48a] mt-1">
                          واتساب: <span dir="ltr">{ev.whatsappContact}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {ev.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleActivate(ev)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{ev.whatsappContact ? 'تفعيل وإرسال واتساب' : 'تفعيل'}</span>
                        </button>
                      )}
                      {ev.status === 'archived' && (
                        <button
                          type="button"
                          onClick={() => handleToggleShowcase(ev)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            ev.showInShowcase !== false
                              ? 'bg-[#c99a5c]/20 border-[#e7c48a]/40 text-[#e7c48a]'
                              : 'bg-white/5 border-white/15 text-white/60'
                          }`}
                        >
                          {ev.showInShowcase !== false ? 'معروض بالرئيسية' : 'مخفي من المعرض'}
                        </button>
                      )}
                      {ev.status === 'active' && buildCoupleWhatsAppUrl(ev) && (
                        <a
                          href={buildCoupleWhatsAppUrl(ev) as string}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`إرسال رابط ${ev.slug} على واتساب`}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>واتساب</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setModalEvent(ev)}
                        aria-label={`تعديل ${ev.slug}`}
                        className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-[#e7c48a] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.slug)}
                        aria-label={`حذف ${ev.slug}`}
                        className="p-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {savedPass && (
                    <div className="rounded-xl bg-amber-400/10 border border-amber-400/30 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-amber-200">
                        كلمة المرور الجديدة: <strong className="font-mono">{savedPass}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(`pass-${ev.slug}`, savedPass)}
                        className="px-2 py-1 rounded bg-amber-400 text-slate-950 font-bold cursor-pointer"
                      >
                        {copiedKey === `pass-${ev.slug}` ? 'تم النسخ' : 'نسخ'}
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/${ev.slug}`}
                        className="flex-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-center font-semibold inline-flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>صفحة الدعوة</span>
                      </Link>
                      <button
                        type="button"
                        aria-label="نسخ رابط الدعوة"
                        onClick={() => copyText(`guest-${ev.slug}`, guestUrl)}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/15 cursor-pointer"
                      >
                        {copiedKey === `guest-${ev.slug}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <Link
                        to={`/${ev.slug}/dashboard`}
                        className="flex-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-center font-semibold inline-flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>لوحة العرسان</span>
                      </Link>
                      <button
                        type="button"
                        aria-label="نسخ رابط لوحة العرسان"
                        onClick={() => copyText(`dash-${ev.slug}`, dashUrl)}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/15 cursor-pointer"
                      >
                        {copiedKey === `dash-${ev.slug}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {modalEvent !== undefined && (
        <EventFormModal
          adminToken={token}
          existingEvent={modalEvent}
          onClose={() => setModalEvent(undefined)}
          onSaved={async (savedSlug, generatedPassword) => {
            if (generatedPassword) {
              setRecentPasswords((prev) => ({ ...prev, [savedSlug]: generatedPassword }));
            }
            setModalEvent(undefined);
            await refreshEvents(token);
          }}
        />
      )}
    </div>
  );
};
