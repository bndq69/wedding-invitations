import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { PhoneMockup } from '../components/invitation/PhoneMockup';
import { getHeroCardStyle, ThemeDivider, ThemeHeroCorners } from '../components/Ornaments';
import { getPublicConfig, getShowcaseItems, type ShowcaseCard } from '../services/api';
import { resolveTheme, type ThemeConfig } from '../themes/themes';
import { normalizeWhatsAppNumber } from '../utils/pushNotifications';
import { recordSessionVisit } from '../utils/trackVisit';

const SHOWCASE_THEME: ThemeConfig = {
  ...resolveTheme('royal-gold', null, 'ruqaa', 'royal-gold'),
  bg: '#3b1230',
  surface: '#4c183e',
  surfaceAlt: '#431436',
  text: '#fbf6ee',
  textMuted: 'rgba(251, 246, 238, 0.78)',
  accent: '#e7c48a',
  accentText: '#2c1a24',
  border: 'rgba(201, 154, 92, 0.38)',
};

const SHOWCASE_EVENT = {
  groomAr: 'أحمد',
  brideAr: 'سارة',
  venueAr: 'قاعة الماسة — فندق النيل الملكي',
  cityAr: 'القاهرة، مصر',
  dateISO: '2026-12-25T20:00',
};

function RingsLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="10.5" stroke="#c99a5c" strokeWidth="2.4" />
      <circle cx="28" cy="16" r="10.5" stroke="#b0526b" strokeWidth="2.4" />
      <path d="M16 5.5l2.2-2.6L16 1.2l-2.2 1.7L16 5.5z" fill="#e7c48a" />
    </svg>
  );
}

const STEPS = [
  {
    num: '01',
    title: 'التصميم والمعاينة',
    desc: 'اختر الألوان والخط والصوت والصور، وشاهد بطاقتك كاملة على الموبايل مجاناً.',
  },
  {
    num: '02',
    title: 'حجز الرابط',
    desc: 'حدّد رابطاً مختصراً يخصكم وكلمة مرور للوحتكم قبل خطوة الدفع.',
  },
  {
    num: '03',
    title: 'الإرسال والمتابعة',
    desc: 'شاركوا الرابط على واتساب، وتابعوا ردود الحضور وعدّلوا أي تفاصيل في أي وقت.',
  },
];

const INCLUDED_ITEMS = [
  {
    title: 'غلاف ظرف تفاعلي وتصميم على ذوقكم',
    desc: 'اختر من 6 ثيمات وألوان مخصصة وخطوط عربية وأنيقة، مع مؤثرات ناعمة من بتلات الورد أو القلوب عند فتح الدعوة.',
  },
  {
    title: 'دعوة خاصة باسم كل ضيف وثنائية اللغة',
    desc: 'رحّب بكل مدعو باسمه على غلاف الظرف وداخل البطاقة، مع زر تبديل فوري بين العربية والإنجليزية (AR / EN).',
  },
  {
    title: 'مواقع القاعة وعقد القران في كارت واحد',
    desc: 'أزرار خرائط جوجل واضحة للقاعة وموقع كتب الكتاب داخل كارت موحّد، مع حفظ الموعد في التقويم بضغطة زر.',
  },
  {
    title: 'تذكير ذكي للضيوف وإشعارات فورية للعرسان',
    desc: 'إشعار تذكير للضيوف قبل الفرح بيوم، وإشعار فوري لكم عند كل تأكيد حضور أو تهنئة جديدة من دفتر التهاني.',
  },
  {
    title: 'برنامج اليوم، إرشادات الحفل، وألبوم الصور',
    desc: 'جدول زمني مرتب لفقرات اليوم، تعليمات لطيفة للضيوف، ألبوم حتى 8 صور، وموسيقى زفاف جاهزة أو أغنية خاصة بكم.',
  },
  {
    title: 'تعديل مستمر، خصوصية كاملة، ونسخة أوفلاين',
    desc: 'لوحة عرسان محمية بكلمة مرور ولا تظهر دعوتكم في بحث جوجل، مع تحميل نسخة ذكرى HTML تعمل للأبد بدون إنترنت.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'هل أقدر أجرّب التصميم وأشوفه قبل الدفع؟',
    a: 'نعم، الاستوديو مفتوح بالكامل للتصميم والمعاينة الحية مجاناً قبل تأكيد الحجز.',
  },
  {
    q: 'إزاي بدفع وإمتى الرابط بيتفعّل؟',
    a: 'الدفع مرة واحدة عبر InstaPay فقط بعد المعاينة الكاملة، وبمجرد إرسال رسالة تأكيد الحجز على واتساب بيتم تفعيل الرابط فوراً.',
  },
  {
    q: 'الدعوة بتفضل شغالة لحد إمتى بعد الفرح؟',
    a: 'بتفضل شغالة 7 أيام بعد الفرح، وخلالهم بيوصلك تذكير لتحميل نسخة الذكرى أوفلاين (HTML) عشان تحتفظ بكل التفاصيل والصور والتهاني للأبد بدون إنترنت.',
  },
  {
    q: 'هل صورنا وبيانات الضيوف آمنة وخاصة؟',
    a: 'أيوة، الدعوات الخاصة غير مؤرشفة في بحث جوجل، لوحة العرسان محمية بكلمة مرور مشفّرة، ولا تتم مشاركة بياناتكم أو بيانات ضيوفكم مع أي طرف ثالث.',
  },
  {
    q: 'إيه شروط رفع الصور والأغنية الخاصة؟',
    a: 'يمكن رفع حتى 8 صور تُضغط تلقائياً لسرعة الفتح على الموبايل، وأغنية خاصة بصيغة MP3 أو OGG حتى 1.75 ميجا — أو استخدام موسيقى الزفاف الجاهزة بدون رفع.',
  },
  {
    q: 'هل ينفع أعدّل البيانات أو الصور بعد الحجز؟',
    a: 'أكيد، تقدر تدخل لوحة العرسان الخاصة بكم في أي وقت لتحديث الموعد أو القاعة أو الصور أو إخفاء أي تهنئة.',
  },
  {
    q: 'ينفع لخطوبة أو كتب كتاب مش فرح بس؟',
    a: 'طبعاً، تقدر تخصّص العناوين والفقرات بالكامل وتضيف مكان عقد القران بشكل منفصل أو داخل نفس الكارت.',
  },
  {
    q: 'هل المعازيم محتاجين يحمّلوا تطبيق؟',
    a: 'لأ، الرابط بيفتح مباشرة في متصفح أي موبايل أو كمبيوتر بضغطة واحدة من واتساب.',
  },
];

