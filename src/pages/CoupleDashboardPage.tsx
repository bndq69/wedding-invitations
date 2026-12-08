import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import {
  ArrowLeft,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Globe,
  Loader2,
  Lock,
  LogOut,
  Heart,
  Trash2,
  Users,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { DEMO_EVENT, DEMO_PHOTOS, DEMO_RSVPS, DEMO_WISHES } from '../data/demoEvent';
import { auth } from '../lib/firebase';
import {
  deleteWish,
  getAllWishesForDashboard,
  getEventBySlug,
  getEventPhotos,
  getEventRsvps,
  toggleWishHidden,
} from '../services/weddingService';
import { THEMES } from '../themes/themes';
import type { RsvpEntry, ThemeId, WeddingEvent, WeddingPhoto, WishEntry } from '../types/wedding';
import { downloadCsvFile } from '../utils/csvExport';
import { downloadOfflineHtmlSnapshot } from '../utils/offlineSnapshot';

export const CoupleDashboardPage: React.FC<{ isDemo?: boolean }> = ({ isDemo = false }) => {
  const { slug = '' } = useParams();
  const [searchParams] = useSearchParams();
  const { lang, toggleLang, t } = useLanguage();

  const demoThemeParam = searchParams.get('theme') as ThemeId | null;
  const resolvedDemoTheme: ThemeId =
    demoThemeParam && THEMES[demoThemeParam] ? demoThemeParam : DEMO_EVENT.theme;

  const [loadingEvent, setLoadingEvent] = useState(!isDemo);
  const [wedding, setWedding] = useState<WeddingEvent | null>(
    isDemo ? { ...DEMO_EVENT, theme: resolvedDemoTheme } : null
  );
  const [photos, setPhotos] = useState<WeddingPhoto[]>(isDemo ? DEMO_PHOTOS : []);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>(isDemo ? DEMO_RSVPS : []);
  const [wishes, setWishes] = useState<WishEntry[]>(isDemo ? DEMO_WISHES : []);

  const [isAuthorized, setIsAuthorized] = useState(isDemo);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [exportingHtml, setExportingHtml] = useState(false);

  const loadProtectedData = useCallback(async (eventSlug: string) => {
    const [loadedPhotos, loadedRsvps, loadedWishes] = await Promise.all([
      getEventPhotos(eventSlug),
      getEventRsvps(eventSlug),
      getAllWishesForDashboard(eventSlug),
    ]);
    setPhotos(loadedPhotos);
    setRsvps(loadedRsvps);
    setWishes(loadedWishes);
  }, []);

  useEffect(() => {
    if (isDemo) {
      setWedding({ ...DEMO_EVENT, theme: resolvedDemoTheme });
      setPhotos(DEMO_PHOTOS);
      setRsvps(DEMO_RSVPS);
      setWishes(DEMO_WISHES);
      setIsAuthorized(true);
      setLoadingEvent(false);
      return;
    }
    let active = true;
    async function init() {
      setLoadingEvent(true);
      try {
        const evt = await getEventBySlug(slug);
        if (!active) return;
        setWedding(evt);
      } finally {
        if (active) setLoadingEvent(false);
      }
    }
    if (slug) init();
    return () => {
      active = false;
    };
  }, [slug, isDemo, resolvedDemoTheme]);

  useEffect(() => {
    if (isDemo || !wedding) return;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user && wedding.coupleAuthEmail && user.email === wedding.coupleAuthEmail) {
        setIsAuthorized(true);
        await loadProtectedData(wedding.slug);
      } else {
        setIsAuthorized(false);
      }
    });
    return () => unsub();
  }, [wedding, loadProtectedData, isDemo]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wedding?.coupleAuthEmail) {
      setAuthError(t.wrongPassword);
      return;
    }
    setLoggingIn(true);
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, wedding.coupleAuthEmail, password);
      setPassword('');
    } catch {
      setAuthError(t.wrongPassword);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (isDemo) return;
    await signOut(auth);
    setIsAuthorized(false);
  };

  const handleToggleWish = async (wish: WishEntry) => {
    if (!isDemo) {
      await toggleWishHidden(slug, wish.id, !wish.hidden);
    }
    setWishes((prev) =>
      prev.map((w) => (w.id === wish.id ? { ...w, hidden: !w.hidden } : w))
    );
  };

  const handleDeleteWish = async (wishId: string) => {
    if (!isDemo) {
      await deleteWish(slug, wishId);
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

  if (loadingEvent) {
    return (
      <div className="min-h-screen bg-slate-950 text-amber-400 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!wedding) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl bg-slate-900 border border-white/10 p-8 space-y-2">
          <h1 className="text-xl font-bold text-amber-300">{t.notFoundTitle}</h1>
          <p className="text-sm text-slate-300">{t.notFoundDesc}</p>
        </div>
      </div>
    );
  }

  const coupleTitle =
    lang === 'ar'
      ? `${wedding.couple.groomAr} و ${wedding.couple.brideAr}`
      : `${wedding.couple.groomEn} & ${wedding.couple.brideEn}`;

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-white/10 p-7 space-y-5 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-300 font-bold">
              <Lock className="w-5 h-5" />
              <span>{t.coupleDashboardTitle}</span>
            </div>
            <button
              type="button"
              onClick={toggleLang}
              className="px-3 py-1 rounded-full bg-white/10 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
          </div>

          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold text-white">{coupleTitle}</h1>
            <p className="text-sm text-slate-400">{t.enterCouplePassword}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.passwordPlaceholder}
              className="w-full rounded-xl bg-slate-800 border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-400"
            />
            {authError && <p className="text-xs text-rose-400 text-center">{authError}</p>}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 transition-colors cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? '...' : t.unlockDashboard}
            </button>
          </form>

          <div className="text-center pt-2">
            <Link
              to={`/${wedding.slug}`}
              className="text-xs text-slate-400 hover:text-amber-300 inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.backToInvitation}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      <header className="bg-slate-900 border-b border-white/10 px-4 py-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-amber-300 font-semibold">{t.coupleDashboardTitle}</p>
            <h1 className="text-xl sm:text-2xl font-bold text-white">{coupleTitle}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={isDemo ? '/' : `/${wedding.slug}`}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
            >
              {t.backToInvitation}
            </Link>
            <button
              type="button"
              onClick={toggleLang}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
            {!isDemo && (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-semibold flex items-center gap-1 cursor-pointer"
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
          <div className="rounded-xl bg-amber-400/15 border border-amber-400/35 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-amber-200">
            <Heart className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              {lang === 'ar'
                ? 'نموذج توضيحي للوحة العرسان — يمكنكم تجربة متابعة الحضور، إدارة التهاني، تصدير Excel، وحفظ نسخة الذكرى.'
                : 'Sample Couple Dashboard — try viewing RSVPs, moderating wishes, exporting Excel, and saving the keepsake card.'}
            </span>
          </div>
        )}

        {/* Export Action Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => downloadCsvFile(wedding.slug, rsvps, wishes)}
            className="flex-1 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{t.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={handleExportHtml}
            disabled={exportingHtml}
            className="flex-1 py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>{exportingHtml ? t.exportingHtml : t.exportOfflineHtml}</span>
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-4">
            <p className="text-xs text-slate-400">{t.confirmedCount}</p>
            <p className="text-3xl font-bold text-emerald-400 mt-1">{stats.confirmed}</p>
          </div>
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-4">
            <p className="text-xs text-slate-400">{t.totalAttendees}</p>
            <p className="text-3xl font-bold text-amber-300 mt-1">{stats.totalPeople}</p>
          </div>
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-4">
            <p className="text-xs text-slate-400">{t.declinedCount}</p>
            <p className="text-3xl font-bold text-rose-400 mt-1">{stats.declined}</p>
          </div>
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-4">
            <p className="text-xs text-slate-400">{t.wishesCount}</p>
            <p className="text-3xl font-bold text-sky-400 mt-1">{stats.wishes}</p>
          </div>
        </div>

        {/* RSVPs Table */}
        <section className="rounded-2xl bg-slate-900 border border-white/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2 font-bold">
            <Users className="w-4 h-4 text-amber-300" />
            <h2>{t.rsvpListTitle}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-800/70 text-slate-300 text-xs">
                <tr>
                  <th className="py-3 px-4 text-start">{t.guestName}</th>
                  <th className="py-3 px-4 text-start">{t.attendanceStatus}</th>
                  <th className="py-3 px-4 text-start">{t.companionsCount}</th>
                  <th className="py-3 px-4 text-start">{t.noteLabel}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rsvps.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      —
                    </td>
                  </tr>
                ) : (
                  rsvps.map((r) => (
                    <tr key={r.id} className="hover:bg-white/5">
                      <td dir="auto" className="py-3 px-4 font-semibold">
                        {r.guestName}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            r.attendance === 'attending'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {r.attendance === 'attending' ? t.attending : t.declined}
                        </span>
                      </td>
                      <td className="py-3 px-4">{r.attendance === 'attending' ? r.companions : 0}</td>
                      <td dir="auto" className="py-3 px-4 text-slate-300">
                        {r.note || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Wishes Moderation */}
        <section className="rounded-2xl bg-slate-900 border border-white/10 p-5 space-y-4">
          <h2 className="font-bold text-base">{t.wishesListTitle}</h2>
          {wishes.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">{t.noWishesYet}</p>
          ) : (
            <div className="space-y-3">
              {wishes.map((w) => (
                <div
                  key={w.id}
                  className="rounded-xl bg-slate-800/60 border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span dir="auto" className="font-bold text-amber-300 text-sm">
                        {w.guestName}
                      </span>
                      {w.hidden && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px]">
                          {t.hiddenBadge}
                        </span>
                      )}
                    </div>
                    <p dir="auto" className="text-sm text-slate-200 whitespace-pre-line">
                      {w.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleWish(w)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      {w.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{w.hidden ? t.showWish : t.hideWish}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWish(w.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-semibold flex items-center gap-1 cursor-pointer"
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
      </main>
    </div>
  );
};
