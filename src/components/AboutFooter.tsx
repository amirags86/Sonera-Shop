import { useState } from 'react';
import { Ruler, X } from 'lucide-react';
import { SoneraLogotype } from './SoneraLogotype';

const SIZE_CHART = [
  { size: 'S', chest: '۹۲–۹۶', waist: '۷۶–۸۰', shoulder: '۴۳', length: '۷۰' },
  { size: 'M', chest: '۹۷–۱۰۱', waist: '۸۱–۸۵', shoulder: '۴۵', length: '۷۲' },
  { size: 'L', chest: '۱۰۲–۱۰۶', waist: '۸۶–۹۰', shoulder: '۴۷', length: '۷۴' },
  { size: 'XL', chest: '۱۰۷–۱۱۲', waist: '۹۱–۹۶', shoulder: '۴۹', length: '۷۶' },
];

export function AboutFooter() {
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  return (
    <>
      <section
        id="about"
        className="border-t border-[#E2E2DE] bg-[#EFEFED]/65 py-10 lg:py-12"
      >
        <div className="mx-auto max-w-[1160px] px-4 lg:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium text-[#5C5C57]">
                ۰۴. فلسفه سونرا
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-[#141413]">
                کمتر، اما دقیق‌تر و ماندگارتر
              </h2>
              <p className="mt-2.5 max-w-xl text-xs leading-6 text-[#5C5C57]">
                سونرا با تمرکز بر پارچه‌های طبیعی، دوخت ساختاریافته و رنگ‌های خنثای هوشمند طراحی می‌شود تا هر تکه با بقیه‌ی کمد شما هماهنگ باشد. هدف ما ساده کردن انتخاب صبحگاهی و لذت‌بخش کردن خرید آنلاین از طریق فناوری پرو واقعیت افزوده است.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#E2E2DE] pt-5 lg:border-t-0 lg:pt-0">
              <div>
                <p className="text-lg font-bold text-[#141413] tabular-nums">۱۰۰٪</p>
                <p className="mt-0.5 text-[11px] leading-5 text-[#5C5C57]">
                  الیاف طبیعی مرینو، کشمیر و کتان شسته‌شده
                </p>
              </div>
              <div>
                <p className="text-lg font-bold text-[#141413] tabular-nums">۱۰٪</p>
                <p className="mt-0.5 text-[11px] leading-5 text-[#5C5C57]">
                  تخفیف خودکار برای سفارش ست سه‌تکه و بیشتر
                </p>
              </div>
              <div>
                <p className="text-lg font-bold text-[#141413] tabular-nums">۷ روز</p>
                <p className="mt-0.5 text-[11px] leading-5 text-[#5C5C57]">
                  مهلت تعویض سایز و بررسی دقیق کیفیت
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E2E2DE] bg-[#F7F7F5] py-8">
        <div className="mx-auto max-w-[1160px] px-4 lg:px-6">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex">
                <SoneraLogotype className="h-[20px] w-auto" />
              </div>
              <p className="text-xs leading-6 text-[#5C5C57]">
                بوتیک معاصر پوشاک مردانه. ترکیب دوخت دقیق با ابزارهای هوشمند انتخاب و پرو آنلاین.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#141413] mb-3">بخش‌های فروشگاه</p>
              <ul className="space-y-2 text-xs text-[#5C5C57]">
                <li><a href="#collection" className="hover:text-[#141413]">مجموعه فصل</a></li>
                <li><a href="#stylist" className="hover:text-[#141413]">ست کردن هوشمند</a></li>
                <li><a href="#try-on" className="hover:text-[#141413]">پرو آنلاین AR</a></li>
                <li>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide(true)}
                    className="inline-flex items-center gap-1 hover:text-[#141413] cursor-pointer"
                  >
                    <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>راهنمای سایز</span>
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#141413] mb-3">شوروم تهران</p>
              <p className="text-xs leading-6 text-[#5C5C57]">
                خیابان فرشته، تقاطع چناران، پلاک ۴۲
                <br />
                همه‌روزه ۱۰:۳۰ تا ۲۱:۳۰
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#141413] mb-3">تماس و پشتیبانی</p>
              <p className="text-xs leading-6 text-[#5C5C57] tabular-nums">
                ۰۲۱-۲۲۰۰۴۸۱۰
                <br />
                hello@sonera-boutique.ir
              </p>
            </div>
          </div>

          <div className="mt-10 border-t border-[#E2E2DE] pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#5C5C57]">
            <p>© ۱۴۰۵ بوتیک لباس مردانه سونرا. تمامی حقوق محفوظ است.</p>
            <p>طراحی‌شده برای استایل مدرن و انتخاب هوشمندانه</p>
          </div>
        </div>
      </footer>

      {showSizeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="جدول راهنمای سایز سونرا"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSizeGuide(false);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#F7F7F5] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E2DE] pb-3">
              <h3 className="text-base font-bold text-[#141413]">
                جدول راهنمای سایز (سانتی‌متر)
              </h3>
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                aria-label="بستن راهنمای سایز"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E2DE] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-right text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#E2E2DE] text-[#5C5C57]">
                    <th className="py-2.5 font-semibold">سایز</th>
                    <th className="py-2.5 font-semibold">دور سینه</th>
                    <th className="py-2.5 font-semibold">دور کمر</th>
                    <th className="py-2.5 font-semibold">عرض شانه</th>
                    <th className="py-2.5 font-semibold">قد لباس</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_CHART.map((row) => (
                    <tr key={row.size} className="border-b border-[#E2E2DE]/60 text-[#141413]">
                      <td className="py-2.5 font-bold">{row.size}</td>
                      <td className="py-2.5">{row.chest}</td>
                      <td className="py-2.5">{row.waist}</td>
                      <td className="py-2.5">{row.shoulder}</td>
                      <td className="py-2.5">{row.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
