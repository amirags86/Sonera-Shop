import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  Camera,
  CameraOff,
  Download,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Move,
  RotateCcw,
  Search,
  ShoppingBag,
  Upload,
} from 'lucide-react';
import { BRAND_ASSETS } from '../data/catalog';
import type {
  CategoryId,
  GarmentFit,
  Product,
  ProductColor,
  TryOnLayerState,
} from '../types/boutique';
import { formatToman, toPersianDigits } from '../utils/format';
import { GarmentSvg } from './GarmentSvg';

interface VirtualTryOnSectionProps {
  products: Product[];
  layers: TryOnLayerState[];
  activeProductId: string;
  onChangeLayers: (next: TryOnLayerState[]) => void;
  onSelectActiveProduct: (productId: string) => void;
  onAddLayerToCart: (product: Product, color: ProductColor) => void;
}

type TryOnMode = 'studio' | 'upload' | 'camera';

const FIT_PRESETS: Record<GarmentFit, { scaleDelta: number; label: string }> = {
  Slim: { scaleDelta: -3, label: 'اسلیم' },
  Regular: { scaleDelta: 0, label: 'رگولار' },
  Relaxed: { scaleDelta: 4, label: 'آزاد' },
};

const LAYER_ORDER: Record<Product['tryOnDefault']['layer'], number> = {
  bottom: 10,
  top: 20,
  outer: 30,
  accessory: 40,
};

