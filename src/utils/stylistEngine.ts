import type {
  ColorFamily,
  GeneratedOutfit,
  OutfitPieceSelection,
  OutfitPreferences,
  OutfitSlot,
  Product,
  ProductColor,
} from '../types/boutique';
import { BUNDLE_DISCOUNT_RATE } from '../data/catalog';

const HARMONY_PAIRS: Record<ColorFamily, ColorFamily[]> = {
  'dark-neutral': ['light-neutral', 'earth', 'slate-green', 'navy'],
  'light-neutral': ['dark-neutral', 'earth', 'slate-green', 'navy'],
  earth: ['dark-neutral', 'light-neutral', 'slate-green'],
  'slate-green': ['light-neutral', 'dark-neutral', 'earth'],
  navy: ['light-neutral', 'dark-neutral', 'earth'],
};

const OCCASION_TARGET_FORMALITY: Record<OutfitPreferences['occasion'], number> = {
  daily: 2,
  cafe: 3,
  business: 5,
  evening: 4,
  weekend: 2,
};

const SEASON_TARGET_WARMTH: Record<OutfitPreferences['season'], number> = {
  spring: 2,
  summer: 1,
  autumn: 3,
  winter: 5,
};

export function areColorsHarmonious(a: ColorFamily, b: ColorFamily): boolean {
  if (a === b) return true;
  return HARMONY_PAIRS[a]?.includes(b) ?? false;
}

export function scoreProductForPreferences(
  product: Product,
  prefs: OutfitPreferences
): number {
  let score = 0;
  if (product.occasions.includes(prefs.occasion)) score += 35;
  if (product.seasons.includes(prefs.season)) score += 30;
  if (product.styles.includes(prefs.style)) score += 25;

  const formalityDiff = Math.abs(
    product.formality - OCCASION_TARGET_FORMALITY[prefs.occasion]
  );
  score += Math.max(0, 15 - formalityDiff * 4);

  const warmthDiff = Math.abs(product.warmth - SEASON_TARGET_WARMTH[prefs.season]);
  score += Math.max(0, 15 - warmthDiff * 4);

  if (prefs.build === 'لاغر' && product.fit === 'Relaxed') score += 5;
  if (prefs.build === 'چهارشانه' && (product.fit === 'Regular' || product.fit === 'Slim')) {
    score += 5;
  }

  return score;
}

