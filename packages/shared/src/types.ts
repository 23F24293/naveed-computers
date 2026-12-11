export type Role = "OWNER" | "MANAGER" | "STAFF";

export type Condition = "NEW" | "USED" | "OPEN_BOX";

export type ProductStatus = "PUBLISHED" | "DRAFT" | "OUT_OF_STOCK";

export type OrderStatus =
  | "NEW"
  | "CONFIRMED"
  | "BUILDING"
  | "TESTING"
  | "SHIPPED"
  | "DELIVERED"
  | "RETURNED";

export type PaymentMethod = "COD" | "BANK_TRANSFER" | "JAZZCASH";

export type CategorySlug =
  | "graphics-cards"
  | "processors"
  | "motherboards"
  | "memory"
  | "storage"
  | "power-supplies"
  | "cases"
  | "coolers"
  | "monitors"
  | "peripherals"
  | "keyboards"
  | "mice"
  | "audio"
  | "controllers"
  | "furniture"
  | "accessories";

export interface Category {
  slug: CategorySlug;
  name: string;
  slotLabel: string;
  description: string;
  featuredOnBoard?: boolean;
}

export interface Brand {
  slug: string;
  name: string;
  country: string;
  featured: boolean;
}

export interface ProductSpecs {
  socket?: string;
  ramType?: "DDR4" | "DDR5";
  chipset?: string;
  formFactor?: "ATX" | "mATX" | "ITX";
  tdp?: number;
  vram?: string;
  gpuLengthMm?: number;
  maxGpuLengthMm?: number;
  wattage?: number;
  efficiency?: string;
  capacity?: string;
  speed?: string;
  refreshRate?: string;
  panel?: string;
  resolution?: string;
  cores?: string;
  boostClock?: string;
  coolerTdp?: number;
  [key: string]: string | number | undefined;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  category: CategorySlug;
  price: number;
  compareAt?: number;
  stock: number;
  condition: Condition;
  status: ProductStatus;
  warranty: string;
  highlights: string[];
  specs: ProductSpecs;
  description: string;
  /** Public image paths (e.g. /products/<slug>/1.webp), first is the cover. */
  images?: string[];
  rating: number;
  reviewCount: number;
  featured?: boolean;
  onSale?: boolean;
}

export interface FpsBenchmark {
  game: string;
  fps1080p: number;
  fps1440p: number;
  fps4k: number;
}

export interface PrebuiltBuild {
  id: string;
  slug: string;
  name: string;
  tier: string;
  tagline: string;
  price: number;
  compareAt?: number;
  cpu: string;
  gpu: string;
  ram: string;
  storage: string;
  motherboard: string;
  psu: string;
  pcCase: string;
  cooler: string;
  inStock: boolean;
  featured: boolean;
  warranty: string;
  fps: FpsBenchmark[];
}

export interface DiscountRule {
  id: string;
  title: string;
  type: "PERCENT" | "FIXED" | "SALE_PRICE";
  value: number;
  scope: "PRODUCT" | "CATEGORY" | "BRAND" | "ALL";
  target?: string;
  startsAt?: string;
  endsAt?: string;
  active: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minOrder: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export interface BundleDeal {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  items: { title: string; slug: string }[];
  bundlePrice: number;
  regularSum: number;
  active: boolean;
}

export interface OrderItem {
  itemType: "product" | "build" | "custom-build";
  itemSlug: string;
  title: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  paymentMethod: PaymentMethod;
  codVerified: boolean;
  courier?: string;
  trackingNumber?: string;
  couponCode?: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export interface Review {
  id: string;
  target: string;
  targetName: string;
  author: string;
  city: string;
  rating: number;
  comment: string;
  verified: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export interface CityDelivery {
  id: string;
  city: string;
  fee: number;
  eta: string;
  codLimit: number;
  active: boolean;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  lastLogin: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  entity: string;
  detail: string;
  createdAt: string;
}

export interface HomepageConfig {
  heroBadge: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroHighlight: string;
  heroSubtext: string;
  saleTitle: string;
  saleEndsAt: string;
  stats: { to: number; suffix: string; label: string }[];
  reels: { id: string; title: string; platform: "TikTok" | "Instagram"; priceLabel: string; buildSlug: string }[];
  faqs: { q: string; a: string }[];
}

export interface PolicyConfig {
  aboutStory: string;
  shippingSummary: string;
  warrantySummary: string;
  privacyText: string;
  termsText: string;
  branches: { name: string; city: string; address: string; phone: string; hours: string }[];
}

export interface StoreSettings {
  storeName: string;
  whatsappNumber: string;
  email: string;
  freeDeliveryThreshold: number;
  quoteValidDays: number;
  codEnabled: boolean;
  bankDetails: string;
}

export interface StoreDatabase {
  categories: Category[];
  brands: Brand[];
  products: Product[];
  builds: PrebuiltBuild[];
  discounts: DiscountRule[];
  coupons: Coupon[];
  bundles: BundleDeal[];
  orders: Order[];
  customers: Customer[];
  reviews: Review[];
  cities: CityDelivery[];
  staff: StaffUser[];
  activityLogs: ActivityLog[];
  homepage: HomepageConfig;
  policies: PolicyConfig;
  settings: StoreSettings;
}
