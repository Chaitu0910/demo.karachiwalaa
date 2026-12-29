import { useCallback, useEffect, useState } from 'react';
import {
  AdminCredentials,
  BakeryCake,
  BakeryOrder,
  BakeryReview,
  BakerySettings,
  CakeFlavorId,
  CakeSizeOption,
  FlavorVisualSpec,
  StoreLocation,
} from './types';

// Exact generated studio photo paths from Phase 1
export const STUDIO_CAKE_IMAGES: Record<string, string> = {
  black_forest: '/src/assets/images/cake_black_forest_1798538597383.jpg',
  dutch_truffle: '/src/assets/images/cake_dutch_truffle_1798538597109.jpg',
  pineapple: '/src/assets/images/cake_pineapple_1798538598204.jpg',
  red_velvet: '/src/assets/images/cake_red_velvet_1798538602397.jpg',
  blueberry: '/src/assets/images/cake_blueberry_1798538597528.jpg',
  kitkat: '/src/assets/images/cake_kitkat_1798538599783.jpg',
};

export const CAKE_SIZES: CakeSizeOption[] = [
  { id: '500gm', label: '500gm', multiplier: 1, tiers: 1, serves: '4–6 guests' },
  { id: '1kg', label: '1 kg', multiplier: 1.9, tiers: 1, serves: '8–10 guests' },
  { id: '1.5kg', label: '1.5 kg', multiplier: 2.7, tiers: 2, serves: '14–16 guests' },
  { id: '2kg', label: '2 kg', multiplier: 3.5, tiers: 3, serves: '20–25 guests' },
];

