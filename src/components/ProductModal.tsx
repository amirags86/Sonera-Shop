import { useEffect, useState } from 'react';
import { Camera, Layers, ShoppingBag, X } from 'lucide-react';
import type { GarmentSize, Product, ProductColor } from '../types/boutique';
import { formatToman } from '../utils/format';
import { getRecommendedPairings } from '../utils/stylistEngine';
import { GarmentSvg } from './GarmentSvg';

interface ProductModalProps {
  product: Product;
  initialColor: ProductColor;
  catalog: Product[];
  onClose: () => void;
  onAddToCart: (product: Product, color: ProductColor, size: GarmentSize) => void;
  onTryOn: (product: Product, color: ProductColor) => void;
  onMatchInStylist: (product: Product, color: ProductColor) => void;
  onSelectPairing: (product: Product) => void;
}

export function ProductModal({
  product,
  initialColor,
  catalog,
  onClose,
  onAddToCart,
  onTryOn,
  onMatchInStylist,
  onSelectPairing,
}: ProductModalProps) {
  const [selectedColor, setSelectedColor] = useState<ProductColor>(initialColor);
  const [selectedSize, setSelectedSize] = useState<GarmentSize>(
    product.sizes.includes('M') ? 'M' : product.sizes[0]
  );

  useEffect(() => {
    setSelectedColor(initialColor);
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
  }, [product, initialColor]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const pairings = getRecommendedPairings(catalog, product);
  const showPhoto = Boolean(product.image);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#F7F7F5] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن جزئیات محصول"
          className="absolute left-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#141413] border border-[#E2E2DE] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Media Side */}
          <div className="aspect-[4/5] md:aspect-auto md:min-h-[420px] bg-[#EFEFED] flex items-center justify-center overflow-hidden">
            {showPhoto ? (
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${
                  product.category === 'accessories' ? 'object-center' : 'object-top'
                }`}
              />
            ) : (
              <GarmentSvg
                kind={product.svgKind}
                color={selectedColor.hex}
                accentColor={selectedColor.accentHex}
                className="h-[78%] w-[78%]"
              />
            )}
          </div>

          {/* Purchase Module Side */}
          <div className="flex flex-col p-5 sm:p-6">
            <p className="text-[11px] font-medium text-[#5C5C57]">
              {product.categoryLabel} · {product.fitFa}
            </p>
            <h2
              id="product-modal-title"
              className="mt-1 text-lg font-bold text-[#141413]"
            >
              {product.name}
            </h2>
            <p className="mt-1 text-base font-semibold text-[#141413] tabular-nums">
              {formatToman(product.price)}
            </p>

            <p className="mt-3 text-xs leading-6 text-[#5C5C57]">
              {product.description}
            </p>

            {/* Color selector */}
            <div className="mt-4">
              <p className="text-[11px] font-semibold text-[#141413]">
                رنگ انتخابی: <span className="font-normal text-[#5C5C57]">{selectedColor.name}</span>
              </p>
              <div className="mt-2 flex items-center gap-2">
                {product.colors.map((color) => {
                  const active = color.id === selectedColor.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      aria-label={`رنگ ${color.name}`}
                      aria-pressed={active}
                      className={`h-6 w-6 rounded-full border cursor-pointer transition-transform ${
                        active
                          ? 'border-[#141413] scale-110 ring-1 ring-[#141413] ring-offset-2 ring-offset-[#F7F7F5]'
                          : 'border-[#141413]/20'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size selector */}
            <div className="mt-4">
              <p className="text-[11px] font-semibold text-[#141413]">سایز</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {product.sizes.map((size) => {
                  const active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={active}
                      className={`min-h-[36px] min-w-[42px] rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1E3A34] bg-[#1E3A34] text-[#F7F7F5]'
                          : 'border-[#E2E2DE] bg-white text-[#141413] hover:border-[#141413]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedColor, selectedSize);
                  onClose();
                }}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E3A34] px-4 py-2 text-xs font-semibold text-[#F7F7F5] transition-colors hover:bg-[#152B26] cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>افزودن به سبد خرید</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onTryOn(product, selectedColor);
                    onClose();
                  }}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[#141413] px-3 py-1.5 text-[11px] font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>پرو آنلاین</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onMatchInStylist(product, selectedColor);
                    onClose();
                  }}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[#E2E2DE] bg-white px-3 py-1.5 text-[11px] font-medium text-[#141413] hover:border-[#141413] transition-colors cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ست کردن هوشمند</span>
                </button>
              </div>
            </div>

            {/* Fabric Specs */}
            <div className="mt-4 space-y-1 border-t border-[#E2E2DE] pt-3 text-[11px] text-[#5C5C57]">
              <p>
                <strong className="font-semibold text-[#141413]">جنس پارچه: </strong>
                {product.material}
              </p>
              <p>
                <strong className="font-semibold text-[#141413]">نگهداری: </strong>
                {product.care}
              </p>
            </div>

            {/* Smart pairing strip */}
            {pairings.length > 0 && (
              <div className="mt-4 border-t border-[#E2E2DE] pt-3">
                <p className="text-[11px] font-semibold text-[#141413] mb-2">
                  پیشنهاد برای ست کردن با این مدل
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {pairings.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectPairing(item)}
                      className="group rounded-lg border border-[#E2E2DE] bg-white p-1.5 text-right hover:border-[#141413] transition-colors cursor-pointer"
                    >
                      <div className="aspect-square rounded bg-[#EFEFED] flex items-center justify-center overflow-hidden">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className={`h-full w-full object-cover ${
                              item.category === 'accessories' ? 'object-center' : 'object-top'
                            }`}
                          />
                        ) : (
                          <GarmentSvg
                            kind={item.svgKind}
                            color={item.colors[0].hex}
                            accentColor={item.colors[0].accentHex}
                            className="h-12 w-10"
                          />
                        )}
                      </div>
                      <p className="mt-1 text-[10px] font-medium text-[#141413] truncate">
                        {item.name}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
