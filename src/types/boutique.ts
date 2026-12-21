export type CategoryId = 'all' | 'outerwear' | 'tops' | 'trousers' | 'accessories';

export type OutfitSlot = 'outerwear' | 'tops' | 'trousers' | 'accessories';

export type OccasionId = 'daily' | 'cafe' | 'business' | 'evening' | 'weekend';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export type StyleId = 'minimal' | 'smart-casual' | 'street' | 'classic';

export type GarmentFit = 'Slim' | 'Regular' | 'Relaxed';

export type GarmentSize = 'S' | 'M' | 'L' | 'XL';

export type ColorFamily = 'dark-neutral' | 'light-neutral' | 'earth' | 'slate-green' | 'navy';

export type GarmentSvgKind =
  | 'overcoat'
  | 'overshirt'
  | 'blazer'
  | 'bomber'
  | 'knit-polo'
  | 'poplin-shirt'
  | 'heavy-tee'
  | 'pleated-trousers'
  | 'chinos'
  | 'sunglasses'
  | 'leather-tote'
  | 'chelsea-boots';

export interface ProductColor {
  id: string;
  name: string;
  hex: string;
  accentHex: string;
  family: ColorFamily;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: OutfitSlot;
  categoryLabel: string;
  price: number;
  image?: string;
  svgKind: GarmentSvgKind;
  sizes: GarmentSize[];
  colors: ProductColor[];
  fit: GarmentFit;
  fitFa: string;
  material: string;
  care: string;
  tag?: string;
  seasons: SeasonId[];
  occasions: OccasionId[];
  styles: StyleId[];
  warmth: 1 | 2 | 3 | 4 | 5;
  formality: 1 | 2 | 3 | 4 | 5;
  description: string;
  tryOnDefault: {
    layer: 'outer' | 'top' | 'bottom' | 'accessory';
    x: number; // % offset from center (-50 to 50)
    y: number; // % from top of stage
    scale: number; // relative width % of stage
  };
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  categoryLabel: string;
  price: number;
  size: GarmentSize;
  colorName: string;
  colorHex: string;
  image?: string;
  svgKind: GarmentSvgKind;
  quantity: number;
  bundleGroupId?: string;
}

export interface OutfitPreferences {
  occasion: OccasionId;
  season: SeasonId;
  style: StyleId;
  build: 'لاغر' | 'متوسط' | 'چهارشانه';
}

export interface OutfitPieceSelection {
  product: Product;
  color: ProductColor;
  locked: boolean;
}

export interface GeneratedOutfit {
  outerwear?: OutfitPieceSelection;
  tops: OutfitPieceSelection;
  trousers: OutfitPieceSelection;
  accessories?: OutfitPieceSelection;
  harmonyTitle: string;
  harmonyReason: string;
  palette: Array<{ name: string; hex: string }>;
  totalPrice: number;
  bundleDiscount: number;
  finalPrice: number;
}

export interface SavedOutfit {
  id: string;
  name: string;
  createdAt: string;
  occasion: OccasionId;
  season: SeasonId;
  style: StyleId;
  selections: Partial<Record<OutfitSlot, { productId: string; colorId: string }>>;
  totalPrice: number;
}

export interface AiStylistAdvice {
  title: string;
  verdict: string;
  layeringTip: string;
  colorHarmony: string;
  accessoryTip: string;
  groomingTip: string;
}

export interface TryOnLayerState {
  productId: string;
  colorId: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
  visible: boolean;
}

export interface OrderReceipt {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
  paymentMethod: 'online' | 'cod';
  items: CartItem[];
  subtotal: number;
  bundleDiscount: number;
  shippingFee: number;
  total: number;
}
