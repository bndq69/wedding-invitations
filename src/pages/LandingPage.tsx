import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { PhoneMockup } from '../components/invitation/PhoneMockup';
import { loadStudioDraft } from '../services/studioDraft';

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
    title: 'دعوة خاصة باسم كل ضيف',
    desc: 'رحّب بكل مدعو باسمه على غلاف الظرف وداخل البطاقة عند إرسال الرابط المخصص له.',
  },
  {
    title: 'مواقع القاعة وعقد القران',
    desc: 'أزرار خرائط جوجل منفصلة للقاعة وموقع كتب الكتاب، مع زر حفظ الموعد في التقويم.',
  },
  {
    title: 'برنامج اليوم وإرشادات الحفل',
    desc: 'جدول زمني مرتب لفقرات اليوم مع تعليمات لطيفة ومختصرة للضيوف.',
  },
  {
    title: 'تأكيد حضور ودفتر تهاني',
    desc: 'تسجيل الحضور والمرافقين ورسائل التهنئة مع إمكانية إدارتها من لوحتكم الخاصة.',
  },
  {
    title: 'تعديل مستمر ونسخة أوفلاين',
    desc: 'تحديث بيانات الفرح والصور من لوحة العرسان، مع تحميل ملف ذكرى HTML يعمل بدون إنترنت.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'هل أقدر أجرّب التصميم وأشوفه قبل الدفع؟',
    a: 'نعم، الاستوديو مفتوح بالكامل للتصميم والمعاينة الحية مجاناً قبل تأكيد الحجز.',
  },
  {
    q: 'هل ينفع أعدّل البيانات أو الصور بعد الحجز؟',
    a: 'أكيد، تقدر تدخل لوحة العرسان الخاصة بكم في أي وقت لتحديث الموعد أو القاعة أو الصور.',
  },
  {
    q: 'ينفع لخطوبة أو كتب كتاب مش فرح بس؟',
    a: 'طبعاً، تقدر تخصّص العناوين والفقرات بالكامل وتضيف مكان عقد القران بشكل منفصل.',
  },
  {
    q: 'هل المعازيم محتاجين يحمّلوا تطبيق؟',
    a: 'لأ، الرابط بيفتح مباشرة في متصفح أي موبايل أو كمبيوتر بضغطة واحدة من واتساب.',
  },
];

export const LandingPage: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [draft] = useState(() => loadStudioDraft());
  const [countdown, setCountdown] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    document.title = 'فرحتي — صمّم دعوة زفافك التفاعلية وشوفها قبل الدفع';
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
  }, []);

  useEffect(() => {
    const compute = () => {
      const target = new Date(draft.dateISO).getTime();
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
  }, [draft.dateISO]);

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

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#c99a5c]/40 bg-white text-[#3b1230] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#c99a5c]/20 bg-[#fbf6ee] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2 text-sm font-bold text-[#3b1230]">
              <Link
                to="/studio"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center justify-center rounded-xl bg-[#3b1230] px-4 text-white"
              >
                صمّم دعوتك الآن (الاستوديو)
              </Link>
              <Link
                to="/demo"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#c99a5c]/40 bg-white px-4"
              >
                افتح دعوة تجريبية
              </Link>
              <a
                href="#how"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 hover:bg-[#f5ead9]"
              >
                كيف تبدأ
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 hover:bg-[#f5ead9]"
              >
                محتويات الدعوة
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 hover:bg-[#f5ead9]"
              >
                السعر
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 hover:bg-[#f5ead9]"
              >
                أسئلة شائعة
              </a>
            </div>
          </div>
        )}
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
              groomAr={draft.groomAr}
              brideAr={draft.brideAr}
              venueAr={draft.venueAr}
              cityAr={draft.cityAr}
              countdown={countdown}
              ctaLabel="افتح الدعوة"
              ctaTo="/demo"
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
            <div className="mt-6">
              <Link
                to="/demo"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#3b1230] px-6 text-sm font-bold text-[#3b1230] transition hover:bg-[#3b1230] hover:text-white"
              >
                شاهد نموذجاً حياً ←
              </Link>
            </div>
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

            <p className="mt-6 border-t border-[#c99a5c]/25 pt-6 text-sm leading-relaxed text-[#2c1a24]">
              تشمل رابطاً مختصراً باسمكم، رفع حتى 8 صور وأغنية مخصصة، وتعديل البيانات في أي وقت.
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
            <Link to="/admin" className="text-white/55 hover:text-[#e7c48a]">
              دخول الأدمن
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
