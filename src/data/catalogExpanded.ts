import type {
  GarmentFit,
  GarmentSize,
  GarmentSvgKind,
  OccasionId,
  OutfitSlot,
  Product,
  ProductColor,
  SeasonId,
  StyleId,
} from '../types/boutique';

interface ProductBlueprint {
  id: string;
  name: string;
  subtitle: string;
  category: OutfitSlot;
  price: number;
  image: string;
  svgKind: GarmentSvgKind;
  fit: GarmentFit;
  material: string;
  care: string;
  tag?: string;
  colors: ProductColor[];
  seasons: SeasonId[];
  occasions: OccasionId[];
  styles: StyleId[];
  warmth: 1 | 2 | 3 | 4 | 5;
  formality: 1 | 2 | 3 | 4 | 5;
  description: string;
  sizes?: GarmentSize[];
}

const IMG = {
  woolCoat: '/src/assets/images/item_wool_coat_1797859586992.jpg',
  overshirt: '/src/assets/images/item_overshirt_slate_1797859587058.jpg',
  navyBlazer: '/src/assets/images/item_navy_blazer_1797860300251.jpg',
  suedeBomber: '/src/assets/images/item_suede_bomber_1797860301291.jpg',
  trench: '/src/assets/images/item_beige_trench_1797860663400.jpg',
  knitPolo: '/src/assets/images/item_knit_polo_1797859587149.jpg',
  poplinShirt: '/src/assets/images/item_poplin_shirt_1797860302422.jpg',
  heavyTee: '/src/assets/images/item_heavy_tee_1797860303186.jpg',
  cashmere: '/src/assets/images/item_cashmere_sweater_1797860663615.jpg',
  linenShirt: '/src/assets/images/item_linen_shirt_1797860666981.jpg',
  trousers: '/src/assets/images/item_tailored_trousers_1797859588174.jpg',
  chinos: '/src/assets/images/item_olive_chinos_1797860302438.jpg',
  rawDenim: '/src/assets/images/item_raw_denim_1797860664111.jpg',
  sunglasses: '/src/assets/images/item_acetate_sunglasses_1797860303110.jpg',
  chelsea: '/src/assets/images/item_chelsea_boots_1797860665696.jpg',
  tote: '/src/assets/images/item_leather_tote_1797860667052.jpg',
} as const;

const CATEGORY_META: Record<
  OutfitSlot,
  {
    label: string;
    fitFa: Record<GarmentFit, string>;
    tryOn: Product['tryOnDefault'];
  }
> = {
  outerwear: {
    label: 'کت و بارانی',
    fitFa: {
      Slim: 'متناسب ساختاری',
      Regular: 'رگولار خوش‌ایست',
      Relaxed: 'آزاد لایه‌پذیر',
    },
    tryOn: { layer: 'outer', x: 0, y: 24.8, scale: 51 },
  },
  tops: {
    label: 'پیراهن و بافت',
    fitFa: {
      Slim: 'متناسب با بدن',
      Regular: 'رگولار تمیز',
      Relaxed: 'آزاد استاندارد',
    },
    tryOn: { layer: 'top', x: 0, y: 25.2, scale: 48 },
  },
  trousers: {
    label: 'شلوار',
    fitFa: {
      Slim: 'راسته جذب',
      Regular: 'راسته متناسب',
      Relaxed: 'آزاد راسته',
    },
    tryOn: { layer: 'bottom', x: 0, y: 52.8, scale: 55 },
  },
  accessories: {
    label: 'اکسسوری و کفش',
    fitFa: {
      Slim: 'فری‌سایز ظریف',
      Regular: 'استاندارد بوتیک',
      Relaxed: 'جادار کاربردی',
    },
    tryOn: { layer: 'accessory', x: 0, y: 8.8, scale: 14.2 },
  },
};