export const LandingPage: React.FC = () => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseCard[]>([]);
  const [countdown, setCountdown] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    document.title = 'فرحتي — صمّم دعوة زفافك التفاعلية وشوفها قبل الدفع';
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    recordSessionVisit('home');
    getPublicConfig()
      .then((cfg) => setWhatsappNumber(normalizeWhatsAppNumber(cfg.whatsappNumber || '')))
      .catch(() => {});
    getShowcaseItems().then(setShowcaseItems).catch(() => {});
  }, []);

  useEffect(() => {
    const compute = () => {
      const target = new Date(SHOWCASE_EVENT.dateISO).getTime();
      const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());
      setCountdown({
        d: Math.floor(diff / (1000 * 60 * 60 * 24)),
        h: Math.floor((diff / (1000 * 60 * 60)) % 24),
        m: Math.floor((diff / (1000 * 60)) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    compute();
    const timer = window.setInterval(compute, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#fbf6ee] text-[#2c1a24]"
      style={{ fontFamily: "'Cairo', sans-serif" }}
    >
      {/* Solid Clean Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#c99a5c]/30 bg-[#fbf6ee]">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-[#3b1230]">
            <RingsLogo className="h-9 w-11" />
            <div className="leading-tight">
              <div className="text-xl font-extrabold text-[#3b1230]">فرحتي</div>
              <div className="text-[11px] font-bold tracking-[0.18em] text-[#b0526b]">FAR7TY</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-bold text-[#3b1230] md:flex">
            <Link to="/studio" className="transition hover:text-[#b0526b]">
              الاستوديو
            </Link>
            <a href="#how" className="transition hover:text-[#b0526b]">
              كيف تبدأ
            </a>
            <a href="#features" className="transition hover:text-[#b0526b]">
              محتويات الدعوة
            </a>
            <a href="#pricing" className="transition hover:text-[#b0526b]">
              السعر
            </a>
            <a href="#faq" className="transition hover:text-[#b0526b]">
              أسئلة شائعة
            </a>
            <Link
              to="/studio"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#3b1230] px-6 text-white transition hover:bg-[#571c46]"
            >
              صمّم دعوتك
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="text-center lg:text-right">
            <p className="text-sm font-bold text-[#b0526b]">منصة فرحتي للدعوات الرقمية</p>

            <h1 className="mt-3 text-3xl font-extrabold leading-snug text-[#3b1230] sm:text-5xl sm:leading-tight">
              دعوة فرح تليق بليلتكم…
              <span className="mt-1 block text-[#b0526b]">وتجهز بإيديكم في دقائق</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#7a6470] sm:text-lg lg:mx-0">
              صمّموا بطاقة زفافكم التفاعلية من الاستوديو وعاينوها كاملة على موبايلكم مجاناً قبل أي
              خطوة حجز.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <Link
                to="/studio"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#3b1230] px-8 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#571c46] sm:w-auto"
              >
                صمّم دعوتك الآن
              </Link>
              <Link
                to="/demo"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border-2 border-[#3b1230]/30 bg-white px-8 py-3 text-sm font-bold text-[#3b1230] transition hover:border-[#3b1230] sm:w-auto"
              >
                جرّب الدعوة الحية
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <PhoneMockup
              groomAr={SHOWCASE_EVENT.groomAr}
              brideAr={SHOWCASE_EVENT.brideAr}
              venueAr={SHOWCASE_EVENT.venueAr}
              cityAr={SHOWCASE_EVENT.cityAr}
              countdown={countdown}
              theme={SHOWCASE_THEME}
              particleEffect="petals"
            />
          </div>
        </div>
      </section>

      {/* Stepped Flow (Clean horizontal steps, no cookie-cutter cards) */}
      <section id="how" className="border-y border-[#c99a5c]/25 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold text-[#3b1230] sm:text-3xl">
            من التصميم إلى الإرسال
          </h2>

          <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-12">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="border-t-2 border-[#c99a5c]/50 pt-6 text-right"
              >
                <span className="text-xs font-extrabold tracking-widest text-[#b0526b]">
                  {step.num}
                </span>
                <h3 className="mt-2 text-lg font-extrabold text-[#3b1230]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#7a6470]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Split Editorial Showcase (No repetitive 6-card icon grid) */}
      <section id="features" className="bg-[#f5ead9] py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <h2 className="text-2xl font-extrabold leading-snug text-[#3b1230] sm:text-3xl">
              ماذا تتضمن دعوتك؟
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-[#7a6470]">
              بطاقة تفاعلية تفتح مباشرة في المتصفح على أي موبايل أو كمبيوتر بدون الحاجة لتحميل أي
              تطبيق، وتجمع لضيوفكم كل ما يحتاجونه ليوم الفرح.
            </p>
          </div>

          <div className="divide-y divide-[#c99a5c]/25 rounded-3xl border border-[#c99a5c]/35 bg-white px-6 py-2 sm:px-8">
            {INCLUDED_ITEMS.map((item) => (
              <div key={item.title} className="py-6">
                <h3 className="text-base font-extrabold text-[#3b1230]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#7a6470]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Personalized Guest Invitation Spotlight */}
      <section className="bg-white py-14 border-b border-[#c99a5c]/20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid items-center gap-8 rounded-3xl border border-[#c99a5c]/35 bg-[#3b1230] p-6 text-white sm:p-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-4 text-center lg:text-right">
              <p className="inline-flex items-center rounded-full border border-[#e7c48a]/40 bg-white/10 px-3.5 py-1 text-xs font-bold text-[#e7c48a]">
                تفصيلة صغيرة تفرّق مع ضيوفكم
              </p>
              <h2 className="text-2xl font-extrabold leading-snug sm:text-3xl">
                ابعت لكل ضيف دعوته <span className="text-[#e7c48a]">مكتوب عليها اسمه</span>
              </h2>
              <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                من لوحة العرسان اكتب اسم أي معزوم يطلعلك رابط خاص بيه تبعته على واتساب. أول ما
                يفتحه هيلاقي اسمه مكتوب على غلاف الظرف وجوّه البطاقة ترحيباً به شخصياً — بضغطة زر
                وبدون تصميم متكرر.
              </p>
            </div>

            <div
              dir="rtl"
              className="relative overflow-hidden border px-6 pb-8 pt-14 text-center"
              style={{
                ...getHeroCardStyle(SHOWCASE_THEME),
                backgroundColor: SHOWCASE_THEME.bg,
                color: SHOWCASE_THEME.text,
              }}
            >
              <ThemeHeroCorners theme={SHOWCASE_THEME} />
              <div className="relative z-10 space-y-2.5">
                <p className="text-[11px] font-semibold" style={{ color: SHOWCASE_THEME.textMuted }}>
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
                <span
                  className="inline-block rounded-full border px-4 py-1.5 text-xs font-bold"
                  style={{
                    backgroundColor: SHOWCASE_THEME.surfaceAlt,
                    borderColor: SHOWCASE_THEME.border,
                    color: SHOWCASE_THEME.text,
                  }}
                >
                  عائلة الأستاذ محمد، فرحتنا تكتمل بحضوركم
                </span>
                <p
                  className="text-3xl font-bold leading-snug"
                  style={{ fontFamily: SHOWCASE_THEME.headingFontAr, color: SHOWCASE_THEME.accent }}
                >
                  {SHOWCASE_EVENT.groomAr} و {SHOWCASE_EVENT.brideAr}
                </p>
                <div className="-my-2 scale-[0.85]">
                  <ThemeDivider theme={SHOWCASE_THEME} />
                </div>
                <p className="text-xs font-semibold" style={{ color: SHOWCASE_THEME.textMuted }}>
                  {SHOWCASE_EVENT.venueAr}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Focused Pricing */}
      <section id="pricing" className="bg-white py-16">
        <div className="mx-auto max-w-lg px-4 sm:px-6">
          <div className="rounded-3xl border-2 border-[#c99a5c] bg-[#fbf6ee] p-8 text-center">
            <p className="text-xs font-extrabold text-[#b0526b]">عرض الإطلاق</p>
            <h2 className="mt-1 text-xl font-extrabold text-[#3b1230]">باقة الفرح الكاملة</h2>

            <div className="mt-4 flex items-baseline justify-center gap-3">
              <span className="text-4xl font-extrabold text-[#3b1230]">100 جنيه</span>
              <span className="text-base font-bold text-[#7a6470] line-through">400 جنيه</span>
            </div>
            <p className="mt-2 text-xs font-semibold text-[#7a6470]">
              تُدفع مرة واحدة بعد المعاينة الكاملة · بدون اشتراك شهري
            </p>

            <Link
              to="/studio"
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-gradient-to-l from-[#c99a5c] to-[#e7c48a] px-6 py-3 text-base font-extrabold text-[#2c1a24] transition hover:brightness-105"
            >
              ابدأ تصميم دعوتك
            </Link>
          </div>
        </div>
      </section>

      {/* Portfolio Showcase (External Cards Only from Archived Invitations) */}
      {showcaseItems.length > 0 && (
        <section id="showcase" className="border-t border-[#c99a5c]/20 bg-[#fbf6ee] py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center">
              <p className="text-xs font-extrabold text-[#b0526b]">أعمالنا السابقة</p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#3b1230] sm:text-3xl">
                نماذج من دعوات نفّذناها
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {showcaseItems.map((item) => {
                const cardTheme = resolveTheme(
                  item.theme,
                  item.customColors,
                  item.nameFont,
                  item.frameStyle
                );
                const dateLabel = item.dateISO
                  ? new Intl.DateTimeFormat('ar-EG', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    }).format(new Date(item.dateISO))
                  : '';
                return (
                  <div
                    key={item.slug}
                    className="rounded-3xl border p-6 text-center shadow-sm"
                    style={{
                      backgroundColor: cardTheme.bg,
                      borderColor: cardTheme.border,
                      color: cardTheme.text,
                    }}
                  >
                    <p className="text-[11px] font-semibold" style={{ color: cardTheme.textMuted }}>
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                    <h3
                      className="mt-3 text-2xl font-bold leading-snug"
                      style={{ fontFamily: cardTheme.headingFontAr, color: cardTheme.accent }}
                    >
                      {item.groomAr} و {item.brideAr}
                    </h3>
                    {(item.venueAr || item.cityAr) && (
                      <p className="mt-2 text-xs font-semibold" style={{ color: cardTheme.textMuted }}>
                        {[item.venueAr, item.cityAr].filter(Boolean).join(' — ')}
                      </p>
                    )}
                    {dateLabel && (
                      <p className="mt-1 text-[11px]" style={{ color: cardTheme.accent }}>
                        {dateLabel}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section id="faq" className="bg-[#f5ead9] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold text-[#3b1230] sm:text-3xl">
            أسئلة شائعة
          </h2>
          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#c99a5c]/25 bg-white"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-right text-sm font-bold text-[#3b1230] sm:text-base cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#b0526b] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#c99a5c]/15 px-5 py-4 text-sm leading-relaxed text-[#7a6470]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#3b1230] py-10 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-right">
          <div className="flex items-center gap-3">
            <RingsLogo className="h-8 w-10" />
            <div>
              <div className="text-lg font-extrabold">فرحتي — FAR7TY</div>
              <p className="text-xs text-white/70">دعوات زفاف رقمية مصممة بحب</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-white/80">
            <Link to="/studio" className="hover:text-[#e7c48a]">
              الاستوديو
            </Link>
            <Link to="/demo" className="hover:text-[#e7c48a]">
              دعوة تجريبية
            </Link>
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent('مرحباً فرحتي، عندي استفسار عن دعوة الزفاف')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#e7c48a] hover:underline"
              >
                تواصل واتساب
              </a>
            )}
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-6xl border-t border-white/10 px-4 pt-4 text-center text-[11px] text-white/60 sm:px-6">
          الخصوصية: تُحفظ بيانات الدعوة وصورها وردود الضيوف فقط لتشغيل دعوتكم ولا تُشارك مع أي طرف ثالث. الدفع عبر InstaPay فقط بعد المعاينة الكاملة.
        </p>
      </footer>
    </div>
  );
};
