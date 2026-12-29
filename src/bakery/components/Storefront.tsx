import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  CheckCircle2,
  MapPin,
  Menu,
  Phone,
  Plus,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import {
  BAKERY_CLASSICS,
  FLAVOR_SPECS,
  formatINR,
  isBakeryOpenNow,
  STORE_LOCATIONS,
} from '../store';
import {
  BakeryCake,
  BakeryOrder,
  BakeryReview,
  BakerySettings,
  CakeCustomization,
  CakeFlavorId,
  CartItem,
} from '../types';
import { CakeCanvas3D } from './CakeCanvas3D';
import { CakeStudio } from './CakeStudio';
import { CartDrawer } from './CartDrawer';
import { TiltMenuCard } from './TiltMenuCard';

interface StorefrontProps {
  cakes: BakeryCake[];
  reviews: BakeryReview[];
  settings: BakerySettings;
  cart: CartItem[];
  onAddToCart: (item: CartItem) => void;
  onUpdateCartQty: (id: string, delta: number) => void;
  onRemoveCartItem: (id: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (
    order: Omit<BakeryOrder, 'id' | 'status' | 'time'>
  ) => BakeryOrder;
  onOpenAdmin: () => void;
}

const HERO_FLAVORS: { id: CakeFlavorId; label: string }[] = [
  { id: 'dutch_truffle', label: 'Dutch Truffle' },
  { id: 'black_forest', label: 'Black Forest' },
  { id: 'red_velvet', label: 'Red Velvet' },
  { id: 'kitkat', label: 'KitKat' },
];

const HERITAGE_MILESTONES = [
  {
    year: '1964',
    title: 'First Oven on M G Road',
    desc: 'Nathumal Thakurdas Karachiwala opened our doors in Sarjepura with daily handmade biscuits and butter sponge cakes.',
  },
  {
    year: '1988',
    title: 'Celebration Cake Counter',
    desc: 'Introduced custom tiered birthday and wedding cakes alongside eggless and Jain preparations for Ahmednagar families.',
  },
  {
    year: '2012',
    title: 'City-Wide Presence',
    desc: 'Expanded to four outlets across Sarjepura, Sona Nagar, MIDC, and Nagapur with dedicated bulk catering fulfillment.',
  },
  {
    year: '2025',
    title: 'Interactive 3D Cake Studio',
    desc: 'Bringing our handcrafted recipes into real-time 3D so customers can inspect every layer and plaque before baking.',
  },
];

export function Storefront({
  cakes,
  reviews,
  settings,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onRemoveCartItem,
  onClearCart,
  onPlaceOrder,
  onOpenAdmin,
}: StorefrontProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [heroFlavor, setHeroFlavor] = useState<CakeFlavorId>('dutch_truffle');
  const [studioConfig, setStudioConfig] = useState<CakeCustomization>({
    flavorId: 'black_forest',
    sizeId: '1kg',
    diet: 'Eggless',
    message: 'Happy Birthday!',
    candles: false,
  });

  // Enquiry Form State
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqProduct, setEnqProduct] = useState('');
  const [enqQty, setEnqQty] = useState(1);
  const [enqOccasion, setEnqOccasion] = useState('Birthday');
  const [enqNotes, setEnqNotes] = useState('');
  const [enqConfirmation, setEnqConfirmation] = useState<BakeryOrder | null>(
    null
  );