function pickBestColor(
  product: Product,
  anchorFamilies: ColorFamily[],
  seedOffset: number
): ProductColor {
  if (anchorFamilies.length === 0) {
    return product.colors[seedOffset % product.colors.length];
  }

  // Prefer colors that harmonize with all anchor families yet add gentle tonal contrast
  const scored = product.colors.map((color, idx) => {
    let harmony = 0;
    for (const family of anchorFamilies) {
      if (areColorsHarmonious(color.family, family)) {
        harmony += color.family === family ? 1 : 2;
      }
    }
    return { color, score: harmony * 10 - ((idx + seedOffset) % 3) };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].color;
}

function describeHarmony(selections: OutfitPieceSelection[], prefs: OutfitPreferences): {
  title: string;
  reason: string;
} {
  const families = new Set(selections.map((s) => s.color.family));
  if (families.size === 1) {
    return {
      title: 'هماهنگی مونوکروم معماری',
      reason: 'استفاده از هم‌خانواده‌های رنگی یکدست، قد و فرم اندام را کشیده‌تر و استایل را بی‌تکلف و مدرن نشان می‌دهد.',
    };
  }
  if (families.has('slate-green') && families.has('light-neutral')) {
    return {
      title: 'کنتراست سبز دودی و خنثای روشن',
      reason: 'تلفیق رنگ امضای سونرا با پایه‌های روشن، جلوه‌ای جوان‌پسند و دقیق برای فضاهای شهری و قرارهای روزانه می‌سازد.',
    };
  }
  if (families.has('earth') && families.has('dark-neutral')) {
    return {
      title: 'تعادل گرم خاکی روی بستر ذغالی',
      reason: 'گرمای طبیعی بافت خاکی در کنار ساختار تیره، تعادل بصری بالایی ایجاد می‌کند و بدون نیاز به اکسسوری شلوغ چشم‌نواز است.',
    };
  }
  if (prefs.occasion === 'business') {
    return {
      title: 'پالت رسمی با کنتراست کنترل‌شده',
      reason: 'ترکیب رنگ‌های تیره و خنثی، تمرکز را روی برش و کیفیت پارچه نگه می‌دارد و حضوری مطمئن در جلسات کاری می‌سازد.',
    };
  }
  return {
    title: 'هارمونی متوازن سونرا',
    reason: 'سه سطح روشنایی هماهنگ (پایه روشن، میانی ساختاردار و تکیه‌گاه تیره) ترکیبی قابل‌تکرار و همیشه مرتب پدید می‌آورند.',
  };
}

export function buildOutfitTotals(selections: OutfitPieceSelection[]): {
  totalPrice: number;
  bundleDiscount: number;
  finalPrice: number;
} {
  const totalPrice = selections.reduce((sum, item) => sum + item.product.price, 0);
  const qualifiesForBundle = selections.length >= 3;
  const bundleDiscount = qualifiesForBundle ? Math.round(totalPrice * BUNDLE_DISCOUNT_RATE) : 0;
  return {
    totalPrice,
    bundleDiscount,
    finalPrice: totalPrice - bundleDiscount,
  };
}

export function generateSmartOutfit(
  catalog: Product[],
  prefs: OutfitPreferences,
  locked: Partial<Record<OutfitSlot, OutfitPieceSelection>> = {},
  variationSeed = 0
): GeneratedOutfit {
  const includeOuterwear = prefs.season !== 'summer' || Boolean(locked.outerwear);
  const includeAccessory = prefs.occasion !== 'business' || Boolean(locked.accessories);

  const slotsToFill: OutfitSlot[] = ['tops', 'trousers'];
  if (includeOuterwear) slotsToFill.unshift('outerwear');
  if (includeAccessory) slotsToFill.push('accessories');

  const result: Partial<Record<OutfitSlot, OutfitPieceSelection>> = {};
  const anchorFamilies: ColorFamily[] = [];

  // Place locked selections first so generated pieces harmonize around them
  for (const slot of slotsToFill) {
    if (locked[slot]) {
      result[slot] = { ...locked[slot]!, locked: true };
      anchorFamilies.push(locked[slot]!.color.family);
    }
  }

  for (const slot of slotsToFill) {
    if (result[slot]) continue;
    const candidates = catalog
      .filter((item) => item.category === slot)
      .sort(
        (a, b) =>
          scoreProductForPreferences(b, prefs) - scoreProductForPreferences(a, prefs)
      );

    if (candidates.length === 0) continue;

    const topPool = candidates.slice(0, Math.min(3, candidates.length));
    const chosenProduct = topPool[Math.abs(variationSeed) % topPool.length];
    const chosenColor = pickBestColor(chosenProduct, anchorFamilies, variationSeed);

    result[slot] = {
      product: chosenProduct,
      color: chosenColor,
      locked: false,
    };
    anchorFamilies.push(chosenColor.family);
  }

  const orderedSelections = slotsToFill
    .map((slot) => result[slot])
    .filter((entry): entry is OutfitPieceSelection => Boolean(entry));

  const harmony = describeHarmony(orderedSelections, prefs);
  const totals = buildOutfitTotals(orderedSelections);

  return {
    outerwear: result.outerwear,
    tops: result.tops!,
    trousers: result.trousers!,
    accessories: result.accessories,
    harmonyTitle: harmony.title,
    harmonyReason: harmony.reason,
    palette: orderedSelections.map((s) => ({
      name: s.color.name,
      hex: s.color.hex,
    })),
    ...totals,
  };
}

export function getSwapCandidates(
  catalog: Product[],
  slot: OutfitSlot,
  currentProductId: string
): Product[] {
  const sameSlot = catalog.filter((item) => item.category === slot);
  if (sameSlot.length <= 1) return sameSlot;
  return sameSlot.filter((item) => item.id !== currentProductId);
}

export function getRecommendedPairings(
  catalog: Product[],
  baseProduct: Product
): Product[] {
  const prefs: OutfitPreferences = {
    occasion: baseProduct.occasions[0] ?? 'daily',
    season: baseProduct.seasons[0] ?? 'autumn',
    style: baseProduct.styles[0] ?? 'minimal',
    build: 'متوسط',
  };

  return catalog
    .filter((item) => item.id !== baseProduct.id && item.category !== baseProduct.category)
    .sort(
      (a, b) => scoreProductForPreferences(b, prefs) - scoreProductForPreferences(a, prefs)
    )
    .slice(0, 3);
}
