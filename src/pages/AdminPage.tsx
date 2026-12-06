import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Loader2,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { EventFormModal } from '../components/admin/EventFormModal';
import { auth } from '../lib/firebase';
import {
  checkIsAdmin,
  deleteFullEvent,
  getAllEvents,
} from '../services/weddingService';
import { THEMES } from '../themes/themes';
import type { WeddingEvent } from '../types/wedding';

export const AdminPage: React.FC = () => {
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [modalEvent, setModalEvent] = useState<WeddingEvent | null | undefined>(undefined);
  const [recentPasswords, setRecentPasswords] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState('');

  const refreshEvents = useCallback(async () => {
    setLoadingEvents(true);
    try {
      const list = await getAllEvents();
      setEvents(list);
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIsAdmin(false);
        setAdminEmail('');
        setAuthLoading(false);
        return;
      }
      try {
        const ok = await checkIsAdmin(user.uid);
        setIsAdmin(ok);
        setAdminEmail(user.email || '');
        if (ok) {
          await refreshEvents();
        }
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, [refreshEvents]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const ok = await checkIsAdmin(cred.user.uid);
      if (!ok) {
        await signOut(auth);
        setLoginError('هذا الحساب غير مصرح له كأدمن.');
      }
    } catch {
      setLoginError('بيانات الدخول غير صحيحة.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleDelete = async (slug: string) => {
    if (!window.confirm(`هل أنت متأكد من حذف دعوة "${slug}" وجميع صورها وردودها نهائياً؟`)) {
      return;
    }
    await deleteFullEvent(slug);
    setEvents((prev) => prev.filter((e) => e.slug !== slug));
  };

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(''), 2000);
  };

  const baseOrigin = window.location.origin + import.meta.env.BASE_URL.replace(/\/$/, '');

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-amber-300 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-white/10 p-7 space-y-5 shadow-2xl">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-lg">
            <ShieldCheck className="w-6 h-6" />
            <h1>لوحة تحكم الأدمن</h1>
          </div>
          <p className="text-sm text-slate-400">
            سجّل الدخول بحساب الأدمن لإدارة دعوات الأفراح وكلمات المرور والصور.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-4 py-3 text-sm"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">كلمة المرور</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-4 py-3 text-sm"
                dir="ltr"
              />
            </div>
            {loginError && <p className="text-xs text-rose-400 text-center">{loginError}</p>}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'جاري الدخول...' : 'دخول لوحة الأدمن'}
            </button>
          </form>

          <div className="text-center">
            <Link to="/" className="text-xs text-slate-400 hover:text-amber-300">
              العودة لمعاينة النماذج
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16" dir="rtl">
      <header className="bg-slate-900 border-b border-white/10 px-4 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-amber-300 font-bold">
              <ShieldCheck className="w-5 h-5" />
              <h1 className="text-lg sm:text-xl">إدارة دعوات الفرح الرقمية</h1>
            </div>
            <p className="text-xs text-slate-400">{adminEmail}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
            >
              معاينة الثيمات
            </Link>
            <button
              type="button"
              onClick={() => setModalEvent(null)}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء دعوة جديدة</span>
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-4">
        {loadingEvents ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-amber-300" />
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl bg-slate-900 border border-white/10 p-10 text-center space-y-3">
            <p className="text-slate-300">لا توجد دعوات أفراح مضافة بعد.</p>
            <button
              type="button"
              onClick={() => setModalEvent(null)}
              className="px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
            >
              أنشئ أول دعوة الآن
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((ev) => {
              const guestUrl = `${baseOrigin}/${ev.slug}`;
              const dashUrl = `${baseOrigin}/${ev.slug}/dashboard`;
              const theme = THEMES[ev.theme];
              const savedPass = recentPasswords[ev.slug];

              return (
                <div
                  key={ev.slug}
                  className="rounded-2xl bg-slate-900 border border-white/10 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-white">
                          {ev.couple.groomAr} و {ev.couple.brideAr}
                        </h2>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            ev.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : ev.status === 'archived'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 font-mono" dir="ltr">
                        /{ev.slug} · {theme?.nameAr}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setModalEvent(ev)}
                        className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-amber-300 cursor-pointer"
                        title="تعديل"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.slug)}
                        className="p-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                        title="حذف نهائي"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {savedPass && (
                    <div className="rounded-xl bg-amber-400/10 border border-amber-400/30 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-amber-200">
                        كلمة مرور العرسان الجديدة:{' '}
                        <strong className="font-mono">{savedPass}</strong>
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
                        onClick={() => copyText(`guest-${ev.slug}`, guestUrl)}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/15 cursor-pointer"
                        title="نسخ رابط الدعوة"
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
                        <span>داشبورد العرسان</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => copyText(`dash-${ev.slug}`, dashUrl)}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/15 cursor-pointer"
                        title="نسخ رابط الداشبورد"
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
          existingEvent={modalEvent}
          onClose={() => setModalEvent(undefined)}
          onSaved={async (savedSlug, generatedPassword) => {
            if (generatedPassword) {
              setRecentPasswords((prev) => ({ ...prev, [savedSlug]: generatedPassword }));
            }
            setModalEvent(undefined);
            await refreshEvents();
          }}
        />
      )}
    </div>
  );
};
