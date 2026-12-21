import {
  BUNDLE_DISCOUNT_RATE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../data/catalog';
import type { CartItem, OrderReceipt } from '../types/boutique';
import { formatOrderNumber } from './format';

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  bundleDiscount: number;
  shippingFee: number;
  remainingForFreeShipping: number;
  total: number;
}

export function addOrIncrementCartItem(
  items: CartItem[],
  incoming: Omit<CartItem, 'quantity'>
): CartItem[] {
  const existingIndex = items.findIndex((item) => item.key === incoming.key);
  if (existingIndex === -1) {
    return [...items, { ...incoming, quantity: 1 }];
  }
  return items.map((item, idx) =>
    idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
  );
}

export function updateCartItemQuantity(
  items: CartItem[],
  key: string,
  delta: number
): CartItem[] {
  return items
    .map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
}

export function calculateCartSummary(items: CartItem[]): CartSummary {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Apply 10% bundle discount if 3+ distinct bundle items share a bundleGroupId OR 3+ total pieces
  const bundleGroups = new Map<string, number>();
  for (const item of items) {
    if (item.bundleGroupId) {
      bundleGroups.set(
        item.bundleGroupId,
        (bundleGroups.get(item.bundleGroupId) ?? 0) + 1
      );
    }
  }
  const hasCompleteBundle = Array.from(bundleGroups.values()).some((count) => count >= 3);
  const bundleDiscount =
    hasCompleteBundle || itemCount >= 3
      ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE)
      : 0;

  const afterDiscount = subtotal - bundleDiscount;
  const shippingFee =
    subtotal === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);

  return {
    itemCount,
    subtotal,
    bundleDiscount,
    shippingFee,
    remainingForFreeShipping,
    total: afterDiscount + shippingFee,
  };
}

export interface CheckoutFormData {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
  paymentMethod: 'online' | 'cod';
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormData, string>>;
}

export function validateCheckoutForm(data: CheckoutFormData): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormData, string>> = {};
  if (data.customerName.trim().length < 3) {
    errors.customerName = 'لطفاً نام و نام خانوادگی کامل را وارد کنید.';
  }
  const normalizedPhone = data.phone
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/\s|-/g, '');
  if (!/^09\d{9}$/.test(normalizedPhone)) {
    errors.phone = 'شماره موبایل معتبر با ۰۹ و ۱۱ رقم وارد کنید.';
  }
  if (data.city.trim().length < 2) {
    errors.city = 'نام شهر الزامی است.';
  }
  if (data.address.trim().length < 10) {
    errors.address = 'لطفاً نشانی دقیق‌تر (خیابان، پلاک و واحد) وارد کنید.';
  }
  const normalizedPostal = data.postalCode
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/\s|-/g, '');
  if (!/^\d{10}$/.test(normalizedPostal)) {
    errors.postalCode = 'کد پستی باید ۱۰ رقم باشد.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createOrderReceipt(
  items: CartItem[],
  form: CheckoutFormData,
  sequence: number
): OrderReceipt {
  const summary = calculateCartSummary(items);
  return {
    orderNumber: formatOrderNumber(sequence),
    createdAt: new Date().toISOString(),
    customerName: form.customerName.trim(),
    phone: form.phone.trim(),
    city: form.city.trim(),
    address: form.address.trim(),
    postalCode: form.postalCode.trim(),
    paymentMethod: form.paymentMethod,
    items,
    subtotal: summary.subtotal,
    bundleDiscount: summary.bundleDiscount,
    shippingFee: summary.shippingFee,
    total: summary.total,
  };
}