const PALETTES: Record<string, ProductColor[]> = {
  stoneEarth: [
    { id: 'stone', name: 'سنگی روشن', hex: '#B9B1A3', accentHex: '#8E8679', family: 'light-neutral' },
    { id: 'espresso', name: 'اسپرسو تیره', hex: '#3F322A', accentHex: '#281F1A', family: 'earth' },
    { id: 'charcoal', name: 'ذغالی مات', hex: '#2B2D30', accentHex: '#18191B', family: 'dark-neutral' },
  ],
  slateNavy: [
    { id: 'navy', name: 'سرمه‌ای عمیق', hex: '#1E2A3B', accentHex: '#111824', family: 'navy' },
    { id: 'slate', name: 'سبز سنگی', hex: '#2D3F3A', accentHex: '#1C2824', family: 'slate-green' },
    { id: 'ash', name: 'طوسی خاکستر', hex: '#7D8287', accentHex: '#595E63', family: 'light-neutral' },
  ],
  darkWarm: [
    { id: 'obsidian', name: 'مشکی مات', hex: '#1E1F21', accentHex: '#101112', family: 'dark-neutral' },
    { id: 'camel', name: 'شُتری گرم', hex: '#94704E', accentHex: '#6E5136', family: 'earth' },
    { id: 'pine', name: 'کاج تیره', hex: '#223A33', accentHex: '#14241F', family: 'slate-green' },
  ],
  sageCream: [
    { id: 'sage', name: 'سبز مریم‌گلی', hex: '#768478', accentHex: '#535F55', family: 'slate-green' },
    { id: 'cream', name: 'کرم استخوانی', hex: '#E4DFD4', accentHex: '#BFB8AA', family: 'light-neutral' },
    { id: 'olive', name: 'زیتونی دودی', hex: '#4B5041', accentHex: '#33362C', family: 'earth' },
  ],
  indigoMix: [
    { id: 'indigo', name: 'نیلی خام', hex: '#1F2A40', accentHex: '#121928', family: 'navy' },
    { id: 'graphite', name: 'گرافیتی', hex: '#383B3F', accentHex: '#222427', family: 'dark-neutral' },
    { id: 'sand', name: 'شنی مات', hex: '#B5A996', accentHex: '#8C8170', family: 'light-neutral' },
  ],
  leather: [
    { id: 'black-calf', name: 'مشکی چرم', hex: '#1A1A19', accentHex: '#3B3B38', family: 'dark-neutral' },
    { id: 'dark-mocha', name: 'موکا تیره', hex: '#493529', accentHex: '#2C1F17', family: 'earth' },
  ],
  eyewear: [
    { id: 'matte-ink', name: 'مشکی جوهر', hex: '#181818', accentHex: '#4B4B48', family: 'dark-neutral' },
    { id: 'amber-tort', name: 'کهربایی تیره', hex: '#5A3B23', accentHex: '#352214', family: 'earth' },
  ],
};

function buildProduct(b: ProductBlueprint): Product {
  const meta = CATEGORY_META[b.category];
  return {
    id: b.id,
    name: b.name,
    subtitle: b.subtitle,
    category: b.category,
    categoryLabel: meta.label,
    price: b.price,
    image: b.image,
    svgKind: b.svgKind,
    sizes: b.sizes ?? ['S', 'M', 'L', 'XL'],
    colors: b.colors,
    fit: b.fit,
    fitFa: meta.fitFa[b.fit],
    material: b.material,
    care: b.care,
    tag: b.tag,
    seasons: b.seasons,
    occasions: b.occasions,
    styles: b.styles,
    warmth: b.warmth,
    formality: b.formality,
    description: b.description,
    tryOnDefault: meta.tryOn,
  };
}