export const FLAVOR_SPECS: Record<CakeFlavorId, FlavorVisualSpec> = {
  black_forest: {
    id: 'black_forest',
    name: 'Black Forest',
    shortDesc: 'Cocoa sponge, fresh cream, brandied dark cherries & curls',
    spongeHex: '#2C1912',
    fillingHex: '#F3ECE1',
    frostingHex: '#F5EFE4',
    frostingRoughness: 0.72,
    dripHex: '#28150E',
    dripRoughness: 0.22,
    dripClearcoat: 0.85,
    accentHex: '#6E0F1D',
    ribbonHex: null,
    plaqueHex: '#26140D',
    plaqueTextHex: '#F2D28B',
    swatchHex: '#3B1E14',
    topStyle: 'cherries',
  },
  dutch_truffle: {
    id: 'dutch_truffle',
    name: 'Dutch Truffle',
    shortDesc: 'Dark chocolate ganache layers, mirror glaze & gold leaf',
    spongeHex: '#21120C',
    fillingHex: '#3C2014',
    frostingHex: '#2A160E',
    frostingRoughness: 0.34,
    dripHex: '#180B06',
    dripRoughness: 0.14,
    dripClearcoat: 1.0,
    accentHex: '#D4A854',
    ribbonHex: null,
    plaqueHex: '#180B06',
    plaqueTextHex: '#E8C675',
    swatchHex: '#26140C',
    topStyle: 'gold_truffle',
  },
  pineapple: {
    id: 'pineapple',
    name: 'Pineapple',
    shortDesc: 'Vanilla sponge, caramelized golden pineapple & whipped cream',
    spongeHex: '#E5BF6F',
    fillingHex: '#F7DC88',
    frostingHex: '#FAF3E3',
    frostingRoughness: 0.78,
    dripHex: '#E0A42A',
    dripRoughness: 0.26,
    dripClearcoat: 0.75,
    accentHex: '#E0A42A',
    ribbonHex: null,
    plaqueHex: '#FAF3E3',
    plaqueTextHex: '#5C3F08',
    swatchHex: '#E5B44A',
    topStyle: 'pineapple',
  },
  red_velvet: {
    id: 'red_velvet',
    name: 'Red Velvet',
    shortDesc: 'Crimson cocoa sponge, tangy cream cheese & velvet crumbs',
    spongeHex: '#7E1A21',
    fillingHex: '#F6F0E6',
    frostingHex: '#F5EFE5',
    frostingRoughness: 0.76,
    dripHex: null,
    dripRoughness: 0.3,
    dripClearcoat: 0,
    accentHex: '#8C1D24',
    ribbonHex: null,
    plaqueHex: '#6A141A',
    plaqueTextHex: '#F5E7CE',
    swatchHex: '#8C1D24',
    topStyle: 'red_velvet',
  },
  chocochips: {
    id: 'chocochips',
    name: 'Chocochips',
    shortDesc: 'Fluffy vanilla sponge studded generously with dark chocochips',
    spongeHex: '#DFBE86',
    fillingHex: '#F1E6D2',
    frostingHex: '#F6EFE2',
    frostingRoughness: 0.74,
    dripHex: '#46281A',
    dripRoughness: 0.25,
    dripClearcoat: 0.75,
    accentHex: '#3A1F13',
    ribbonHex: null,
    plaqueHex: '#3A1F13',
    plaqueTextHex: '#F4DFB4',
    swatchHex: '#6B422B',
    topStyle: 'chocochips',
  },
  blueberry: {
    id: 'blueberry',
    name: 'Blue Berry',
    shortDesc: 'Airy sponge with glossy wild blueberry compote & cream cheese',
    spongeHex: '#E8D2A2',
    fillingHex: '#583A76',
    frostingHex: '#EBE4F2',
    frostingRoughness: 0.74,
    dripHex: '#331652',
    dripRoughness: 0.16,
    dripClearcoat: 0.95,
    accentHex: '#272959',
    ribbonHex: null,
    plaqueHex: '#2D1447',
    plaqueTextHex: '#F4ECF8',
    swatchHex: '#4A2B6E',
    topStyle: 'blueberry',
  },
  kitkat: {
    id: 'kitkat',
    name: 'KitKat',
    shortDesc: 'Crisp wafer finger crown tied in satin gold over milk ganache',
    spongeHex: '#3E2316',
    fillingHex: '#6E4229',
    frostingHex: '#593420',
    frostingRoughness: 0.56,
    dripHex: '#3E2112',
    dripRoughness: 0.2,
    dripClearcoat: 0.8,
    accentHex: '#C49A48',
    ribbonHex: '#C99F4B',
    plaqueHex: '#2B170C',
    plaqueTextHex: '#F2D28B',
    swatchHex: '#7A4728',
    topStyle: 'kitkat',
  },
  oreo: {
    id: 'oreo',
    name: 'Chocolate Oreo',
    shortDesc: 'Dark cocoa sponge, cookies-and-cream filling & Oreo crunch',
    spongeHex: '#241816',
    fillingHex: '#EAE5DF',
    frostingHex: '#DCD5CE',
    frostingRoughness: 0.82,
    dripHex: '#171110',
    dripRoughness: 0.2,
    dripClearcoat: 0.85,
    accentHex: '#171313',
    ribbonHex: null,
    plaqueHex: '#171313',
    plaqueTextHex: '#F2ECE4',
    swatchHex: '#1F1B1A',
    topStyle: 'oreo',
  },
};

export const STORE_LOCATIONS: StoreLocation[] = [
  {
    id: 'sarjepura',
    name: 'Sarjepura Main Bakery',
    subtitle: 'Flagship Heritage Store',
    address: 'M G Road, Sarjepura, Ahmednagar – 414001',
    hours: '8:00 AM – 9:30 PM',
    highlights: ['Bakery', 'Cake Shop', 'WiFi', 'Cards'],
    mapsUrl: 'https://maps.google.com/?q=Karachiwala+Bakers+Sarjepura+Ahmednagar',
  },
  {
    id: 'sona-nagar',
    name: 'Sona Nagar Cake Shop',
    subtitle: 'Custom Cake Counter',
    address: 'Sona Nagar Chawk, Near Pooja Medical, Ahmednagar',
    hours: '8:00 AM – 10:00 PM',
    highlights: ['Custom Cakes', 'Takeaway', 'Jain Orders'],
    mapsUrl:
      'https://maps.google.com/?q=Karachiwala+Cake+Shop+Sona+Nagar+Ahmednagar',
  },
  {
    id: 'midc',
    name: 'MIDC Food Products',
    subtitle: 'Production & Bulk Hub',
    address: 'Nagar Pure Road MIDC, Near Renuka School, Ahmednagar',
    hours: '8:00 AM – 10:00 PM',
    highlights: ['Sweets', 'Bulk Orders', 'Delivery'],
    mapsUrl: 'https://maps.google.com/?q=Karachiwala+MIDC+Ahmednagar',
  },
  {
    id: 'nagapur',
    name: 'Nagapur Outlet',
    subtitle: 'Express Bakery Counter',
    address: 'Shop No. 6112, Nagapur, Ahmednagar – 414111',
    hours: '8:00 AM – 10:00 PM',
    highlights: ['Quick Bite', 'Pastries', 'Delivery'],
    mapsUrl: 'https://maps.google.com/?q=Karachiwala+Bakers+Nagapur+Ahmednagar',
  },
];

