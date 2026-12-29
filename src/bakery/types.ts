export type CakeFlavorId =
  | 'black_forest'
  | 'dutch_truffle'
  | 'pineapple'
  | 'red_velvet'
  | 'chocochips'
  | 'blueberry'
  | 'kitkat'
  | 'oreo';

export type CakeSizeId = '500gm' | '1kg' | '1.5kg' | '2kg';

export type CakeDietType = 'Eggless' | 'With Egg' | 'Jain';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Ready'
  | 'Delivered'
  | 'Rejected';

export type CakeTag = '' | 'Bestseller' | 'Popular' | 'Special' | 'New';

export interface BakeryCake {
  id: number;
  name: string;
  flavorId: CakeFlavorId;
  price: number;
  size: string;
  desc: string;
  img?: string;
  tag: CakeTag;
  featured: boolean;
  notes?: string;
}

export interface CakeSizeOption {
  id: CakeSizeId;
  label: string;
  multiplier: number;
  tiers: number;
  serves: string;
}

export interface CakeCustomization {
  flavorId: CakeFlavorId;
  sizeId: CakeSizeId;
  diet: CakeDietType;
  message: string;
  candles: boolean;
}

export interface CartItem {
  id: string;
  name: string;
  flavorId: CakeFlavorId;
  price: number;
  qty: number;
  img?: string;
  custom: boolean;
  sizeLabel: string;
  diet?: CakeDietType;
  message?: string;
  candles?: boolean;
}

export interface OrderItemSummary {
  name: string;
  qty: number;
  price: number;
  sizeLabel?: string;
  diet?: CakeDietType;
  message?: string;
}

export interface BakeryOrder {
  id: number;
  name: string;
  phone: string;
  product: string;
  qty: number;
  total: number;
  occasion: string;
  notes: string;
  status: OrderStatus;
  time: string;
  isCustom3D?: boolean;
  snapshot?: string;
  items?: OrderItemSummary[];
}

export interface BakeryReview {
  id: number;
  name: string;
  rating: number;
  text: string;
  source: string;
  approved: boolean;
}

export interface BakerySettings {
  name: string;
  legalName: string;
  foundedYear: number;
  phone: string;
  address: string;
  hours: string;
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  announcement: string;
  callmebotPhone: string;
  callmebotKey: string;
}

export interface AdminCredentials {
  email: string;
  pass: string;
}

export interface StoreLocation {
  id: string;
  name: string;
  subtitle: string;
  address: string;
  hours: string;
  highlights: string[];
  mapsUrl: string;
}

export interface FlavorVisualSpec {
  id: CakeFlavorId;
  name: string;
  shortDesc: string;
  spongeHex: string;
  fillingHex: string;
  frostingHex: string;
  frostingRoughness: number;
  dripHex: string | null;
  dripRoughness: number;
  dripClearcoat: number;
  accentHex: string;
  ribbonHex: string | null;
  plaqueHex: string;
  plaqueTextHex: string;
  swatchHex: string;
  topStyle:
    | 'cherries'
    | 'gold_truffle'
    | 'pineapple'
    | 'red_velvet'
    | 'chocochips'
    | 'blueberry'
    | 'kitkat'
    | 'oreo';
}

export interface ToastNotice {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}
