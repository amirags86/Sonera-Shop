import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addOrIncrementCartItem,
  calculateCartSummary,
  createOrderReceipt,
  updateCartItemQuantity,
  validateCheckoutForm,
} from './cart';
import { STANDARD_SHIPPING_FEE } from '../data/catalog';
import { formatToman, toPersianDigits } from './format';

const sampleShirt = {
  key: 'shirt-parsa:M:chalk',
  productId: 'shirt-parsa',
  name: 'پیراهن پاپلین یقه ایستاده پارسا',
  categoryLabel: 'پیراهن و بافت',
  price: 1890000,
  size: 'M' as const,
  colorName: 'سفید گچی',
  colorHex: '#F1F0EC',
  svgKind: 'poplin-shirt' as const,
};

test('format helpers output Persian numerals and Toman label', () => {
  assert.equal(toPersianDigits('12345'), '۱۲۳۴۵');
  assert.equal(formatToman(2350000), '۲٬۳۵۰٬۰۰۰ تومان');
});

test('cart adds, increments, and removes items accurately', () => {
  let cart = addOrIncrementCartItem([], sampleShirt);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 1);

  cart = addOrIncrementCartItem(cart, sampleShirt);
  assert.equal(cart[0].quantity, 2);

  cart = updateCartItemQuantity(cart, sampleShirt.key, -2);
  assert.equal(cart.length, 0);
});

test('cart applies shipping below threshold and bundle discount at 3+ items', () => {
  const oneItem = addOrIncrementCartItem([], sampleShirt);
  const s1 = calculateCartSummary(oneItem);
  assert.equal(s1.bundleDiscount, 0);
  assert.equal(s1.shippingFee, STANDARD_SHIPPING_FEE);

  const threeItems = updateCartItemQuantity(oneItem, sampleShirt.key, 2);
  const s3 = calculateCartSummary(threeItems);
  assert.equal(s3.itemCount, 3);
  assert.equal(s3.bundleDiscount, Math.round(sampleShirt.price * 3 * 0.1));
  assert.equal(s3.shippingFee, 0);
  assert.equal(s3.total, s3.subtotal - s3.bundleDiscount);
});

test('checkout validation accepts Persian digits and catches missing fields', () => {
  const invalid = validateCheckoutForm({
    customerName: 'ع',
    phone: '1234',
    city: '',
    address: 'کوتاه',
    postalCode: '123',
    paymentMethod: 'online',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.city);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.postalCode);

  const validForm = {
    customerName: 'علیرضا محمدی',
    phone: '۰۹۱۲۳۴۵۶۷۸۹',
    city: 'تهران',
    address: 'خیابان فرشته، کوچه نیلوفر، پلاک ۲۴، واحد ۳',
    postalCode: '۱۹۶۶۸۱۳۴۵۱',
    paymentMethod: 'cod' as const,
  };
  const valid = validateCheckoutForm(validForm);
  assert.equal(valid.valid, true);

  const receipt = createOrderReceipt(addOrIncrementCartItem([], sampleShirt), validForm, 1042);
  assert.equal(receipt.orderNumber, 'SNR-۱۰۴۲');
  assert.equal(receipt.paymentMethod, 'cod');
});
