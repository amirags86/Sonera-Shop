import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { toPersianDigits } from '../utils/format';
import { SoneraLogotype } from './SoneraLogotype';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#collection', label: 'مجموعه' },
  { href: '#stylist', label: 'ست هوشمند' },
  { href: '#try-on', label: 'پرو آنلاین' },
  { href: '#about', label: 'درباره ما' },
];

export function Header({ cartCount, onOpenCart }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E2DE] bg-[#F7F7F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-6 px-4 lg:px-6">
        {/* Zone 1: Modern English brand logotype */}
        <a
          href="#top"
          aria-label="SONERA — صفحه اصلی سونرا"
          className="inline-flex items-center whitespace-nowrap shrink-0 py-1 transition-opacity hover:opacity-80"
        >
          <SoneraLogotype className="h-[18px] w-auto" />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#5C5C57]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#141413] hover:underline hover:underline-offset-8 decoration-[#1E3A34]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`باز کردن سبد خرید، ${toPersianDigits(cartCount)} کالا`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1E3A34] px-3.5 py-1.5 text-[13px] font-medium text-[#F7F7F5] transition-colors hover:bg-[#152B26] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">
              سبد خرید ({toPersianDigits(cartCount)})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E2DE] text-[#141413] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="منوی موبایل"
          className="border-t border-[#E2E2DE] bg-[#F7F7F5] px-5 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center text-sm font-medium text-[#141413] border-b border-[#E2E2DE]/60 last:border-b-0"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