// 10 flagship showcase products drawn from the 6 brand-new studio photos so the
// first page of 20 cards immediately displays all 16 distinct photographs.
const FEATURED_NEW_BLUEPRINTS: ProductBlueprint[] = [
  {
    id: 'trench-danyal',
    name: 'بارانی گاباردین دکمه‌مخفی دانیال',
    subtitle: 'ضدآب سبک · کمربند پارچه‌ای',
    category: 'outerwear',
    price: 6890000,
    image: IMG.trench,
    svgKind: 'overcoat',
    fit: 'Regular',
    material: 'گاباردین پنبه ایتالیایی با پوشش ضدباران',
    care: 'خشکشویی تخصصی یا پاک‌سازی موضعی',
    tag: 'جدیدترین اثر',
    colors: PALETTES.stoneEarth,
    seasons: ['spring', 'autumn'],
    occasions: ['business', 'daily', 'cafe'],
    styles: ['classic', 'minimal', 'smart-casual'],
    warmth: 3,
    formality: 4,
    description:
      'بارانی دو‌ردیفه با برش تمیز روی شانه و قد تا بالای زانو که روی کت و بافت ضخیم حرکت آزاد دارد.',
  },
  {
    id: 'cashmere-sepehr',
    name: 'پلیور یقه‌اسکی کشمیر سپهر',
    subtitle: 'بافت لطیف ۱۲ گیج',
    category: 'tops',
    price: 3920000,
    image: IMG.cashmere,
    svgKind: 'knit-polo',
    fit: 'Slim',
    material: '۷۰٪ کشمیر مغولی · ۳۰٪ پشم مرینو',
    care: 'شست‌وشوی دستی سرد و خشک‌کردن افقی',
    tag: 'پرفروش فصل',
    colors: PALETTES.stoneEarth,
    seasons: ['autumn', 'winter'],
    occasions: ['evening', 'business', 'cafe'],
    styles: ['minimal', 'classic', 'smart-casual'],
    warmth: 4,
    formality: 4,
    description:
      'بافت نرم و گرم با یقه‌ی متعادل که بدون حجیم شدن زیر پالتو و بلیزر می‌نشیند.',
  },
  {
    id: 'linen-kian',
    name: 'پیراهن لینن یقه کوبایی کیان',
    subtitle: 'لینن بلژیکی شسته‌شده',
    category: 'tops',
    price: 1980000,
    image: IMG.linenShirt,
    svgKind: 'poplin-shirt',
    fit: 'Relaxed',
    material: '۱۰۰٪ لینن تنفس‌پذیر طبیعی',
    care: 'شست‌وشو با آب سرد و اتو بخار ملایم',
    tag: 'پیشنهاد بهار و تابستان',
    colors: PALETTES.sageCream,
    seasons: ['spring', 'summer'],
    occasions: ['cafe', 'weekend', 'daily'],
    styles: ['minimal', 'smart-casual', 'street'],
    warmth: 1,
    formality: 3,
    description:
      'پیراهن آستین‌کوتاه خنک با یقه باز مینیمال و بافت زنده لینن برای روزهای گرم و سفر.',
  },
  {
    id: 'denim-bardia',
    name: 'شلوار جین سلویج خام بردیا',
    subtitle: 'دنیم ژاپنی ۱۳ اونس',
    category: 'trousers',
    price: 3180000,
    image: IMG.rawDenim,
    svgKind: 'chinos',
    fit: 'Regular',
    material: '۱۰۰٪ پنبه دنیم سلویج رنگ‌ثابت',
    care: 'شست‌وشوی پشت‌ورو و محدود با آب سرد',
    tag: 'نسخه محدود',
    colors: PALETTES.indigoMix,
    seasons: ['spring', 'autumn', 'winter'],
    occasions: ['daily', 'cafe', 'weekend'],
    styles: ['street', 'smart-casual', 'classic'],
    warmth: 3,
    formality: 2,
    description:
      'جین راسته بدون سنگ‌شور اضافه با دوخت طلایی ظریف و لبه‌ی مناسب پاچه‌ی تاخورده.',
  },
  {
    id: 'boots-arash',
    name: 'بوت چلسی چرم گوساله آرش',
    subtitle: 'کفی چرمی دوخت بلیک',
    category: 'accessories',
    price: 5650000,
    image: IMG.chelsea,
    svgKind: 'chelsea-boots',
    fit: 'Regular',
    sizes: ['M', 'L', 'XL'],
    material: 'چرم طبیعی تمام‌دانه با آستر چرم نرم',
    care: 'واکس بی‌رنگ و نگهداری با قالب چوبی',
    tag: 'دست‌دوز',
    colors: PALETTES.leather,
    seasons: ['autumn', 'winter', 'spring'],
    occasions: ['evening', 'business', 'cafe', 'daily'],
    styles: ['classic', 'minimal', 'smart-casual'],
    warmth: 4,
    formality: 4,
    description:
      'بوت چلسی خوش‌فرم با کش کناری مقاوم و پنجه‌ی متوازن که استایل پاییز و زمستان را تکمیل می‌کند.',
  },
  {
    id: 'tote-pouya',
    name: 'کیف آخر هفته چرم دانه‌دار پویا',
    subtitle: 'ظرفیت کابین · یراق مات',
    category: 'accessories',
    price: 6240000,
    image: IMG.tote,
    svgKind: 'leather-tote',
    fit: 'Relaxed',
    sizes: ['M'],
    material: 'چرم گاوی دباغی گیاهی با آستر جیر',
    care: 'تمیزکاری با دستمال خشک و کرم چرم',
    tag: 'استایل امضای سونرا',
    colors: PALETTES.leather,
    seasons: ['spring', 'summer', 'autumn', 'winter'],
    occasions: ['weekend', 'business', 'daily'],
    styles: ['minimal', 'classic', 'smart-casual'],
    warmth: 1,
    formality: 4,
    description:
      'ساک سفری و شهری ساختاریافته با محفظه‌ی لپ‌تاپ داخلی و دسته‌های مقاوم چرمی.',
  },
  {
    id: 'coat-sina',
    name: 'پالتو راسته کشمیر سینا',
    subtitle: 'آستر نیمه‌ابریشم تنفس‌پذیر',
    category: 'outerwear',
    price: 8420000,
    image: IMG.woolCoat,
    svgKind: 'overcoat',
    fit: 'Regular',
    material: '۷۵٪ پشم مرینو · ۲۵٪ کشمیر خالص',
    care: 'خشکشویی ملایم در پایان فصل',
    colors: PALETTES.darkWarm,
    seasons: ['autumn', 'winter'],
    occasions: ['business', 'evening'],
    styles: ['classic', 'minimal'],
    warmth: 5,
    formality: 5,
    description:
      'پالتوی بلند با یقه‌ی تیز و ریزش منظم که وقاری بی‌تکلف به استایل شبانه می‌بخشد.',
  },
  {
    id: 'blazer-maziar',
    name: 'کت تک پشم خنک مازیار',
    subtitle: 'سرشانه نرم بدون پد',
    category: 'outerwear',
    price: 5750000,
    image: IMG.navyBlazer,
    svgKind: 'blazer',
    fit: 'Slim',
    material: '۱۰۰٪ پشم تابستانی ۱۲۰S',
    care: 'خشکشویی تخصصی و آویز چوبی پهن',
    colors: PALETTES.slateNavy,
    seasons: ['spring', 'autumn', 'summer'],
    occasions: ['business', 'evening', 'cafe'],
    styles: ['classic', 'smart-casual'],
    warmth: 2,
    formality: 5,
    description:
      'بلیزر خوش‌تنفس با ایستایی سبک روی شانه، مناسب جلسات روزانه و قرارهای نیمه‌رسمی.',
  },
  {
    id: 'bomber-farzad',
    name: 'ژاکت بمبر مخمل جیر فرزاد',
    subtitle: 'کمر کشباف ظریف',
    category: 'outerwear',
    price: 4920000,
    image: IMG.suedeBomber,
    svgKind: 'bomber',
    fit: 'Relaxed',
    material: 'جیر بره‌پوست لطیف با آستر ویسکوز',
    care: 'برس‌کشی ملایم مخصوص جیر',
    colors: PALETTES.stoneEarth,
    seasons: ['spring', 'autumn'],
    occasions: ['daily', 'cafe', 'weekend'],
    styles: ['street', 'smart-casual'],
    warmth: 3,
    formality: 2,
    description:
      'بمبر کوتاه با بافت مخملی مات و جیب‌های زیپی مخفی که با شلوار چینو و جین هماهنگ است.',
  },
  {
    id: 'trousers-behrad',
    name: 'شلوار پشمی دمپا‌پهن بهراد',
    subtitle: 'خط اتوی دائم · تن‌خور آزاد',
    category: 'trousers',
    price: 3290000,
    image: IMG.trousers,
    svgKind: 'pleated-trousers',
    fit: 'Relaxed',
    material: '۷۰٪ پشم شانه · ۳۰٪ ویسکوز نرم',
    care: 'خشکشویی یا بخاردهی عمودی',
    colors: PALETTES.slateNavy,
    seasons: ['spring', 'autumn', 'winter'],
    occasions: ['business', 'evening', 'daily'],
    styles: ['minimal', 'classic', 'smart-casual'],
    warmth: 3,
    formality: 4,
    description:
      'شلواری با کمر پهن و سقوط عمودی تمیز که فرم پاها را کشیده و متناسب نشان می‌دهد.',
  },
];

