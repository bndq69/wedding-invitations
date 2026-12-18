import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  KeyRound,
  Loader2,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  createReservation,
  deleteEventPhoto,
  getPublicEvent,
  reorderEventPhotos,
  updateAdminEvent,
  uploadEventMedia,
} from '../../services/api';
import { THEME_LIST } from '../../themes/themes';
import type {
  EventStatus,
  Language,
  ThemeId,
  WeddingEvent,
  WeddingPhoto,
} from '../../types/wedding';
import { compressImageFile, dataUrlToBlob } from '../../utils/imageCompress';

function randomPassword(length = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let res = '';
  for (let i = 0; i < length; i += 1) {
    res += chars[bytes[i] % chars.length];
  }
  return res;
}

const EMPTY_EVENT: WeddingEvent = {
  slug: '',
  status: 'active',
  theme: 'royal-gold',
  defaultLang: 'ar',
  couple: { groomAr: '', groomEn: '', brideAr: '', brideEn: '' },
  event: {
    dateISO: '2026-12-25T20:00',
    timeDisplayAr: '',
    timeDisplayEn: '',
    venueAr: '',
    venueEn: '',
    cityAr: '',
    cityEn: '',
    mapsUrl: '',
    welcomeAr: 'بكل الحب والسرور نتشرف بدعوتكم لحضور حفل زفافنا',
    welcomeEn: 'With joyful hearts, we invite you to celebrate our wedding',
  },
};

