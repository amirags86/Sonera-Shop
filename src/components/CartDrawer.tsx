import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD } from '../data/catalog';
import type { CartItem, OrderReceipt } from '../types/boutique';
import {
  calculateCartSummary,
  createOrderReceipt,
  validateCheckoutForm,
  type CheckoutFormData,
} from '../utils/cart';
import { formatToman, toPersianDigits } from '../utils/format';
import { GarmentSvg } from './GarmentSvg';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  lastReceipt: OrderReceipt | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onCompleteOrder: (receipt: OrderReceipt) => void;
  onClearReceipt: () => void;
}

const INITIAL_FORM: CheckoutFormData = {
  customerName: '',
  phone: '',
  city: 'تهران',
  address: '',
  postalCode: '',
  paymentMethod: 'online',
};

export function CartDrawer({
  open,
  items,
  lastReceipt,
  onClose,
  onUpdateQty,
  onCompleteOrder,
  onClearReceipt,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'receipt'>('bag');
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});

  useEffect(() => {
    if (!open) return;
    if (lastReceipt && items.length === 0) {
      setStep('receipt');
    } else if (step === 'receipt' && items.length > 0) {
      setStep('bag');
    }
  }, [open, items.length, lastReceipt]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const summary = calculateCartSummary(items);
  const progressPct = Math.min(
    100,
    Math.round(((summary.subtotal - summary.bundleDiscount) / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateCheckoutForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    const seq = 1040 + Math.floor((Date.now() % 900) / 3);
    const receipt = createOrderReceipt(items, form, seq);
    onCompleteOrder(receipt);
    setForm(INITIAL_FORM);
    setStep('receipt');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-[#141413]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="سبد خرید سونرا"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-sm flex-col bg-[#F7F7F5] shadow-2xl mr-auto">
        <div className="flex items-center justify-between border-b border-[#E2E2DE] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#1E3A34]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#141413]">
              {step === 'bag'
                ? `سبد خرید (${toPersianDigits(summary.itemCount)})`
                : step === 'checkout'
                ? 'تکمیل اطلاعات ارسال'
                : 'سفارش ثبت شد'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن سبد خرید"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E2DE] text-[#141413] hover:bg-[#EFEFED] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {step === 'receipt' && lastReceipt ? (
          <div className="flex flex-1 flex-col overflow-y-auto p-6 space-y-5">
            <div className="rounded-xl border border-[#1E3A34]/25 bg-[#F4F7F6] p-5 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-9 w-9 text-[#1E3A34]" aria-hidden="true" />
              <p className="text-sm font-bold text-[#141413]">
                سفارش شما با موفقیت ثبت شد
              </p>
              <p className="text-xs text-[#5C5C57] tabular-nums">
                شماره پیگیری: <strong className="font-mono text-[#141413]">{lastReceipt.orderNumber}</strong>
              </p>
            </div>

            <div className="space-y-2 border-y border-[#E2E2DE] py-4 text-xs text-[#5C5C57]">
              <p>
                <strong className="text-[#141413]">گیرنده: </strong>
                {lastReceipt.customerName} ({lastReceipt.phone})
              </p>
              <p>
                <strong className="text-[#141413]">نشانی: </strong>
                {lastReceipt.city}، {lastReceipt.address}
              </p>
              <p>
                <strong className="text-[#141413]">روش پرداخت: </strong>
                {lastReceipt.paymentMethod === 'cod' ? 'پرداخت در محل' : 'پرداخت آنلاین'}
              </p>
            </div>

            <div className="space-y-2">
              {lastReceipt.items.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between text-xs text-[#141413]"
                >
                  <span>
                    {item.name} ({item.size}) × {toPersianDigits(item.quantity)}
                  </span>
                  <span className="tabular-nums font-medium">
                    {formatToman(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-[#E2E2DE] pt-3 text-sm font-bold text-[#141413]">
                <span>مبلغ کل</span>
                <span className="tabular-nums">{formatToman(lastReceipt.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClearReceipt();
                setStep('bag');
                onClose();
              }}
              className="mt-auto min-h-[44px] w-full rounded-lg bg-[#1E3A34] px-4 py-2.5 text-sm font-medium text-[#F7F7F5] hover:bg-[#152B26] cursor-pointer"
            >
              بازگشت به فروشگاه
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center gap-3">
            <ShoppingBag className="h-10 w-10 text-[#B8B8B2]" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#141413]">سبد خرید شما خالی است</p>
            <p className="text-xs leading-6 text-[#5C5C57]">
              می‌توانید محصولات مورد نظر را از مجموعه انتخاب کنید یا در بخش ست هوشمند، یک استایل کامل با تخفیف ۱۰ درصدی بسازید.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 inline-flex min-h-[40px] items-center rounded-lg border border-[#141413] px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
            >
              مشاهده مجموعه
            </button>
          </div>
        ) : step === 'bag' ? (
          <>
            {/* Free shipping indicator */}
            <div className="border-b border-[#E2E2DE] bg-white px-6 py-3">
              <p className="text-xs text-[#5C5C57]">
                {summary.remainingForFreeShipping === 0
                  ? 'سفارش شما مشمول ارسال رایگان شد.'
                  : `${formatToman(summary.remainingForFreeShipping)} تا ارسال رایگان باقی است.`}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEFED]">
                <div
                  className="h-full bg-[#1E3A34] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3 border-b border-[#E2E2DE] pb-4 last:border-b-0"
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#EFEFED] flex items-center justify-center">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <GarmentSvg
                        kind={item.svgKind}
                        color={item.colorHex}
                        accentColor="#181817"
                        className="h-20 w-16"
                      />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#141413] truncate">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -item.quantity)}
                        aria-label={`حذف ${item.name}`}
                        className="text-[#8C8C86] hover:text-[#7A2323] cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-1 text-xs text-[#5C5C57]">
                      {item.colorName} · سایز {item.size}
                    </p>

                    <div className="mt-auto pt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-[#E2E2DE] bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={`کاهش تعداد ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#141413] hover:bg-[#EFEFED] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {toPersianDigits(item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={`افزایش تعداد ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#141413] hover:bg-[#EFEFED] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="text-xs font-semibold text-[#141413] tabular-nums">
                        {formatToman(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E2E2DE] bg-white px-6 py-5 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#5C5C57]">
                  <span>جمع کالاها</span>
                  <span className="tabular-nums">{formatToman(summary.subtotal)}</span>
                </div>
                {summary.bundleDiscount > 0 && (
                  <div className="flex justify-between text-[#1E3A34] font-medium">
                    <span>تخفیف ست کامل (۱۰٪)</span>
                    <span className="tabular-nums">−{formatToman(summary.bundleDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5C5C57]">
                  <span>هزینه ارسال</span>
                  <span className="tabular-nums">
                    {summary.shippingFee === 0 ? 'رایگان' : formatToman(summary.shippingFee)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between border-t border-[#E2E2DE] pt-3 text-base font-bold text-[#141413]">
                <span>مبلغ قابل پرداخت</span>
                <span className="tabular-nums">{formatToman(summary.total)}</span>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="min-h-[46px] w-full rounded-lg bg-[#1E3A34] px-4 py-3 text-sm font-semibold text-[#F7F7F5] hover:bg-[#152B26] cursor-pointer"
              >
                ادامه و ثبت سفارش
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden" noValidate>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-semibold text-[#141413] mb-1.5">
                  نام و نام خانوادگی
                </label>
                <input
                  id="chk-name"
                  type="text"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="min-h-[42px] w-full rounded-lg border border-[#E2E2DE] bg-white px-3 text-sm text-[#141413]"
                  placeholder="مثال: علیرضا محمدی"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-[#7A2323]">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-xs font-semibold text-[#141413] mb-1.5">
                  شماره موبایل
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="min-h-[42px] w-full rounded-lg border border-[#E2E2DE] bg-white px-3 text-sm text-[#141413] tabular-nums"
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#7A2323]">{errors.phone}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="chk-city" className="block text-xs font-semibold text-[#141413] mb-1.5">
                    شهر
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="min-h-[42px] w-full rounded-lg border border-[#E2E2DE] bg-white px-3 text-sm text-[#141413]"
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-[#7A2323]">{errors.city}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="chk-postal" className="block text-xs font-semibold text-[#141413] mb-1.5">
                    کد پستی ۱۰ رقمی
                  </label>
                  <input
                    id="chk-postal"
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    className="min-h-[42px] w-full rounded-lg border border-[#E2E2DE] bg-white px-3 text-sm text-[#141413] tabular-nums"
                    placeholder="۱۹۶۶۸۱۳۴۵۱"
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-xs text-[#7A2323]">{errors.postalCode}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="chk-address" className="block text-xs font-semibold text-[#141413] mb-1.5">
                  نشانی دقیق تحویل
                </label>
                <textarea
                  id="chk-address"
                  rows={3}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-[#E2E2DE] bg-white px-3 py-2 text-sm text-[#141413]"
                  placeholder="خیابان، کوچه، پلاک، واحد"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-[#7A2323]">{errors.address}</p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-[#141413] mb-2">روش پرداخت</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={form.paymentMethod === 'online'}
                    onClick={() => setForm({ ...form, paymentMethod: 'online' })}
                    className={`min-h-[42px] rounded-lg border text-xs font-medium cursor-pointer ${
                      form.paymentMethod === 'online'
                        ? 'border-[#1E3A34] bg-[#1E3A34] text-[#F7F7F5]'
                        : 'border-[#E2E2DE] bg-white text-[#141413]'
                    }`}
                  >
                    پرداخت آنلاین
                  </button>
                  <button
                    type="button"
                    aria-pressed={form.paymentMethod === 'cod'}
                    onClick={() => setForm({ ...form, paymentMethod: 'cod' })}
                    className={`min-h-[42px] rounded-lg border text-xs font-medium cursor-pointer ${
                      form.paymentMethod === 'cod'
                        ? 'border-[#1E3A34] bg-[#1E3A34] text-[#F7F7F5]'
                        : 'border-[#E2E2DE] bg-white text-[#141413]'
                    }`}
                  >
                    پرداخت در محل
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-[#E2E2DE] bg-white px-6 py-4 space-y-3">
              <div className="flex justify-between text-sm font-bold text-[#141413]">
                <span>جمع نهایی</span>
                <span className="tabular-nums">{formatToman(summary.total)}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="min-h-[44px] rounded-lg border border-[#E2E2DE] px-4 text-xs font-medium text-[#141413] hover:border-[#141413] cursor-pointer"
                >
                  بازگشت
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] flex-1 rounded-lg bg-[#1E3A34] px-4 text-sm font-semibold text-[#F7F7F5] hover:bg-[#152B26] cursor-pointer"
                >
                  ثبت نهایی سفارش
                </button>
              </div>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