// Compact generator specs for the remaining 80 unique curated products (total = 10 + 10 + 80 = 100)
const OUTERWEAR_NAMES: Array<[string, string, string, GarmentSvgKind, string, number, GarmentFit]> = [
  ['shayan', 'اورشرت پشمی چهارفصل شایان', 'فلانل سبک ۳۲۰ گرمی', 'overshirt', IMG.overshirt, 3780000, 'Relaxed'],
  ['kasra', 'بارانی راگلان مات کسری', 'برش آزاد بدون آستر سنگین', 'overcoat', IMG.trench, 6450000, 'Relaxed'],
  ['yashar', 'پالتو فوتر کمردار یاشار', 'پشم سنگین زمستانه', 'overcoat', IMG.woolCoat, 8190000, 'Regular'],
  ['shahriar', 'بلیزر دو‌دکمه مدرن شهریار', 'بافت جناغی ظریف', 'blazer', IMG.navyBlazer, 5880000, 'Slim'],
  ['hooman', 'کت بمبر یقه ایستاده هومن', 'زیپ مشکی مات دوطرفه', 'bomber', IMG.suedeBomber, 4490000, 'Regular'],
  ['sahand', 'اورشرت کتان تویل سهند', 'شست‌وشوی آنزیمی نرم', 'overshirt', IMG.overshirt, 3250000, 'Regular'],
  ['mani', 'بارانی کوتاه شهری مانی', 'ضدباد با درز آب‌بندی‌شده', 'overcoat', IMG.trench, 5940000, 'Regular'],
  ['noyan', 'پالتو یقه برگردان نویان', 'الیاف پشمی فشرده', 'overcoat', IMG.woolCoat, 7640000, 'Relaxed'],
  ['shahin', 'بلیزر کتان تابستانی شاهین', 'پارچه بازبافت تنفس‌پذیر', 'blazer', IMG.navyBlazer, 5120000, 'Regular'],
  ['ashkan', 'کت کوتاه جیر برس‌خورده اشکان', 'سرآستین دکمه‌ای مخفی', 'bomber', IMG.suedeBomber, 4780000, 'Slim'],
  ['mahyar', 'اورشرت جیب‌دار کارگاهی مهیار', 'کتان ارگانیک مقاوم', 'overshirt', IMG.overshirt, 3590000, 'Relaxed'],
  ['ramin', 'بارانی بلند ترنچ رامین', 'کمربند چرمی‌سگک مات', 'overcoat', IMG.trench, 7150000, 'Regular'],
  ['siavash', 'پالتو تک‌دکمه سیاوش', 'برش عمودی مینیمال', 'overcoat', IMG.woolCoat, 7990000, 'Slim'],
  ['parham', 'کت تک پشم و ابریشم پرهام', 'زیرست سبک چهارفصل', 'blazer', IMG.navyBlazer, 6350000, 'Regular'],
  ['dara', 'بمبر نوبوک مات دارا', 'کشباف مرینو روی مچ', 'bomber', IMG.suedeBomber, 5150000, 'Relaxed'],
  ['kamyar', 'اورشرت دکمه‌مخفی کامیار', 'پاک‌سازی سطح صاف مدرن', 'overshirt', IMG.overshirt, 3420000, 'Slim'],
  ['barbad', 'بارانی میدی یقه کلاسیک باربد', 'پارچه دفع‌کننده قطرات آب', 'overcoat', IMG.trench, 6280000, 'Regular'],
  ['borna', 'پالتو دو‌لایه سبک برنا', 'وزن متعادل برای استفاده روزمره', 'overcoat', IMG.woolCoat, 7480000, 'Regular'],
  ['peyman', 'بلیزر بدون دکمه سرآستین پیمان', 'دوخت دست‌دوز یقه', 'blazer', IMG.navyBlazer, 5590000, 'Relaxed'],
  ['sam', 'کت کوتاه مینیمال سام', 'فرم جعبه‌ای متناسب', 'bomber', IMG.suedeBomber, 4560000, 'Regular'],
];