export const BAKERY_CLASSICS = [
  { name: 'Cream Rolls', detail: 'Crisp puff pastry, vanilla chantilly' },
  { name: 'Ras Malai', detail: 'Saffron milk sponge & pistachio slivers' },
  { name: 'Fruit Cake', detail: 'Old-school dense butter sponge & candied peel' },
  { name: 'Artisan Cookies', detail: 'Butter, jeera, coconut & almond biscuits' },
  { name: 'Kachamak', detail: 'House signature roasted sweet treat' },
  { name: 'Sunday Pastries', detail: 'Individual slices of all 8 signature cakes' },
];

export const DEFAULT_CAKES: BakeryCake[] = [
  {
    id: 1,
    name: 'Black Forest',
    flavorId: 'black_forest',
    price: 350,
    size: '500gm',
    desc: 'Rich chocolate sponge layered with whipped cream, dark cherries and curled chocolate shavings.',
    img: STUDIO_CAKE_IMAGES.black_forest,
    tag: 'Bestseller',
    featured: true,
    notes: 'Dark cocoa · Cherry compote',
  },
  {
    id: 2,
    name: 'Dutch Truffle',
    flavorId: 'dutch_truffle',
    price: 500,
    size: '500gm',
    desc: 'Indulgent dark chocolate ganache with velvety smooth layers, mirror glaze and gold leaf accent.',
    img: STUDIO_CAKE_IMAGES.dutch_truffle,
    tag: 'Popular',
    featured: true,
    notes: 'Belgian-style ganache · Rich cocoa',
  },
  {
    id: 3,
    name: 'Pineapple',
    flavorId: 'pineapple',
    price: 350,
    size: '500gm',
    desc: 'Light sponge soaked in golden pineapple syrup, frosted with fresh whipped cream rosettes.',
    img: STUDIO_CAKE_IMAGES.pineapple,
    tag: '',
    featured: true,
    notes: 'Caramelized pineapple · Classic vanilla',
  },
  {
    id: 4,
    name: 'Red Velvet',
    flavorId: 'red_velvet',
    price: 480,
    size: '500gm',
    desc: 'Vibrant crimson cocoa sponge finished with smooth cream cheese frosting and velvet crumbs.',
    img: STUDIO_CAKE_IMAGES.red_velvet,
    tag: 'Special',
    featured: true,
    notes: 'Cream cheese · Crimson crumb',
  },
  {
    id: 5,
    name: 'Blue Berry',
    flavorId: 'blueberry',
    price: 400,
    size: '500gm',
    desc: 'Tangy blueberry compote cascading over pale cream cheese frosting on a soft airy sponge.',
    img: STUDIO_CAKE_IMAGES.blueberry,
    tag: '',
    featured: true,
    notes: 'Wild blueberry glaze · Tangy cream',
  },
  {
    id: 6,
    name: 'KitKat',
    flavorId: 'kitkat',
    price: 450,
    size: '500gm',
    desc: 'Crispy wafer-finger wrapped chocolate cake tied with a satin ribbon and chocolate pearls.',
    img: STUDIO_CAKE_IMAGES.kitkat,
    tag: 'New',
    featured: true,
    notes: 'Crisp wafer crown · Milk chocolate',
  },
  {
    id: 7,
    name: 'Chocochips',
    flavorId: 'chocochips',
    price: 400,
    size: '500gm',
    desc: 'Fluffy vanilla sponge generously studded with dark chocolate chip bits throughout.',
    tag: '',
    featured: false,
    notes: 'Dark chocolate chips · Light sponge',
  },
  {
    id: 8,
    name: 'Chocolate Oreo',
    flavorId: 'oreo',
    price: 450,
    size: '500gm',
    desc: 'Decadent chocolate cake with crunchy Oreo crumble and smooth dark chocolate ganache.',
    tag: '',
    featured: false,
    notes: 'Crushed Oreo · Cookies & cream',
  },
];

