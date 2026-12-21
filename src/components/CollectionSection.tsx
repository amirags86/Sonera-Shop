import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryId, Product, ProductColor } from '../types/boutique';
import { toPersianDigits } from '../utils/format';
import { ProductCard } from './ProductCard';

interface CollectionSectionProps {
  products: Product[];
  onInspect: (product: Product, color: ProductColor) => void;
  onQuickAdd: (product: Product, color: ProductColor) => void;
  onTryOn: (product: Product, color: ProductColor) => void;
  onMatchInStylist: (product: Product, color: ProductColor) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

const PAGE_SIZE = 20;

export function CollectionSection({
  products,
  onInspect,
  onQuickAdd,
  onTryOn,
  onMatchInStylist,
}: CollectionSectionProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryId, number> = {
      all: products.length,
      outerwear: 0,
      tops: 0,
      trousers: 0,
      accessories: 0,
    };
    for (const item of products) {
      counts[item.category] += 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const matchesCat = activeCategory === 'all' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.material.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, activeCategory, searchQuery, sortBy]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const remainingCount = Math.max(0, filteredProducts.length - displayedProducts.length);
  const nextBatchSize = Math.min(PAGE_SIZE, remainingCount);

  const handleCategoryChange = (id: CategoryId) => {
    setActiveCategory(id);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSortChange = (value: SortOption) => {
    setSortBy(value);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section id="collection" className="mx-auto max-w-[1160px] px-4 py-10 lg:px-6 lg:py-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-medium text-[#5C5C57]">
            ۰۱. انتخاب‌شده‌های فصل
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-[#141413]">
            مجموعه پوشاک سونرا
          </h2>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5C57]"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              جستجو در محصولات سونرا
            </label>
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="جستجوی پالتو، کتان، مرینو..."
              className="min-h-[36px] w-full sm:w-52 rounded-lg border border-[#E2E2DE] bg-white pr-8 pl-3 text-xs text-[#141413] placeholder:text-[#8C8C86] focus:border-[#1E3A34]"
            />
          </div>

          <label htmlFor="catalog-sort" className="sr-only">
            مرتب‌سازی محصولات
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as SortOption)}
            className="min-h-[36px] rounded-lg border border-[#E2E2DE] bg-white px-2.5 text-xs text-[#141413] focus:border-[#1E3A34] cursor-pointer"
          >
            <option value="featured">پیشنهاد سونرا</option>
            <option value="price-asc">ارزان‌ترین</option>
            <option value="price-desc">گران‌ترین</option>
          </select>
        </div>
      </div>

      {/* Interactive category filter bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E2DE] pb-3">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFEFED] p-1"
          role="tablist"
          aria-label="دسته‌بندی محصولات"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(category.id)}
                className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  isActive
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-[#5C5C57] hover:text-[#141413]'
                }`}
              >
                {category.label} ({toPersianDigits(categoryCounts[category.id])})
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-[#5C5C57] tabular-nums">
          نمایش {toPersianDigits(displayedProducts.length)} مدل از {toPersianDigits(filteredProducts.length)}
        </p>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#E2E2DE] bg-[#EFEFED]/60 py-10 text-center">
          <p className="text-xs font-medium text-[#141413]">
            محصولی مطابق جستجوی شما پیدا نشد.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSearchQuery('');
              setVisibleCount(PAGE_SIZE);
            }}
            className="mt-3 inline-flex min-h-[36px] items-center rounded-lg border border-[#141413] px-3.5 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#F7F7F5] transition-colors cursor-pointer"
          >
            نمایش همه محصولات
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onInspect={onInspect}
                onQuickAdd={onQuickAdd}
                onTryOn={onTryOn}
                onMatchInStylist={onMatchInStylist}
              />
            ))}
          </div>

          {filteredProducts.length > PAGE_SIZE && (
            <div className="mt-8 flex flex-col items-center gap-3 border-t border-[#E2E2DE] pt-6">
              <p className="text-[11px] text-[#5C5C57] tabular-nums">
                {toPersianDigits(displayedProducts.length)} از {toPersianDigits(filteredProducts.length)} محصول نمایش داده شده است
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {remainingCount > 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((prev) =>
                          Math.min(filteredProducts.length, prev + PAGE_SIZE)
                        )
                      }
                      className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#1E3A34] px-5 py-2 text-xs font-medium text-[#F7F7F5] transition-colors hover:bg-[#152B26] cursor-pointer tabular-nums"
                    >
                      مشاهده {toPersianDigits(nextBatchSize)} مدل دیگر
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleCount(filteredProducts.length)}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-[#E2E2DE] bg-white px-4 py-2 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413] cursor-pointer tabular-nums"
                    >
                      نمایش همه ({toPersianDigits(filteredProducts.length)})
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setVisibleCount(PAGE_SIZE);
                      document
                        .getElementById('collection')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#E2E2DE] bg-white px-4 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413] cursor-pointer tabular-nums"
                  >
                    بازگشت به {toPersianDigits(PAGE_SIZE)} مدل اول
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
