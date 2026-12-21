import { useState } from 'react';
import { Camera, Layers, ShoppingBag } from 'lucide-react';
import type { Product, ProductColor } from '../types/boutique';
import { formatToman } from '../utils/format';
import { GarmentSvg } from './GarmentSvg';

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product, color: ProductColor) => void;
  onQuickAdd: (product: Product, color: ProductColor) => void;
  onTryOn: (product: Product, color: ProductColor) => void;
  onMatchInStylist: (product: Product, color: ProductColor) => void;
}

export function ProductCard({
  product,
  onInspect,
  onQuickAdd,
  onTryOn,
  onMatchInStylist,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState<ProductColor>(product.colors[0]);
  const [imgFailed, setImgFailed] = useState(false);

  const showPhoto = Boolean(product.image && !imgFailed);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#EFEFED] border border-[#E2E2DE]/70 transition-transform duration-200 group-hover:-translate-y-0.5">
        <button
          type="button"
          onClick={() => onInspect(product, selectedColor)}
          aria-label={`مشاهده جزئیات ${product.name}`}
          className="block h-full w-full cursor-pointer text-right"
        >
          {showPhoto ? (
            <img
              src={product.image}
              alt={`${product.name} - رنگ ${selectedColor.name}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover ${
                product.category === 'accessories' ? 'object-center' : 'object-top'
              } transition-transform duration-300 group-hover:scale-[1.03]`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFEFED] p-6">
              <GarmentSvg
                kind={product.svgKind}
                color={selectedColor.hex}
                accentColor={selectedColor.accentHex}
                className="h-[78%] w-[78%]"
              />
            </div>
          )}
        </button>

        {/* Quiet compact hover bar for fast try-on & matching */}
        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-between gap-1.5 opacity-0 translate-y-1 transition-all duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0 focus-within:pointer-events-auto focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onTryOn(product, selectedColor)}
            aria-label={`پرو آنلاین ${product.name}`}
            className="inline-flex min-h-[32px] flex-1 items-center justify-center gap-1 rounded-md bg-[#141413]/90 px-2 py-1.5 text-[11px] font-medium text-[#F7F7F5] backdrop-blur-sm hover:bg-[#1E3A34] cursor-pointer whitespace-nowrap"
          >
            <Camera className="h-3 w-3" aria-hidden="true" />
            <span>پرو</span>
          </button>
          <button
            type="button"
            onClick={() => onMatchInStylist(product, selectedColor)}
            aria-label={`ست کردن ${product.name}`}
            className="inline-flex min-h-[32px] flex-1 items-center justify-center gap-1 rounded-md bg-[#F7F7F5]/95 px-2 py-1.5 text-[11px] font-medium text-[#141413] backdrop-blur-sm hover:bg-white cursor-pointer whitespace-nowrap"
          >
            <Layers className="h-3 w-3" aria-hidden="true" />
            <span>ست کردن</span>
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#5C5C57]">
          <span className="truncate">
            {product.categoryLabel}
            {product.tag ? (
              <>
                <span aria-hidden="true"> · </span>
                <span className="text-[#1E3A34] font-medium">{product.tag}</span>
              </>
            ) : null}
          </span>
          <div className="flex items-center gap-1 shrink-0" role="group" aria-label={`رنگ‌بندی ${product.name}`}>
            {product.colors.map((color) => {
              const active = color.id === selectedColor.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`رنگ ${color.name}`}
                  aria-pressed={active}
                  title={color.name}
                  className={`h-3 w-3 rounded-full border cursor-pointer transition-transform ${
                    active
                      ? 'border-[#141413] scale-110 ring-1 ring-[#141413] ring-offset-1 ring-offset-[#F7F7F5]'
                      : 'border-[#141413]/20 hover:scale-110'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onInspect(product, selectedColor)}
          className="mt-1 text-right text-sm font-semibold text-[#141413] hover:text-[#1E3A34] transition-colors cursor-pointer truncate"
        >
          {product.name}
        </button>

        <p className="mt-0.5 text-[11px] text-[#5C5C57] truncate">{product.subtitle}</p>

        <div className="mt-2 pt-2 flex items-center justify-between gap-2 border-t border-[#E2E2DE]/70">
          <span className="text-xs font-semibold text-[#141413] tabular-nums">
            {formatToman(product.price)}
          </span>
          <button
            type="button"
            onClick={() => onQuickAdd(product, selectedColor)}
            aria-label={`افزودن ${product.name} به سبد خرید`}
            className="inline-flex min-h-[30px] items-center gap-1 text-[11px] font-medium text-[#1E3A34] hover:text-[#141413] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="h-3 w-3" aria-hidden="true" />
            <span>افزودن</span>
          </button>
        </div>
      </div>
    </article>
  );
}
