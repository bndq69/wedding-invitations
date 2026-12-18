import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Music,
  Palette,
  Plus,
  Save,
  Trash2,
  VolumeX,
} from 'lucide-react';
import {
  deleteEventPhoto,
  reorderEventPhotos,
  updateCoupleEvent,
  uploadEventMedia,
} from '../../services/api';
import { formatArabicDateTime, formatEnglishDateTime } from '../../services/studioDraft';
import { NAME_FONT_MAP, THEME_LIST } from '../../themes/themes';
import type {
  EventStatus,
  NameFont,
  ParticleEffect,
  ThemeId,
  WeddingEvent,
  WeddingPhoto,
} from '../../types/wedding';
import { compressImageFile, dataUrlToBlob } from '../../utils/imageCompress';
import { AUDIO_TRACKS } from '../../utils/weddingAudio';

const PARTICLES: Array<{ id: ParticleEffect; labelAr: string; labelEn: string }> = [
  { id: 'petals', labelAr: 'بتلات ورد', labelEn: 'Rose Petals' },
  { id: 'hearts', labelAr: 'قلوب طايرة', labelEn: 'Floating Hearts' },
  { id: 'sparkles', labelAr: 'لمعة ذهبية', labelEn: 'Gold Sparkles' },
  { id: 'bubbles', labelAr: 'فقاعات ناعمة', labelEn: 'Soft Bubbles' },
  { id: 'none', labelAr: 'بدون تأثير', labelEn: 'None' },
];