export const DEFAULT_REVIEWS: BakeryReview[] = [
  {
    id: 1,
    name: 'Yuvvraj Nawlani',
    rating: 5,
    text: 'Best customised cake as per requirement. Tasty and delicious flavours. Prompt service across every celebration we host.',
    source: 'Google Review',
    approved: true,
  },
  {
    id: 2,
    name: 'Rahul Kulkarni',
    rating: 5,
    text: 'I ordered my birthday cake — fresh sponge, balanced sweetness, and very reasonable pricing. Their cream rolls are equally memorable.',
    source: 'Google Review',
    approved: true,
  },
  {
    id: 3,
    name: 'Anita Mehta',
    rating: 5,
    text: 'Consistent quality over the years. Birthday cakes, butter cookies, and fruit cake are always fresh right out of the oven.',
    source: 'Google Review',
    approved: true,
  },
  {
    id: 4,
    name: 'Lee Max',
    rating: 4,
    text: 'Attentive staff and heritage charm on MG Road. The baked biscuits are crisp and unmistakably handcrafted.',
    source: 'Restaurant Guru',
    approved: true,
  },
  {
    id: 5,
    name: 'Sneha Patil',
    rating: 5,
    text: 'Amazing variety of flavours. Ras Malai, custom cakes and Sunday pastries — our first call for every family birthday in Ahmednagar.',
    source: 'Justdial Review',
    approved: true,
  },
  {
    id: 6,
    name: 'Vivek Deshmukh',
    rating: 5,
    text: 'Placed a bulk order for our office event — 25 pastries freshly packed and delivered on time. Dutch Truffle is unforgettable.',
    source: 'Justdial Review',
    approved: true,
  },
];

export const DEFAULT_ORDERS: BakeryOrder[] = [
  {
    id: 1041,
    name: 'Rohan Joshi',
    phone: '+91 98220 44120',
    product: 'Dutch Truffle (1.5 kg, Eggless)',
    qty: 1,
    total: 1350,
    occasion: 'Birthday',
    notes: 'Message: "Happy 30th Priya" — pickup at Sarjepura by 5:30 PM',
    status: 'Confirmed',
    time: 'Today, 10:15 AM',
    isCustom3D: true,
  },
  {
    id: 1042,
    name: 'Meera Shah',
    phone: '+91 97650 88211',
    product: 'Red Velvet (1 kg, Jain)',
    qty: 1,
    total: 912,
    occasion: 'Anniversary',
    notes: 'Strictly Jain preparation with white chocolate curls.',
    status: 'Ready',
    time: 'Today, 11:40 AM',
    isCustom3D: true,
  },
  {
    id: 1043,
    name: 'Siddharth Kale',
    phone: '+91 99230 11904',
    product: 'Black Forest — 500gm',
    qty: 2,
    total: 700,
    occasion: 'Corporate Event',
    notes: 'Pack separately with candles included.',
    status: 'Pending',
    time: 'Today, 12:20 PM',
    isCustom3D: false,
  },
  {
    id: 1044,
    name: 'Kavita Nair',
    phone: '+91 94222 76531',
    product: 'KitKat (1 kg, Eggless)',
    qty: 1,
    total: 855,
    occasion: 'Birthday',
    notes: 'Delivered to Savedi road.',
    status: 'Delivered',
    time: 'Yesterday, 6:10 PM',
    isCustom3D: true,
  },
];

export const DEFAULT_SETTINGS: BakerySettings = {
  name: 'Karachiwala Bakers',
  legalName: 'Nathumal Thakurdas Karachiwala Bakery',
  foundedYear: 1964,
  phone: '+91 96948 35650',
  address: 'M G Road, Sarjepura, Ahmednagar – 414001',
  hours: '8:00 AM – 9:30 PM',
  openHour: 8,
  openMinute: 0,
  closeHour: 21,
  closeMinute: 30,
  announcement:
    '10% off advance birthday cake bookings · Free Ahmednagar delivery on orders over ₹2,000',
  callmebotPhone: '919694835650',
  callmebotKey: '',
};

export const DEFAULT_CREDENTIALS: AdminCredentials = {
  email: 'admin@karachiwalabakers.com',
  pass: 'admin123',
};

