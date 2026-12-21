import { useMemo, useState } from 'react';
import {
  Bookmark,
  Camera,
  Check,
  Loader2,
  Lock,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Unlock,
  Wand2,
} from 'lucide-react';
import { OCCASIONS, SEASONS, STYLES } from '../data/catalog';
import type {
  AiStylistAdvice,
  OutfitPieceSelection,
  OutfitPreferences,
  OutfitSlot,
  Product,
  ProductColor,
  SavedOutfit,
} from '../types/boutique';
import { formatToman, toPersianDigits } from '../utils/format';
import {
  generateSmartOutfit,
  getSwapCandidates,
} from '../utils/stylistEngine';
import { GarmentSvg } from './GarmentSvg';

interface SmartStylistSectionProps {
  products: Product[];
  preferences: OutfitPreferences;
  onChangePreferences: (next: OutfitPreferences) => void;
  lockedPieces: Partial<Record<OutfitSlot, OutfitPieceSelection>>;
  onChangeLockedPieces: (
    next: Partial<Record<OutfitSlot, OutfitPieceSelection>>
  ) => void;
  savedOutfits: SavedOutfit[];
  onSaveOutfit: (outfit: SavedOutfit) => void;
  onDeleteSavedOutfit: (id: string) => void;
  onLoadSavedOutfit: (saved: SavedOutfit) => void;
  onAddOutfitToCart: (pieces: OutfitPieceSelection[]) => void;
  onSendOutfitToTryOn: (pieces: OutfitPieceSelection[]) => void;
}

const SLOT_LABELS: Record<OutfitSlot, string> = {
  outerwear: 'لایه رویی',
  tops: 'بالاپوش',
  trousers: 'شلوار',
  accessories: 'اکسسوری',
};

const BUILDS: Array<OutfitPreferences['build']> = ['لاغر', 'متوسط', 'چهارشانه'];