export const EventFormModal: React.FC<{
  adminToken: string;
  existingEvent: WeddingEvent | null;
  onClose: () => void;
  onSaved: (savedSlug: string, generatedPassword?: string) => void;
}> = ({ adminToken, existingEvent, onClose, onSaved }) => {
  const isNew = !existingEvent;
  const [form, setForm] = useState<WeddingEvent>(
    existingEvent ? structuredClone(existingEvent) : structuredClone(EMPTY_EVENT)
  );
  const [couplePassword, setCouplePassword] = useState(isNew ? randomPassword(8) : '');
  const [photos, setPhotos] = useState<WeddingPhoto[]>([]);
  const [pendingFiles, setPendingFiles] = useState<string[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!existingEvent) return;
    setLoadingPhotos(true);
    getPublicEvent(existingEvent.slug, adminToken)
      .then((res) => setPhotos(res.photos))
      .catch(() => {})
      .finally(() => setLoadingPhotos(false));
  }, [existingEvent, adminToken]);

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const totalCount = photos.length + pendingFiles.length + files.length;
    if (totalCount > 8) {
      setError('الحد الأقصى للصور في الألبوم هو 8 صور.');
      return;
    }
    setError('');
    try {
      const compressed = await Promise.all(files.map((f) => compressImageFile(f, 1200, 0.76)));
      if (isNew) {
        setPendingFiles((prev) => [...prev, ...compressed]);
      } else {
        let nextOrder = photos.length;
        for (const dataUrl of compressed) {
          const blob = await dataUrlToBlob(dataUrl);
          const res = await uploadEventMedia(form.slug, blob, 'photo', nextOrder++, adminToken);
          setPhotos((prev) => [...prev, { id: res.id || String(Date.now()), dataUrl: res.url, order: nextOrder - 1 }]);
        }
      }
    } catch {
      setError('تعذر ضغط أو رفع إحدى الصور.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDeleteExistingPhoto = async (photoId: string) => {
    if (isNew) return;
    await deleteEventPhoto(form.slug, photoId, adminToken);
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  const handleMovePhoto = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reordered = copy.map((p, idx) => ({ ...p, order: idx }));
    setPhotos(reordered);
    await reorderEventPhotos(
      form.slug,
      reordered.map((p) => ({ id: p.id, order: p.order })),
      adminToken
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const normalizedSlug = form.slug.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/.test(normalizedSlug)) {
      setError('الـ Slug يجب أن يكون من 3 إلى 50 حرفاً إنجليزياً صغيراً أو رقماً أو شرطة (-).');
      return;
    }

    if (isNew && couplePassword.trim().length < 6) {
      setError('كلمة مرور لوحة العرسان يجب أن تكون 6 خانات على الأقل.');
      return;
    }
    if (!isNew && couplePassword.trim().length > 0 && couplePassword.trim().length < 6) {
      setError('كلمة المرور الجديدة يجب أن تكون 6 خانات على الأقل.');
      return;
    }

    setSaving(true);
    try {
      const assignedPassword =
        couplePassword.trim().length >= 6 ? couplePassword.trim() : undefined;

      if (isNew) {
        await createReservation({
          slug: normalizedSlug,
          theme: form.theme,
          nameFont: form.nameFont || 'ruqaa',
          frameStyle: form.frameStyle || form.theme,
          particleEffect: form.particleEffect || 'petals',
          audioMode: form.audioMode || 'preset',
          audioTrack: form.audioTrack || 'zaffah',
          defaultLang: form.defaultLang,
          couple: form.couple,
          event: form.event,
          schedule: form.schedule || [],
          guidelines: form.guidelines || [],
          features: form.features || { rsvp: true, wishes: true, guestLinks: true },
          whatsappContact: form.whatsappContact || '',
          dashboardPassword: assignedPassword!,
        });

        if (form.status !== 'pending') {
          await updateAdminEvent(normalizedSlug, { status: form.status }, adminToken);
        }

        for (let i = 0; i < pendingFiles.length; i += 1) {
          const blob = await dataUrlToBlob(pendingFiles[i]);
          await uploadEventMedia(normalizedSlug, blob, 'photo', i, adminToken);
        }
      } else {
        await updateAdminEvent(
          normalizedSlug,
          {
            status: form.status,
            theme: form.theme,
            couple: form.couple,
            event: form.event,
            dashboardPassword: assignedPassword,
          },
          adminToken
        );
      }

      onSaved(normalizedSlug, assignedPassword);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-3xl bg-[#2d0f25] border border-[#c99a5c]/30 rounded-2xl shadow-2xl my-4 overflow-hidden text-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-bold text-[#e7c48a]">
            {isNew ? 'إنشاء دعوة فرح جديدة' : `تعديل الفرح: ${form.slug}`}
          </h2>
          <button
            type="button"
            aria-label="إغلاق النافذة"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="modal-slug" className="block text-xs text-white/80 mb-1">
                الرابط (Slug)
              </label>
              <input
                id="modal-slug"
                type="text"
                required
                disabled={!isNew}
                value={form.slug}
                onChange={(e) =>
                  setForm({
                    ...form,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  })
                }
                placeholder="ahmed-sara"
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2.5 text-sm disabled:opacity-60"
                dir="ltr"
              />
            </div>

            <div>
              <label htmlFor="modal-status" className="block text-xs text-white/80 mb-1">
                حالة الدعوة
              </label>
              <select
                id="modal-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as EventStatus })}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2.5 text-sm"
              >
                <option value="pending">pending (بانتظار التفعيل)</option>
                <option value="active">active (مفعلة)</option>
                <option value="archived">archived (مؤرشفة)</option>
              </select>
            </div>

            <div>
              <label htmlFor="modal-lang" className="block text-xs text-white/80 mb-1">
                اللغة الافتراضية
              </label>
              <select
                id="modal-lang"
                value={form.defaultLang}
                onChange={(e) => setForm({ ...form, defaultLang: e.target.value as Language })}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2.5 text-sm"
              >
                <option value="ar">العربية (RTL)</option>
                <option value="en">English (LTR)</option>
              </select>
            </div>
          </div>

          <div>
            <p className="block text-xs text-white/80 mb-2">الثيم</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {THEME_LIST.map((th) => {
                const selected = form.theme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setForm({ ...form, theme: th.id as ThemeId })}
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
                    <span className="text-xs font-bold truncate">{th.nameAr}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-black/20 border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="modal-pass" className="text-xs font-bold text-[#e7c48a] flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" />
                <span>
                  {isNew
                    ? 'كلمة مرور لوحة العرسان (6 خانات على الأقل)'
                    : 'تغيير كلمة مرور لوحة العرسان (اختياري)'}
                </span>
              </label>
              <button
                type="button"
                onClick={() => setCouplePassword(randomPassword(8))}
                className="text-xs text-[#e7c48a] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>توليد</span>
              </button>
            </div>
            <input
              id="modal-pass"
              type="text"
              required={isNew}
              value={couplePassword}
              onChange={(e) => setCouplePassword(e.target.value)}
              className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-sm font-mono"
              dir="ltr"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="m-groom-ar" className="block text-xs text-white/80 mb-1">اسم العريس (عربي)</label>
              <input
                id="m-groom-ar"
                type="text"
                required
                value={form.couple.groomAr}
                onChange={(e) => setForm({ ...form, couple: { ...form.couple, groomAr: e.target.value } })}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="m-bride-ar" className="block text-xs text-white/80 mb-1">اسم العروسة (عربي)</label>
              <input
                id="m-bride-ar"
                type="text"
                required
                value={form.couple.brideAr}
                onChange={(e) => setForm({ ...form, couple: { ...form.couple, brideAr: e.target.value } })}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="m-date" className="block text-xs text-white/80 mb-1">تاريخ ووقت الفرح</label>
              <input
                id="m-date"
                type="datetime-local"
                required
                value={form.event.dateISO.slice(0, 16)}
                onChange={(e) => setForm({ ...form, event: { ...form.event, dateISO: e.target.value } })}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
            <div>
              <label htmlFor="m-venue" className="block text-xs text-white/80 mb-1">اسم القاعة</label>
              <input
                id="m-venue"
                type="text"
                required
                value={form.event.venueAr}
                onChange={(e) => setForm({ ...form, event: { ...form.event, venueAr: e.target.value } })}
                className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded-xl bg-black/20 border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#e7c48a]">ألبوم الصور (حتى 8 صور — R2)</span>
              <label className="px-3 py-1.5 rounded-lg bg-[#e7c48a] text-[#2c1a24] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>إضافة صور</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFilesSelected}
                  className="hidden"
                />
              </label>
            </div>

            {loadingPhotos ? (
              <div className="py-4 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-[#e7c48a]" />
              </div>
            ) : isNew ? (
              pendingFiles.length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {pendingFiles.map((src, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-white/15">
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPendingFiles((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 end-1 p-1 rounded bg-black/70 text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )
            ) : (
              photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {photos.map((p, idx) => (
                    <div key={p.id} className="relative aspect-square rounded-lg overflow-hidden border border-white/15">
                      <img src={p.dataUrl} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-x-1 bottom-1 flex items-center justify-between bg-black/75 rounded-lg px-1.5 py-1">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleMovePhoto(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMovePhoto(idx, 1)}
                            disabled={idx === photos.length - 1}
                            className="p-1 text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteExistingPhoto(p.id)}
                          className="p-1 text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>

          {error && <p className="text-xs text-rose-300 text-center font-semibold">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white/10 text-sm font-semibold hover:bg-white/15 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] text-[#2c1a24] text-sm font-extrabold disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'جاري الحفظ...' : isNew ? 'إنشاء الدعوة' : 'حفظ التعديلات'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