const TOP_NAMES: Array<[string, string, string, GarmentSvgKind, string, number, GarmentFit]> = [
  ['roham', 'بافت یقه‌اسکی مرینو رهام', 'لطیف و بدون پرزدهی', 'knit-polo', IMG.cashmere, 2890000, 'Slim'],
  ['abtin', 'پولوشرت بافت کشمیری آبتین', 'یقه باز بدون دکمه', 'knit-polo', IMG.knitPolo, 2680000, 'Regular'],
  ['shahab', 'پیراهن پاپلین کلاسیک شهاب', 'پنبه شانه طولانی', 'poplin-shirt', IMG.poplinShirt, 1940000, 'Slim'],
  ['kavian', 'پیراهن لینن آستین‌کوتاه کاویان', 'خنک و ضدتعریق طبیعی', 'poplin-shirt', IMG.linenShirt, 2050000, 'Relaxed'],
  ['arsam', 'تیشرت سنگین باکسی آرسام', 'گرماژ ۲۸۰ پنبه ارگانیک', 'heavy-tee', IMG.heavyTee, 1280000, 'Relaxed'],
  ['faraz', 'پلیور یقه‌اسکی ضخیم فراز', 'کشمیر ترکیبی زمستانی', 'knit-polo', IMG.cashmere, 3490000, 'Regular'],
  ['adrian', 'پولوشرت بافت راه‌راه ظریف آدرین', 'کشباف نرم روی کمر', 'knit-polo', IMG.knitPolo, 2460000, 'Slim'],
  ['pedram', 'پیراهن آکسفورد مدرن پدرام', 'بافت تنفس‌پذیر روزمره', 'poplin-shirt', IMG.poplinShirt, 2120000, 'Regular'],
  ['rayan', 'پیراهن یقه کوبایی رایان', 'لینن نرم تابستانی', 'poplin-shirt', IMG.linenShirt, 1960000, 'Relaxed'],
  ['milad', 'تیشرت یقه‌گرد کلاسیک میلاد', 'دوخت زنجیری پشت یقه', 'heavy-tee', IMG.heavyTee, 1090000, 'Regular'],
  ['soroush', 'پلیور یقه‌اسکی ریزبافت سروش', 'ضخامت مناسب زیر بلیزر', 'knit-polo', IMG.cashmere, 3150000, 'Slim'],
  ['afshin', 'پولوشرت مرینو آستین‌کوتاه افشین', 'خنک برای بهار و پاییز', 'knit-polo', IMG.knitPolo, 2240000, 'Regular'],
  ['sohrab', 'پیراهن رسمی بدون چروک سهراب', 'دکمه‌های صدفی مات', 'poplin-shirt', IMG.poplinShirt, 2180000, 'Slim'],
  ['amir', 'پیراهن لینن ساحلی امیر', 'جیب مخفی روی سینه', 'poplin-shirt', IMG.linenShirt, 1880000, 'Relaxed'],
  ['sepanta', 'تیشرت سوپیما برش آزاد سپنتا', 'رنگ‌ثابت ضدآب‌رفتگی', 'heavy-tee', IMG.heavyTee, 1190000, 'Relaxed'],
  ['kiarash', 'بافت یقه‌اسکی ذغالی کیارش', 'بافت انگلیسی انعطاف‌پذیر', 'knit-polo', IMG.cashmere, 3360000, 'Regular'],
  ['arvin', 'پولوشرت یقه‌برگردان آروین', 'مچ بافت دقیق و بادوام', 'knit-polo', IMG.knitPolo, 2520000, 'Slim'],
  ['tirdad', 'پیراهن یقه دیپلمات تیرداد', 'پاپلین صاف و درخشان مات', 'poplin-shirt', IMG.poplinShirt, 2040000, 'Regular'],
  ['arshia', 'پیراهن لینن شسته‌شده ارشیا', 'مناسب استایل لایه‌لایه', 'poplin-shirt', IMG.linenShirt, 2090000, 'Regular'],
  ['hooram', 'تیشرت مینیمال گرد هورام', 'بافت متراکم ۲۴۰ گرمی', 'heavy-tee', IMG.heavyTee, 1050000, 'Slim'],
  ['nikan', 'بافت مرینو ظریف نیکان', 'یقه مقاوم در برابر تغییر فرم', 'knit-polo', IMG.cashmere, 2980000, 'Regular'],
  ['farnood', 'پولوشرت بافت شانه‌ای فرنود', 'تن‌خور نیمه‌جذب و شیک', 'knit-polo', IMG.knitPolo, 2410000, 'Slim'],
  ['makan', 'پیراهن کتان پاپلین ماکان', 'آهار طبیعی و لطیف', 'poplin-shirt', IMG.poplinShirt, 1990000, 'Regular'],
  ['mehrsam', 'تیشرت سنگین شهری مهرسام', 'شانه افتاده ظریف', 'heavy-tee', IMG.heavyTee, 1240000, 'Relaxed'],
];