export function SmartStylistSection({
  products,
  preferences,
  onChangePreferences,
  lockedPieces,
  onChangeLockedPieces,
  savedOutfits,
  onSaveOutfit,
  onDeleteSavedOutfit,
  onLoadSavedOutfit,
  onAddOutfitToCart,
  onSendOutfitToTryOn,
}: SmartStylistSectionProps) {
  const [variationSeed, setVariationSeed] = useState(0);
  const [userNote, setUserNote] = useState('');
  const [aiAdvice, setAiAdvice] = useState<AiStylistAdvice | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const outfit = useMemo(
    () => generateSmartOutfit(products, preferences, lockedPieces, variationSeed),
    [products, preferences, lockedPieces, variationSeed]
  );

  const activePieces = useMemo(() => {
    const order: OutfitSlot[] = ['outerwear', 'tops', 'trousers', 'accessories'];
    return order
      .map((slot) => ({ slot, piece: outfit[slot] }))
      .filter((entry): entry is { slot: OutfitSlot; piece: OutfitPieceSelection } =>
        Boolean(entry.piece)
      );
  }, [outfit]);

  const handleToggleLock = (slot: OutfitSlot, piece: OutfitPieceSelection) => {
    const next = { ...lockedPieces };
    if (next[slot]) {
      delete next[slot];
    } else {
      next[slot] = { ...piece, locked: true };
    }
    onChangeLockedPieces(next);
  };

  const handleSwapPiece = (slot: OutfitSlot, current: OutfitPieceSelection) => {
    const candidates = getSwapCandidates(products, slot, current.product.id);
    if (candidates.length === 0) return;
    const nextProduct = candidates[variationSeed % candidates.length] ?? candidates[0];
    const nextColor = nextProduct.colors[0];
    onChangeLockedPieces({
      ...lockedPieces,
      [slot]: { product: nextProduct, color: nextColor, locked: true },
    });
    setVariationSeed((s) => s + 1);
    setAiAdvice(null);
  };

  const handleSelectColor = (
    slot: OutfitSlot,
    product: Product,
    color: ProductColor
  ) => {
    onChangeLockedPieces({
      ...lockedPieces,
      [slot]: { product, color, locked: true },
    });
    setAiAdvice(null);
  };

  const handleSaveCurrent = () => {
    const selections: SavedOutfit['selections'] = {};
    for (const { slot, piece } of activePieces) {
      selections[slot] = { productId: piece.product.id, colorId: piece.color.id };
    }
    const occLabel =
      OCCASIONS.find((o) => o.id === preferences.occasion)?.label ?? 'ست سونرا';
    const styleLabel =
      STYLES.find((s) => s.id === preferences.style)?.label ?? '';
    onSaveOutfit({
      id: `outfit-${Date.now()}`,
      name: `${occLabel} · ${styleLabel}`,
      createdAt: new Date().toLocaleDateString('fa-IR'),
      occasion: preferences.occasion,
      season: preferences.season,
      style: preferences.style,
      selections,
      totalPrice: outfit.finalPrice,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleAskAiStylist = async () => {
    setAiLoading(true);
    setAiError(null);

    try {
      const occasionLabel =
        OCCASIONS.find((o) => o.id === preferences.occasion)?.label ?? preferences.occasion;
      const seasonLabel =
        SEASONS.find((s) => s.id === preferences.season)?.label ?? preferences.season;
      const styleLabel =
        STYLES.find((s) => s.id === preferences.style)?.label ?? preferences.style;

      const response = await fetch('/api/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          occasion: occasionLabel,
          season: seasonLabel,
          style: styleLabel,
          build: preferences.build,
          userNote,
          items: activePieces.map(({ piece }) => ({
            name: piece.product.name,
            category: piece.product.categoryLabel,
            colorName: piece.color.name,
            material: piece.product.material,
            fit: piece.product.fitFa,
          })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setAiError(payload?.error || 'دریافت تحلیل هوشمند انجام نشد.');
        return;
      }

      if (payload?.advice) {
        setAiAdvice(payload.advice as AiStylistAdvice);
      } else {
        setAiError('پاسخ معتبری از استایلیست دریافت نشد.');
      }
    } catch {
      setAiError('ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section
      id="stylist"
      className="border-y border-[#E2E2DE] bg-[#EFEFED]/75 py-10 lg:py-12"
    >
      <div className="mx-auto max-w-[1160px] px-4 lg:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-medium text-[#5C5C57]">
              ۰۲. استودیوی ترکیب هوشمند
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-[#141413]">
              ست کردن هوشمند لباس
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-6 text-[#5C5C57]">
              موقعیت، فصل و سبک دلخواهتان را مشخص کنید؛ موتور هارمونی سونرا بهترین ترکیب را پیشنهاد می‌دهد و می‌توانید با قفل‌کردن هر آیتم، کل استایل را حول آن بچینید.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setVariationSeed((prev) => prev + 1);
              setAiAdvice(null);
            }}
            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 self-start rounded-lg border border-[#141413] bg-white px-3.5 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F7F7F5] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ترکیب جدید</span>
          </button>
        </div>

        {/* Main workspace grid */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-4 space-y-3.5 rounded-xl border border-[#E2E2DE] bg-[#F7F7F5] p-4">
            <div>
              <p className="text-[11px] font-semibold text-[#141413] mb-1.5">موقعیت</p>
              <div className="grid grid-cols-1 gap-1">
                {OCCASIONS.map((item) => {
                  const active = preferences.occasion === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onChangePreferences({ ...preferences, occasion: item.id });
                        setAiAdvice(null);
                      }}
                      className={`flex min-h-[34px] items-center justify-between rounded-md px-2.5 py-1 text-right transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1E3A34] text-[#F7F7F5]'
                          : 'bg-white border border-[#E2E2DE] text-[#141413] hover:border-[#141413]/40'
                      }`}
                    >
                      <span className="text-xs font-medium">{item.label}</span>
                      <span
                        className={`text-[10px] ${
                          active ? 'text-[#E2E2DE]' : 'text-[#5C5C57]'
                        }`}
                      >
                        {item.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-[#141413] mb-1.5">فصل و دما</p>
              <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#EFEFED] p-1">
                {SEASONS.map((item) => {
                  const active = preferences.season === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onChangePreferences({ ...preferences, season: item.id });
                        setAiAdvice(null);
                      }}
                      className={`min-h-[30px] rounded-md px-1.5 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-[#141413] shadow-xs'
                          : 'text-[#5C5C57] hover:text-[#141413]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-[#141413] mb-1.5">سبک پوشش</p>
              <div className="grid grid-cols-2 gap-1.5">
                {STYLES.map((item) => {
                  const active = preferences.style === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onChangePreferences({ ...preferences, style: item.id });
                        setAiAdvice(null);
                      }}
                      className={`min-h-[32px] rounded-md px-2.5 text-[11px] font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[#1E3A34] bg-[#1E3A34] text-[#F7F7F5]'
                          : 'border-[#E2E2DE] bg-white text-[#141413] hover:border-[#141413]/40'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-[#141413] mb-1.5">فرم اندام</p>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#EFEFED] p-1">
                {BUILDS.map((b) => {
                  const active = preferences.build === b;
                  return (
                    <button
                      key={b}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onChangePreferences({ ...preferences, build: b });
                        setAiAdvice(null);
                      }}
                      className={`min-h-[30px] rounded-md px-1.5 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-[#141413] shadow-xs'
                          : 'text-[#5C5C57] hover:text-[#141413]'
                      }`}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="stylist-note"
                className="block text-[11px] font-semibold text-[#141413] mb-1.5"
              >
                نکته دلخواه برای استایلیست هوش مصنوعی
              </label>
              <input
                id="stylist-note"
                type="text"
                value={userNote}
                onChange={(e) => setUserNote(e.target.value)}
                placeholder="مثلاً: رنگ‌های گرم یا قد ۱۸۳"
                className="min-h-[36px] w-full rounded-lg border border-[#E2E2DE] bg-white px-3 text-xs text-[#141413] placeholder:text-[#8C8C86] focus:border-[#1E3A34]"
              />
            </div>

            <button
              type="button"
              onClick={handleAskAiStylist}
              disabled={aiLoading}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#141413] px-3 py-2 text-xs font-medium text-[#F7F7F5] transition-colors hover:bg-[#1E3A34] disabled:opacity-60 cursor-pointer"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>در حال تحلیل ست...</span>
                </>
              ) : (
                <>
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>دریافت مشاوره هوشمند سونرا</span>
                </>
              )}
            </button>
          </div>

          {/* Outfit Board Column */}
          <div className="lg:col-span-8 space-y-4">
            {/* Outfit garment cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activePieces.map(({ slot, piece }) => {
                const isLocked = Boolean(lockedPieces[slot]);
                return (
                  <article
                    key={slot}
                    className="flex gap-3 rounded-xl border border-[#E2E2DE] bg-white p-3"
                  >
                    <div className="h-24 w-19 shrink-0 overflow-hidden rounded-lg bg-[#EFEFED] flex items-center justify-center">
                      {piece.product.image ? (
                        <img
                          src={piece.product.image}
                          alt={piece.product.name}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full object-cover ${
                            piece.product.category === 'accessories' ? 'object-center' : 'object-top'
                          }`}
                        />
                      ) : (
                        <GarmentSvg
                          kind={piece.product.svgKind}
                          color={piece.color.hex}
                          accentColor={piece.color.accentHex}
                          className="h-[88%] w-[88%]"
                        />
                      )}
                    </div>

                    <div className="flex flex-1 flex-col min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-medium text-[#5C5C57]">
                          {SLOT_LABELS[slot]}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleLock(slot, piece)}
                            aria-label={
                              isLocked
                                ? `باز کردن قفل ${piece.product.name}`
                                : `قفل کردن ${piece.product.name}`
                            }
                            title={isLocked ? 'قفل‌شده (در ترکیب جدید ثابت می‌ماند)' : 'قفل کردن آیتم'}
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                              isLocked
                                ? 'border-[#1E3A34] bg-[#1E3A34] text-[#F7F7F5]'
                                : 'border-[#E2E2DE] text-[#5C5C57] hover:text-[#141413]'
                            }`}
                          >
                            {isLocked ? (
                              <Lock className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Unlock className="h-3 w-3" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSwapPiece(slot, piece)}
                            aria-label={`تعویض ${piece.product.name}`}
                            title="جایگزینی با مدل دیگر"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E2DE] text-[#5C5C57] hover:text-[#141413] cursor-pointer"
                          >
                            <RefreshCw className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <h3 className="mt-0.5 text-xs font-semibold text-[#141413] truncate">
                        {piece.product.name}
                      </h3>

                      <div className="mt-1.5 flex items-center gap-1.5">
                        {piece.product.colors.map((c) => {
                          const active = c.id === piece.color.id;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => handleSelectColor(slot, piece.product, c)}
                              aria-label={`انتخاب رنگ ${c.name} برای ${piece.product.name}`}
                              aria-pressed={active}
                              className={`h-3.5 w-3.5 rounded-full border cursor-pointer ${
                                active
                                  ? 'border-[#141413] ring-1 ring-[#141413] ring-offset-1'
                                  : 'border-[#141413]/20'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          );
                        })}
                        <span className="text-[10px] text-[#5C5C57] mr-0.5 truncate">
                          {piece.color.name}
                        </span>
                      </div>

                      <p className="mt-auto pt-1.5 text-xs font-semibold text-[#141413] tabular-nums">
                        {formatToman(piece.product.price)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Color harmony & summary panel */}
            <div className="rounded-xl border border-[#E2E2DE] bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-lg">
                  <h3 className="text-sm font-bold text-[#141413]">
                    {outfit.harmonyTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-[#5C5C57]">
                    {outfit.harmonyReason}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    {outfit.palette.map((swatch, idx) => (
                      <div key={`${swatch.hex}-${idx}`} className="flex items-center gap-1.5">
                        <span
                          className="h-3 w-3 rounded-full border border-[#141413]/15"
                          style={{ backgroundColor: swatch.hex }}
                          aria-hidden="true"
                        />
                        <span className="text-[11px] text-[#5C5C57]">{swatch.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="shrink-0 sm:text-left border-t border-[#E2E2DE] pt-3 sm:border-t-0 sm:pt-0">
                  <p className="text-[11px] text-[#5C5C57]">
                    مجموع {toPersianDigits(activePieces.length)} تکه
                  </p>
                  {outfit.bundleDiscount > 0 && (
                    <p className="mt-0.5 text-[11px] text-[#1E3A34] font-medium tabular-nums">
                      تخفیف ست (۱۰٪): −{formatToman(outfit.bundleDiscount)}
                    </p>
                  )}
                  <p className="mt-0.5 text-lg font-bold text-[#141413] tabular-nums">
                    {formatToman(outfit.finalPrice)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E2DE] pt-3.5">
                <button
                  type="button"
                  onClick={() => onAddOutfitToCart(activePieces.map((entry) => entry.piece))}
                  className="inline-flex min-h-[38px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg bg-[#1E3A34] px-4 py-2 text-xs font-medium text-[#F7F7F5] transition-colors hover:bg-[#152B26] whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>افزودن کل ست به سبد</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSendOutfitToTryOn(activePieces.map((entry) => entry.piece))}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[#141413] px-3.5 py-2 text-xs font-medium text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F7F7F5] whitespace-nowrap cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>پرو آنلاین این ست</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveCurrent}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[#E2E2DE] px-3.5 py-2 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413] whitespace-nowrap cursor-pointer"
                >
                  {savedNotice ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1E3A34]" aria-hidden="true" />
                      <span>ذخیره شد</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ذخیره ست</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live AI Stylist Feedback */}
            {aiError && (
              <div
                role="alert"
                className="rounded-xl border border-[#A63A3A]/30 bg-[#FDF3F3] p-4 text-sm text-[#7A2323]"
              >
                {aiError}
              </div>
            )}

            {aiAdvice && (
              <div className="rounded-xl border border-[#1E3A34]/25 bg-[#F4F7F6] p-6 space-y-4">
                <div>
                  <p className="text-xs font-medium text-[#1E3A34]">
                    تحلیل استایلیست هوشمند سونرا
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#141413]">
                    {aiAdvice.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#2C2C29]">
                    {aiAdvice.verdict}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 pt-3 border-t border-[#1E3A34]/15 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-[#141413]">نحوه لایه‌بندی</p>
                    <p className="mt-1 text-xs leading-6 text-[#5C5C57]">{aiAdvice.layeringTip}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#141413]">هماهنگی رنگی</p>
                    <p className="mt-1 text-xs leading-6 text-[#5C5C57]">{aiAdvice.colorHarmony}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#141413]">پیشنهاد اکسسوری</p>
                    <p className="mt-1 text-xs leading-6 text-[#5C5C57]">{aiAdvice.accessoryTip}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#141413]">نکته تکمیلی</p>
                    <p className="mt-1 text-xs leading-6 text-[#5C5C57]">{aiAdvice.groomingTip}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Saved Outfits list */}
            {savedOutfits.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-semibold text-[#5C5C57] mb-3">
                  ست‌های ذخیره‌شده شما ({toPersianDigits(savedOutfits.length)})
                </p>
                <div className="flex flex-wrap gap-2">
                  {savedOutfits.map((saved) => (
                    <div
                      key={saved.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#E2E2DE] bg-white px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => onLoadSavedOutfit(saved)}
                        className="font-medium text-[#141413] hover:text-[#1E3A34] cursor-pointer"
                      >
                        {saved.name} · <span className="tabular-nums text-[#5C5C57]">{formatToman(saved.totalPrice)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedOutfit(saved.id)}
                        aria-label={`حذف ست ${saved.name}`}
                        className="text-[#8C8C86] hover:text-[#7A2323] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
