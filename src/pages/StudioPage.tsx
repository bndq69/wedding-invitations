import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Music,
  Palette,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Smartphone,
  Trash2,
  Upload,
  VolumeX,
  X,
} from 'lucide-react';
import { PhoneMockup } from '../components/invitation/PhoneMockup';
import { getFrameIconSvg } from '../components/Ornaments';
import {
  checkSlugAvailability,
  createReservation,
  getPublicConfig,
  uploadEventMedia,
  type PublicConfig,
} from '../services/api';
import {
  DEFAULT_STUDIO_DRAFT,
  draftToWeddingEvent,
  formatArabicDateTime,
  formatEnglishDateTime,
  loadStudioDraft,
  saveStudioDraft,
  type StudioDraft,
} from '../services/studioDraft';
import { FRAME_OPTIONS, NAME_FONT_MAP, resolveTheme, THEME_LIST } from '../themes/themes';
import type { NameFont, ParticleEffect, ThemeId } from '../types/wedding';
import { compressImageFile, dataUrlToBlob } from '../utils/imageCompress';
import { AUDIO_TRACKS, weddingAudio, type AudioPlaybackState } from '../utils/weddingAudio';

const QUICK_GUIDELINES = [
  'ممنوع اصطحاب الأطفال',
  'الالتزام بالملابس الرسمية',
  'يُرجى الحضور قبل الموعد بنصف ساعة',
  'عدم التصوير بالفلاش',
];

const STEPS = [
  { id: 1, title: 'العرسان والتفاصيل' },
  { id: 2, title: 'التصميم والخط' },
  { id: 3, title: 'الصوت والصور' },
  { id: 4, title: 'برنامج اليوم' },
  { id: 5, title: 'المعاينة والحجز' },
];

const PARTICLES: Array<{ id: ParticleEffect; label: string }> = [
  { id: 'petals', label: 'بتلات ورد' },
  { id: 'hearts', label: 'قلوب طايرة' },
  { id: 'sparkles', label: 'لمعة ذهبية' },
  { id: 'bubbles', label: 'فقاعات ناعمة' },
  { id: 'none', label: 'بدون تأثير' },
];