const TROUSER_NAMES: Array<[string, string, string, GarmentSvgKind, string, number, GarmentFit]> = [
  ['karen', 'شلوار فاق‌بلند کارن', 'دوپلیسه کلاسیک پشمی', 'pleated-trousers', IMG.trousers, 3140000, 'Relaxed'],
  ['dayan', 'شلوار چینو راسته دایان', 'کتان برس‌خورده نرم', 'chinos', IMG.chinos, 2320000, 'Regular'],
  ['samyar', 'جین راسته سلویج سامیار', 'دنیم سنگین بدون آهار اضافه', 'chinos', IMG.rawDenim, 3290000, 'Regular'],
  ['vihan', 'شلوار اداری ضدچروک ویهان', 'پارچه کشسان تنفس‌پذیر', 'pleated-trousers', IMG.trousers, 2860000, 'Slim'],
  ['radman', 'شلوار کتان تویل رادمان', 'مقاوم و خوش‌رنگ مات', 'chinos', IMG.chinos, 2190000, 'Regular'],
  ['hirad', 'جین نیلی تاریک هیراد', 'دوخت تقویتی جیب و فاق', 'chinos', IMG.rawDenim, 2980000, 'Slim'],
  ['avash', 'شلوار پشمی چهارفصل آوش', 'دمپا برگردان ۳ سانتی', 'pleated-trousers', IMG.trousers, 3380000, 'Relaxed'],
  ['zaniar', 'شلوار چینو تابستانی زانیار', 'سبک و خنک با ۳٪ الاستین', 'chinos', IMG.chinos, 2080000, 'Slim'],
  ['behnam', 'جین کلاسیک خام بهنام', 'شست‌وشوی صفر با بافت زنده', 'chinos', IMG.rawDenim, 3450000, 'Relaxed'],
  ['farhan', 'شلوار پلیسه رسمی فرهان', 'کمربند مخفی تنظیمی', 'pleated-trousers', IMG.trousers, 3190000, 'Regular'],
  ['khosrow', 'شلوار کتان آزاد خسرو', 'جیب‌های مورب کاربردی', 'chinos', IMG.chinos, 2410000, 'Relaxed'],
  ['rostam', 'جین ضخیم زمستانی رستم', 'دنیم ۱۴ اونس با دوخت دقیق', 'chinos', IMG.rawDenim, 3520000, 'Regular'],
  ['pendar', 'شلوار راسته فاستونی پندار', 'مناسب کت‌وشلوار ترکیبی', 'pleated-trousers', IMG.trousers, 3090000, 'Regular'],
  ['goodarz', 'شلوار چینو شهری گودرز', 'دوخت تمیز لبه داخلی', 'chinos', IMG.chinos, 2260000, 'Regular'],
  ['faramarz', 'جین برش صاف فرامرز', 'رنگ‌ثابت و خوش‌ایست', 'chinos', IMG.rawDenim, 3120000, 'Regular'],
  ['shadmehr', 'شلوار پارچه‌ای سبک شادمهر', 'ریزش نرم مناسب بهار', 'pleated-trousers', IMG.trousers, 2790000, 'Slim'],
  ['mehran', 'شلوار چینو بیسیک مهران', 'کتان ارگانیک مات', 'chinos', IMG.chinos, 2150000, 'Regular'],
  ['kioumars', 'جین سلویج دمپا‌راسته کیومرث', 'پاچه‌ی استاندارد بوت‌خور', 'chinos', IMG.rawDenim, 3360000, 'Regular'],
];

