import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog';
import {
  areColorsHarmonious,
  buildOutfitTotals,
  generateSmartOutfit,
  getRecommendedPairings,
} from './stylistEngine';

test('color harmony matches complementary menswear families', () => {
  assert.equal(areColorsHarmonious('slate-green', 'light-neutral'), true);
  assert.equal(areColorsHarmonious('dark-neutral', 'earth'), true);
  assert.equal(areColorsHarmonious('navy', 'navy'), true);
});

test('smart outfit omits outerwear in summer unless locked', () => {
  const summerOutfit = generateSmartOutfit(PRODUCTS, {
    occasion: 'daily',
    season: 'summer',
    style: 'minimal',
    build: 'متوسط',
  });
  assert.equal(summerOutfit.outerwear, undefined);
  assert.equal(summerOutfit.tops.product.category, 'tops');
  assert.equal(summerOutfit.trousers.product.category, 'trousers');

  const lockedCoat = PRODUCTS.find((p) => p.id === 'coat-kaveh')!;
  const lockedSummer = generateSmartOutfit(
    PRODUCTS,
    { occasion: 'daily', season: 'summer', style: 'minimal', build: 'متوسط' },
    {
      outerwear: {
        product: lockedCoat,
        color: lockedCoat.colors[0],
        locked: true,
      },
    }
  );
  assert.equal(lockedSummer.outerwear?.product.id, 'coat-kaveh');
  assert.equal(lockedSummer.outerwear?.locked, true);
});

test('smart outfit computes 10% bundle discount when 3 or more pieces are paired', () => {
  const autumnOutfit = generateSmartOutfit(PRODUCTS, {
    occasion: 'business',
    season: 'autumn',
    style: 'classic',
    build: 'چهارشانه',
  });
  assert.ok(autumnOutfit.outerwear);
  assert.ok(autumnOutfit.bundleDiscount > 0);
  assert.equal(autumnOutfit.finalPrice, autumnOutfit.totalPrice - autumnOutfit.bundleDiscount);

  const twoPieces = buildOutfitTotals([autumnOutfit.tops, autumnOutfit.trousers]);
  assert.equal(twoPieces.bundleDiscount, 0);
  assert.equal(twoPieces.finalPrice, twoPieces.totalPrice);
});

test('recommended pairings exclude the base product and its own category', () => {
  const coat = PRODUCTS.find((p) => p.id === 'coat-kaveh')!;
  const recs = getRecommendedPairings(PRODUCTS, coat);
  assert.equal(recs.length, 3);
  for (const rec of recs) {
    assert.notEqual(rec.id, coat.id);
    assert.notEqual(rec.category, coat.category);
  }
});

test('catalog contains 100 unique menswear products with real local images', () => {
  assert.equal(PRODUCTS.length, 100);
  const ids = new Set(PRODUCTS.map((p) => p.id));
  const names = new Set(PRODUCTS.map((p) => p.name));
  assert.equal(ids.size, 100);
  assert.equal(names.size, 100);
  for (const product of PRODUCTS) {
    assert.ok(product.price > 0, `Invalid price for ${product.id}`);
    assert.ok(
      product.image && product.image.startsWith('/src/assets/images/'),
      `Missing local image for ${product.id}`
    );
    assert.ok(product.colors.length >= 2, `Missing colorways for ${product.id}`);
  }
});