const KEYS = {
  cakes: 'kb3d_cakes_v1',
  orders: 'kb3d_orders_v1',
  reviews: 'kb3d_reviews_v1',
  settings: 'kb3d_settings_v1',
  credentials: 'kb3d_creds_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota error silently guarded; callers can handle if needed
  }
}

export function isBakeryOpenNow(settings: BakerySettings): boolean {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const start = settings.openHour * 60 + settings.openMinute;
  const end = settings.closeHour * 60 + settings.closeMinute;
  return mins >= start && mins < end;
}

export function calculateCustomPrice(
  cakes: BakeryCake[],
  flavorId: CakeFlavorId,
  sizeId: string
): number {
  const match = cakes.find((c) => c.flavorId === flavorId);
  const base = match ? match.price : 400;
  const size = CAKE_SIZES.find((s) => s.id === sizeId) ?? CAKE_SIZES[0];
  return Math.round(base * size.multiplier);
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function useBakeryStore() {
  const [cakes, setCakesState] = useState<BakeryCake[]>(() =>
    readStorage(KEYS.cakes, DEFAULT_CAKES)
  );
  const [orders, setOrdersState] = useState<BakeryOrder[]>(() =>
    readStorage(KEYS.orders, DEFAULT_ORDERS)
  );
  const [reviews, setReviewsState] = useState<BakeryReview[]>(() =>
    readStorage(KEYS.reviews, DEFAULT_REVIEWS)
  );
  const [settings, setSettingsState] = useState<BakerySettings>(() =>
    readStorage(KEYS.settings, DEFAULT_SETTINGS)
  );
  const [credentials, setCredentialsState] = useState<AdminCredentials>(() =>
    readStorage(KEYS.credentials, DEFAULT_CREDENTIALS)
  );

  // Persist changes
  const setCakes = useCallback((next: BakeryCake[]) => {
    setCakesState(next);
    writeStorage(KEYS.cakes, next);
  }, []);

  const setOrders = useCallback((next: BakeryOrder[]) => {
    setOrdersState(next);
    writeStorage(KEYS.orders, next);
  }, []);

  const setReviews = useCallback((next: BakeryReview[]) => {
    setReviewsState(next);
    writeStorage(KEYS.reviews, next);
  }, []);

  const setSettings = useCallback((next: BakerySettings) => {
    setSettingsState(next);
    writeStorage(KEYS.settings, next);
  }, []);

  const setCredentials = useCallback((next: AdminCredentials) => {
    setCredentialsState(next);
    writeStorage(KEYS.credentials, next);
  }, []);

  // Cross-tab sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEYS.cakes) setCakesState(readStorage(KEYS.cakes, DEFAULT_CAKES));
      if (e.key === KEYS.orders) setOrdersState(readStorage(KEYS.orders, DEFAULT_ORDERS));
      if (e.key === KEYS.reviews) setReviewsState(readStorage(KEYS.reviews, DEFAULT_REVIEWS));
      if (e.key === KEYS.settings) setSettingsState(readStorage(KEYS.settings, DEFAULT_SETTINGS));
      if (e.key === KEYS.credentials)
        setCredentialsState(readStorage(KEYS.credentials, DEFAULT_CREDENTIALS));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addOrder = useCallback(
    (order: Omit<BakeryOrder, 'id' | 'status' | 'time'>): BakeryOrder => {
      const nextId =
        orders.reduce((max, o) => (o.id > max ? o.id : max), 1040) + 1;
      const created: BakeryOrder = {
        ...order,
        id: nextId,
        status: 'Pending',
        time: new Date().toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          hour: 'numeric',
          minute: '2-digit',
        }),
      };
      setOrders([created, ...orders]);
      return created;
    },
    [orders, setOrders]
  );

  const resetAllData = useCallback(() => {
    setCakes(DEFAULT_CAKES);
    setOrders(DEFAULT_ORDERS);
    setReviews(DEFAULT_REVIEWS);
    setSettings(DEFAULT_SETTINGS);
    setCredentials(DEFAULT_CREDENTIALS);
  }, [setCakes, setOrders, setReviews, setSettings, setCredentials]);

  return {
    cakes,
    orders,
    reviews,
    settings,
    credentials,
    setCakes,
    setOrders,
    setReviews,
    setSettings,
    setCredentials,
    addOrder,
    resetAllData,
  };
}