const ACCESSORY_NAMES: Array<[string, string, string, GarmentSvgKind, string, number, GarmentFit]> = [
  ['yazdan', 'عینک آفتابی مینیمال یزدان', 'فریم استات سبک با عدسی دودی', 'sunglasses', IMG.sunglasses, 1790000, 'Regular'],
  ['forood', 'بوت چلسی چرم مات فرود', 'پنجه‌ی باریک و رسمی', 'chelsea-boots', IMG.chelsea, 5480000, 'Regular'],
  ['taha', 'کیف دستی اداری چرم طاها', 'محفظه لپ‌تاپ ۱۵ اینچ', 'leather-tote', IMG.tote, 5890000, 'Regular'],
  ['yasin', 'عینک مربع هندسی یاسین', 'لنز UV400 پلاریزه', 'sunglasses', IMG.sunglasses, 1680000, 'Slim'],
  ['sadra', 'نیم‌بوت چلسی کلاسیک صدرا', 'زیره ضدلغزش شهری', 'chelsea-boots', IMG.chelsea, 5920000, 'Regular'],
  ['kamran', 'ساک چرم مسافرتی کامران', 'زیپ فلزی برس‌خورده', 'leather-tote', IMG.tote, 6540000, 'Relaxed'],
  ['jamshid', 'عینک فریم ضخیم جمشید', 'لولای پنج‌مفصله استیل', 'sunglasses', IMG.sunglasses, 1890000, 'Regular'],
  ['dariush', 'بوت چلسی دست‌دوز داریوش', 'چرم گوساله تمام‌دانه', 'chelsea-boots', IMG.chelsea, 6150000, 'Regular'],
  ['babak', 'کیف روزمره چرم دانه‌ریز بابک', 'بند دوشی قابل تنظیم', 'leather-tote', IMG.tote, 5620000, 'Regular'],
  ['cyrus', 'عینک دودی زاویه‌دار سیروس', 'پوشش ضدخش و ضدبازتاب', 'sunglasses', IMG.sunglasses, 1740000, 'Regular'],
  ['pejman', 'بوت چلسی پاشنه‌کوتاه پژمان', 'کش بافت متراکم کناری', 'chelsea-boots', IMG.chelsea, 5390000, 'Slim'],
  ['farid', 'کیف دوشی سفری فرید', 'آستر داخلی پارچه کتان ضخیم', 'leather-tote', IMG.tote, 6180000, 'Relaxed'],
  ['hooshang', 'عینک استات شفاف تیره هوشنگ', 'فرم سبک برای استفاده طولانی', 'sunglasses', IMG.sunglasses, 1620000, 'Slim'],
  ['behzad', 'چلسی بوت جیر‌مات بهزاد', 'مناسب استایل پاییزی کافه‌ای', 'chelsea-boots', IMG.chelsea, 5240000, 'Regular'],
  ['nasser', 'کیف لپ‌تاپ چرم طبیعی ناصر', 'طراحی نازک بدون حجم اضافه', 'leather-tote', IMG.tote, 4980000, 'Slim'],
  ['khashayar', 'عینک کلاسیک لاک‌پشتی خشایار', 'عدسی سبز زیتونی ملایم', 'sunglasses', IMG.sunglasses, 1840000, 'Regular'],
  ['navid', 'بوت چلسی تمام‌چرم نوید', 'زیره لاستیکی نرم و بی‌صدا', 'chelsea-boots', IMG.chelsea, 5780000, 'Regular'],
  ['mehdi', 'کیف ویکندر چرم مات مهدی', 'دو جیب داخلی زیپ‌دار', 'leather-tote', IMG.tote, 6420000, 'Relaxed'],
];