export const StudioPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<StudioDraft>(() => loadStudioDraft());
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);
  const [showCustomColors, setShowCustomColors] = useState(Boolean(draft.customColors));
  const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [customAudioFile, setCustomAudioFile] = useState<File | null>(null);
  const [audioState, setAudioState] = useState<AudioPlaybackState>(() => weddingAudio.getState());
  const [compressingPhotos, setCompressingPhotos] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<'link' | 'instapay' | null>(null);

  // Step 5 reservation state
  const [dashboardPassword, setDashboardPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [publicConfig, setPublicConfig] = useState<PublicConfig>({
    instapayNumber: '',
    whatsappNumber: '',
  });
  const [reservationResult, setReservationResult] = useState<{
    slug: string;
    token: string;
  } | null>(null);

  useEffect(() => {
    document.title = 'فرحتي — استوديو تصميم الدعوة';
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    getPublicConfig().then(setPublicConfig).catch(() => {});
    const unsubAudio = weddingAudio.subscribeState(setAudioState);
    return () => {
      unsubAudio();
      weddingAudio.stop();
    };
  }, []);

  useEffect(() => {
    saveStudioDraft(draft);
  }, [draft]);

  useEffect(() => {
    if (!mobilePreviewOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobilePreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobilePreviewOpen]);

  useEffect(() => {
    const clean = draft.slug.trim().toLowerCase();
    if (!clean || clean.length < 3) {
      setSlugStatus('invalid');
      return;
    }
    setSlugStatus('checking');
    const timer = window.setTimeout(async () => {
      try {
        const res = await checkSlugAvailability(clean);
        if (res.available) setSlugStatus('available');
        else if (res.reason === 'invalid_format' || res.reason === 'reserved') setSlugStatus('invalid');
        else setSlugStatus('taken');
      } catch {
        setSlugStatus('idle');
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [draft.slug]);

  const updateDraft = <K extends keyof StudioDraft>(key: K, value: StudioDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setErrorMsg('');
    setCompressingPhotos(true);
    try {
      const remaining = Math.max(0, 8 - draft.photos.length);
      const selected = files.slice(0, remaining);
      const compressed: string[] = [];
      for (const file of selected) {
        const dataUrl = await compressImageFile(file, 1200, 0.76);
        compressed.push(dataUrl);
      }
      updateDraft('photos', [...draft.photos, ...compressed]);
    } catch {
      setErrorMsg('حدث خطأ أثناء معالجة الصور. جرب صوراً أخرى.');
    } finally {
      setCompressingPhotos(false);
      e.target.value = '';
    }
  };

  const handlePreviewTrack = (trackId: string) => {
    updateDraft('audioMode', 'preset');
    updateDraft('audioTrack', trackId);
    weddingAudio.togglePreset(trackId);
  };

  const handleCopyText = (text: string, field: 'link' | 'instapay') => {
    if (!text) return;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedField(field);
    window.setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 2000);
  };

  const moveScheduleItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.schedule.length) return;
    const next = [...draft.schedule];
    [next[idx], next[target]] = [next[target], next[idx]];
    updateDraft('schedule', next);
  };

  const handleSubmitReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!draft.groomAr.trim() || !draft.brideAr.trim()) {
      setErrorMsg('من فضلك أدخل أسماء العرسان في الخطوة 1 أولاً.');
      return;
    }
    if (!draft.venueAr.trim() || !draft.dateISO.trim()) {
      setErrorMsg('من فضلك أدخل تاريخ الفرح واسم القاعة.');
      return;
    }
    if (slugStatus === 'taken' || slugStatus === 'invalid') {
      setErrorMsg('يرجى اختيار رابط مختصر متاح وصالح (حروف إنجليزية وأرقام وشرطة - فقط).');
      return;
    }
    if (dashboardPassword.length < 6) {
      setErrorMsg('كلمة مرور لوحة العرسان يجب أن تكون 6 أحرف على الأقل.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanSlug = draft.slug.trim().toLowerCase();
      const { event } = draftToWeddingEvent(draft);

      const res = await createReservation({
        slug: cleanSlug,
        theme: draft.theme,
        customColors: draft.customColors,
        nameFont: draft.nameFont,
        frameStyle: draft.frameStyle,
        particleEffect: draft.particleEffect,
        audioMode: draft.audioMode,
        audioTrack: draft.audioMode === 'preset' ? draft.audioTrack : '',
        defaultLang: 'ar',
        couple: event.couple,
        event: {
          ...event.event,
          timeDisplayAr: draft.timeDisplayAr || formatArabicDateTime(draft.dateISO),
          timeDisplayEn: draft.timeDisplayEn || formatEnglishDateTime(draft.dateISO),
        },
        schedule: draft.schedule,
        guidelines: draft.guidelines,
        features: draft.features,
        whatsappContact: draft.whatsappContact,
        dashboardPassword,
      });

      // Upload compressed photos to R2
      for (let i = 0; i < draft.photos.length; i += 1) {
        const blob = await dataUrlToBlob(draft.photos[i]);
        await uploadEventMedia(cleanSlug, blob, 'photo', i + 1, res.token);
      }

      // Upload custom audio if selected
      if (draft.audioMode === 'custom' && customAudioFile) {
        await uploadEventMedia(cleanSlug, customAudioFile, 'audio', 0, res.token);
      }

      setReservationResult({ slug: res.slug, token: res.token });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر إتمام الحجز، حاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeTheme = resolveTheme(
    draft.theme,
    draft.customColors,
    draft.nameFont,
    draft.frameStyle
  );

  const openFullPreview = () => {
    saveStudioDraft(draft);
    window.open('/demo?preview=1', '_blank', 'noopener,noreferrer');
  };

  const previewCountdown = (() => {
    const diff = Math.max(0, new Date(draft.dateISO).getTime() - Date.now());
    if (!Number.isFinite(diff) || diff <= 0) return { d: 18, h: 6, m: 40, s: 12 };
    return {
      d: Math.floor(diff / 86_400_000),
      h: Math.floor((diff % 86_400_000) / 3_600_000),
      m: Math.floor((diff % 3_600_000) / 60_000),
      s: Math.floor((diff % 60_000) / 1_000),
    };
  })();

  const phonePreview = (
    <PhoneMockup
      compactOnMobile
      groomAr={draft.groomAr}
      brideAr={draft.brideAr}
      venueAr={draft.venueAr}
      cityAr={draft.cityAr}
      timeDisplayAr={draft.timeDisplayAr || formatArabicDateTime(draft.dateISO)}
      countdown={previewCountdown}
      theme={activeTheme}
      particleEffect={draft.particleEffect}
      photos={draft.photos}
    />
  );

  const mobileCardPreview = (
    <PhoneMockup
      variant="mobileInline"
      groomAr={draft.groomAr}
      brideAr={draft.brideAr}
      venueAr={draft.venueAr}
      cityAr={draft.cityAr}
      timeDisplayAr={draft.timeDisplayAr || formatArabicDateTime(draft.dateISO)}
      countdown={previewCountdown}
      theme={activeTheme}
      particleEffect={draft.particleEffect}
      photos={draft.photos}
    />
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#fbf6ee] pb-24 lg:pb-16 text-[#2c1a24]"
      style={{ fontFamily: "'Cairo', sans-serif" }}
    >
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#c99a5c]/25 bg-[#fbf6ee]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 sm:py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/"
              className="shrink-0 whitespace-nowrap rounded-xl border border-[#c99a5c]/35 bg-white px-3 py-2 text-xs font-bold text-[#3b1230] hover:bg-[#f5ead9]"
            >
              ← الرئيسية
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold text-[#3b1230] sm:text-lg">
                استوديو <span className="hidden sm:inline">تصميم </span>الدعوة
              </h1>
              <p className="hidden text-[11px] text-[#7a6470] sm:block">
                التغييرات تُحفظ تلقائياً في متصفحك
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openFullPreview}
            className="inline-flex min-h-[40px] sm:min-h-[44px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] px-3.5 py-2 text-xs font-extrabold text-[#2c1a24] shadow-sm transition hover:brightness-105 sm:px-5 sm:text-sm cursor-pointer"
          >
            <Eye className="h-4 w-4 shrink-0" />
            <span>معاينة كاملة</span>
          </button>
        </div>

        {/* Desktop Stepper (No horizontal scrollbar) */}
        <div className="mx-auto hidden max-w-6xl flex-wrap gap-2 px-4 pb-3 sm:flex sm:px-6">
          {STEPS.map((s) => {
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#3b1230] text-white shadow'
                    : 'border border-[#c99a5c]/30 bg-white text-[#3b1230] hover:bg-[#f5ead9]'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                    active ? 'bg-[#e7c48a] text-[#2c1a24]' : 'bg-[#f5ead9] text-[#3b1230]'
                  }`}
                >
                  {s.id}
                </span>
                {s.title}
              </button>
            );
          })}
        </div>

        {/* Mobile Stepper (Zero horizontal overflow, all 5 steps accessible) */}
        <div className="border-t border-[#c99a5c]/15 px-4 py-2.5 sm:hidden">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#3b1230]">
            <span>
              خطوة {step} من {STEPS.length}: {STEPS[step - 1].title}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {STEPS.map((s) => {
              const active = step === s.id;
              const completed = s.id < step;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`الخطوة ${s.id}: ${s.title}`}
                  onClick={() => setStep(s.id)}
                  className={`flex h-9 items-center justify-center rounded-xl text-xs font-extrabold transition ${
                    active
                      ? 'bg-[#3b1230] text-white shadow-sm'
                      : completed
                        ? 'bg-[#e7c48a]/45 text-[#3b1230]'
                        : 'border border-[#c99a5c]/30 bg-white text-[#7a6470]'
                  }`}
                >
                  {s.id}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="mx-auto mt-5 grid max-w-6xl grid-cols-1 gap-8 px-4 sm:mt-6 sm:px-6 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Wizard Panel */}
        <main className="min-w-0 rounded-3xl border border-[#c99a5c]/30 bg-white p-5 shadow-sm sm:p-8">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#3b1230]">1 · بيانات العرسان والفرح</h2>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(DEFAULT_STUDIO_DRAFT);
                    setShowCustomColors(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7a6470] hover:text-[#3b1230]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  استعادة الافتراضي
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="groom-ar" className="mb-1.5 block text-sm font-bold">
                    اسم العريس (عربي) *
                  </label>
                  <input
                    id="groom-ar"
                    type="text"
                    value={draft.groomAr}
                    onChange={(e) => updateDraft('groomAr', e.target.value)}
                    className="w-full rounded-xl border border-[#c99a5c]/40 px-4 py-2.5 text-sm outline-none focus:border-[#3b1230]"
                  />
                </div>
                <div>
                  <label htmlFor="bride-ar" className="mb-1.5 block text-sm font-bold">
                    اسم العروسة (عربي) *
                  </label>
                  <input
                    id="bride-ar"
                    type="text"
                    value={draft.brideAr}
                    onChange={(e) => updateDraft('brideAr', e.target.value)}
                    className="w-full rounded-xl border border-[#c99a5c]/40 px-4 py-2.5 text-sm outline-none focus:border-[#3b1230]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="studio-slug" className="mb-1.5 block text-sm font-bold">
                  الرابط المختصر للدعوة (بالإنجليزية) *
                </label>
                <div className="flex items-center overflow-hidden rounded-xl border border-[#c99a5c]/40 focus-within:border-[#3b1230]" dir="ltr">
                  <span className="bg-[#f5ead9] px-3 py-2.5 text-xs font-bold text-[#7a6470]">
                    {window.location.origin}/
                  </span>
                  <input
                    id="studio-slug"
                    type="text"
                    value={draft.slug}
                    onChange={(e) =>
                      updateDraft(
                        'slug',
                        e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                      )
                    }
                    placeholder="ahmed-sara"
                    className="w-full px-3 py-2.5 text-sm outline-none"
                  />
                </div>
                <div className="mt-1.5 text-xs font-semibold">
                  {slugStatus === 'checking' && <span className="text-[#7a6470]">جاري التحقق من توفر الرابط...</span>}
                  {slugStatus === 'available' && <span className="text-emerald-700">هذا الرابط متاح للحجز</span>}
                  {slugStatus === 'taken' && <span className="text-red-600">هذا الرابط محجوز بالفعل، اختر اسماً آخر</span>}
                  {slugStatus === 'invalid' && (
                    <span className="text-amber-700">استخدم حروفاً إنجليزية صغيرة أو أرقاماً أو (-) على الأقل 3 خانات</span>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="date-iso" className="mb-1.5 block text-sm font-bold">
                    تاريخ ووقت الفرح *
                  </label>
                  <input
                    id="date-iso"
                    type="datetime-local"
                    value={draft.dateISO}
                    onChange={(e) => {
                      updateDraft('dateISO', e.target.value);
                      updateDraft('timeDisplayAr', formatArabicDateTime(e.target.value));
                      updateDraft('timeDisplayEn', formatEnglishDateTime(e.target.value));
                    }}
                    dir="ltr"
                    className="w-full rounded-xl border border-[#c99a5c]/40 px-4 py-2.5 text-sm outline-none focus:border-[#3b1230]"
                  />
                </div>
                <div>
                  <label htmlFor="city-ar" className="mb-1.5 block text-sm font-bold">
                    المدينة / المحافظة
                  </label>
                  <input
                    id="city-ar"
                    type="text"
                    value={draft.cityAr}
                    onChange={(e) => updateDraft('cityAr', e.target.value)}
                    className="w-full rounded-xl border border-[#c99a5c]/40 px-4 py-2.5 text-sm outline-none focus:border-[#3b1230]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="venue-ar" className="mb-1.5 block text-sm font-bold">
                  اسم القاعة / المكان *
                </label>
                <input
                  id="venue-ar"
                  type="text"
                  value={draft.venueAr}
                  onChange={(e) => updateDraft('venueAr', e.target.value)}
                  className="w-full rounded-xl border border-[#c99a5c]/40 px-4 py-2.5 text-sm outline-none focus:border-[#3b1230]"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowOptionalDetails((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b0526b] underline cursor-pointer"
              >
                <span>
                  {showOptionalDetails
                    ? 'إخفاء التفاصيل الإضافية'
                    : 'إضافة رابط خرائط القاعة وعقد القران والرسالة الترحيبية'}
                </span>
                {showOptionalDetails ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {showOptionalDetails && (
                <div className="space-y-4 rounded-2xl border border-[#c99a5c]/25 bg-[#fbf6ee] p-4">
                  <div>
                    <label htmlFor="maps-url" className="mb-1 block text-xs font-bold">
                      رابط خرائط جوجل للقاعة
                    </label>
                    <input
                      id="maps-url"
                      type="url"
                      dir="ltr"
                      value={draft.mapsUrl}
                      onChange={(e) => updateDraft('mapsUrl', e.target.value)}
                      placeholder="https://maps.google.com/?q=..."
                      className="w-full rounded-xl border border-[#c99a5c]/40 bg-white px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="aqed-venue" className="mb-1 block text-xs font-bold">
                        مكان عقد القران (اختياري)
                      </label>
                      <input
                        id="aqed-venue"
                        type="text"
                        value={draft.aqedVenueAr}
                        onChange={(e) => updateDraft('aqedVenueAr', e.target.value)}
                        placeholder="مسجد الشرطة..."
                        className="w-full rounded-xl border border-[#c99a5c]/40 bg-white px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="aqed-maps" className="mb-1 block text-xs font-bold">
                        رابط خريطة عقد القران (اختياري)
                      </label>
                      <input
                        id="aqed-maps"
                        type="url"
                        dir="ltr"
                        value={draft.aqedMapsUrl}
                        onChange={(e) => updateDraft('aqedMapsUrl', e.target.value)}
                        placeholder="https://maps.google.com/..."
                        className="w-full rounded-xl border border-[#c99a5c]/40 bg-white px-3 py-2 text-sm outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="welcome-ar" className="mb-1 block text-xs font-bold">
                      رسالة الترحيب بالضيوف
                    </label>
                    <textarea
                      id="welcome-ar"
                      rows={2}
                      value={draft.welcomeAr}
                      onChange={(e) => updateDraft('welcomeAr', e.target.value)}
                      className="w-full rounded-xl border border-[#c99a5c]/40 bg-white px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#3b1230]">2 · التصميم والخط</h2>
                <button
                  type="button"
                  onClick={() => setMobilePreviewOpen(true)}
                  className="lg:hidden inline-flex min-h-[38px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[#c99a5c]/40 bg-[#fbf6ee] px-3 py-1 text-[11px] font-bold text-[#3b1230]"
                >
                  <Smartphone className="h-3.5 w-3.5 text-[#b0526b]" />
                  <span>تكبير المعاينة</span>
                </button>
              </div>

              {/* Mobile-First Complete Instant Phone Preview (full-width card on phone, no fake bezel) */}
              <div className="lg:hidden">{mobileCardPreview}</div>

              {/* 1. Compact Color Swatches */}
              <div>
                <p className="mb-2 text-xs font-extrabold text-[#3b1230]">اختر ألوان الثيم</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {THEME_LIST.map((t) => {
                    const selected = draft.theme === t.id && !draft.customColors;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-label={t.nameAr}
                        onClick={() => {
                          updateDraft('theme', t.id);
                          updateDraft('frameStyle', t.id);
                          updateDraft('customColors', null);
                          setShowCustomColors(false);
                        }}
                        className={`flex min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-center transition ${
                          selected
                            ? 'border-[#3b1230] bg-[#f5ead9]/60 ring-2 ring-[#3b1230]/20'
                            : 'border-[#c99a5c]/30 bg-white hover:border-[#3b1230]/50'
                        }`}
                      >
                        <div className="flex items-center">
                          <span
                            className="h-5 w-5 rounded-full border border-black/15 shadow-xs"
                            style={{ backgroundColor: t.bg }}
                          />
                          <span
                            className="-ms-1.5 h-5 w-5 rounded-full border border-black/15 shadow-xs"
                            style={{ backgroundColor: t.accent }}
                          />
                        </div>
                        <span className="whitespace-nowrap text-[11px] font-extrabold text-[#3b1230]">
                          {t.shortNameAr}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Accessible Custom Color Pill Toggle + Reset */}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomColors((v) => !v)}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                      showCustomColors
                        ? 'border-[#3b1230] bg-[#3b1230] text-white'
                        : 'border-[#c99a5c]/40 bg-white text-[#3b1230] hover:bg-[#fbf6ee]'
                    }`}
                  >
                    <Palette className="h-4 w-4" />
                    <span>{showCustomColors ? 'إغلاق تخصيص الألوان' : 'تعديل الألوان يدوياً'}</span>
                  </button>

                  {draft.customColors && (
                    <button
                      type="button"
                      onClick={() => {
                        updateDraft('customColors', null);
                        setShowCustomColors(false);
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#b0526b]/35 bg-[#fdf3f6] px-3.5 py-1.5 text-xs font-bold text-[#b0526b] hover:bg-[#fbe6ec]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>إرجاع ألوان الثيم</span>
                    </button>
                  )}
                </div>

                {showCustomColors && (
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 rounded-2xl border border-[#c99a5c]/25 bg-[#fbf6ee] p-3.5 sm:grid-cols-4">
                    {(
                      [
                        { key: 'bg', label: 'لون الخلفية' },
                        { key: 'surface', label: 'لون الكروت' },
                        { key: 'text', label: 'لون النص' },
                        { key: 'accent', label: 'اللون المميز' },
                      ] as const
                    ).map((c) => (
                      <label key={c.key} className="flex flex-col gap-1 text-[11px] font-bold">
                        {c.label}
                        <input
                          type="color"
                          value={
                            (draft.customColors && draft.customColors[c.key]) || activeTheme[c.key]
                          }
                          onChange={(e) =>
                            updateDraft('customColors', {
                              ...(draft.customColors || {}),
                              [c.key]: e.target.value,
                            })
                          }
                          className="h-9 w-full cursor-pointer rounded-lg border border-[#c99a5c]/30 bg-white p-0.5"
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Ornament & Frame Selector with Real SVG Mini-Icons */}
              <div>
                <p className="mb-2 text-xs font-extrabold text-[#3b1230]">شكل الزخرفة والإطار</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {FRAME_OPTIONS.map((fr) => {
                    const selected = draft.frameStyle === fr.id;
                    return (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => updateDraft('frameStyle', fr.id as ThemeId)}
                        className={`flex min-h-[46px] items-center gap-2 rounded-xl border px-3 py-2 text-right transition ${
                          selected
                            ? 'border-[#3b1230] bg-[#3b1230] text-white shadow-xs'
                            : 'border-[#c99a5c]/30 bg-white text-[#3b1230] hover:border-[#3b1230]/50'
                        }`}
                      >
                        <span
                          className="shrink-0"
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{
                            __html: getFrameIconSvg(fr.kind, selected ? '#FFFFFF' : '#3b1230'),
                          }}
                        />
                        <span className="truncate text-xs font-bold">{fr.labelAr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Balanced Font Cards */}
              <div>
                <p className="mb-2 text-xs font-extrabold text-[#3b1230]">خط أسماء العرسان</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(Object.keys(NAME_FONT_MAP) as NameFont[]).map((fontKey) => {
                    const f = NAME_FONT_MAP[fontKey];
                    const selected = draft.nameFont === fontKey;
                    return (
                      <button
                        key={fontKey}
                        type="button"
                        onClick={() => updateDraft('nameFont', fontKey)}
                        className={`flex min-h-[64px] flex-col items-center justify-center rounded-xl border px-2.5 py-2 text-center transition ${
                          selected
                            ? 'border-[#3b1230] bg-[#f5ead9] font-bold'
                            : 'border-[#c99a5c]/30 bg-white hover:border-[#3b1230]/45'
                        }`}
                      >
                        <div
                          className={fontKey === 'ruqaa' ? 'text-xl leading-snug' : 'text-base leading-snug'}
                          style={{ fontFamily: f.cssAr }}
                        >
                          {draft.groomAr} و {draft.brideAr}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#7a6470]">{f.labelAr}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Motion Particles */}
              <div>
                <p className="mb-2 text-xs font-extrabold text-[#3b1230]">التأثير الحركي عند فتح الدعوة</p>
                <div className="flex flex-wrap gap-1.5">
                  {PARTICLES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => updateDraft('particleEffect', p.id)}
                      className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        draft.particleEffect === p.id
                          ? 'bg-[#b0526b] text-white'
                          : 'border border-[#c99a5c]/30 bg-white text-[#3b1230] hover:border-[#b0526b]/50'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-[#3b1230]">3 · الموسيقى وألبوم الصور</h2>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">الصوت المصاحب للدعوة</p>
                  {audioState.playing && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      جاري التشغيل الآن
                    </span>
                  )}
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {AUDIO_TRACKS.map((track) => {
                    const selected = draft.audioMode === 'preset' && draft.audioTrack === track.id;
                    const isPlayingThis =
                      audioState.playing && audioState.mode === 'preset' && audioState.track === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => handlePreviewTrack(track.id)}
                        className={`flex min-h-[54px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-right transition cursor-pointer ${
                          selected
                            ? 'border-[#3b1230] bg-[#f5ead9] shadow-sm'
                            : 'border-[#c99a5c]/30 bg-white hover:bg-[#fbf6ee]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Music className="h-4 w-4 shrink-0 text-[#b0526b]" />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#3b1230]">{track.labelAr}</div>
                            <div className="text-[11px] text-[#7a6470]">{track.descAr}</div>
                          </div>
                        </div>
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                            isPlayingThis
                              ? 'bg-[#3b1230] text-white'
                              : 'bg-[#fbf6ee] text-[#3b1230] border border-[#c99a5c]/30'
                          }`}
                        >
                          {isPlayingThis ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      updateDraft('audioMode', 'none');
                      weddingAudio.stop();
                    }}
                    className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                      draft.audioMode === 'none'
                        ? 'border-[#3b1230] bg-[#f5ead9] text-[#3b1230]'
                        : 'border-[#c99a5c]/30 bg-white text-[#7a6470] hover:bg-[#fbf6ee]'
                    }`}
                  >
                    <VolumeX className="h-4 w-4" />
                    بدون صوت (فتح الدعوة صامتة)
                  </button>
                </div>

                <div className="rounded-2xl border border-dashed border-[#c99a5c]/50 bg-[#fbf6ee] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#3b1230]">
                        أو ارفع أغنية خاصة بكم (MP3 / OGG — حتى 8 ميجا)
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7a6470]">
                        يمكنكم سماعها فوراً قبل الحجز
                      </p>
                    </div>
                    <label
                      htmlFor="custom-audio"
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#3b1230]/25 bg-white px-4 py-2 text-xs font-bold text-[#3b1230] transition hover:bg-[#f5ead9]"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#b0526b]" />
                      <span>{customAudioFile ? 'تغيير الملف' : 'اختر ملف صوتي'}</span>
                      <input
                        id="custom-audio"
                        type="file"
                        accept="audio/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            setCustomAudioFile(f);
                            updateDraft('audioMode', 'custom');
                            weddingAudio.previewCustomFile(f);
                          }
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  {customAudioFile && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c99a5c]/30 bg-white px-3 py-2">
                      <span className="truncate text-xs font-bold text-emerald-700">
                        تم اختيار: {customAudioFile.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => weddingAudio.toggleCustomFile(customAudioFile)}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full bg-[#3b1230] px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                      >
                        {audioState.playing && audioState.mode === 'custom' ? (
                          <>
                            <Pause className="h-3 w-3" />
                            إيقاف
                          </>
                        ) : (
                          <>
                            <Play className="h-3 w-3" />
                            تشغيل المعاينة
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-bold">
                    ألبوم صور العرسان ({draft.photos.length} / 8)
                  </p>
                  {compressingPhotos && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#b0526b]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      جاري ضغط الصور...
                    </span>
                  )}
                </div>

                <label
                  htmlFor="studio-photos"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#c99a5c]/50 bg-[#fbf6ee] p-6 text-center transition hover:border-[#3b1230]"
                >
                  <ImagePlus className="h-7 w-7 text-[#b0526b]" />
                  <span className="mt-2 text-sm font-bold text-[#3b1230]">
                    اضغط لاختيار حتى 8 صور
                  </span>
                  <span className="mt-1 text-xs text-[#7a6470]">
                    تُضغط تلقائياً في المتصفح لتحميل فائق السرعة
                  </span>
                  <input
                    id="studio-photos"
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={draft.photos.length >= 8}
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                {draft.photos.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {draft.photos.map((src, idx) => (
                      <div
                        key={idx}
                        className="group relative overflow-hidden rounded-xl border border-[#c99a5c]/30"
                      >
                        <img
                          src={src}
                          alt={`صورة ${idx + 1}`}
                          className="h-28 w-full object-cover"
                        />
                        <button
                          type="button"
                          aria-label={`حذف صورة ${idx + 1}`}
                          onClick={() =>
                            updateDraft(
                              'photos',
                              draft.photos.filter((_, i) => i !== idx)
                            )
                          }
                          className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-[#3b1230]">4 · برنامج اليوم والإرشادات</h2>

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-sm font-bold">برنامج ومواعيد اليوم</p>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft('schedule', [...draft.schedule, { time: '10:00 م', titleAr: '' }])
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-[#f5ead9] px-3 py-1.5 text-xs font-bold text-[#3b1230]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    إضافة فقرة
                  </button>
                </div>
                <div className="space-y-2.5">
                  {draft.schedule.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-2 rounded-2xl border border-[#c99a5c]/25 bg-[#fbf6ee]/60 p-2.5 sm:flex-row sm:items-center sm:border-0 sm:bg-transparent sm:p-0"
                    >
                      <div className="flex items-center justify-between gap-2 sm:justify-start">
                        <input
                          type="text"
                          aria-label={`وقت الفقرة ${idx + 1}`}
                          value={item.time}
                          onChange={(e) => {
                            const next = [...draft.schedule];
                            next[idx] = { ...next[idx], time: e.target.value };
                            updateDraft('schedule', next);
                          }}
                          placeholder="08:00 م"
                          className="w-24 shrink-0 rounded-xl border border-[#c99a5c]/40 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-[#3b1230]"
                        />
                        <div className="flex items-center gap-1 sm:hidden">
                          <button
                            type="button"
                            disabled={idx === 0}
                            aria-label={`تحريك الفقرة ${idx + 1} لأعلى`}
                            onClick={() => moveScheduleItem(idx, -1)}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c99a5c]/30 bg-white text-[#3b1230] disabled:opacity-35"
                          >
                            <ChevronUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === draft.schedule.length - 1}
                            aria-label={`تحريك الفقرة ${idx + 1} لأسفل`}
                            onClick={() => moveScheduleItem(idx, 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c99a5c]/30 bg-white text-[#3b1230] disabled:opacity-35"
                          >
                            <ChevronDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`حذف الفقرة ${idx + 1}`}
                            onClick={() =>
                              updateDraft(
                                'schedule',
                                draft.schedule.filter((_, i) => i !== idx)
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        aria-label={`عنوان الفقرة ${idx + 1}`}
                        value={item.titleAr}
                        onChange={(e) => {
                          const next = [...draft.schedule];
                          next[idx] = { ...next[idx], titleAr: e.target.value };
                          updateDraft('schedule', next);
                        }}
                        placeholder="عنوان الفقرة (مثال: الزفة)"
                        className="w-full min-w-0 flex-1 rounded-xl border border-[#c99a5c]/40 bg-white px-3 py-2 text-sm outline-none focus:border-[#3b1230]"
                      />
                      <div className="hidden sm:flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          aria-label={`تحريك الفقرة ${idx + 1} لأعلى`}
                          onClick={() => moveScheduleItem(idx, -1)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c99a5c]/30 text-[#3b1230] hover:bg-[#fbf6ee] disabled:opacity-35"
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.schedule.length - 1}
                          aria-label={`تحريك الفقرة ${idx + 1} لأسفل`}
                          onClick={() => moveScheduleItem(idx, 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c99a5c]/30 text-[#3b1230] hover:bg-[#fbf6ee] disabled:opacity-35"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`حذف الفقرة ${idx + 1}`}
                          onClick={() =>
                            updateDraft(
                              'schedule',
                              draft.schedule.filter((_, i) => i !== idx)
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-sm font-bold">إرشادات الحفل</p>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft('guidelines', [...draft.guidelines, { textAr: '' }])
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-[#f5ead9] px-3 py-1.5 text-xs font-bold text-[#3b1230]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    إضافة إرشاد
                  </button>
                </div>
                <div className="space-y-2.5">
                  {draft.guidelines.map((g, idx) => (
                    <div key={idx} className="flex items-center gap-2 min-w-0">
                      <input
                        type="text"
                        aria-label={`إرشاد ${idx + 1}`}
                        value={g.textAr}
                        onChange={(e) => {
                          const next = [...draft.guidelines];
                          next[idx] = { ...next[idx], textAr: e.target.value };
                          updateDraft('guidelines', next);
                        }}
                        placeholder="اكتب إرشاداً للضيوف..."
                        className="min-w-0 flex-1 rounded-xl border border-[#c99a5c]/40 px-3 py-2 text-sm outline-none focus:border-[#3b1230]"
                      />
                      <button
                        type="button"
                        aria-label={`حذف إرشاد ${idx + 1}`}
                        onClick={() =>
                          updateDraft(
                            'guidelines',
                            draft.guidelines.filter((_, i) => i !== idx)
                          )
                        }
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Quick suggestion chips for brides */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {QUICK_GUIDELINES.filter(
                    (q) => !draft.guidelines.some((g) => g.textAr.trim() === q)
                  ).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => updateDraft('guidelines', [...draft.guidelines, { textAr: q }])}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#c99a5c]/35 bg-[#fbf6ee] px-3 py-1 text-[11px] font-bold text-[#3b1230] transition hover:border-[#b0526b]"
                    >
                      <Plus className="h-3 w-3 text-[#b0526b]" />
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold text-[#3b1230]">5 · المعاينة والحجز</h2>
                <button
                  type="button"
                  onClick={openFullPreview}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#3b1230]/25 bg-white px-3.5 py-1.5 text-xs font-bold text-[#3b1230] hover:bg-[#f5ead9] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5 text-[#b0526b]" />
                  <span>تكبير المعاينة</span>
                </button>
              </div>

              {reservationResult ? (
                <div className="space-y-4 rounded-2xl border-2 border-emerald-500/40 bg-emerald-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                  <h3 className="text-lg font-extrabold text-emerald-900">
                    تم حجز رابط دعوتكم بنجاح!
                  </h3>
                  <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-emerald-800">
                    <span>الرابط الخاص بكم:</span>
                    <strong dir="ltr">
                      {window.location.origin}/{reservationResult.slug}
                    </strong>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          `${window.location.origin}/${reservationResult.slug}`,
                          'link'
                        )
                      }
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-emerald-600/30 bg-white px-3 py-1 text-xs font-bold text-emerald-800"
                    >
                      {copiedField === 'link' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedField === 'link' ? 'تم النسخ' : 'نسخ الرابط'}
                    </button>
                  </div>

                  <div className="rounded-xl border border-[#c99a5c]/40 bg-white p-4 text-sm text-[#2c1a24]">
                    <p className="font-bold text-[#3b1230]">خطوة التفعيل عبر واتساب</p>
                    <p className="mt-1 text-xs text-[#7a6470]">
                      أرسلوا لنا رسالة بتفاصيل الدعوة على واتساب لتفعيل الرابط فوراً والرد على أي استفسار.
                    </p>
                    <a
                      href={`https://wa.me/${publicConfig.whatsappNumber || ''}?text=${encodeURIComponent(
                        `مرحباً فرحتي، قمت بتصميم وحجز دعوة (${draft.groomAr} و ${draft.brideAr}) على الرابط: ${window.location.origin}/${reservationResult.slug}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-full bg-emerald-600 px-6 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                    >
                      أرسل تفاصيل الدعوة على واتساب
                    </a>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link
                      to={`/${reservationResult.slug}/dashboard`}
                      className="rounded-full bg-[#3b1230] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      افتح لوحة العرسان
                    </Link>
                    <Link
                      to="/demo?preview=1"
                      className="rounded-full border border-[#3b1230]/30 bg-white px-5 py-2.5 text-xs font-bold text-[#3b1230]"
                    >
                      معاينة التصميم
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitReservation} className="space-y-5">
                  {/* Natural Live Card Preview on Mobile */}
                  <div className="lg:hidden">{mobileCardPreview}</div>

                  <div>
                    <label htmlFor="wa-contact" className="mb-1.5 block text-sm font-bold">
                      رقم الواتساب للتواصل والتفعيل *
                    </label>
                    <input
                      id="wa-contact"
                      type="tel"
                      dir="ltr"
                      required
                      value={draft.whatsappContact}
                      onChange={(e) => updateDraft('whatsappContact', e.target.value)}
                      placeholder="010xxxxxxxx"
                      className="w-full rounded-xl border border-[#c99a5c]/40 px-4 py-2.5 text-sm outline-none focus:border-[#3b1230]"
                    />
                  </div>

                  <div>
                    <label htmlFor="dash-pass" className="mb-1.5 block text-sm font-bold">
                      كلمة مرور لوحة العرسان (6 أحرف على الأقل) *
                    </label>
                    <div className="relative">
                      <input
                        id="dash-pass"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={dashboardPassword}
                        onChange={(e) => setDashboardPassword(e.target.value)}
                        placeholder="6 أحرف على الأقل لمتابعة الردود"
                        className="w-full rounded-xl border border-[#c99a5c]/40 px-4 py-2.5 pl-11 text-sm outline-none focus:border-[#3b1230]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7a6470]"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-bold text-red-700"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#3b1230] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-[#571c46] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        جاري حفظ الدعوة ورفع الملفات...
                      </>
                    ) : (
                      <>أنشئ دعوتي واحجز اللينك</>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Step Navigation Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-[#c99a5c]/20 pt-5">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#c99a5c]/40 px-5 py-2 text-xs font-bold text-[#3b1230] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
              السابق
            </button>
            {step < 5 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(5, s + 1))}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#3b1230] px-6 py-2 text-xs font-bold text-white"
              >
                التالي
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
          </div>
        </main>

        {/* Desktop Live Window Preview */}
        <aside className="hidden lg:flex lg:sticky lg:top-28 lg:self-start justify-center">
          {phonePreview}
        </aside>
      </div>

      {/* Mobile Floating Live Preview Button (Thumb Zone) */}
      <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 lg:hidden pointer-events-none">
        <button
          type="button"
          onClick={() => setMobilePreviewOpen(true)}
          className="pointer-events-auto inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#3b1230] px-6 py-3 text-sm font-extrabold text-white shadow-xl border border-[#c99a5c]/50"
        >
          <Smartphone className="h-4 w-4 text-[#e7c48a]" />
          <span>شاهد المعاينة المباشرة</span>
        </button>
      </div>

      {/* Mobile Live Phone Preview Modal */}
      {mobilePreviewOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="المعاينة المباشرة للدعوة"
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 p-4 overflow-y-auto"
            onClick={() => setMobilePreviewOpen(false)}
          >
            <button
              type="button"
              aria-label="إغلاق المعاينة"
              onClick={() => setMobilePreviewOpen(false)}
              className="mb-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-extrabold text-[#3b1230] shadow-lg"
            >
              <X className="h-4 w-4" />
              <span>إغلاق والعودة للتعديل</span>
            </button>
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[360px]">
              {mobileCardPreview}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