  const isOpen = isBakeryOpenNow(settings);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const featuredCakes = useMemo(
    () => cakes.filter((c) => c.featured && c.img).slice(0, 6),
    [cakes]
  );
  const secondaryCakes = useMemo(
    () => cakes.filter((c) => !featuredCakes.some((f) => f.id === c.id)),
    [cakes, featuredCakes]
  );
  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.approved),
    [reviews]
  );

  const heroConfig = useMemo<CakeCustomization>(
    () => ({
      flavorId: heroFlavor,
      sizeId: '1.5kg',
      diet: 'Eggless',
      message: 'Est. 1964',
      candles: false,
    }),
    [heroFlavor]
  );

  const inspectIn3D = (flavorId: CakeFlavorId) => {
    setStudioConfig((prev) => ({ ...prev, flavorId }));
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const quickAddCake = (cake: BakeryCake) => {
    onAddToCart({
      id: `cake-${cake.id}`,
      name: cake.name,
      flavorId: cake.flavorId,
      price: cake.price,
      qty: 1,
      img: cake.img,
      custom: false,
      sizeLabel: cake.size,
      diet: 'Eggless',
    });
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = cakes.find((c) => c.name === enqProduct);
    const unitPrice = matched ? matched.price : 450;
    const created = onPlaceOrder({
      name: enqName.trim(),
      phone: enqPhone.trim(),
      product: enqProduct || 'Custom / Bulk Order',
      qty: Math.max(1, enqQty),
      total: unitPrice * Math.max(1, enqQty),
      occasion: enqOccasion,
      notes: enqNotes.trim(),
      isCustom3D: false,
    });
    setEnqConfirmation(created);
    setEnqName('');
    setEnqPhone('');
    setEnqProduct('');
    setEnqQty(1);
    setEnqNotes('');
  };

  const buildWhatsAppLink = (ord: BakeryOrder) => {
    const clean = settings.callmebotPhone.replace(/\D/g, '') || '919694835650';
    const msg = encodeURIComponent(
      `Hi ${settings.name}! Enquiry #${ord.id}\n\nName: ${ord.name}\nPhone: ${ord.phone}\nProduct: ${ord.product} × ${ord.qty}\nOccasion: ${ord.occasion}\nNotes: ${ord.notes || 'None'}`
    );
    return `https://wa.me/${clean}?text=${msg}`;
  };

  return (
    <div className="min-h-screen bg-[#141416] text-[#F5EFE4] flex flex-col">
      {/* Slim Dismissible Announcement Strip (<= 40px) */}
      {!bannerDismissed && settings.announcement && (
        <div className="bg-[#1C1C22] border-b border-[rgba(212,168,84,0.16)] px-4 py-2 text-xs text-[#CFC6B8]">
          <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-4">
            <p className="truncate">{settings.announcement}</p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="text-[#9E9689] hover:text-[#F5EFE4] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Strict 3-Zone Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#141416]/95 border-b border-[rgba(212,168,84,0.14)] px-5 sm:px-8 lg:px-12 h-16 flex items-center">
        <div className="max-w-[1320px] mx-auto w-full flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#F5EFE4] whitespace-nowrap shrink-0"
          >
            {settings.name}
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm text-[#CFC6B8]"
            aria-label="Primary navigation"
          >
            <a
              href="#menu"
              className="hover:text-[#D4A854] transition-colors whitespace-nowrap shrink-0"
            >
              Menu
            </a>
            <a
              href="#studio"
              className="hover:text-[#D4A854] transition-colors whitespace-nowrap shrink-0"
            >
              3D Studio
            </a>
            <a
              href="#story"
              className="hover:text-[#D4A854] transition-colors whitespace-nowrap shrink-0"
            >
              Story
            </a>
            <a
              href="#locations"
              className="hover:text-[#D4A854] transition-colors whitespace-nowrap shrink-0"
            >
              Locations
            </a>
            <a
              href="#reviews"
              className="hover:text-[#D4A854] transition-colors whitespace-nowrap shrink-0"
            >
              Reviews
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              Bag ({cartCount})
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[rgba(245,239,228,0.14)] text-[#F5EFE4] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 z-30 bg-[#18181D] border-b border-[rgba(212,168,84,0.2)] px-6 py-5 flex flex-col gap-3.5 text-sm">
          {[
            { href: '#menu', label: 'Menu' },
            { href: '#studio', label: '3D Studio' },
            { href: '#story', label: 'Story' },
            { href: '#locations', label: 'Locations' },
            { href: '#reviews', label: 'Reviews' },
            { href: '#order', label: 'Order Enquiry' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-[#F5EFE4] hover:text-[#D4A854] py-1"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}

      <main id="top" className="flex-1">
        {/* ═══ SPLIT HERO WITH LIVE 3D CAKE STAGE ═══ */}
        <section className="px-5 sm:px-8 lg:px-12 pt-10 lg:pt-14 pb-12 lg:pb-16">
          <div className="max-w-[1320px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-5 flex flex-col justify-center py-4">
                <p className="text-xs font-medium tracking-wider uppercase text-[#D4A854] mb-4">
                  Est. {settings.foundedYear} · Ahmednagar ·{' '}
                  {isOpen ? 'Open Now' : 'Closed'}
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold leading-[1.06] text-[#F5EFE4] text-balance">
                  Handcrafted cakes, sculpted live in 3D
                </h1>
                <p className="mt-5 text-base text-[#9E9689] leading-relaxed max-w-md">
                  Ahmednagar’s beloved bakery since {settings.foundedYear}.
                  Explore our daily handmade flavours, inspect every layer in
                  real-time 3D, and order directly for pickup or delivery.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href="#studio"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    Open 3D Studio
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#menu"
                    className="text-sm text-[#CFC6B8] hover:text-[#D4A854] border-b border-[rgba(212,168,84,0.35)] pb-0.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    Browse signature menu
                  </a>
                </div>
              </div>

              {/* Right Interactive 3D Hero Stage */}
              <div className="lg:col-span-7 flex flex-col">
                <div className="relative rounded-xl overflow-hidden border border-[rgba(212,168,84,0.22)] bg-[#16161A] h-[360px] sm:h-[440px] lg:h-[490px] w-full">
                  <CakeCanvas3D
                    config={heroConfig}
                    autoRotate={true}
                    cameraPreset="hero"
                  />
                  <div className="pointer-events-none absolute top-4 left-4 bg-[#141416]/85 border border-[rgba(212,168,84,0.18)] rounded-lg px-3.5 py-2">
                    <p className="text-xs text-[#9E9689]">Interactive 3D Preview</p>
                    <p className="font-serif text-lg text-[#F5EFE4] leading-tight">
                      {FLAVOR_SPECS[heroFlavor].name} · 2-Tier
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => inspectIn3D(heroFlavor)}
                    className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#18181E]/95 border border-[rgba(212,168,84,0.28)] text-xs font-medium text-[#D4A854] hover:bg-[#D4A854] hover:text-[#141416] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Box className="w-3.5 h-3.5" aria-hidden="true" />
                    Customise this cake
                  </button>
                </div>

                {/* Hero Flavour Quick Switcher */}
                <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {HERO_FLAVORS.map((fl) => (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => setHeroFlavor(fl.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        heroFlavor === fl.id
                          ? 'bg-[#D4A854]/14 border-[#D4A854] text-[#F5EFE4]'
                          : 'bg-[#1C1C20] border-[rgba(245,239,228,0.08)] text-[#9E9689] hover:text-[#F5EFE4]'
                      }`}
                    >
                      {fl.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Proof Strip below hero split */}
            <div className="mt-12 pt-8 border-t border-[rgba(212,168,84,0.14)] grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-10">
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#D4A854] tabular-nums">
                  4.2 / 5
                </p>
                <p className="text-xs text-[#9E9689] mt-1">
                  Rated across 265+ Google &amp; Justdial reviews
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#D4A854] tabular-nums">
                  61 yrs
                </p>
                <p className="text-xs text-[#9E9689] mt-1">
                  Continuous daily baking since {settings.foundedYear}
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#D4A854] tabular-nums">
                  4 outlets
                </p>
                <p className="text-xs text-[#9E9689] mt-1">
                  Serving Sarjepura, Sona Nagar, MIDC &amp; Nagapur
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#D4A854]">
                  100% Veg
                </p>
                <p className="text-xs text-[#9E9689] mt-1">
                  Eggless &amp; strict Jain cakes prepared daily
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ FEATURED SIGNATURE CAKES (Uniform 3x2 Studio Grid) ═══ */}
        <section
          id="menu"
          className="py-20 lg:py-24 px-5 sm:px-8 lg:px-12 border-t border-[rgba(212,168,84,0.14)] bg-[#18181C]"
        >
          <div className="max-w-[1320px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#D4A854] mb-3">
                  Signature Collection
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5EFE4] text-balance">
                  Handcrafted daily, ready for 3D preview
                </h2>
              </div>
              <p className="text-xs text-[#9E9689] max-w-xs">
                Base pricing shown for 500gm. Select any cake to inspect tiers
                and customize in 3D.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {featuredCakes.map((cake) => (
                <div key={cake.id} className="flex">
                  <TiltMenuCard className="w-full rounded-xl bg-[#202026] border border-[rgba(212,168,84,0.14)] hover:border-[rgba(212,168,84,0.38)] overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#16161A] relative">
                    <img
                      src={cake.img}
                      alt={cake.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                    <div>
                      <p className="text-xs text-[#9E9689] mb-1.5">
                        {cake.tag ? `${cake.tag} · ` : ''}
                        {cake.size}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        Vegetarian
                      </p>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-serif text-2xl font-semibold text-[#F5EFE4]">
                          {cake.name}
                        </h3>
                        <span className="font-serif text-2xl font-semibold text-[#D4A854] tabular-nums shrink-0">
                          {formatINR(cake.price)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[#9E9689] leading-relaxed line-clamp-2">
                        {cake.desc}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 pt-4 border-t border-[rgba(245,239,228,0.08)]">
                      <button
                        type="button"
                        onClick={() => quickAddCake(cake)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Add to Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => inspectIn3D(cake.flavorId)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[rgba(212,168,84,0.28)] text-[#CFC6B8] hover:text-[#D4A854] hover:border-[#D4A854] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Box className="w-3.5 h-3.5" aria-hidden="true" />
                        3D View
                      </button>
                    </div>
                  </div>
                </TiltMenuCard>
                </div>
              ))}
            </div>

            {/* Secondary Made-to-Order Cakes & Bakery Classics */}
            <div className="mt-16 pt-12 border-t border-[rgba(212,168,84,0.14)] grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-6">
                <h3 className="font-serif text-2xl font-semibold text-[#F5EFE4] mb-5">
                  More Signature Cakes
                </h3>
                <div className="divide-y divide-[rgba(245,239,228,0.08)] border-y border-[rgba(245,239,228,0.08)]">
                  {secondaryCakes.map((cake) => (
                    <div
                      key={cake.id}
                      className="py-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-base font-medium text-[#F5EFE4]">
                          {cake.name}
                          <span className="ml-2 text-xs text-[#9E9689] font-normal">
                            {cake.size}
                          </span>
                        </p>
                        <p className="text-xs text-[#9E9689] mt-0.5 truncate">
                          {cake.desc}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold text-[#D4A854] tabular-nums">
                          {formatINR(cake.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => inspectIn3D(cake.flavorId)}
                          className="text-xs text-[#CFC6B8] hover:text-[#D4A854] transition-colors cursor-pointer"
                        >
                          3D
                        </button>
                        <button
                          type="button"
                          onClick={() => quickAddCake(cake)}
                          aria-label={`Add ${cake.name} to bag`}
                          className="w-8 h-8 rounded-lg bg-[#232329] border border-[rgba(212,168,84,0.22)] flex items-center justify-center text-[#D4A854] hover:bg-[#D4A854] hover:text-[#141416] transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <h3 className="font-serif text-2xl font-semibold text-[#F5EFE4] mb-5">
                  Daily Counter Classics
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  {BAKERY_CLASSICS.map((item) => (
                    <div
                      key={item.name}
                      className="pb-4 border-b border-[rgba(245,239,228,0.08)]"
                    >
                      <p className="text-sm font-medium text-[#F5EFE4]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#9E9689] mt-1 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ INTERACTIVE 3D CAKE STUDIO ═══ */}
        <CakeStudio
          cakes={cakes}
          config={studioConfig}
          onConfigChange={setStudioConfig}
          onAddToCart={onAddToCart}
        />

        {/* ═══ HERITAGE STORY ═══ */}
        <section
          id="story"
          className="py-20 lg:py-28 px-5 sm:px-8 lg:px-12 border-t border-[rgba(212,168,84,0.14)] bg-[#18181C]"
        >
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wider uppercase text-[#D4A854] mb-3">
                Our Story
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5EFE4] leading-tight text-balance">
                {settings.legalName}
              </h2>
              <p className="mt-5 text-sm sm:text-base text-[#9E9689] leading-relaxed">
                Founded in {settings.foundedYear} on M G Road, Sarjepura,
                Karachiwala Bakers has remained a trusted Ahmednagar landmark
                for over six decades — baking every sponge, biscuit, and cream
                roll by hand each morning.
              </p>
              <p className="mt-4 text-sm text-[#CFC6B8] leading-relaxed">
                Handmade daily · Jain &amp; eggless options · Bulk wedding &amp;
                corporate orders · Cards &amp; UPI accepted
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
              {HERITAGE_MILESTONES.map((m) => (
                <div
                  key={m.year}
                  className="pt-5 border-t border-[rgba(212,168,84,0.28)]"
                >
                  <p className="font-serif text-3xl font-semibold text-[#D4A854] tabular-nums">
                    {m.year}
                  </p>
                  <h3 className="text-base font-medium text-[#F5EFE4] mt-2">
                    {m.title}
                  </h3>
                  <p className="text-sm text-[#9E9689] mt-2 leading-relaxed">
                    {m.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ CUSTOMER REVIEWS ═══ */}
        <section
          id="reviews"
          className="py-20 lg:py-24 px-5 sm:px-8 lg:px-12 border-t border-[rgba(212,168,84,0.14)] bg-[#141416]"
        >
          <div className="max-w-[1320px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#D4A854] mb-3">
                  Customer Voices
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5EFE4]">
                  What Ahmednagar says
                </h2>
              </div>
              <p className="text-xs text-[#9E9689] tabular-nums">
                4.2 average rating · 265+ verified local reviews
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {approvedReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div
                      className="flex items-center gap-0.5 text-[#D4A854] mb-4"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-current"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#CFC6B8] leading-relaxed italic">
                      “{review.text}”
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[rgba(245,239,228,0.08)] flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-[#F5EFE4]">
                      {review.name}
                    </span>
                    <span className="text-xs text-[#9E9689]">
                      {review.source}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ LOCATIONS ═══ */}
        <section
          id="locations"
          className="py-20 lg:py-24 px-5 sm:px-8 lg:px-12 border-t border-[rgba(212,168,84,0.14)] bg-[#18181C]"
        >
          <div className="max-w-[1320px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#D4A854] mb-3">
                  Visit Us
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5EFE4]">
                  Four outlets across Ahmednagar
                </h2>
              </div>
              <p className="text-xs text-[#9E9689]">
                Main bakery status:{' '}
                <span className={isOpen ? 'text-[#5EC28A]' : 'text-[#E57A7A]'}>
                  {isOpen ? 'Open' : 'Closed'}
                </span>{' '}
                · {settings.hours}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {STORE_LOCATIONS.map((loc) => (
                <div
                  key={loc.id}
                  className="rounded-xl bg-[#202026] border border-[rgba(212,168,84,0.14)] p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <p className="text-xs text-[#D4A854] mb-1">{loc.subtitle}</p>
                    <h3 className="font-serif text-xl font-semibold text-[#F5EFE4]">
                      {loc.name}
                    </h3>
                    <p className="text-xs text-[#9E9689] mt-2.5 leading-relaxed">
                      {loc.address}
                    </p>
                    <p className="text-xs text-[#CFC6B8] mt-3 tabular-nums">
                      Daily · {loc.hours}
                    </p>
                    <p className="text-xs text-[#9E9689] mt-2">
                      {loc.highlights.join(' · ')}
                    </p>
                  </div>
                  <a
                    href={loc.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4A854] hover:text-[#E1BA6B] transition-colors pt-3 border-t border-[rgba(245,239,228,0.08)]"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    Get Directions
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ DIRECT & BULK ORDER ENQUIRY ═══ */}
        <section
          id="order"
          className="py-20 lg:py-24 px-5 sm:px-8 lg:px-12 border-t border-[rgba(212,168,84,0.14)] bg-[#141416]"
        >
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#D4A854] mb-3">
                  Bulk &amp; Custom Orders
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5EFE4] text-balance">
                  Place an enquiry directly with our bakers
                </h2>
                <p className="mt-4 text-sm text-[#9E9689] leading-relaxed">
                  Planning a birthday, wedding, or corporate box order? Submit
                  your request here — it flows straight into our live Admin
                  Studio order board for immediate confirmation.
                </p>
              </div>
              <div className="space-y-4 pt-4 border-t border-[rgba(245,239,228,0.08)] text-sm">
                <div className="flex items-start gap-3">
                  <Phone
                    className="w-4 h-4 text-[#D4A854] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[#F5EFE4] font-medium tabular-nums">
                      {settings.phone}
                    </p>
                    <p className="text-xs text-[#9E9689]">Call or WhatsApp</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-4 h-4 text-[#D4A854] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[#F5EFE4]">{settings.address}</p>
                    <p className="text-xs text-[#9E9689]">
                      Daily {settings.hours}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {enqConfirmation ? (
                <div className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.28)] p-8 space-y-5">
                  <div className="flex items-center gap-3 text-[#5EC28A]">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                    <h3 className="font-serif text-2xl font-semibold text-[#F5EFE4]">
                      Enquiry #{enqConfirmation.id} Received
                    </h3>
                  </div>
                  <p className="text-sm text-[#9E9689] leading-relaxed">
                    Thank you, {enqConfirmation.name}. Your order for{' '}
                    <span className="text-[#F5EFE4]">
                      {enqConfirmation.product} × {enqConfirmation.qty}
                    </span>{' '}
                    is now visible in our Admin Studio queue.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={buildWhatsAppLink(enqConfirmation)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-xs font-semibold transition-colors"
                    >
                      Send via WhatsApp
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setEnqConfirmation(null)}
                      className="px-4 py-2.5 rounded-lg border border-[rgba(245,239,228,0.14)] text-xs text-[#CFC6B8] hover:text-[#F5EFE4] cursor-pointer"
                    >
                      Submit another enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleEnquirySubmit}
                  className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.16)] p-6 sm:p-8 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enq-name"
                        className="block text-xs text-[#CFC6B8] mb-1.5"
                      >
                        Your Name
                      </label>
                      <input
                        id="enq-name"
                        type="text"
                        required
                        value={enqName}
                        onChange={(e) => setEnqName(e.target.value)}
                        placeholder="Rahul Sharma"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] placeholder:text-[#9E9689]/60 focus:outline-none focus:border-[#D4A854]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enq-phone"
                        className="block text-xs text-[#CFC6B8] mb-1.5"
                      >
                        Phone / WhatsApp
                      </label>
                      <input
                        id="enq-phone"
                        type="tel"
                        required
                        value={enqPhone}
                        onChange={(e) => setEnqPhone(e.target.value)}
                        placeholder="+91 96948 35650"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] placeholder:text-[#9E9689]/60 focus:outline-none focus:border-[#D4A854]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enq-product"
                      className="block text-xs text-[#CFC6B8] mb-1.5"
                    >
                      Cake or Product
                    </label>
                    <select
                      id="enq-product"
                      required
                      value={enqProduct}
                      onChange={(e) => setEnqProduct(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] focus:outline-none focus:border-[#D4A854]"
                    >
                      <option value="">Select a cake or bakery item…</option>
                      {cakes.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name} — {formatINR(c.price)} ({c.size})
                        </option>
                      ))}
                      <option value="Cream Rolls">Cream Rolls</option>
                      <option value="Ras Malai">Ras Malai</option>
                      <option value="Biscuits / Cookies">
                        Biscuits / Cookies
                      </option>
                      <option value="Custom / Bulk Order">
                        Custom / Bulk Order
                      </option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enq-qty"
                        className="block text-xs text-[#CFC6B8] mb-1.5"
                      >
                        Quantity
                      </label>
                      <input
                        id="enq-qty"
                        type="number"
                        min={1}
                        value={enqQty}
                        onChange={(e) =>
                          setEnqQty(Math.max(1, parseInt(e.target.value, 10) || 1))
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] focus:outline-none focus:border-[#D4A854] tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enq-occasion"
                        className="block text-xs text-[#CFC6B8] mb-1.5"
                      >
                        Occasion
                      </label>
                      <select
                        id="enq-occasion"
                        value={enqOccasion}
                        onChange={(e) => setEnqOccasion(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] focus:outline-none focus:border-[#D4A854]"
                      >
                        <option value="Birthday">Birthday</option>
                        <option value="Wedding">Wedding</option>
                        <option value="Anniversary">Anniversary</option>
                        <option value="Corporate Event">Corporate Event</option>
                        <option value="Bulk / Wholesale">Bulk / Wholesale</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enq-notes"
                      className="block text-xs text-[#CFC6B8] mb-1.5"
                    >
                      Special Instructions
                    </label>
                    <textarea
                      id="enq-notes"
                      rows={3}
                      value={enqNotes}
                      onChange={(e) => setEnqNotes(e.target.value)}
                      placeholder="Cake message, custom flavour, delivery date, or Jain requirement"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] placeholder:text-[#9E9689]/60 focus:outline-none focus:border-[#D4A854] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Submit Enquiry
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[rgba(212,168,84,0.14)] bg-[#101012] px-5 sm:px-8 lg:px-12 py-12">
        <div className="max-w-[1320px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="font-serif text-xl font-semibold text-[#F5EFE4]">
              {settings.name}
            </p>
            <p className="text-xs text-[#9E9689] mt-1">
              © {new Date().getFullYear()} {settings.legalName}. Est.{' '}
              {settings.foundedYear}, Ahmednagar.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#CFC6B8]">
            <a href="#menu" className="hover:text-[#D4A854] transition-colors">
              Menu
            </a>
            <a href="#studio" className="hover:text-[#D4A854] transition-colors">
              3D Studio
            </a>
            <a
              href="#locations"
              className="hover:text-[#D4A854] transition-colors"
            >
              Locations
            </a>
            <a
              href="https://www.swiggy.com/restaurants/karachiwala-bakers-savedi-ahmednagar-124622"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#D4A854] transition-colors"
            >
              Swiggy
            </a>
            <a
              href="https://www.zomato.com/ahmednagar/karachiwala-bakery-ahmednagar-locality/order"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#D4A854] transition-colors"
            >
              Zomato
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#D4A854] hover:text-[#E1BA6B] transition-colors cursor-pointer"
            >
              Admin Studio
            </button>
          </div>
        </div>
      </footer>

      {/* Cart Slide-Out Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={onUpdateCartQty}
        onRemove={onRemoveCartItem}
        onClearCart={onClearCart}
        onPlaceOrder={onPlaceOrder}
      />
    </div>
  );
}