export const CoupleEditSection: React.FC<{
  wedding: WeddingEvent;
  photos: WeddingPhoto[];
  token: string | null;
  isDemo: boolean;
  lang: 'ar' | 'en';
  onWeddingUpdated: (next: WeddingEvent) => void;
  onPhotosUpdated: (next: WeddingPhoto[]) => void;
}> = ({
  wedding,
  photos,
  token,
  isDemo,
  lang,
  onWeddingUpdated,
  onPhotosUpdated,
}) => {
  const isAr = lang === 'ar';
  const [form, setForm] = useState<WeddingEvent>(() => structuredClone(wedding));
  const [showCustomColors, setShowCustomColors] = useState(Boolean(wedding.customColors));
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage('');
    setErrorMessage('');

    try {
      if (isDemo || !token) {
        onWeddingUpdated(form);
        setSaveMessage(
          isAr
            ? 'تم حفظ التعديلات في المعاينة بنجاح.'
            : 'Changes saved in preview.'
        );
      } else {
        const updated = await updateCoupleEvent(
          wedding.slug,
          {
            status: form.status,
            theme: form.theme,
            customColors: form.customColors ?? null,
            nameFont: form.nameFont,
            frameStyle: form.frameStyle,
            particleEffect: form.particleEffect,
            audioMode: form.audioMode,
            audioTrack: form.audioTrack,
            defaultLang: form.defaultLang,
            couple: form.couple,
            event: form.event,
            schedule: form.schedule || [],
            guidelines: form.guidelines || [],
            features: form.features || { rsvp: true, wishes: true, guestLinks: true },
          },
          token
        );
        onWeddingUpdated(updated);
        setForm(structuredClone(updated));
        setSaveMessage(
          isAr
            ? 'تم حفظ التعديلات وتحديث صفحة الدعوة بنجاح.'
            : 'Wedding details updated successfully.'
        );
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر حفظ التعديلات، حاول مرة أخرى.'
            : 'Failed to save changes.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = Math.max(0, 8 - photos.length);
    if (remaining === 0) {
      setErrorMessage(isAr ? 'الحد الأقصى للصور هو 8 صور.' : 'Maximum 8 photos allowed.');
      return;
    }

    setUploadingPhoto(true);
    setErrorMessage('');
    try {
      let nextPhotos = [...photos];
      for (const file of files.slice(0, remaining)) {
        const dataUrl = await compressImageFile(file, 1200, 0.76);
        const order = nextPhotos.length;
        if (isDemo || !token) {
          nextPhotos.push({ id: `demo-p-${Date.now()}-${order}`, dataUrl, order });
        } else {
          const blob = await dataUrlToBlob(dataUrl);
          const uploaded = await uploadEventMedia(wedding.slug, blob, 'photo', order, token);
          nextPhotos.push({
            id: uploaded.id || `p-${Date.now()}`,
            dataUrl: uploaded.url,
            order,
          });
        }
      }
      onPhotosUpdated(nextPhotos);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : isAr ? 'تعذر رفع الصور.' : 'Failed to upload photos.'
      );
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    setErrorMessage('');
    try {
      if (!isDemo && token) {
        await deleteEventPhoto(wedding.slug, photoId, token);
      }
      const remaining = photos
        .filter((p) => p.id !== photoId)
        .map((p, idx) => ({ ...p, order: idx }));
      onPhotosUpdated(remaining);
      if (!isDemo && token && remaining.length > 0) {
        await reorderEventPhotos(
          wedding.slug,
          remaining.map((p) => ({ id: p.id, order: p.order })),
          token
        );
      }
    } catch {
      setErrorMessage(isAr ? 'تعذر حذف الصورة.' : 'Failed to delete photo.');
    }
  };

  const handleMovePhoto = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reordered = copy.map((p, idx) => ({ ...p, order: idx }));
    onPhotosUpdated(reordered);
    if (!isDemo && token) {
      await reorderEventPhotos(
        wedding.slug,
        reordered.map((p) => ({ id: p.id, order: p.order })),
        token
      );
    }
  };

  const handleCustomAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    setErrorMessage('');
    try {
      if (isDemo || !token) {
        setForm((prev) => ({ ...prev, audioMode: 'preset', audioTrack: 'zaffah' }));
        setSaveMessage(
          isAr
            ? 'في الوضع التجريبي تُستخدم المقاطع الجاهزة؛ في دعواتكم الحقيقية يُرفع الملف مباشرة.'
            : 'Demo mode uses preset audio; live weddings upload your MP3 directly.'
        );
      } else {
        const res = await uploadEventMedia(wedding.slug, file, 'audio', 0, token);
        setForm((prev) => ({
          ...prev,
          audioMode: 'custom',
          audioTrack: res.audioTrack || prev.audioTrack,
        }));
        setSaveMessage(isAr ? 'تم رفع الأغنية الخاصة بنجاح.' : 'Custom audio uploaded.');
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : isAr ? 'تعذر رفع ملف الصوت.' : 'Audio upload failed.'
      );
    } finally {
      setUploadingAudio(false);
      e.target.value = '';
    }
  };

  const schedule = form.schedule || [];
  const guidelines = form.guidelines || [];
  const features = form.features || { rsvp: true, wishes: true, guestLinks: true };

  return (
    <div className="space-y-6">
      {/* Album Photos Manager (Instant R2 Sync) */}
      <section className="rounded-2xl bg-[#2d0f25] border border-white/10 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-base text-[#e7c48a]">
              {isAr ? `ألبوم الصور (${photos.length} / 8)` : `Photo Album (${photos.length} / 8)`}
            </h2>
            <p className="text-xs text-white/65 mt-0.5">
              {isAr
                ? 'أضف، رتب، أو احذف صور الفرح — تُضغط تلقائياً قبل الحفظ.'
                : 'Add, reorder, or remove photos — automatically compressed before upload.'}
            </p>
          </div>

          <label className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] text-[#2c1a24] text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer hover:brightness-105">
            {uploadingPhoto ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ImagePlus className="w-4 h-4" />
            )}
            <span>{isAr ? 'إضافة صور' : 'Add Photos'}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={photos.length >= 8 || uploadingPhoto}
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
        </div>

        {photos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/20 p-6 text-center text-xs text-white/60">
            {isAr ? 'لا توجد صور مرفوعة بعد.' : 'No photos uploaded yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {photos.map((p, idx) => (
              <div
                key={p.id}
                className="relative aspect-[4/5] rounded-xl overflow-hidden border border-white/15 bg-black/25"
              >
                <img
                  src={p.dataUrl}
                  alt={`Photo ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1 rounded-lg bg-black/75 px-2 py-1">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      aria-label={isAr ? 'تقديم الصورة' : 'Move up'}
                      onClick={() => handleMovePhoto(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={isAr ? 'تأخير الصورة' : 'Move down'}
                      onClick={() => handleMovePhoto(idx, 1)}
                      disabled={idx === photos.length - 1}
                      className="p-1 text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label={isAr ? 'حذف الصورة' : 'Delete photo'}
                    onClick={() => handleDeletePhoto(p.id)}
                    className="p-1 text-rose-300 hover:text-rose-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Full Wedding Details, Design, Audio & Day Details Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Names & Core Details */}
        <section className="rounded-2xl bg-[#2d0f25] border border-white/10 p-5 space-y-4">
          <h2 className="font-bold text-base text-[#e7c48a]">
            {isAr ? 'بيانات العرسان والموعد والقاعة' : 'Couple, Date & Venue Details'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="edit-groom-ar" className="block text-xs text-white/80 mb-1">
                {isAr ? 'اسم العريس (عربي)' : 'Groom Name (AR)'}
              </label>
              <input
                id="edit-groom-ar"
                type="text"
                required
                value={form.couple.groomAr}
                onChange={(e) =>
                  setForm({ ...form, couple: { ...form.couple, groomAr: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="edit-bride-ar" className="block text-xs text-white/80 mb-1">
                {isAr ? 'اسم العروسة (عربي)' : 'Bride Name (AR)'}
              </label>
              <input
                id="edit-bride-ar"
                type="text"
                required
                value={form.couple.brideAr}
                onChange={(e) =>
                  setForm({ ...form, couple: { ...form.couple, brideAr: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="edit-groom-en" className="block text-xs text-white/80 mb-1">
                Groom Name (EN)
              </label>
              <input
                id="edit-groom-en"
                type="text"
                dir="ltr"
                value={form.couple.groomEn}
                onChange={(e) =>
                  setForm({ ...form, couple: { ...form.couple, groomEn: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="edit-bride-en" className="block text-xs text-white/80 mb-1">
                Bride Name (EN)
              </label>
              <input
                id="edit-bride-en"
                type="text"
                dir="ltr"
                value={form.couple.brideEn}
                onChange={(e) =>
                  setForm({ ...form, couple: { ...form.couple, brideEn: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="edit-date-iso" className="block text-xs text-white/80 mb-1">
                {isAr ? 'تاريخ ووقت الفرح' : 'Wedding Date & Time'}
              </label>
              <input
                id="edit-date-iso"
                type="datetime-local"
                dir="ltr"
                required
                value={form.event.dateISO.slice(0, 16)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    event: {
                      ...form.event,
                      dateISO: e.target.value,
                      timeDisplayAr: formatArabicDateTime(e.target.value),
                      timeDisplayEn: formatEnglishDateTime(e.target.value),
                    },
                  })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="edit-status" className="block text-xs text-white/80 mb-1">
                {isAr ? 'حالة الدعوة' : 'Invitation Status'}
              </label>
              {form.status === 'pending' ? (
                <div className="rounded-xl bg-amber-500/15 border border-amber-400/35 px-3.5 py-2.5 text-xs text-amber-200">
                  {isAr ? 'قيد المراجعة والتفعيل من الإدارة' : 'Pending Admin Activation'}
                </div>
              ) : (
                <select
                  id="edit-status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as EventStatus })}
                  className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="active">{isAr ? 'نشطة (مفتوحة للردود)' : 'Active (Open)'}</option>
                  <option value="archived">
                    {isAr ? 'مؤرشفة للذكرى (إغلاق الـ RSVP)' : 'Archived (Keepsake Mode)'}
                  </option>
                </select>
              )}
            </div>

            <div>
              <label htmlFor="edit-venue-ar" className="block text-xs text-white/80 mb-1">
                {isAr ? 'اسم القاعة (عربي)' : 'Venue (AR)'}
              </label>
              <input
                id="edit-venue-ar"
                type="text"
                required
                value={form.event.venueAr}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, venueAr: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="edit-city-ar" className="block text-xs text-white/80 mb-1">
                {isAr ? 'المدينة' : 'City'}
              </label>
              <input
                id="edit-city-ar"
                type="text"
                value={form.event.cityAr}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, cityAr: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="edit-maps-url" className="block text-xs text-white/80 mb-1">
                {isAr ? 'رابط خريطة القاعة (Google Maps)' : 'Venue Google Maps URL'}
              </label>
              <input
                id="edit-maps-url"
                type="url"
                dir="ltr"
                value={form.event.mapsUrl}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, mapsUrl: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="edit-aqed-venue" className="block text-xs text-white/80 mb-1">
                {isAr ? 'مكان عقد القران (اختياري)' : 'Aqed Qiran Venue (Optional)'}
              </label>
              <input
                id="edit-aqed-venue"
                type="text"
                value={form.event.aqedVenueAr || ''}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, aqedVenueAr: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="edit-aqed-maps" className="block text-xs text-white/80 mb-1">
                {isAr ? 'رابط خريطة عقد القران (اختياري)' : 'Aqed Qiran Maps URL'}
              </label>
              <input
                id="edit-aqed-maps"
                type="url"
                dir="ltr"
                value={form.event.aqedMapsUrl || ''}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, aqedMapsUrl: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="edit-welcome-ar" className="block text-xs text-white/80 mb-1">
                {isAr ? 'رسالة الترحيب بالضيوف' : 'Welcome Message'}
              </label>
              <textarea
                id="edit-welcome-ar"
                rows={2}
                value={form.event.welcomeAr}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, welcomeAr: e.target.value } })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </section>

        {/* Design & Audio */}
        <section className="rounded-2xl bg-[#2d0f25] border border-white/10 p-5 space-y-5">
          <h2 className="font-bold text-base text-[#e7c48a]">
            {isAr ? 'التصميم والألوان والموسيقى' : 'Theme, Typography & Audio'}
          </h2>

          <div>
            <p className="text-xs text-white/80 mb-2">{isAr ? 'الثيم' : 'Theme'}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {THEME_LIST.map((th) => {
                const selected = form.theme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        theme: th.id as ThemeId,
                        frameStyle: th.id as ThemeId,
                        customColors: null,
                      })
                    }
                    className={`p-3 rounded-xl border text-start flex items-center gap-2.5 cursor-pointer ${
                      selected
                        ? 'border-[#e7c48a] bg-[#e7c48a]/15'
                        : 'border-white/10 bg-black/20 hover:bg-black/35'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-white/30 shrink-0"
                      style={{ backgroundColor: th.accent }}
                    />
                    <span className="text-xs font-bold truncate">
                      {isAr ? th.nameAr : th.nameEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowCustomColors((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#e7c48a] cursor-pointer"
            >
              <Palette className="w-4 h-4" />
              <span>
                {showCustomColors
                  ? isAr
                    ? 'إخفاء تخصيص الألوان'
                    : 'Hide Custom Colors'
                  : isAr
                    ? 'تعديل الألوان يدوياً'
                    : 'Customize Colors'}
              </span>
            </button>
            {showCustomColors && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-black/20 p-3.5">
                {(
                  [
                    { key: 'bg', label: isAr ? 'الخلفية' : 'Background' },
                    { key: 'surface', label: isAr ? 'الكروت' : 'Surface' },
                    { key: 'text', label: isAr ? 'النص' : 'Text' },
                    { key: 'accent', label: isAr ? 'المميز' : 'Accent' },
                  ] as const
                ).map((c) => (
                  <label key={c.key} className="flex flex-col gap-1 text-xs text-white/80">
                    {c.label}
                    <input
                      type="color"
                      value={(form.customColors && form.customColors[c.key]) || '#d4af37'}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          customColors: { ...(form.customColors || {}), [c.key]: e.target.value },
                        })
                      }
                      className="h-9 w-full rounded bg-white p-0.5 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-font" className="block text-xs text-white/80 mb-1.5">
                {isAr ? 'خط الأسماء' : 'Names Font'}
              </label>
              <select
                id="edit-font"
                value={form.nameFont || 'ruqaa'}
                onChange={(e) => setForm({ ...form, nameFont: e.target.value as NameFont })}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              >
                {(Object.keys(NAME_FONT_MAP) as NameFont[]).map((k) => (
                  <option key={k} value={k}>
                    {isAr ? NAME_FONT_MAP[k].labelAr : NAME_FONT_MAP[k].labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-particles" className="block text-xs text-white/80 mb-1.5">
                {isAr ? 'التأثير الحركي' : 'Celebration Effect'}
              </label>
              <select
                id="edit-particles"
                value={form.particleEffect || 'petals'}
                onChange={(e) =>
                  setForm({ ...form, particleEffect: e.target.value as ParticleEffect })
                }
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 text-sm text-white"
              >
                {PARTICLES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isAr ? p.labelAr : p.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs text-white/80">{isAr ? 'موسيقى الدعوة' : 'Invitation Audio'}</p>
            <div className="flex flex-wrap gap-2">
              {AUDIO_TRACKS.map((tr) => {
                const selected = form.audioMode !== 'none' && form.audioMode !== 'custom' && form.audioTrack === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() =>
                      setForm({ ...form, audioMode: 'preset', audioTrack: tr.id })
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                      selected
                        ? 'border-[#e7c48a] bg-[#e7c48a]/15 text-[#e7c48a]'
                        : 'border-white/15 bg-black/20 text-white/80'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>{tr.labelAr}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setForm({ ...form, audioMode: 'none' })}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                  form.audioMode === 'none'
                    ? 'border-[#e7c48a] bg-[#e7c48a]/15 text-[#e7c48a]'
                    : 'border-white/15 bg-black/20 text-white/80'
                }`}
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>{isAr ? 'بدون صوت' : 'Muted'}</span>
              </button>
            </div>

            <label className="mt-2 inline-flex items-center gap-2 rounded-xl border border-dashed border-white/25 bg-black/20 px-4 py-2.5 text-xs font-semibold text-white/85 cursor-pointer hover:border-[#e7c48a]">
              {uploadingAudio ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#e7c48a]" />
              ) : (
                <Music className="w-4 h-4 text-[#e7c48a]" />
              )}
              <span>
                {isAr ? 'أو رفع ملف أغنية خاص (MP3 / OGG)' : 'Or upload custom MP3 / OGG'}
              </span>
              <input
                type="file"
                accept="audio/*"
                disabled={uploadingAudio}
                onChange={handleCustomAudioUpload}
                className="hidden"
              />
            </label>
          </div>
        </section>

        {/* Schedule, Guidelines & Feature Toggles */}
        <section className="rounded-2xl bg-[#2d0f25] border border-white/10 p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-[#e7c48a]">
              {isAr ? 'برنامج اليوم والإرشادات' : 'Schedule & Guidelines'}
            </h2>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  schedule: [...schedule, { time: '10:00 م', titleAr: '' }],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'فقرة جديدة' : 'Add Item'}</span>
            </button>
          </div>

          <div className="space-y-2">
            {schedule.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label={`Schedule time ${idx + 1}`}
                  value={item.time}
                  onChange={(e) => {
                    const next = [...schedule];
                    next[idx] = { ...next[idx], time: e.target.value };
                    setForm({ ...form, schedule: next });
                  }}
                  className="w-24 rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  aria-label={`Schedule title ${idx + 1}`}
                  value={item.titleAr}
                  onChange={(e) => {
                    const next = [...schedule];
                    next[idx] = { ...next[idx], titleAr: e.target.value };
                    setForm({ ...form, schedule: next });
                  }}
                  className="flex-1 rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-sm text-white"
                />
                <button
                  type="button"
                  aria-label={`Remove schedule ${idx + 1}`}
                  onClick={() =>
                    setForm({
                      ...form,
                      schedule: schedule.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-rose-300 hover:bg-rose-500/20 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-white/80">
                {isAr ? 'إرشادات الحفل' : 'Guidelines'}
              </p>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    guidelines: [...guidelines, { textAr: '' }],
                  })
                }
                className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? 'إرشاد جديد' : 'Add Guideline'}</span>
              </button>
            </div>
            {guidelines.map((g, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label={`Guideline ${idx + 1}`}
                  value={g.textAr}
                  onChange={(e) => {
                    const next = [...guidelines];
                    next[idx] = { ...next[idx], textAr: e.target.value };
                    setForm({ ...form, guidelines: next });
                  }}
                  className="flex-1 rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-sm text-white"
                />
                <button
                  type="button"
                  aria-label={`Remove guideline ${idx + 1}`}
                  onClick={() =>
                    setForm({
                      ...form,
                      guidelines: guidelines.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-rose-300 hover:bg-rose-500/20 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2">
            {(
              [
                { key: 'rsvp', labelAr: 'تفعيل نموذج تأكيد الحضور (RSVP)', labelEn: 'Enable RSVP' },
                { key: 'wishes', labelAr: 'تفعيل دفتر التهاني', labelEn: 'Enable Wishes Wall' },
                {
                  key: 'guestLinks',
                  labelAr: 'تفعيل روابط الترحيب المخصصة باسم الضيف (?to=)',
                  labelEn: 'Enable Personalized Guest Links (?to=)',
                },
              ] as const
            ).map((opt) => (
              <label key={opt.key} className="flex items-center gap-2.5 text-xs sm:text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={features[opt.key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      features: { ...features, [opt.key]: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#e7c48a]"
                />
                <span>{isAr ? opt.labelAr : opt.labelEn}</span>
              </label>
            ))}
          </div>
        </section>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        {saveMessage && (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{saveMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full min-h-[48px] rounded-xl bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] text-[#2c1a24] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? (isAr ? 'جاري الحفظ...' : 'Saving...') : isAr ? 'حفظ كافة التعديلات' : 'Save All Changes'}</span>
        </button>
      </form>
    </div>
  );
};
