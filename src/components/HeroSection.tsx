import { ArrowLeft } from 'lucide-react';
import { BRAND_ASSETS } from '../data/catalog';

const HIGHLIGHTS = [
  { label: 'ست‌سازی هوشمند', detail: 'تطبیق رنگ و موقعیت با هوش مصنوعی' },
  { label: 'پرو آنلاین AR', detail: 'امتحان زنده روی دوربین یا عکس شما' },
  { label: 'ارسال سریع', detail: 'رایگان برای سفارش بالای ۴ میلیون تومان' },
  { label: 'تعویض بی‌دردسر', detail: '۷ روز مهلت تعویض سایز بدون هزینه' },
];

export function HeroSection() {
  return (
    <section id="top" className="mx-auto max-w-[1160px] px-4 pt-4 pb-6 lg:px-6 lg:pt-6">
      <div className="relative overflow-hidden rounded-xl bg-[#181817]">
        <div className="relative aspect-[4/5] sm:aspect-[16/8] max-h-[460px] w-full">
          <img
            src={BRAND_ASSETS.heroEditorial}
            alt="کمپین فصل جدید بوتیک لباس مردانه سونرا"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          {/* Measured gradient scrim keeping the center model crisp */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/80 via-[#141413]/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#141413]/75 via-[#141413]/25 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-5 sm:p-8 lg:p-10">
            <div className="max-w-md">
              <p className="mb-2 text-xs font-medium text-[#E2E2DE]">
                مجموعه پاییز و زمستان · تهران
              </p>
              <h1 className="text-[clamp(1.6rem,3vw,2.55rem)] font-bold leading-[1.2] tracking-tight text-[#F7F7F5]">
                استایل مردانه‌ی امروزی، دقیق و بی‌تکلف
              </h1>
              <p className="mt-2.5 max-w-md text-xs sm:text-sm leading-6 text-[#E8E8E4]">
                سونرا کمدی ساده و خوش‌برش را با ست‌ساز هوشمند و آینه‌ی پرو آنلاین ترکیب کرده تا پیش از خرید، هماهنگی واقعی لباس را روی تن خود ببینید.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="#try-on"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#F7F7F5] px-4 py-2 text-xs sm:text-sm font-semibold text-[#141413] transition-colors hover:bg-[#E2E2DE] whitespace-nowrap shrink-0"
                >
                  <span>شروع پرو آنلاین</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href="#stylist"
                  className="inline-flex min-h-[40px] items-center px-2 py-2 text-xs sm:text-sm font-medium text-[#F7F7F5] underline underline-offset-8 decoration-[#F7F7F5]/60 transition-colors hover:decoration-[#F7F7F5] whitespace-nowrap shrink-0"
                >
                  ساخت ست هوشمند
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet hairline value strip directly below the hero */}
      <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#E2E2DE] py-3.5 lg:grid-cols-4">
        {HIGHLIGHTS.map((item) => (
          <div key={item.label} className="space-y-0.5">
            <p className="text-xs sm:text-sm font-semibold text-[#141413]">{item.label}</p>
            <p className="text-[11px] leading-5 text-[#5C5C57]">{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