const PALETTE_CYCLE = [
  PALETTES.stoneEarth,
  PALETTES.slateNavy,
  PALETTES.darkWarm,
  PALETTES.sageCream,
  PALETTES.indigoMix,
];

function createCategoryItems(
  category: OutfitSlot,
  specs: Array<[string, string, string, GarmentSvgKind, string, number, GarmentFit]>
): Product[] {
  return specs.map(([slug, name, subtitle, svgKind, image, price, fit], index) => {
    const isShoe = svgKind === 'chelsea-boots';
    const isBag = svgKind === 'leather-tote';
    const isGlasses = svgKind === 'sunglasses';
    const isWarm =
      image === IMG.woolCoat || image === IMG.cashmere || image === IMG.chelsea;
    const isSummer = image === IMG.linenShirt || image === IMG.heavyTee;

    const colors = isShoe || isBag
      ? PALETTES.leather
      : isGlasses
      ? PALETTES.eyewear
      : PALETTE_CYCLE[(index + category.length) % PALETTE_CYCLE.length];

    const seasons: SeasonId[] = isSummer
      ? ['spring', 'summer', 'autumn']
      : isWarm
      ? ['autumn', 'winter']
      : ['spring', 'autumn', 'winter'];

    const occasions: OccasionId[] =
      category === 'outerwear' && svgKind === 'blazer'
        ? ['business', 'evening', 'cafe']
        : isBag
        ? ['weekend', 'business', 'daily']
        : isGlasses
        ? ['daily', 'cafe', 'weekend', 'evening']
        : ['daily', 'cafe', 'business', 'weekend'];

    const styles: StyleId[] =
      fit === 'Relaxed'
        ? ['minimal', 'street', 'smart-casual']
        : fit === 'Slim'
        ? ['minimal', 'classic', 'smart-casual']
        : ['smart-casual', 'minimal', 'classic'];

    const tag =
      index === 0 ? 'منتخب سونرا' : index === 5 ? 'موجودی محدود' : undefined;

    const material = isGlasses
      ? 'فریم استات ایتالیایی · عدسی پلاریزه UV400'
      : isShoe
      ? 'چرم گاوی طبیعی تمام‌دانه · آستر تنفس‌پذیر'
      : isBag
      ? 'چرم دانه‌دار دباغی گیاهی · یراق فلزی مات'
      : image === IMG.cashmere
      ? 'ترکیب کشمیر نرم و پشم مرینو ضدحساسیت'
      : image === IMG.linenShirt
      ? '۱۰۰٪ لینن شسته‌شده طبیعی اروپایی'
      : image === IMG.rawDenim
      ? 'دنیم ژاپنی سلویج رنگ‌ثابت'
      : image === IMG.woolCoat
      ? 'پشم مرینو دو‌لایه با ریزش ساختاریافته'
      : 'الیاف طبیعی درجه‌یک با دوخت دقیق سونرا';

    const care = isGlasses
      ? 'نگهداری در قاب سخت همراه دستمال نرم'
      : isShoe || isBag
      ? 'واکس بی‌رنگ یا کرم مخصوص چرم طبیعی'
      : isWarm
      ? 'خشکشویی ملایم یا شست‌وشوی دستی سرد'
      : 'شست‌وشوی پشت‌ورو با دمای ۳۰ درجه';

    return buildProduct({
      id: `${category === 'accessories' ? (isShoe ? 'boots' : isBag ? 'bag' : 'eyewear') : category}-${slug}`,
      name,
      subtitle,
      category,
      price,
      image,
      svgKind,
      fit,
      sizes: isBag || isGlasses ? ['M'] : isShoe ? ['M', 'L', 'XL'] : ['S', 'M', 'L', 'XL'],
      material,
      care,
      tag,
      colors,
      seasons,
      occasions,
      styles,
      warmth: isWarm ? 4 : isSummer ? 1 : 3,
      formality: svgKind === 'blazer' || svgKind === 'overcoat' ? 4 : svgKind === 'heavy-tee' ? 2 : 3,
      description: `${name} با تاکید بر ${subtitle} طراحی شده است تا در کمد مدرن مردانه به‌سادگی با سایر قطعات سونرا ست شود.`,
    });
  });
}

// Exactly 10 + 20 + 24 + 18 + 18 = 90 expanded products
// Combined with the 10 flagship products in catalog.ts => 100 total products!
export const EXPANDED_PRODUCTS: Product[] = [
  ...FEATURED_NEW_BLUEPRINTS.map(buildProduct),
  ...createCategoryItems('outerwear', OUTERWEAR_NAMES),
  ...createCategoryItems('tops', TOP_NAMES),
  ...createCategoryItems('trousers', TROUSER_NAMES),
  ...createCategoryItems('accessories', ACCESSORY_NAMES),
];
