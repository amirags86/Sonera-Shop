import { useEffect, useState } from 'react';
import { AboutFooter } from './components/AboutFooter';
import { CartDrawer } from './components/CartDrawer';
import { CollectionSection } from './components/CollectionSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductModal } from './components/ProductModal';
import { SmartStylistSection } from './components/SmartStylistSection';
import { VirtualTryOnSection } from './components/VirtualTryOnSection';
import { PRODUCTS } from './data/catalog';
import type {
  CartItem,
  GarmentSize,
  OrderReceipt,
  OutfitPieceSelection,
  OutfitPreferences,
  OutfitSlot,
  Product,
  ProductColor,
  SavedOutfit,
  TryOnLayerState,
} from './types/boutique';
import {
  addOrIncrementCartItem,
  calculateCartSummary,
  updateCartItemQuantity,
} from './utils/cart';

const STORAGE_KEYS = {
  cart: 'sonera_cart_v1',
  savedOutfits: 'sonera_saved_outfits_v1',
  lastReceipt: 'sonera_last_receipt_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const DEFAULT_TRYON_LAYERS: TryOnLayerState[] = [
  {
    productId: 'overshirt-radin',
    colorId: 'slate-pine',
    x: 0,
    y: 25.0,
    scale: 50,
    rotation: 0,
    opacity: 0.94,
    visible: true,
  },
  {
    productId: 'eyewear-sora',
    colorId: 'matte-black',
    x: 0,
    y: 8.8,
    scale: 14.2,
    rotation: 0,
    opacity: 0.95,
    visible: false,
  },
];

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>(() =>
    readStorage<SavedOutfit[]>(STORAGE_KEYS.savedOutfits, [])
  );
  const [lastReceipt, setLastReceipt] = useState<OrderReceipt | null>(() =>
    readStorage<OrderReceipt | null>(STORAGE_KEYS.lastReceipt, null)
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [inspected, setInspected] = useState<{
    product: Product;
    color: ProductColor;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [stylistPrefs, setStylistPrefs] = useState<OutfitPreferences>({
    occasion: 'cafe',
    season: 'autumn',
    style: 'smart-casual',
    build: 'متوسط',
  });
  const [lockedPieces, setLockedPieces] = useState<
    Partial<Record<OutfitSlot, OutfitPieceSelection>>
  >({});

  const [tryOnLayers, setTryOnLayers] = useState<TryOnLayerState[]>(DEFAULT_TRYON_LAYERS);
  const [activeTryOnProductId, setActiveTryOnProductId] = useState<string>('overshirt-radin');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
    } catch {
      // ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.savedOutfits, JSON.stringify(savedOutfits));
    } catch {
      // ignore storage quota errors
    }
  }, [savedOutfits]);

  useEffect(() => {
    try {
      if (lastReceipt) {
        window.localStorage.setItem(STORAGE_KEYS.lastReceipt, JSON.stringify(lastReceipt));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.lastReceipt);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [lastReceipt]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2600);
  };

  const handleAddToCart = (
    product: Product,
    color: ProductColor,
    size: GarmentSize = product.sizes.includes('M') ? 'M' : product.sizes[0],
    bundleGroupId?: string
  ) => {
    const key = `${product.id}:${size}:${color.id}`;
    setCartItems((prev) =>
      addOrIncrementCartItem(prev, {
        key,
        productId: product.id,
        name: product.name,
        categoryLabel: product.categoryLabel,
        price: product.price,
        size,
        colorName: color.name,
        colorHex: color.hex,
        image: product.image,
        svgKind: product.svgKind,
        bundleGroupId,
      })
    );
    if (!bundleGroupId) {
      showToast(`«${product.name}» به سبد خرید اضافه شد.`);
    }
  };

  const handleAddOutfitToCart = (pieces: OutfitPieceSelection[]) => {
    const bundleGroupId = `bundle-${Date.now()}`;
    setCartItems((prev) => {
      let next = prev;
      for (const piece of pieces) {
        const defaultSize = piece.product.sizes.includes('M')
          ? 'M'
          : piece.product.sizes[0];
        const key = `${piece.product.id}:${defaultSize}:${piece.color.id}`;
        next = addOrIncrementCartItem(next, {
          key,
          productId: piece.product.id,
          name: piece.product.name,
          categoryLabel: piece.product.categoryLabel,
          price: piece.product.price,
          size: defaultSize,
          colorName: piece.color.name,
          colorHex: piece.color.hex,
          image: piece.product.image,
          svgKind: piece.product.svgKind,
          bundleGroupId,
        });
      }
      return next;
    });
    setCartOpen(true);
    showToast('کل ست با تخفیف ۱۰ درصدی به سبد خرید اضافه شد.');
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleTryOnProduct = (product: Product, color: ProductColor) => {
    setTryOnLayers((prev) => {
      const filtered = prev.filter((layer) => {
        const existingProduct = PRODUCTS.find((item) => item.id === layer.productId);
        return existingProduct?.tryOnDefault.layer !== product.tryOnDefault.layer;
      });
      return [
        ...filtered,
        {
          productId: product.id,
          colorId: color.id,
          x: product.tryOnDefault.x,
          y: product.tryOnDefault.y,
          scale: product.tryOnDefault.scale,
          rotation: 0,
          opacity: 0.94,
          visible: true,
        },
      ];
    });
    setActiveTryOnProductId(product.id);
    scrollToSection('try-on');
  };

  const handleSendOutfitToTryOn = (pieces: OutfitPieceSelection[]) => {
    const nextLayers: TryOnLayerState[] = pieces.map((piece) => ({
      productId: piece.product.id,
      colorId: piece.color.id,
      x: piece.product.tryOnDefault.x,
      y: piece.product.tryOnDefault.y,
      scale: piece.product.tryOnDefault.scale,
      rotation: 0,
      opacity: 0.94,
      visible: true,
    }));
    setTryOnLayers(nextLayers);
    const preferredActive =
      pieces.find((p) => p.product.category === 'outerwear') ?? pieces[0];
    if (preferredActive) {
      setActiveTryOnProductId(preferredActive.product.id);
    }
    scrollToSection('try-on');
  };

  const handleMatchInStylist = (product: Product, color: ProductColor) => {
    setLockedPieces((prev) => ({
      ...prev,
      [product.category]: { product, color, locked: true },
    }));
    scrollToSection('stylist');
    showToast(`«${product.name}» در ست‌ساز هوشمند قفل شد.`);
  };

  const handleLoadSavedOutfit = (saved: SavedOutfit) => {
    setStylistPrefs((prev) => ({
      ...prev,
      occasion: saved.occasion,
      season: saved.season,
      style: saved.style,
    }));
    const nextLocked: Partial<Record<OutfitSlot, OutfitPieceSelection>> = {};
    (Object.entries(saved.selections) as Array<[OutfitSlot, { productId: string; colorId: string }]>).forEach(
      ([slot, entry]) => {
        const product = PRODUCTS.find((p) => p.id === entry.productId);
        if (!product) return;
        const color = product.colors.find((c) => c.id === entry.colorId) ?? product.colors[0];
        nextLocked[slot] = { product, color, locked: true };
      }
    );
    setLockedPieces(nextLocked);
    showToast(`ست «${saved.name}» بارگذاری شد.`);
  };

  const cartSummary = calculateCartSummary(cartItems);

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#141413]">
      <Header
        cartCount={cartSummary.itemCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main>
        <HeroSection />

        <CollectionSection
          products={PRODUCTS}
          onInspect={(product, color) => setInspected({ product, color })}
          onQuickAdd={(product, color) => handleAddToCart(product, color)}
          onTryOn={handleTryOnProduct}
          onMatchInStylist={handleMatchInStylist}
        />

        <SmartStylistSection
          products={PRODUCTS}
          preferences={stylistPrefs}
          onChangePreferences={setStylistPrefs}
          lockedPieces={lockedPieces}
          onChangeLockedPieces={setLockedPieces}
          savedOutfits={savedOutfits}
          onSaveOutfit={(outfit) => setSavedOutfits((prev) => [outfit, ...prev].slice(0, 8))}
          onDeleteSavedOutfit={(id) =>
            setSavedOutfits((prev) => prev.filter((item) => item.id !== id))
          }
          onLoadSavedOutfit={handleLoadSavedOutfit}
          onAddOutfitToCart={handleAddOutfitToCart}
          onSendOutfitToTryOn={handleSendOutfitToTryOn}
        />

        <VirtualTryOnSection
          products={PRODUCTS}
          layers={tryOnLayers}
          activeProductId={activeTryOnProductId}
          onChangeLayers={setTryOnLayers}
          onSelectActiveProduct={setActiveTryOnProductId}
          onAddLayerToCart={(product, color) => {
            handleAddToCart(product, color);
            setCartOpen(true);
          }}
        />
      </main>

      <AboutFooter />

      {inspected && (
        <ProductModal
          product={inspected.product}
          initialColor={inspected.color}
          catalog={PRODUCTS}
          onClose={() => setInspected(null)}
          onAddToCart={(product, color, size) => handleAddToCart(product, color, size)}
          onTryOn={handleTryOnProduct}
          onMatchInStylist={handleMatchInStylist}
          onSelectPairing={(nextProduct) =>
            setInspected({ product: nextProduct, color: nextProduct.colors[0] })
          }
        />
      )}

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        lastReceipt={lastReceipt}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(key, delta) =>
          setCartItems((prev) => updateCartItemQuantity(prev, key, delta))
        }
        onCompleteOrder={(receipt) => {
          setLastReceipt(receipt);
          setCartItems([]);
        }}
        onClearReceipt={() => setLastReceipt(null)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#141413] px-5 py-3 text-xs font-medium text-[#F7F7F5] shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
