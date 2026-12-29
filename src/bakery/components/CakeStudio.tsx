import { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Flame,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import {
  CAKE_SIZES,
  calculateCustomPrice,
  FLAVOR_SPECS,
  formatINR,
} from '../store';
import {
  BakeryCake,
  CakeCustomization,
  CakeDietType,
  CakeFlavorId,
  CartItem,
} from '../types';
import {
  CakeCanvas3D,
  CakeCanvas3DHandle,
  CameraPreset,
} from './CakeCanvas3D';

interface CakeStudioProps {
  cakes: BakeryCake[];
  config: CakeCustomization;
  onConfigChange: (next: CakeCustomization) => void;
  onAddToCart: (item: CartItem) => void;
}

const FLAVOR_LIST = Object.values(FLAVOR_SPECS);
const DIET_OPTIONS: CakeDietType[] = ['Eggless', 'With Egg', 'Jain'];
const CAMERA_VIEWS: { id: CameraPreset; label: string }[] = [
  { id: 'hero', label: '3/4' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Top' },
];

export function CakeStudio({
  cakes,
  config,
  onConfigChange,
  onAddToCart,
}: CakeStudioProps) {
  const canvasRef = useRef<CakeCanvas3DHandle | null>(null);
  const [explode, setExplode] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [presetNonce, setPresetNonce] = useState(0);
  const [dockOpen, setDockOpen] = useState(true);

  const selectedFlavor = FLAVOR_SPECS[config.flavorId];
  const selectedSize = useMemo(
    () => CAKE_SIZES.find((s) => s.id === config.sizeId) ?? CAKE_SIZES[0],
    [config.sizeId]
  );

  const price = useMemo(
    () => calculateCustomPrice(cakes, config.flavorId, config.sizeId),
    [cakes, config.flavorId, config.sizeId]
  );

  const selectPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setPresetNonce((n) => n + 1);
    setAutoRotate(false);
  };

  const handleReset = () => {
    setExplode(0);
    setCameraPreset('hero');
    setPresetNonce((n) => n + 1);
    setAutoRotate(true);
    canvasRef.current?.resetView();
  };

  const handleAddCustom = () => {
    const snapshot = canvasRef.current?.captureSnapshot() ?? undefined;
    const item: CartItem = {
      id: `custom-${config.flavorId}-${config.sizeId}-${Date.now()}`,
      name: `${selectedFlavor.name} Custom Cake`,
      flavorId: config.flavorId,
      price,
      qty: 1,
      img: snapshot,
      custom: true,
      sizeLabel: selectedSize.label,
      diet: config.diet,
      message: config.message.trim() || undefined,
      candles: config.candles,
    };
    onAddToCart(item);
  };

  return (
    <section
      id="studio"
      className="py-20 lg:py-28 px-5 sm:px-8 lg:px-12 border-t border-[rgba(212,168,84,0.14)] bg-[#141416]"
    >
      <div className="max-w-[1320px] mx-auto">
        {/* Section Header */}
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium tracking-wider uppercase text-[#D4A854] mb-3">
            Interactive 3D Customiser
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5EFE4] leading-tight text-balance">
            Sculpt and inspect your cake in real-time 3D
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#9E9689] leading-relaxed">
            Orbit 360°, separate sponge and cream layers to inspect the build,
            inscribe a live message on the fondant plaque, and preview every
            tier before ordering.
          </p>
        </div>

        {/* Studio Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Full Unobstructed 3D Viewport + Collapsible Bottom Dock */}
          <div className="lg:col-span-8 relative rounded-xl overflow-hidden border border-[rgba(212,168,84,0.2)] bg-[#16161A] min-h-[440px] sm:min-h-[540px] lg:min-h-[600px] flex flex-col">
            <div className="flex-1 w-full h-full">
              <CakeCanvas3D
                ref={canvasRef}
                config={config}
                explode={explode}
                autoRotate={autoRotate}
                cameraPreset={cameraPreset}
                presetNonce={presetNonce}
              />
            </div>

            {/* Quiet Top-Left Spec Text (Zero Pills, Zero Backdrop Blur) */}
            <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-4">
              <div className="bg-[#141416]/88 border border-[rgba(212,168,84,0.18)] rounded-lg px-3.5 py-2">
                <p className="font-serif text-lg leading-tight text-[#F5EFE4]">
                  {selectedFlavor.name}
                </p>
                <p className="text-xs text-[#9E9689] mt-0.5 tabular-nums">
                  {selectedSize.label}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {selectedSize.tiers === 1
                    ? 'Single tier'
                    : `${selectedSize.tiers} tiers`}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {config.diet}
                </p>
              </div>
              <span className="hidden sm:inline-block bg-[#141416]/80 border border-[rgba(245,239,228,0.08)] rounded-lg px-3 py-1.5 text-xs text-[#9E9689]">
                Drag to orbit · Scroll to zoom
              </span>
            </div>

            {/* Unified Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(680px,calc(100%-24px))] flex flex-col items-center z-10">
              <button
                type="button"
                onClick={() => setDockOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1 mb-1.5 rounded-md bg-[#1C1C22] border border-[rgba(212,168,84,0.2)] text-xs font-medium text-[#CFC6B8] hover:text-[#D4A854] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-expanded={dockOpen}
              >
                {dockOpen ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    Hide Controls
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    Show Controls
                  </>
                )}
              </button>

              {dockOpen && (
                <div className="w-full rounded-xl bg-[#18181E]/95 border border-[rgba(212,168,84,0.22)] px-4 py-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
                  {/* Camera Angle Presets */}
                  <div className="flex items-center gap-1 bg-[#121216] p-1 rounded-lg">
                    {CAMERA_VIEWS.map((view) => (
                      <button
                        key={view.id}
                        type="button"
                        onClick={() => selectPreset(view.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          cameraPreset === view.id && !autoRotate
                            ? 'bg-[#D4A854] text-[#141416]'
                            : 'text-[#CFC6B8] hover:text-[#F5EFE4]'
                        }`}
                      >
                        {view.label}
                      </button>
                    ))}
                  </div>

                  {/* Exploded Layers Slider */}
                  <div className="flex items-center gap-2.5 min-w-[160px] flex-1 max-w-[230px]">
                    <Layers
                      className="w-3.5 h-3.5 text-[#D4A854] shrink-0"
                      aria-hidden="true"
                    />
                    <label
                      htmlFor="explode-slider"
                      className="text-xs text-[#CFC6B8] whitespace-nowrap shrink-0"
                    >
                      Layers
                    </label>
                    <input
                      id="explode-slider"
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={explode}
                      onChange={(e) => setExplode(parseFloat(e.target.value))}
                      className="studio-range w-full"
                    />
                  </div>

                  {/* Candles, Spin, Reset Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onConfigChange({ ...config, candles: !config.candles })
                      }
                      aria-pressed={config.candles}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        config.candles
                          ? 'bg-[#D4A854]/20 border-[#D4A854] text-[#D4A854]'
                          : 'bg-[#121216] border-[rgba(245,239,228,0.12)] text-[#CFC6B8] hover:border-[#D4A854]/50'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                      Candles
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#121216] border border-[rgba(245,239,228,0.12)] text-[#CFC6B8] hover:text-[#D4A854] hover:border-[#D4A854]/50 transition-colors cursor-pointer"
                    >
                      {autoRotate ? (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      aria-label="Reset 3D view"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#121216] border border-[rgba(245,239,228,0.12)] text-[#CFC6B8] hover:text-[#D4A854] hover:border-[#D4A854]/50 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Configuration Module */}
          <div className="lg:col-span-4 rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.16)] p-6 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* Flavour Selector */}
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <label className="text-xs font-medium tracking-wider uppercase text-[#9E9689]">
                    01. Flavour
                  </label>
                  <span className="text-xs text-[#CFC6B8]">
                    {selectedFlavor.name}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {FLAVOR_LIST.map((fl) => {
                    const active = config.flavorId === fl.id;
                    return (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() =>
                          onConfigChange({
                            ...config,
                            flavorId: fl.id as CakeFlavorId,
                          })
                        }
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer min-w-0 ${
                          active
                            ? 'bg-[#D4A854]/14 border-[#D4A854] text-[#F5EFE4]'
                            : 'bg-[#141416] border-[rgba(245,239,228,0.08)] text-[#CFC6B8] hover:border-[rgba(212,168,84,0.4)]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border border-white/15"
                          style={{ backgroundColor: fl.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{fl.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size & Tiers */}
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <label className="text-xs font-medium tracking-wider uppercase text-[#9E9689]">
                    02. Weight &amp; Tiers
                  </label>
                  <span className="text-xs text-[#9E9689]">
                    {selectedSize.serves}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {CAKE_SIZES.map((sz) => {
                    const active = config.sizeId === sz.id;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() =>
                          onConfigChange({ ...config, sizeId: sz.id })
                        }
                        className={`px-2 py-2.5 rounded-lg border text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D4A854] border-[#D4A854] text-[#141416] font-semibold'
                            : 'bg-[#141416] border-[rgba(245,239,228,0.08)] text-[#CFC6B8] hover:border-[rgba(212,168,84,0.4)]'
                        }`}
                      >
                        <span className="block text-xs whitespace-nowrap tabular-nums">
                          {sz.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dietary Preparation */}
              <div>
                <label className="block text-xs font-medium tracking-wider uppercase text-[#9E9689] mb-3">
                  03. Preparation
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DIET_OPTIONS.map((diet) => {
                    const active = config.diet === diet;
                    return (
                      <button
                        key={diet}
                        type="button"
                        onClick={() => onConfigChange({ ...config, diet })}
                        className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#D4A854]/14 border-[#D4A854] text-[#F5EFE4]'
                            : 'bg-[#141416] border-[rgba(245,239,228,0.08)] text-[#CFC6B8] hover:border-[rgba(212,168,84,0.4)]'
                        }`}
                      >
                        {diet}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Plaque Inscription */}
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <label
                    htmlFor="plaque-message"
                    className="text-xs font-medium tracking-wider uppercase text-[#9E9689]"
                  >
                    04. Icing Plaque Message
                  </label>
                  <span className="text-xs text-[#9E9689] tabular-nums">
                    {config.message.length}/32
                  </span>
                </div>
                <input
                  id="plaque-message"
                  type="text"
                  maxLength={32}
                  value={config.message}
                  onChange={(e) =>
                    onConfigChange({ ...config, message: e.target.value })
                  }
                  placeholder="e.g. Happy Birthday Aarav"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] placeholder:text-[#9E9689]/60 focus:outline-none focus:border-[#D4A854] transition-colors"
                />
                <p className="mt-1.5 text-xs text-[#9E9689]">
                  Updates live directly on the 3D cake plaque.
                </p>
              </div>
            </div>

            {/* Price & Add to Bag CTA */}
            <div className="pt-5 border-t border-[rgba(212,168,84,0.16)] space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-xs text-[#9E9689]">Estimated total</p>
                  <p className="text-xs text-[#CFC6B8] mt-0.5">
                    {selectedFlavor.shortDesc.split(',')[0]}
                  </p>
                </div>
                <p className="font-serif text-4xl font-semibold text-[#D4A854] tabular-nums">
                  {formatINR(price)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddCustom}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-sm font-semibold transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                Add Custom Cake to Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
