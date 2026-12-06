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
import { THEME_LIST } from '../../themes/themes';
import type {
  EventStatus,
  Language,
  ThemeId,
  WeddingEvent,
  WeddingPhoto,
} from '../../types/wedding';
import { compressImageFile } from '../../utils/imageCompress';
import {
  addEventPhoto,
  deleteEventPhoto,
  getEventPhotos,
  provisionCouplePassword,
  saveEvent,
  updatePhotoOrder,
} from '../../services/weddingService';

function randomPassword(length = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let res = '';
  for (let i = 0; i < length; i++) {
    res += chars[Math.floor(Math.random() * chars.length)];
  }
  return res;
}

const EMPTY_EVENT: WeddingEvent = {
  slug: '',
  status: 'active',
  theme: 'royal-gold',
  defaultLang: 'ar',
  couple: {
    groomAr: '',
    groomEn: '',
    brideAr: '',
    brideEn: '',
  },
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
  existingEvent: WeddingEvent | null;
  onClose: () => void;
  onSaved: (savedSlug: string, generatedPassword?: string) => void;
}> = ({ existingEvent, onClose, onSaved }) => {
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
    if (!existingEvent) return;
    setLoadingPhotos(true);
    getEventPhotos(existingEvent.slug)
      .then(setPhotos)
      .finally(() => setLoadingPhotos(false));
  }, [existingEvent]);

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
          const id = await addEventPhoto(form.slug, dataUrl, nextOrder++);
          setPhotos((prev) => [...prev, { id, dataUrl, order: nextOrder - 1 }]);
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
    await deleteEventPhoto(form.slug, photoId);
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
    await Promise.all(
      reordered.map((p) => updatePhotoOrder(form.slug, p.id, p.order))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const normalizedSlug = form.slug.trim().toLowerCase();
    if (!/^[a-z0-9-]{2,60}$/.test(normalizedSlug)) {
      setError('الـ Slug يجب أن يحتوي على حروف إنجليزية صغيرة وأرقام وشرطة (-) فقط (من 2 إلى 60 حرف).');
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

    const mapsTrimmed = form.event.mapsUrl.trim();
    if (mapsTrimmed && !/^https?:\/\//i.test(mapsTrimmed)) {
      setError('رابط الخريطة يجب أن يبدأ بـ https:// أو http://');
      return;
    }

    setSaving(true);
    try {
      let coupleAuthEmail = form.coupleAuthEmail;
      let assignedPassword: string | undefined;

      if (couplePassword.trim().length >= 6) {
        coupleAuthEmail = await provisionCouplePassword(
          normalizedSlug,
          couplePassword.trim(),
          form.coupleAuthEmail
        );
        assignedPassword = couplePassword.trim();
      }

      const payload: WeddingEvent = {
        ...form,
        slug: normalizedSlug,
        coupleAuthEmail,
        event: {
          ...form.event,
          mapsUrl: mapsTrimmed,
        },
      };

      await saveEvent(payload, isNew);

      if (isNew && pendingFiles.length > 0) {
        for (let i = 0; i < pendingFiles.length; i++) {
          await addEventPhoto(normalizedSlug, pendingFiles[i], i);
        }
      }

      onSaved(normalizedSlug, assignedPassword);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-3xl bg-slate-900 border border-white/15 rounded-2xl shadow-2xl my-4 overflow-hidden text-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-bold text-amber-300">
            {isNew ? 'إنشاء دعوة فرح جديدة' : `تعديل الفرح: ${form.slug}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Slug & Core Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">الرابط (Slug)</label>
              <input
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
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2.5 text-sm disabled:opacity-60"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">حالة الدعوة</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as EventStatus })}
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2.5 text-sm"
              >
                <option value="active">active (شغالة)</option>
                <option value="archived">archived (مؤرشفة للذكرى)</option>
                <option value="expired">expired (منتهية)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">اللغة الافتراضية</label>
              <select
                value={form.defaultLang}
                onChange={(e) => setForm({ ...form, defaultLang: e.target.value as Language })}
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2.5 text-sm"
              >
                <option value="ar">العربية (RTL)</option>
                <option value="en">English (LTR)</option>
              </select>
            </div>
          </div>

          {/* Theme Selector */}
          <div>
            <label className="block text-xs text-slate-300 mb-2">اختيار الثيم (6 ثيمات)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {THEME_LIST.map((th) => {
                const selected = form.theme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setForm({ ...form, theme: th.id as ThemeId })}
                    className={`p-3 rounded-xl border text-start flex items-center gap-2.5 transition-all cursor-pointer ${
                      selected
                        ? 'border-amber-400 bg-amber-400/15'
                        : 'border-white/10 bg-slate-800/60 hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-white/30 shrink-0"
                      style={{ backgroundColor: th.accent }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{th.nameAr}</p>
                      <p className="text-[11px] text-slate-400 truncate">{th.nameEn}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Couple Password */}
          <div className="rounded-xl bg-slate-800/60 border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" />
                <span>
                  {isNew
                    ? 'كلمة مرور لوحة العرسان (6 خانات على الأقل)'
                    : 'تغيير كلمة مرور لوحة العرسان (اتركها فارغة للإبقاء على الحالية)'}
                </span>
              </label>
              <button
                type="button"
                onClick={() => setCouplePassword(randomPassword(8))}
                className="text-xs text-amber-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>توليد عشوائي</span>
              </button>
            </div>
            <input
              type="text"
              required={isNew}
              value={couplePassword}
              onChange={(e) => setCouplePassword(e.target.value)}
              placeholder={isNew ? 'أدخل كلمة مرور من 6 خانات على الأقل' : 'كلمة مرور جديدة اختيارية...'}
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2.5 text-sm font-mono"
              dir="ltr"
            />
          </div>

          {/* Couple Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">اسم العريس (عربي)</label>
              <input
                type="text"
                required
                value={form.couple.groomAr}
                onChange={(e) =>
                  setForm({ ...form, couple: { ...form.couple, groomAr: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">اسم العروسة (عربي)</label>
              <input
                type="text"
                required
                value={form.couple.brideAr}
                onChange={(e) =>
                  setForm({ ...form, couple: { ...form.couple, brideAr: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Groom Name (EN)</label>
              <input
                type="text"
                required
                value={form.couple.groomEn}
                onChange={(e) =>
                  setForm({ ...form, couple: { ...form.couple, groomEn: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Bride Name (EN)</label>
              <input
                type="text"
                required
                value={form.couple.brideEn}
                onChange={(e) =>
                  setForm({ ...form, couple: { ...form.couple, brideEn: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
          </div>

          {/* Date, Venue, Maps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">تاريخ ووقت الفرح (للعداد والتقويم)</label>
              <input
                type="datetime-local"
                required
                value={form.event.dateISO.slice(0, 16)}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, dateISO: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">رابط Google Maps</label>
              <input
                type="url"
                value={form.event.mapsUrl}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, mapsUrl: e.target.value } })
                }
                placeholder="https://maps.google.com/?q=..."
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">نص الموعد (عربي)</label>
              <input
                type="text"
                required
                value={form.event.timeDisplayAr}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, timeDisplayAr: e.target.value } })
                }
                placeholder="الجمعة ٢٥ ديسمبر ٢٠٢٦ · ٨:٠٠ مساءً"
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Date &amp; Time Display (EN)</label>
              <input
                type="text"
                required
                value={form.event.timeDisplayEn}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, timeDisplayEn: e.target.value } })
                }
                placeholder="Friday, Dec 25, 2026 · 8:00 PM"
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">اسم القاعة (عربي)</label>
              <input
                type="text"
                required
                value={form.event.venueAr}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, venueAr: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Venue Name (EN)</label>
              <input
                type="text"
                required
                value={form.event.venueEn}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, venueEn: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">المدينة (عربي)</label>
              <input
                type="text"
                value={form.event.cityAr}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, cityAr: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">City (EN)</label>
              <input
                type="text"
                value={form.event.cityEn}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, cityEn: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
          </div>

          {/* Welcome Messages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">رسالة الترحيب (عربي)</label>
              <textarea
                rows={2}
                value={form.event.welcomeAr}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, welcomeAr: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Welcome Message (EN)</label>
              <textarea
                rows={2}
                value={form.event.welcomeEn}
                onChange={(e) =>
                  setForm({ ...form, event: { ...form.event, welcomeEn: e.target.value } })
                }
                className="w-full rounded-xl bg-slate-800 border border-white/15 px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
          </div>

          {/* Gallery Manager */}
          <div className="rounded-xl bg-slate-800/60 border border-white/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-300">
                ألبوم الصور (حتى 8 صور — يتم ضغطها تلقائياً لخطة Spark المجانية)
              </span>
              <label className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-amber-300">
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
                <Loader2 className="w-5 h-5 animate-spin text-amber-300" />
              </div>
            ) : isNew ? (
              pendingFiles.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {pendingFiles.map((src, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-white/15">
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setPendingFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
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
                    <div
                      key={p.id}
                      className="relative aspect-square rounded-lg overflow-hidden border border-white/15 group"
                    >
                      <img src={p.dataUrl} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1 bg-black/75 rounded-lg px-1.5 py-1">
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

          {error && <p className="text-xs text-rose-400 text-center font-semibold">{error}</p>}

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
              className="px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-sm font-bold hover:bg-amber-300 disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'جاري الحفظ...' : isNew ? 'إنشاء الدعوة ونشرها فوراً' : 'حفظ التعديلات'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