export function VirtualTryOnSection({
  products,
  layers,
  activeProductId,
  onChangeLayers,
  onSelectActiveProduct,
  onAddLayerToCart,
}: VirtualTryOnSectionProps) {
  const [mode, setMode] = useState<TryOnMode>('studio');
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [showBeforeOnly, setShowBeforeOnly] = useState(false);
  const [mirrored, setMirrored] = useState(false);
  const [lightingTint, setLightingTint] = useState<'neutral' | 'warm' | 'cool'>('neutral');
  const [fitPreset, setFitPreset] = useState<GarmentFit>('Regular');
  const [snapshotStatus, setSnapshotStatus] = useState<string | null>(null);
  const [pickerCategory, setPickerCategory] = useState<CategoryId>('all');
  const [pickerQuery, setPickerQuery] = useState('');

  const filteredPickerProducts = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    const wornIds = new Set(layers.filter((l) => l.visible).map((l) => l.productId));
    const filtered = products.filter((item) => {
      const catOk = pickerCategory === 'all' || item.category === pickerCategory;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return catOk && qOk;
    });
    return [...filtered].sort((a, b) => Number(wornIds.has(b.id)) - Number(wornIds.has(a.id)));
  }, [products, layers, pickerCategory, pickerQuery]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{
    productId: string;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if (uploadedPhotoUrl) {
        URL.revokeObjectURL(uploadedPhotoUrl);
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('مرورگر شما از دسترسی مستقیم به دوربین پشتیبانی نمی‌کند. می‌توانید عکس خودتان را آپلود کنید.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      setMode('camera');
      setMirrored(true);
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError('اجازه دسترسی به دوربین داده نشد یا دوربینی در دسترس نیست. حالت آپلود عکس یا مانکن استودیویی آماده استفاده است.');
      setCameraActive(false);
    }
  };

  const handleModeSwitch = (nextMode: TryOnMode) => {
    setSnapshotStatus(null);
    if (nextMode !== 'camera') {
      stopCamera();
      setMirrored(false);
    }
    setMode(nextMode);
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSnapshotStatus('لطفاً یک فایل تصویری معتبر (JPG یا PNG) انتخاب کنید.');
      return;
    }
    if (uploadedPhotoUrl) {
      URL.revokeObjectURL(uploadedPhotoUrl);
    }
    const url = URL.createObjectURL(file);
    setUploadedPhotoUrl(url);
    setMode('upload');
    stopCamera();
    setSnapshotStatus(null);
  };

  const activeLayer =
    layers.find((l) => l.productId === activeProductId) ?? layers[0] ?? null;
  const activeProduct = activeLayer
    ? products.find((p) => p.id === activeLayer.productId) ?? products[0]
    : products[0];
  const activeColor =
    activeProduct.colors.find((c) => c.id === activeLayer?.colorId) ??
    activeProduct.colors[0];

  const updateLayer = (productId: string, patch: Partial<TryOnLayerState>) => {
    onChangeLayers(
      layers.map((layer) =>
        layer.productId === productId ? { ...layer, ...patch } : layer
      )
    );
  };

  const toggleProductOnBody = (product: Product) => {
    const existing = layers.find((l) => l.productId === product.id);
    if (existing) {
      if (existing.visible && layers.filter((l) => l.visible).length > 1) {
        updateLayer(product.id, { visible: false });
      } else {
        updateLayer(product.id, { visible: true });
        onSelectActiveProduct(product.id);
      }
      return;
    }

    // Replace same garment layer group (except outerwear stacking over top)
    const nextLayer: TryOnLayerState = {
      productId: product.id,
      colorId: product.colors[0].id,
      x: product.tryOnDefault.x,
      y: product.tryOnDefault.y,
      scale: product.tryOnDefault.scale + FIT_PRESETS[fitPreset].scaleDelta,
      rotation: 0,
      opacity: 0.94,
      visible: true,
    };

    const filtered = layers.filter((l) => {
      const p = products.find((item) => item.id === l.productId);
      return p?.tryOnDefault.layer !== product.tryOnDefault.layer;
    });

    onChangeLayers([...filtered, nextLayer]);
    onSelectActiveProduct(product.id);
  };

  const handleResetActive = () => {
    if (!activeLayer || !activeProduct) return;
    updateLayer(activeLayer.productId, {
      x: activeProduct.tryOnDefault.x,
      y: activeProduct.tryOnDefault.y,
      scale: activeProduct.tryOnDefault.scale + FIT_PRESETS[fitPreset].scaleDelta,
      rotation: 0,
      opacity: 0.94,
    });
  };

  const handleApplyFitPreset = (preset: GarmentFit) => {
    setFitPreset(preset);
    onChangeLayers(
      layers.map((layer) => {
        const prod = products.find((p) => p.id === layer.productId);
        if (!prod) return layer;
        return {
          ...layer,
          scale: Math.max(
            12,
            Math.min(72, prod.tryOnDefault.scale + FIT_PRESETS[preset].scaleDelta)
          ),
        };
      })
    );
  };

  const handlePointerDown = (
    event: PointerEvent<HTMLDivElement>,
    layer: TryOnLayerState
  ) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    onSelectActiveProduct(layer.productId);
    dragStateRef.current = {
      productId: layer.productId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originX: layer.x,
      originY: layer.y,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const dxPct = ((event.clientX - dragStateRef.current.startClientX) / rect.width) * 100;
    const dyPct = ((event.clientY - dragStateRef.current.startClientY) / rect.height) * 100;

    updateLayer(dragStateRef.current.productId, {
      x: Math.max(-40, Math.min(40, Number((dragStateRef.current.originX + dxPct).toFixed(1)))),
      y: Math.max(0, Math.min(78, Number((dragStateRef.current.originY + dyPct).toFixed(1)))),
    });
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
  };

  const handleCaptureSnapshot = async () => {
    if (!stageRef.current) return;
    const canvas = document.createElement('canvas');
    const width = 900;
    const height = 1200;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#E8E8E4';
    ctx.fillRect(0, 0, width, height);

    try {
      if (mode === 'camera' && videoRef.current && cameraActive) {
        ctx.save();
        if (mirrored) {
          ctx.translate(width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(videoRef.current, 0, 0, width, height);
        ctx.restore();
      } else {
        const src = mode === 'upload' && uploadedPhotoUrl ? uploadedPhotoUrl : BRAND_ASSETS.tryOnModel;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('image-load-failed'));
          img.src = src;
        });
        ctx.save();
        if (mirrored) {
          ctx.translate(width, 0);
          ctx.scale(-1, 1);
        }
        const imgRatio = img.width / img.height;
        const canvasRatio = width / height;
        let dw = width;
        let dh = height;
        let dx = 0;
        let dy = 0;
        if (imgRatio > canvasRatio) {
          dw = height * imgRatio;
          dx = (width - dw) / 2;
        } else {
          dh = width / imgRatio;
          dy = (height - dh) / 2;
        }
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
      }

      // Render visible SVG garment layers from the DOM stage
      const svgNodes = stageRef.current.querySelectorAll('[data-tryon-layer-svg="true"]');
      for (const node of Array.from(svgNodes)) {
        const svgEl = node as SVGSVGElement;
        const layerKey = svgEl.dataset.productId;
        const layerState = layers.find((l) => l.productId === layerKey);
        if (!layerState || !layerState.visible || showBeforeOnly) continue;

        const serialized = new XMLSerializer().serializeToString(svgEl);
        const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const svgImg = new Image();
        await new Promise<void>((resolve) => {
          svgImg.onload = () => resolve();
          svgImg.onerror = () => resolve();
          svgImg.src = url;
        });

        const drawW = (layerState.scale / 100) * width;
        const drawH = drawW * (280 / 240);
        const centerX = width / 2 + (layerState.x / 100) * width;
        const topY = (layerState.y / 100) * height;

        ctx.save();
        ctx.globalAlpha = layerState.opacity;
        ctx.translate(centerX, topY + drawH / 2);
        ctx.rotate((layerState.rotation * Math.PI) / 180);
        ctx.drawImage(svgImg, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
        URL.revokeObjectURL(url);
      }

      // Subtle Sonera watermark line at bottom
      ctx.fillStyle = 'rgba(20,20,19,0.72)';
      ctx.fillRect(0, height - 56, width, 56);
      ctx.fillStyle = '#F7F7F5';
      ctx.font = '600 22px Vazirmatn, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('پرو آنلاین بوتیک سونرا', width / 2, height - 20);

      const link = document.createElement('a');
      link.download = `sonera-tryon-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setSnapshotStatus('تصویر پرو با موفقیت ذخیره شد.');
    } catch {
      setSnapshotStatus('امکان ذخیره خودکار تصویر در این مرورگر فراهم نشد.');
    }
  };

  const visibleLayers = useRef<TryOnLayerState[]>([]);
  const sortedVisibleLayers = [...layers]
    .filter((l) => l.visible)
    .sort((a, b) => {
      const pa = products.find((p) => p.id === a.productId);
      const pb = products.find((p) => p.id === b.productId);
      return (
        LAYER_ORDER[pa?.tryOnDefault.layer ?? 'top'] -
        LAYER_ORDER[pb?.tryOnDefault.layer ?? 'top']
      );
    });
  visibleLayers.current = sortedVisibleLayers;

  const tintFilter =
    lightingTint === 'warm'
      ? 'sepia(0.14) saturate(1.06)'
      : lightingTint === 'cool'
      ? 'hue-rotate(12deg) saturate(0.92) brightness(1.03)'
      : 'none';

  return (
    <section id="try-on" className="mx-auto max-w-[1160px] px-4 py-10 lg:px-6 lg:py-12">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-medium text-[#5C5C57]">
            ۰۳. اتاق پرو دیجیتال
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-[#141413]">
            پرو آنلاین با واقعیت افزوده
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-6 text-[#5C5C57]">
            لباس‌ها را هم‌زمان روی مانکن استودیویی، عکس خودتان یا تصویر زنده دوربین امتحان کنید؛ با کشیدن روی صفحه، موقعیت و اندازه را دقیقاً روی سرشانه‌ها تنظیم کنید.
          </p>
        </div>

        {/* Mode switcher */}
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-[#EFEFED] p-1 self-start"
          role="tablist"
          aria-label="حالت پرو آنلاین"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'studio'}
            onClick={() => handleModeSwitch('studio')}
            className={`min-h-[38px] rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'studio'
                ? 'bg-white text-[#141413] shadow-xs'
                : 'text-[#5C5C57] hover:text-[#141413]'
            }`}
          >
            مانکن استودیویی
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'upload'}
            onClick={() => {
              handleModeSwitch('upload');
              if (!uploadedPhotoUrl) fileInputRef.current?.click();
            }}
            className={`min-h-[38px] rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'upload'
                ? 'bg-white text-[#141413] shadow-xs'
                : 'text-[#5C5C57] hover:text-[#141413]'
            }`}
          >
            آپلود عکس من
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'camera'}
            onClick={() => handleModeSwitch('camera')}
            className={`min-h-[38px] rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'camera'
                ? 'bg-white text-[#141413] shadow-xs'
                : 'text-[#5C5C57] hover:text-[#141413]'
            }`}
          >
            دوربین زنده
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="بارگذاری عکس برای پرو آنلاین"
        onChange={(e) => handleFileChange(e.target.files?.[0])}
      />

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* AR Mirror Stage */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-[#E2E2DE] bg-[#181817]">
            {/* Stage Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2 text-[11px] text-[#E2E2DE]">
              <div className="flex items-center gap-2">
                <Move className="h-3.5 w-3.5 text-[#E2E2DE]/70" aria-hidden="true" />
                <span>برای جابه‌جایی، لباس را روی تصویر بکشید</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowGuide((g) => !g)}
                  aria-pressed={showGuide}
                  className={`rounded-md px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    showGuide ? 'bg-white/15 text-white' : 'text-white/65 hover:text-white'
                  }`}
                >
                  راهنمای شانه
                </button>
                <button
                  type="button"
                  onClick={() => setShowBeforeOnly((b) => !b)}
                  aria-pressed={showBeforeOnly}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    showBeforeOnly ? 'bg-[#F7F7F5] text-[#141413]' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {showBeforeOnly ? (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{showBeforeOnly ? 'نمایش لباس' : 'مقایسه قبل'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMirrored((m) => !m)}
                  aria-label="آینه‌ای کردن تصویر"
                  aria-pressed={mirrored}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Interactive Canvas Area — locked 3:4 so model proportions match overlay coordinates */}
            <div className="bg-[#CFD4D5] flex justify-center">
            <div
              ref={stageRef}
              data-testid="tryon-stage"
              className="relative aspect-[3/4] w-full max-w-[390px] overflow-hidden bg-[#E8E8E4] select-none touch-none"
            >
              {/* Base layer: Studio Model / Uploaded Photo / Live Camera */}
              {mode === 'camera' ? (
                cameraActive ? (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className={`h-full w-full object-cover ${mirrored ? '-scale-x-100' : ''}`}
                    style={{ filter: tintFilter }}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[#181817] px-6 text-center text-[#F7F7F5]">
                    <Camera className="h-10 w-10 text-[#E2E2DE]/60" aria-hidden="true" />
                    <div className="max-w-sm space-y-2">
                      <p className="text-base font-semibold">آینه‌ی زنده با دوربین</p>
                      <p className="text-xs leading-6 text-[#B5B5AE]">
                        تصویر دوربین صرفاً روی مرورگر خودتان نمایش داده می‌شود و در هیچ سروری ذخیره نمی‌شود.
                      </p>
                      {cameraError && (
                        <p className="rounded-lg bg-[#7A2323]/40 border border-[#D97777]/40 px-3 py-2 text-xs text-[#FADADA]">
                          {cameraError}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={startCamera}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#F7F7F5] px-5 py-2.5 text-xs font-semibold text-[#141413] hover:bg-[#E2E2DE] cursor-pointer"
                      >
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        <span>فعال‌سازی دوربین</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/25 px-4 py-2.5 text-xs font-medium text-[#F7F7F5] hover:bg-white/10 cursor-pointer"
                      >
                        <Upload className="h-4 w-4" aria-hidden="true" />
                        <span>آپلود عکس</span>
                      </button>
                    </div>
                  </div>
                )
              ) : mode === 'upload' && !uploadedPhotoUrl ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[#EFEFED] px-6 text-center">
                  <Upload className="h-10 w-10 text-[#5C5C57]" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[#141413]">
                    یک عکس تمام‌قد یا بالاتنه روبه‌رو انتخاب کنید
                  </p>
                  <p className="max-w-xs text-xs leading-6 text-[#5C5C57]">
                    پردازش تصویر کاملاً محلی در دستگاه شما انجام می‌شود.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E3A34] px-5 py-2.5 text-xs font-medium text-[#F7F7F5] hover:bg-[#152B26] cursor-pointer"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>انتخاب عکس از دستگاه</span>
                  </button>
                </div>
              ) : (
                <img
                  src={mode === 'upload' && uploadedPhotoUrl ? uploadedPhotoUrl : BRAND_ASSETS.tryOnModel}
                  alt={mode === 'upload' ? 'عکس آپلود‌شده شما برای پرو آنلاین' : 'مانکن استودیویی بوتیک سونرا'}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover object-top ${mirrored ? '-scale-x-100' : ''}`}
                  style={{ filter: tintFilter }}
                />
              )}

              {/* Subtle AR alignment guide frame */}
              {showGuide && (mode !== 'camera' || cameraActive) && (mode !== 'upload' || Boolean(uploadedPhotoUrl)) && (
                <svg
                  viewBox="0 0 300 400"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                  aria-hidden="true"
                >
                  {/* Shoulder alignment line matching uncropped 3:4 model */}
                  <line x1="72" y1="115" x2="228" y2="115" stroke="#1E3A34" strokeWidth="1" strokeDasharray="4 4" />
                  {/* Subtle framing brackets */}
                  <path d="M58 64 V50 H72" stroke="#1E3A34" strokeWidth="1.5" fill="none" />
                  <path d="M242 64 V50 H228" stroke="#1E3A34" strokeWidth="1.5" fill="none" />
                  <path d="M58 296 V310 H72" stroke="#1E3A34" strokeWidth="1.5" fill="none" />
                  <path d="M242 296 V310 H228" stroke="#1E3A34" strokeWidth="1.5" fill="none" />
                </svg>
              )}

              {/* Draggable AR Garment Overlays */}
              {!showBeforeOnly &&
                (mode !== 'camera' || cameraActive) &&
                (mode !== 'upload' || Boolean(uploadedPhotoUrl)) &&
                sortedVisibleLayers.map((layer) => {
                  const product = products.find((p) => p.id === layer.productId);
                  if (!product) return null;
                  const color =
                    product.colors.find((c) => c.id === layer.colorId) ??
                    product.colors[0];
                  const isActive = layer.productId === activeProductId;

                  return (
                    <div
                      key={layer.productId}
                      role="button"
                      tabIndex={0}
                      aria-label={`لایه ${product.name} — برای جابه‌جایی بکشید`}
                      onPointerDown={(e) => handlePointerDown(e, layer)}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                      onKeyDown={(e) => {
                        const step = e.shiftKey ? 3 : 1;
                        if (e.key === 'ArrowUp') updateLayer(layer.productId, { y: Math.max(0, layer.y - step) });
                        if (e.key === 'ArrowDown') updateLayer(layer.productId, { y: Math.min(78, layer.y + step) });
                        if (e.key === 'ArrowLeft') updateLayer(layer.productId, { x: Math.max(-40, layer.x - step) });
                        if (e.key === 'ArrowRight') updateLayer(layer.productId, { x: Math.min(40, layer.x + step) });
                      }}
                      style={{
                        left: `calc(50% + ${layer.x}%)`,
                        top: `${layer.y}%`,
                        width: `${layer.scale}%`,
                        transform: `translate(-50%, 0) rotate(${layer.rotation}deg)`,
                        opacity: layer.opacity,
                        zIndex: LAYER_ORDER[product.tryOnDefault.layer],
                        filter: tintFilter,
                      }}
                      className={`absolute cursor-grab active:cursor-grabbing ${
                        isActive ? 'focus-visible:ring-1 focus-visible:ring-[#1E3A34] rounded-md' : ''
                      }`}
                    >
                      <div
                        data-tryon-layer-svg="true"
                        data-product-id={layer.productId}
                      >
                        <GarmentSvg
                          kind={product.svgKind}
                          color={color.hex}
                          accentColor={color.accentHex}
                          mode="overlay"
                          openFront={product.tryOnDefault.layer === 'outer'}
                          className="h-auto w-full drop-shadow-[0_12px_22px_rgba(0,0,0,0.2)]"
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3 text-xs text-[#F7F7F5]">
              <div className="flex flex-wrap items-center gap-2">
                {mode === 'camera' && cameraActive && (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-white/20 px-3 py-1.5 hover:bg-white/10 cursor-pointer"
                  >
                    <CameraOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>توقف دوربین</span>
                  </button>
                )}
                {mode === 'upload' && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-white/20 px-3 py-1.5 hover:bg-white/10 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>تعویض عکس</span>
                  </button>
                )}
                {snapshotStatus && (
                  <span className="text-[#CDE0DA]">{snapshotStatus}</span>
                )}
              </div>

              <button
                type="button"
                onClick={handleCaptureSnapshot}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#F7F7F5] px-4 py-1.5 font-semibold text-[#141413] hover:bg-[#E2E2DE] whitespace-nowrap cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ذخیره تصویر پرو</span>
              </button>
            </div>
          </div>
        </div>

        {/* Garment picker & precision fitting controls */}
        <div className="lg:col-span-7 space-y-3.5">
          {/* Active Fit Preset & Lighting */}
          <div className="rounded-xl border border-[#E2E2DE] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#141413]">فرم نشستن روی تن</p>
              <button
                type="button"
                onClick={handleResetActive}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#5C5C57] hover:text-[#141413] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تراز مجدد</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#EFEFED] p-1">
              {(['Slim', 'Regular', 'Relaxed'] as GarmentFit[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={fitPreset === preset}
                  onClick={() => handleApplyFitPreset(preset)}
                  className={`min-h-[36px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    fitPreset === preset
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#5C5C57] hover:text-[#141413]'
                  }`}
                >
                  {FIT_PRESETS[preset].label}
                </button>
              ))}
            </div>

            <div>
              <p className="text-xs font-medium text-[#5C5C57] mb-2">تطبیق نور محیط</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'neutral', label: 'خنثی استودیو' },
                  { id: 'warm', label: 'گرم روز' },
                  { id: 'cool', label: 'خنک شب' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={lightingTint === opt.id}
                    onClick={() => setLightingTint(opt.id as 'neutral' | 'warm' | 'cool')}
                    className={`min-h-[34px] rounded-md border text-xs transition-colors cursor-pointer ${
                      lightingTint === opt.id
                        ? 'border-[#1E3A34] bg-[#1E3A34] text-[#F7F7F5]'
                        : 'border-[#E2E2DE] text-[#141413] hover:border-[#141413]/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Fine adjustments for selected active garment */}
          {activeLayer && (
            <div className="rounded-xl border border-[#E2E2DE] bg-white p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#5C5C57]">لایه فعال برای تنظیم</p>
                  <h3 className="text-sm font-bold text-[#141413] mt-0.5">
                    {activeProduct.name}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-[#141413] tabular-nums shrink-0">
                  {formatToman(activeProduct.price)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {activeProduct.colors.map((c) => {
                  const selected = c.id === activeColor.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => updateLayer(activeLayer.productId, { colorId: c.id })}
                      aria-label={`رنگ ${c.name}`}
                      aria-pressed={selected}
                      className={`h-6 w-6 rounded-full border cursor-pointer ${
                        selected
                          ? 'border-[#141413] ring-1 ring-[#141413] ring-offset-2'
                          : 'border-[#141413]/20'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
                <span className="text-xs text-[#5C5C57] mr-1">{activeColor.name}</span>
              </div>

              <div className="space-y-3 pt-1">
                <label className="block text-xs">
                  <div className="flex justify-between mb-1 text-[#5C5C57]">
                    <span>اندازه / عرض شانه</span>
                    <span className="tabular-nums">{toPersianDigits(Math.round(activeLayer.scale))}٪</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={75}
                    step={0.5}
                    value={activeLayer.scale}
                    onChange={(e) =>
                      updateLayer(activeLayer.productId, { scale: Number(e.target.value) })
                    }
                    className="w-full accent-[#1E3A34]"
                  />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between mb-1 text-[#5C5C57]">
                    <span>زاویه شانه</span>
                    <span className="tabular-nums">{toPersianDigits(Math.round(activeLayer.rotation))}°</span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={1}
                    value={activeLayer.rotation}
                    onChange={(e) =>
                      updateLayer(activeLayer.productId, { rotation: Number(e.target.value) })
                    }
                    className="w-full accent-[#1E3A34]"
                  />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between mb-1 text-[#5C5C57]">
                    <span>شفافیت تطبیق پارچه</span>
                    <span className="tabular-nums">{toPersianDigits(Math.round(activeLayer.opacity * 100))}٪</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={1}
                    step={0.02}
                    value={activeLayer.opacity}
                    onChange={(e) =>
                      updateLayer(activeLayer.productId, { opacity: Number(e.target.value) })
                    }
                    className="w-full accent-[#1E3A34]"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() => onAddLayerToCart(activeProduct, activeColor)}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#1E3A34] px-4 py-2.5 text-sm font-medium text-[#F7F7F5] hover:bg-[#152B26] cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>افزودن {activeProduct.name} به سبد</span>
              </button>
            </div>
          )}

          {/* Wardrobe layer selector with real studio photography */}
          <div className="rounded-xl border border-[#E2E2DE] bg-[#F7F7F5] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#141413]">
                انتخاب و ترکیب لایه‌ها روی مانکن
              </p>
              <span className="text-[11px] text-[#5C5C57] tabular-nums">
                {toPersianDigits(filteredPickerProducts.length)} مدل
              </span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#5C5C57]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  aria-label="جستجو در کمد اتاق پرو"
                  placeholder="جستجو در ۱۰۰ مدل..."
                  className="min-h-[32px] w-full rounded-lg border border-[#E2E2DE] bg-white pr-7 pl-2.5 text-[11px] text-[#141413] placeholder:text-[#8C8C86] focus:border-[#1E3A34]"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0">
                {(
                  [
                    ['all', 'همه'],
                    ['outerwear', 'کت'],
                    ['tops', 'بالاپوش'],
                    ['trousers', 'شلوار'],
                    ['accessories', 'اکسسوری'],
                  ] as Array<[CategoryId, string]>
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={pickerCategory === id}
                    onClick={() => setPickerCategory(id)}
                    className={`min-h-[30px] rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      pickerCategory === id
                        ? 'bg-[#1E3A34] text-[#F7F7F5]'
                        : 'border border-[#E2E2DE] bg-white text-[#5C5C57] hover:text-[#141413]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 max-h-[250px] overflow-y-auto pl-1">
              {filteredPickerProducts.map((product) => {
                const layerEntry = layers.find((l) => l.productId === product.id);
                const worn = Boolean(layerEntry?.visible);
                const selectedColor =
                  product.colors.find((c) => c.id === layerEntry?.colorId) ??
                  product.colors[0];

                return (
                  <button
                    key={product.id}
                    type="button"
                    aria-pressed={worn}
                    onClick={() => toggleProductOnBody(product)}
                    className={`flex items-center gap-2 rounded-lg border p-1.5 text-right transition-colors cursor-pointer ${
                      worn
                        ? 'border-[#1E3A34] bg-white shadow-xs'
                        : 'border-[#E2E2DE] bg-white/70 hover:border-[#141413]/40'
                    }`}
                  >
                    <div className="h-11 w-9 shrink-0 overflow-hidden rounded bg-[#EFEFED] flex items-center justify-center">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          decoding="async"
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
                          className="h-9 w-8"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-[#141413] truncate">
                        {product.name}
                      </p>
                      <p className="text-[10px] text-[#5C5C57]">
                        {worn ? 'در حال پرو' : product.categoryLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
