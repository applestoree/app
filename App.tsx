import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Home as HomeIcon,
  ShoppingBag,
  ShoppingCart,
  Bell,
  User,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Heart,
  Plus,
  Minus,
  Trash2,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  ExternalLink,
  Copy,
  Sparkles,
  Tag,
  Layers,
  Package,
  ShieldCheck,
  MessageCircle,
  Clock,
  SlidersHorizontal,
  Info,
  CreditCard,
  Wallet,
  QrCode,
  Banknote,
  Building2,
} from 'lucide-react';
import { designSystem, getLayoutDefinition, getRouteDefinition, resolveAppRoute } from './designSystemAdapter';

/**
 * ============================================================================
 * 1. TYPES & INTERFACES (API-VERIFIED & DEFENSIVE SCHEMA)
 * ============================================================================
 */

export interface ProductVariant {
  id: string;
  color: string | null;
  image_link: string | null;
  additional_image_link: string | null;
  size: string | null;
  price: number | null;
  sale_price: number | null;
  availability?: string | null;
}

export interface Product {
  item_group_id: string;
  product_type: string;
  title: string;
  description: string | null;
  brand: string;
  currency: string;
  sale_price_effective_date: string | null;
  availability: string;
  condition: string;
  link: string | null;
  google_product_category: string | null;
  custom_label_0: string | null;
  custom_number_0: number | null;
  custom_data: unknown | null;
  variants: ProductVariant[];
}

export interface CartItemIdentity {
  product_id: string;
  selected_color: string | null;
  selected_size: string | null;
}

export interface CartItem {
  product_id: string;
  selected_color: string | null;
  selected_size: string | null;
  productId: string; // item_group_id
  variantId: string; // variants[].id
  quantity: number;
  title: string;
  brand: string;
  currency: string;
  color: string | null;
  size: string | null;
  image: string | null;
  regularPrice: number;
  salePrice: number | null;
  effectivePrice: number;
}

export interface CustomerInfo {
  fullName: string;
  whatsappNumber: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  orderNotes: string;
}

export interface PaymentSelection {
  categoryId: string;
  categoryLabel: string;
  methodId: string;
  methodLabel: string;
}

export interface OrderSummary {
  orderId: string;
  createdAt: string;
  customer: CustomerInfo;
  payment: PaymentSelection;
  items: CartItem[];
  subtotal: number;
  shippingCost: 'FREE';
  total: number;
  currency: string;
  whatsappUrl: string;
  whatsappMessage: string;
}

export interface AppNotification {
  id: string;
  type: 'activity' | 'announcement';
  title: string;
  description: string;
  date: string;
  read: boolean;
  destination?: string;
}

export interface HeroBanner {
  id: string;
  image: string;
  title: string;
  description: string;
  ctaLabel: string;
  destination: string;
  active: boolean;
}

export interface StoreAnnouncementConfig {
  id: string;
  title: string;
  description: string;
  date: string;
  active: boolean;
  destination?: string;
}

export interface BottomSheetOption {
  value: string;
  label: string;
  sublabel?: string;
  disabled?: boolean;
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'shop'; category?: string }
  | { name: 'profile' }
  | { name: 'cart' }
  | { name: 'notification' }
  | { name: 'product'; id: string }
  | { name: 'checkout' }
  | { name: 'order-success' }
  | { name: 'not-found'; path: string };

/**
 * ============================================================================
 * 2. CONSTANTS & FRONTEND CONFIGURATION
 * ============================================================================
 */

export const API_ENDPOINT =
  'https://axednjikcambzbkxyqpp.supabase.co/functions/v1/app-get-products';

export const STORE_CONFIG = {
  storeName: 'TRX Store',
  whatsappNumber: '15554861783',
  serviceHours: 'Configurable Store Hours (Mon - Sat, 09:00 - 18:00)',
  storeLocation: 'Store Location Placeholder — Configurable in STORE_CONFIG',
  shippingPolicy: 'Free Shipping on all orders',
  appVersion: '1.0.0',
};

export const STORAGE_KEYS = {
  CART: 'trx_cart',
  WISHLIST: 'trx_wishlist',
  NOTIFICATIONS: 'trx_notifications',
  CHECKOUT: 'trx_checkout',
  ORDER_SUMMARY: 'trx_order_summary',
} as const;

export const HERO_BANNERS_CONFIG: HeroBanner[] = [
  {
    id: 'hero-1',
    image: '',
    title: 'TRX Minimalist Collection',
    description:
      'Discover curated essentials crafted for everyday clarity and enduring comfort. Configure custom campaign imagery in HERO_BANNERS_CONFIG.',
    ctaLabel: 'Explore Catalog',
    destination: '/shop',
    active: true,
  },
  {
    id: 'hero-2',
    image: '',
    title: 'Free Shipping Across All Orders',
    description:
      'Enjoy zero delivery charges on every item in our live catalog with direct WhatsApp order confirmation.',
    ctaLabel: 'Browse New Arrivals',
    destination: '/shop',
    active: true,
  },
];

export const STORE_ANNOUNCEMENTS_CONFIG: StoreAnnouncementConfig[] = [
  {
    id: 'ann-welcome',
    title: 'Welcome to TRX App',
    description:
      'Store announcement placeholder: Browse live products, save favorites to your Wishlist, and complete your order directly via WhatsApp with Free Shipping.',
    date: 'Store Notice',
    active: true,
    destination: '/shop',
  },
  {
    id: 'ann-shipping',
    title: 'Free Shipping Active',
    description:
      'Store announcement placeholder: All orders placed through TRX App qualify for Free Shipping without minimum spend.',
    date: 'Shipping Policy',
    active: true,
    destination: '/cart',
  },
];

export const PAYMENT_GROUPS: {
  id: string;
  label: string;
  methods: { id: string; label: string }[];
}[] = [
  {
    id: 'cash',
    label: 'Cash',
    methods: [{ id: 'tunai', label: 'Tunai' }],
  },
  {
    id: 'qr_payment',
    label: 'QR Payment',
    methods: [{ id: 'duitnow_qr', label: 'DuitNow QR' }],
  },
  {
    id: 'e_wallet',
    label: 'E-Wallet',
    methods: [
      { id: 'tng_ewallet', label: "Touch 'n Go eWallet" },
      { id: 'grabpay', label: 'GrabPay' },
    ],
  },
  {
    id: 'bank_transfer',
    label: 'Bank Transfer',
    methods: [
      { id: 'duitnow_transfer', label: 'DuitNow Transfer' },
      { id: 'instant_bank_transfer', label: 'Instant Bank Transfer' },
    ],
  },
];

export const SORT_OPTIONS: BottomSheetOption[] = [
  { value: 'newest', label: 'Newest', sublabel: 'Original catalog order' },
  {
    value: 'price_asc',
    label: 'Price: Low to High',
    sublabel: 'Lowest available price first',
  },
  {
    value: 'price_desc',
    label: 'Price: High to Low',
    sublabel: 'Highest available price first',
  },
  { value: 'name_asc', label: 'Name: A–Z', sublabel: 'Alphabetical by title' },
];

/**
 * ============================================================================
 * 3. UTILITIES (STORAGE, FORMATTING, AVAILABILITY, VALIDATION)
 * ============================================================================
 */

function readStorage<T>(key: string, fallback: T, validator?: (val: unknown) => boolean): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the existing stored value if storage is unavailable.
  }
}

function getCartItemIdentity(item: CartItem): CartItemIdentity {
  return {
    product_id: item.product_id || item.productId,
    selected_color: item.selected_color ?? item.color ?? null,
    selected_size: item.selected_size ?? item.size ?? null,
  };
}

function cartIdentityKey(identity: CartItemIdentity): string {
  return JSON.stringify([identity.product_id, identity.selected_color, identity.selected_size]);
}

function cartItemKey(item: CartItem): string {
  return cartIdentityKey(getCartItemIdentity(item));
}

function migrateCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((candidate): CartItem[] => {
    if (!candidate || typeof candidate !== 'object') return [];
    const item = candidate as Record<string, unknown>;
    const productId = typeof item.product_id === 'string' ? item.product_id : item.productId;
    const variantId = item.variantId;
    const quantity = item.quantity;
    if (typeof productId !== 'string' || !productId || typeof variantId !== 'string' || !variantId ||
        typeof quantity !== 'number' || !Number.isFinite(quantity) || quantity < 1) return [];
    const color = typeof item.selected_color === 'string' ? item.selected_color :
      typeof item.color === 'string' ? item.color : null;
    const size = typeof item.selected_size === 'string' ? item.selected_size :
      typeof item.size === 'string' ? item.size : null;
    return [{
      ...(item as unknown as CartItem),
      product_id: productId,
      selected_color: color,
      selected_size: size,
      productId,
      color,
      size,
    }];
  });
}

/**
 * Normalizes availability strings conservatively.
 * Unknown or missing status is treated conservatively (not assumed available).
 */
export function isAvailabilityInStock(status: string | null | undefined): boolean {
  if (!status || typeof status !== 'string') return false;
  const normalized = status.trim().toLowerCase().replace(/[\s_-]+/g, '');
  return normalized === 'instock' || normalized === 'available';
}

/**
 * Hybrid Availability Validation:
 * Checks product-level availability and variant-level availability (if present in schema)
 * plus valid pricing data.
 */
export function isVariantPurchasable(product: Product, variant: ProductVariant | null | undefined): boolean {
  if (!product || !variant) return false;
  if (!isAvailabilityInStock(product.availability)) return false;

  // If variant provides its own availability field in actual API schema, validate it too
  if (variant.availability !== undefined && variant.availability !== null) {
    if (!isAvailabilityInStock(variant.availability)) return false;
  }

  const effective = getVariantEffectivePrice(variant);
  return effective !== null && effective >= 0;
}

export function isProductPurchasable(product: Product): boolean {
  if (!isAvailabilityInStock(product.availability)) return false;
  if (!Array.isArray(product.variants) || product.variants.length === 0) return false;
  return product.variants.some((v) => isVariantPurchasable(product, v));
}

export function getVariantEffectivePrice(variant: ProductVariant): number | null {
  const hasSale =
    typeof variant.sale_price === 'number' &&
    !Number.isNaN(variant.sale_price) &&
    variant.sale_price > 0;
  const hasRegular =
    typeof variant.price === 'number' &&
    !Number.isNaN(variant.price) &&
    variant.price >= 0;

  if (hasSale && hasRegular) {
    return Math.min(variant.sale_price!, variant.price!);
  }
  if (hasSale) return variant.sale_price!;
  if (hasRegular) return variant.price!;
  return null;
}

export function hasActiveDiscount(variant: ProductVariant): boolean {
  return (
    typeof variant.sale_price === 'number' &&
    typeof variant.price === 'number' &&
    variant.sale_price > 0 &&
    variant.sale_price < variant.price
  );
}

export function getRepresentativeVariant(product: Product): ProductVariant | null {
  if (!Array.isArray(product.variants) || product.variants.length === 0) return null;
  const purchasable = product.variants.find((v) => isVariantPurchasable(product, v));
  return purchasable || product.variants[0];
}

export function getProductRepresentativePrice(product: Product): number {
  if (!Array.isArray(product.variants) || product.variants.length === 0) return 0;
  const prices = product.variants
    .map(getVariantEffectivePrice)
    .filter((p): p is number => p !== null);
  if (prices.length === 0) return 0;
  return Math.min(...prices);
}

/**
 * Formats numeric price with the product's API currency field without imposing hardcoded currency rules.
 */
export function formatAmount(amount: number | null | undefined, currency?: string | null): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '-';
  const code = (currency || '').trim();
  const formattedNumber = amount.toLocaleString(undefined, {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return code ? `${code} ${formattedNumber}` : formattedNumber;
}

/**
 * Parses comma-separated additional_image_link strictly according to rules:
 * 1. Split by comma
 * 2. Trim whitespace
 * 3. Remove empty URLs
 * 4. Validate URL protocol
 * 5. Never fabricate image URLs
 */
export function parseAdditionalImages(raw: string | null | undefined): string[] {
  if (!raw || typeof raw !== 'string') return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => {
      if (!item) return false;
      try {
        const u = new URL(item);
        return u.protocol === 'http:' || u.protocol === 'https:';
      } catch {
        return false;
      }
    });
}

export function isValidImageUrl(url: string | null | undefined): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Parses and validates sale_price_effective_date (ISO range "start/end" or single end ISO timestamp).
 * Returns null if missing, malformed, not yet started, or already expired.
 */
export function parsePromoPeriod(
  raw: string | null | undefined,
  nowMs: number = Date.now()
): { startMs: number | null; endMs: number } | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.includes('/')) {
    const parts = trimmed.split('/');
    if (parts.length !== 2) return null;
    const startMs = Date.parse(parts[0].trim());
    const endMs = Date.parse(parts[1].trim());
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) return null;
    if (nowMs < startMs || nowMs >= endMs) return null;
    return { startMs, endMs };
  }

  const endMs = Date.parse(trimmed);
  if (Number.isNaN(endMs)) return null;
  if (nowMs >= endMs) return null;
  return { startMs: null, endMs };
}

export function formatVariantLabel(color: string | null, size: string | null): string {
  const parts = [color, size].filter((x): x is string => Boolean(x && x.trim()));
  return parts.length > 0 ? parts.join(' • ') : 'Standard';
}

/**
 * ============================================================================
 * 4. API SERVICE (NATIVE FETCH, RESPONSE VALIDATION & NORMALIZATION)
 * ============================================================================
 */

function normalizeVariant(raw: unknown): ProductVariant | null {
  if (!raw || typeof raw !== 'object') return null;
  const v = raw as Record<string, unknown>;
  const id = typeof v.id === 'string' && v.id.trim() ? v.id.trim() : null;
  if (!id) return null;

  const parseNum = (val: unknown): number | null => {
    if (typeof val === 'number' && !Number.isNaN(val)) return val;
    if (typeof val === 'string' && val.trim() !== '') {
      const parsed = Number(val);
      return Number.isNaN(parsed) ? null : parsed;
    }
    return null;
  };

  const parseStr = (val: unknown): string | null =>
    typeof val === 'string' && val.trim() !== '' ? val.trim() : null;

  return {
    id,
    color: parseStr(v.color),
    image_link: parseStr(v.image_link),
    additional_image_link: parseStr(v.additional_image_link),
    size: parseStr(v.size),
    price: parseNum(v.price),
    sale_price: parseNum(v.sale_price),
    availability:
      v.availability !== undefined ? parseStr(v.availability) : undefined,
  };
}

function normalizeProduct(raw: unknown): Product | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;

  const itemGroupId =
    typeof p.item_group_id === 'string' && p.item_group_id.trim()
      ? p.item_group_id.trim()
      : null;
  const title =
    typeof p.title === 'string' && p.title.trim() ? p.title.trim() : null;

  if (!itemGroupId || !title) return null;

  const rawVariants = Array.isArray(p.variants) ? p.variants : [];
  const variants = rawVariants
    .map(normalizeVariant)
    .filter((v): v is ProductVariant => v !== null);

  const parseStr = (val: unknown): string | null =>
    typeof val === 'string' && val.trim() !== '' ? val.trim() : null;

  return {
    item_group_id: itemGroupId,
    product_type:
      typeof p.product_type === 'string' && p.product_type.trim()
        ? p.product_type.trim()
        : 'Uncategorized',
    title,
    description: parseStr(p.description),
    brand:
      typeof p.brand === 'string' && p.brand.trim() ? p.brand.trim() : 'TRX',
    currency:
      typeof p.currency === 'string' && p.currency.trim()
        ? p.currency.trim()
        : '',
    sale_price_effective_date: parseStr(p.sale_price_effective_date),
    availability:
      typeof p.availability === 'string' ? p.availability.trim() : '',
    condition: typeof p.condition === 'string' ? p.condition.trim() : '',
    link: parseStr(p.link),
    google_product_category: parseStr(p.google_product_category),
    custom_label_0: parseStr(p.custom_label_0),
    custom_number_0:
      typeof p.custom_number_0 === 'number' && !Number.isNaN(p.custom_number_0)
        ? p.custom_number_0
        : null,
    custom_data: p.custom_data ?? null,
    variants,
  };
}

export async function fetchProductsFromApi(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(API_ENDPOINT, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch products (HTTP ${response.status})`);
  }

  const payload: unknown = await response.json();

  // Inspect actual response shape: direct array or wrapped object ({ data, products, items })
  let rawList: unknown[] = [];
  if (Array.isArray(payload)) {
    rawList = payload;
  } else if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) rawList = obj.data;
    else if (Array.isArray(obj.products)) rawList = obj.products;
    else if (Array.isArray(obj.items)) rawList = obj.items;
    else {
      throw new Error('Unexpected API response structure: expected a product list.');
    }
  } else {
    throw new Error('Invalid JSON payload received from product service.');
  }

  // Group or deduplicate by item_group_id safely while preserving API order
  const normalizedList: Product[] = [];
  const seenGroupIds = new Map<string, Product>();

  for (const item of rawList) {
    const normalized = normalizeProduct(item);
    if (!normalized) continue;

    const existing = seenGroupIds.get(normalized.item_group_id);
    if (existing) {
      // Merge unique variants if API returns flat rows sharing item_group_id
      const existingIds = new Set(existing.variants.map((v) => v.id));
      for (const v of normalized.variants) {
        if (!existingIds.has(v.id)) {
          existing.variants.push(v);
        }
      }
    } else {
      seenGroupIds.set(normalized.item_group_id, normalized);
      normalizedList.push(normalized);
    }
  }

  return normalizedList;
}

/**
 * ============================================================================
 * 5. GLOBAL ROUTER (HASH / IN-MEMORY SYNC FOR DIRECT NAVIGATION & REFRESH)
 * ============================================================================
 */

function parsePathToRoute(rawPath: string): AppRoute {
  return resolveAppRoute(rawPath);
}

interface RouterContextValue {
  route: AppRoute;
  currentPath: string;
  navigate: (to: string) => void;
  goBack: () => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function useAppRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useAppRouter must be used within RouterProvider');
  return ctx;
}

const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const getInitialPath = () => {
    if (window.location.hash && window.location.hash.startsWith('#/')) {
      return window.location.hash.slice(1);
    }
    return '/';
  };

  const [currentPath, setCurrentPath] = useState<string>(getInitialPath);
  const historyStackRef = useRef<string[]>([getInitialPath()]);

  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialPath();
      setCurrentPath(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    historyStackRef.current.push(normalized);
    setCurrentPath(normalized);
    try {
      window.location.hash = normalized;
    } catch {
      // Safe fallback if iframe restricts hash mutation
    }
  }, []);

  const goBack = useCallback(() => {
    if (historyStackRef.current.length > 1) {
      historyStackRef.current.pop();
      const prev = historyStackRef.current[historyStackRef.current.length - 1] || '/';
      setCurrentPath(prev);
      try {
        window.location.hash = prev;
      } catch {
        // Safe fallback
      }
    } else {
      navigate('/');
    }
  }, [navigate]);

  const route = useMemo(() => parsePathToRoute(currentPath), [currentPath]);

  return (
    <RouterContext.Provider value={{ route, currentPath, navigate, goBack }}>
      {children}
    </RouterContext.Provider>
  );
};

/**
 * ============================================================================
 * 6. GLOBAL APPLICATION STATE CONTEXT (PRODUCTS, CART, WISHLIST, NOTIFICATIONS)
 * ============================================================================
 */

type OverlayType = 'bottom-sheet' | 'right-sheet' | null;

interface OverlayContextValue {
  activeOverlay: OverlayType;
  openOverlay: (type: Exclude<OverlayType, null>) => void;
  closeOverlay: () => void;
}

const OverlayContext = createContext<OverlayContextValue | null>(null);

const OverlayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeOverlay, setActiveOverlay] = useState<OverlayType>(null);
  const openOverlay = useCallback((type: Exclude<OverlayType, null>) => setActiveOverlay(type), []);
  const closeOverlay = useCallback(() => setActiveOverlay(null), []);
  const value = useMemo(() => ({ activeOverlay, openOverlay, closeOverlay }), [activeOverlay, openOverlay, closeOverlay]);
  return <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>;
};

function useOverlay(): OverlayContextValue {
  const context = useContext(OverlayContext);
  if (!context) throw new Error('useOverlay must be used within OverlayProvider');
  return context;
}

interface StoreContextValue {
  // Products
  products: Product[];
  loadingProducts: boolean;
  productsError: string | null;
  retryFetchProducts: () => void;

  // Global Search Query (shared across Home/Shop header)
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Wishlist
  wishlistIds: string[];
  isWishlisted: (itemGroupId: string) => boolean;
  toggleWishlist: (product: Product) => void;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, variant: ProductVariant, quantity?: number) => boolean;
  updateCartQuantity: (identity: CartItemIdentity, quantity: number) => void;
  removeFromCart: (identity: CartItemIdentity) => void;
  clearCart: () => void;

  // Notifications
  notifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Checkout & Order Summary
  checkoutInfo: CustomerInfo;
  setCheckoutInfo: (info: CustomerInfo) => void;
  lastOrderSummary: OrderSummary | null;
  setLastOrderSummary: (summary: OrderSummary) => void;

  // Global Toast Feedback
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

const DEFAULT_CUSTOMER_INFO: CustomerInfo = {
  fullName: '',
  whatsappNumber: '',
  shippingAddress: '',
  city: '',
  postalCode: '',
  orderNotes: '',
};

const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Products State
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [fetchTrigger, setFetchTrigger] = useState<number>(0);

  // 2. Search State
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 3. Wishlist State (LocalStorage)
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.WISHLIST, [], (v) =>
      Array.isArray(v) && v.every((x) => typeof x === 'string')
    )
  );

  // 4. Cart State (LocalStorage)
  const [cart, setCart] = useState<CartItem[]>(() =>
    migrateCartItems(readStorage<unknown>(STORAGE_KEYS.CART, [], Array.isArray))
  );

  // 5. Notifications State (LocalStorage + Store Announcements Config)
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const stored = readStorage<AppNotification[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      [],
      (v) => Array.isArray(v)
    );
    const storedIds = new Set(stored.map((n) => n.id));
    const activeAnnouncements: AppNotification[] = STORE_ANNOUNCEMENTS_CONFIG.filter(
      (a) => a.active && !storedIds.has(a.id)
    ).map((a) => ({
      id: a.id,
      type: 'announcement',
      title: a.title,
      description: a.description,
      date: a.date,
      read: false,
      destination: a.destination,
    }));

    return [...activeAnnouncements, ...stored];
  });

  // 6. Checkout & Order Summary State (LocalStorage)
  const [checkoutInfo, setCheckoutInfoState] = useState<CustomerInfo>(() =>
    readStorage<CustomerInfo>(STORAGE_KEYS.CHECKOUT, DEFAULT_CUSTOMER_INFO, (v) =>
      Boolean(v && typeof v === 'object')
    )
  );

  const [lastOrderSummary, setLastOrderSummaryState] = useState<OrderSummary | null>(() =>
    readStorage<OrderSummary | null>(STORAGE_KEYS.ORDER_SUMMARY, null, (v) =>
      Boolean(v && typeof v === 'object' && typeof (v as OrderSummary).orderId === 'string')
    )
  );

  // 7. Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  // Fetch products once on mount or retry
  useEffect(() => {
    const controller = new AbortController();
    setLoadingProducts(true);
    setProductsError(null);

    fetchProductsFromApi(controller.signal)
      .then((data) => {
        setProducts(data);
        setLoadingProducts(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load store products. Please try again.';
        setProductsError(message);
        setLoadingProducts(false);
      });

    return () => controller.abort();
  }, [fetchTrigger]);

  const retryFetchProducts = useCallback(() => {
    setFetchTrigger((c) => c + 1);
  }, []);

  // Sync LocalStorage
  useEffect(() => {
    writeStorage(STORAGE_KEYS.WISHLIST, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }, [notifications]);

  const setCheckoutInfo = useCallback((info: CustomerInfo) => {
    setCheckoutInfoState(info);
    writeStorage(STORAGE_KEYS.CHECKOUT, info);
  }, []);

  const setLastOrderSummary = useCallback((summary: OrderSummary) => {
    setLastOrderSummaryState(summary);
    writeStorage(STORAGE_KEYS.ORDER_SUMMARY, summary);
  }, []);

  const pushActivityNotification = useCallback(
    (title: string, description: string, destination?: string) => {
      const entry: AppNotification = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: 'activity',
        title,
        description,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
        destination,
      };
      setNotifications((prev) => [entry, ...prev].slice(0, 50));
    },
    []
  );

  // Wishlist Handlers
  const isWishlisted = useCallback(
    (itemGroupId: string) => wishlistIds.includes(itemGroupId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(product.item_group_id);
        if (exists) {
          showToast('Removed from Wishlist');
          return prev.filter((id) => id !== product.item_group_id);
        } else {
          showToast('Saved to Wishlist');
          pushActivityNotification(
            'Added to Wishlist',
            `${product.title} was saved to your Wishlist.`,
            `/product/${encodeURIComponent(product.item_group_id)}`
          );
          return [product.item_group_id, ...prev];
        }
      });
    },
    [pushActivityNotification, showToast]
  );

  // Cart Handlers
  const addToCart = useCallback(
    (product: Product, variant: ProductVariant, quantity: number = 1): boolean => {
      if (!isVariantPurchasable(product, variant)) {
        showToast('This variant is currently unavailable');
        return false;
      }

      const safeQty = Math.max(1, Math.floor(quantity));
      const effectivePrice = getVariantEffectivePrice(variant);
      if (effectivePrice === null) return false;

      const regularPrice =
        typeof variant.price === 'number' && !Number.isNaN(variant.price)
          ? variant.price
          : effectivePrice;
      const salePrice = hasActiveDiscount(variant) ? variant.sale_price! : null;

      setCart((prev) => {
        const nextIdentity: CartItemIdentity = { product_id: product.item_group_id, selected_color: variant.color, selected_size: variant.size };
        const idx = prev.findIndex((item) => cartItemKey(item) === cartIdentityKey(nextIdentity));
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + safeQty,
            regularPrice,
            salePrice,
            effectivePrice,
          };
          return updated;
        }
        return [
          ...prev,
          {
            product_id: product.item_group_id,
            selected_color: variant.color,
            selected_size: variant.size,
            productId: product.item_group_id,
            variantId: variant.id,
            quantity: safeQty,
            title: product.title,
            brand: product.brand,
            currency: product.currency,
            color: variant.color,
            size: variant.size,
            image: variant.image_link,
            regularPrice,
            salePrice,
            effectivePrice,
          },
        ];
      });

      const variantDesc = formatVariantLabel(variant.color, variant.size);
      showToast('Added to Cart');
      pushActivityNotification(
        'Added to Cart',
        `${product.title} (${variantDesc}) × ${safeQty}`,
        '/cart'
      );
      return true;
    },
    [pushActivityNotification, showToast]
  );

  const updateCartQuantity = useCallback((identity: CartItemIdentity, quantity: number) => {
    if (quantity < 1) return;
    const key = cartIdentityKey(identity);
    setCart((prev) => prev.map((item) =>
      cartItemKey(item) === key ? { ...item, quantity: Math.max(1, Math.floor(quantity)) } : item
    ));
  }, []);

  const removeFromCart = useCallback((identity: CartItemIdentity) => {
    const key = cartIdentityKey(identity);
    setCart((prev) => prev.filter((item) => cartItemKey(item) !== key));
    showToast('Item removed from Cart');
  }, [showToast]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Notification Handlers
  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.effectivePrice * item.quantity, 0),
    [cart]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        loadingProducts,
        productsError,
        retryFetchProducts,
        searchQuery,
        setSearchQuery,
        wishlistIds,
        isWishlisted,
        toggleWishlist,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        checkoutInfo,
        setCheckoutInfo,
        lastOrderSummary,
        setLastOrderSummary,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

/**
 * ============================================================================
 * 7. GLOBAL BOTTOMSHEET & SELECT TRIGGER (MANDATORY FOR ALL SELECT/DROPDOWN)
 * ============================================================================
 */

interface GlobalBottomSheetProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  options: BottomSheetOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

export const GlobalBottomSheet: React.FC<GlobalBottomSheetProps> = ({
  isOpen, title, subtitle, options, selectedValue, onSelect, onClose,
}) => {
  const { activeOverlay, openOverlay, closeOverlay } = useOverlay();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isActive = isOpen && activeOverlay === 'bottom-sheet';

  useEffect(() => {
    if (isOpen) openOverlay('bottom-sheet');
    else if (activeOverlay === 'bottom-sheet') closeOverlay();
  }, [isOpen]);

  useEffect(() => {
    if (!isActive) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const scrollY = window.scrollY;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Tab' && panelRef.current) {
        const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ));
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.scrollTo({ top: scrollY, behavior: 'auto' });
      previousFocusRef.current?.focus?.();
    };
  }, [isActive, onClose]);

  if (!isActive) return null;
  return createPortal(
    <div className="fixed inset-0 z-[1000] pointer-events-none flex items-end sm:items-center justify-center" style={{ zIndex: designSystem.overlay.zIndex.backdrop }}>
      <button type="button" aria-label="Close selection sheet" className="absolute inset-0 bg-neutral-950/50 backdrop-blur-[2px] pointer-events-auto" onClick={onClose} />
      <div ref={panelRef} className="relative z-[1001] pointer-events-auto w-full sm:max-w-md bg-white text-neutral-900 rounded-t-2xl sm:rounded-2xl shadow-2xl border border-neutral-200 flex flex-col max-h-[82%] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200" role="dialog" aria-modal="true" aria-labelledby="bottom-sheet-title" style={{ zIndex: designSystem.overlay.zIndex.panel }}>
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden"><div className="w-10 h-1 rounded-full bg-neutral-300" /></div>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-100">
          <div className="min-w-0 pr-3">
            <h3 id="bottom-sheet-title" className="text-base font-semibold text-neutral-900 truncate">{title}</h3>
            {subtitle && <p className="text-xs text-neutral-500 mt-0.5 truncate">{subtitle}</p>}
          </div>
          <button ref={closeBtnRef} type="button" onClick={onClose} aria-label="Close selection sheet" className="w-11 h-11 rounded-full flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors shrink-0"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2.5 space-y-1" role="listbox" aria-label={title}>
          {options.length === 0 ? <div className="py-8 text-center text-sm text-neutral-500">No options available.</div> : options.map((option) => {
            const isSelected = option.value === selectedValue;
            return <button key={option.value} type="button" role="option" aria-selected={isSelected} disabled={option.disabled} onClick={() => { if (!option.disabled) { onSelect(option.value); onClose(); } }} className={`w-full min-h-11 flex items-center justify-between px-3.5 py-3 rounded-xl text-left transition-colors ${option.disabled ? 'opacity-45 cursor-not-allowed bg-neutral-50' : isSelected ? 'bg-neutral-900 text-white' : 'hover:bg-neutral-100 text-neutral-900'}`}>
              <div className="min-w-0 pr-3"><div className="text-sm font-medium truncate">{option.label}</div>{option.sublabel && <div className={`text-xs mt-0.5 truncate ${isSelected ? 'text-neutral-300' : 'text-neutral-500'}`}>{option.sublabel}</div>}</div>
              <div className="shrink-0">{isSelected ? <span className="w-6 h-6 rounded-full bg-white text-neutral-900 flex items-center justify-center"><Check className="w-3.5 h-3.5 stroke-[2.5]" /></span> : <span className="w-5 h-5 rounded-full border border-neutral-300 block" />}</div>
            </button>;
          })}
        </div>
      </div>
    </div>,
    document.body
  );
};

interface BottomSheetSelectTriggerProps {
  label?: string;
  placeholder: string;
  valueLabel?: string;
  onClick: () => void;
  disabled?: boolean;
  error?: string;
  id?: string;
}

const BottomSheetSelectTrigger: React.FC<BottomSheetSelectTriggerProps> = ({
  label,
  placeholder,
  valueLabel,
  onClick,
  disabled = false,
  error,
  id,
}) => {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-neutral-700 mb-1.5"
        >
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-haspopup="listbox"
        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
          disabled
            ? 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed'
            : error
            ? 'bg-white border-red-400 text-neutral-900 hover:border-red-500'
            : 'bg-white border-neutral-200 text-neutral-900 hover:border-neutral-400'
        }`}
      >
        <span
          className={`text-sm truncate ${
            valueLabel ? 'text-neutral-900 font-medium' : 'text-neutral-400'
          }`}
        >
          {valueLabel || placeholder}
        </span>
        <ChevronDown className="w-4 h-4 text-neutral-500 shrink-0" />
      </button>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
};

/**
 * ============================================================================
 * 8. COMMON UI COMPONENTS (STATES, IMAGES, PRODUCT CARDS, CAROUSEL, GRID)
 * ============================================================================
 */

const ProductImage: React.FC<{
  src: string | null | undefined;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!isValidImageUrl(src) || failed) {
    return (
      <div
        className={`bg-neutral-100 text-neutral-400 flex flex-col items-center justify-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-7 h-7 stroke-[1.5]" />
        <span className="text-[10px] mt-1 font-medium tracking-wide uppercase">
          No Image
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover bg-neutral-100 ${className}`}
    />
  );
};

const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Loading store catalog...',
}) => (
  <div className="p-4 space-y-5" aria-busy="true" aria-live="polite">
    <div className="h-40 rounded-2xl bg-neutral-200/70 animate-pulse" />
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-neutral-100 bg-white p-2.5 space-y-2.5"
        >
          <div className="aspect-square rounded-xl bg-neutral-200/70 animate-pulse" />
          <div className="h-3 w-16 rounded bg-neutral-200/70 animate-pulse" />
          <div className="h-4 w-full rounded bg-neutral-200/70 animate-pulse" />
          <div className="h-4 w-20 rounded bg-neutral-200/70 animate-pulse" />
        </div>
      ))}
    </div>
    <p className="text-center text-xs text-neutral-500">{message}</p>
  </div>
);

const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({ title = 'Unable to Load Data', message, onRetry }) => (
  <div
    className="flex flex-col items-center justify-center text-center px-6 py-14"
    role="alert"
  >
    <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3.5">
      <AlertCircle className="w-6 h-6" />
    </div>
    <h3 className="text-base font-semibold text-neutral-900">{title}</h3>
    <p className="text-sm text-neutral-500 mt-1 max-w-xs">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
      >
        <RefreshCw className="w-4 h-4" />
        Retry
      </button>
    )}
  </div>
);

const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  ctaLabel?: string;
  onCta?: () => void;
}> = ({ icon, title, description, ctaLabel, onCta }) => (
  <div className="flex flex-col items-center justify-center text-center px-6 py-14">
    <div className="w-12 h-12 rounded-2xl bg-neutral-100 text-neutral-500 flex items-center justify-center mb-3.5">
      {icon || <Package className="w-6 h-6" />}
    </div>
    <h3 className="text-base font-semibold text-neutral-900">{title}</h3>
    <p className="text-sm text-neutral-500 mt-1 max-w-xs">{description}</p>
    {ctaLabel && onCta && (
      <button
        type="button"
        onClick={onCta}
        className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
      >
        {ctaLabel}
      </button>
    )}
  </div>
);

/**
 * Standard Reusable ProductCard
 */
const ProductCard: React.FC<{
  product: Product;
  variantStyle?: 'standard' | 'featured';
  className?: string;
}> = ({ product, variantStyle = 'standard', className = '' }) => {
  const { navigate } = useAppRouter();
  const { isWishlisted, toggleWishlist } = useStore();

  const repVariant = useMemo(() => getRepresentativeVariant(product), [product]);
  const wishlisted = isWishlisted(product.item_group_id);
  const purchasable = isProductPurchasable(product);

  const regularPrice = repVariant?.price ?? null;
  const salePrice = repVariant && hasActiveDiscount(repVariant) ? repVariant.sale_price : null;
  const effectivePrice = repVariant ? getVariantEffectivePrice(repVariant) : null;

  const openDetail = () => {
    navigate(`/product/${encodeURIComponent(product.item_group_id)}`);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  if (variantStyle === 'featured') {
    return (
      <article
        onClick={openDetail}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDetail();
          }
        }}
        className={`group relative rounded-2xl border border-neutral-200/80 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col ${className}`}
      >
        <div className="relative w-full overflow-hidden bg-neutral-100" style={{ aspectRatio: designSystem.components.ProductCard.variants.featured.imageAspectRatio.replace(':', ' / ') }}>
          <ProductImage
            src={repVariant?.image_link}
            alt={product.title}
            className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
          />
          <button
            type="button"
            onClick={handleWishlistClick}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-xs border border-neutral-200/70 flex items-center justify-center text-neutral-700 hover:text-red-500 transition-colors shadow-xs"
          >
            <Heart
              className={`w-4 h-4 ${
                wishlisted ? 'fill-red-500 text-red-500' : ''
              }`}
            />
          </button>
          {!purchasable && (
            <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-medium bg-neutral-900/85 text-white">
              Unavailable
            </span>
          )}
        </div>

        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 truncate">
              {product.brand}
            </p>
            <h3 className="text-sm sm:text-base font-semibold text-neutral-900 line-clamp-2 mt-0.5">
              {product.title}
            </h3>
          </div>

          <div className="mt-2.5 flex items-baseline gap-2 flex-wrap">
            {salePrice !== null ? (
              <>
                <span className="text-base font-bold text-neutral-900">
                  {formatAmount(salePrice, product.currency)}
                </span>
                {regularPrice !== null && (
                  <span className="text-xs text-neutral-400 line-through">
                    {formatAmount(regularPrice, product.currency)}
                  </span>
                )}
              </>
            ) : (
              <span className="text-base font-bold text-neutral-900">
                {formatAmount(effectivePrice, product.currency)}
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={openDetail}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDetail();
        }
      }}
      className={`group relative rounded-2xl border border-neutral-200/80 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col ${className}`}
    >
      <div className="relative w-full overflow-hidden bg-neutral-100" style={{ aspectRatio: designSystem.components.ProductCard.variants.standard.imageAspectRatio.replace(':', ' / ') }}>
        <ProductImage
          src={repVariant?.image_link}
          alt={product.title}
          className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
        />
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs border border-neutral-200/70 flex items-center justify-center text-neutral-700 hover:text-red-500 transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${
              wishlisted ? 'fill-red-500 text-red-500' : ''
            }`}
          />
        </button>
        {salePrice !== null && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-neutral-900 text-white tracking-wide uppercase">
            Sale
          </span>
        )}
        {!purchasable && (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-medium bg-neutral-800/85 text-white">
            Unavailable
          </span>
        )}
      </div>

      <div className="p-3 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-medium text-neutral-400 truncate">
            {product.brand}
          </p>
          <h3 className="text-xs sm:text-sm font-medium text-neutral-900 line-clamp-2 mt-0.5 leading-snug">
            {product.title}
          </h3>
        </div>

        <div className="mt-2 flex items-baseline gap-1.5 flex-wrap">
          {salePrice !== null ? (
            <>
              <span className="text-sm font-bold text-neutral-900">
                {formatAmount(salePrice, product.currency)}
              </span>
              {regularPrice !== null && (
                <span className="text-[11px] text-neutral-400 line-through">
                  {formatAmount(regularPrice, product.currency)}
                </span>
              )}
            </>
          ) : (
            <span className="text-sm font-bold text-neutral-900">
              {formatAmount(effectivePrice, product.currency)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

const ProductGrid: React.FC<{ products: Product[] }> = ({ products }) => (
  <>
    <style>{`
      .design-system-product-grid { grid-template-columns: repeat(${designSystem.components.ProductGrid.columns.mobile}, minmax(0, 1fr)); }
      @media (min-width: ${designSystem.components.ProductGrid.breakpoints.tablet}) {
        .design-system-product-grid { grid-template-columns: repeat(${designSystem.components.ProductGrid.columns.tablet}, minmax(0, 1fr)); }
      }
      @media (min-width: ${designSystem.components.ProductGrid.breakpoints.desktop}) {
        .design-system-product-grid { grid-template-columns: repeat(${designSystem.components.ProductGrid.columns.desktop}, minmax(0, 1fr)); }
      }
    `}</style>
    <div className="design-system-product-grid grid" style={{ gap: designSystem.components.ProductGrid.gap }}>
      {products.map((product) => <ProductCard key={product.item_group_id} product={product} />)}
    </div>
  </>
);

const ProductCarousel: React.FC<{
  products: Product[];
  variantStyle?: 'standard' | 'featured';
}> = ({ products, variantStyle = 'standard' }) => {
  const cardWidthClass =
    variantStyle === 'featured'
      ? 'w-[270px] sm:w-[320px] shrink-0 snap-start'
      : 'w-[168px] sm:w-[205px] shrink-0 snap-start';

  return (
    <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth no-scrollbar">
      {products.map((product) => (
        <ProductCard
          key={product.item_group_id}
          product={product}
          variantStyle={variantStyle}
          className={cardWidthClass}
        />
      ))}
    </div>
  );
};

/**
 * ============================================================================
 * 9. NAVIGATION & LAYOUT SHELLS (MainLayout & StandaloneLayout)
 * ============================================================================
 */

type HeaderConfig =
  | { variant: 'home'; title?: never }
  | { variant: 'search'; title: 'Shop' }
  | { variant: 'title'; title: string; showCartCount?: boolean }
  | { variant: 'back'; title?: string; showCart?: boolean };

const getHeaderConfig = (route: AppRoute): HeaderConfig => {
  switch (route.name) {
    case 'home':
      return { variant: 'home' };
    case 'shop':
      return { variant: 'search', title: 'Shop' };
    case 'profile':
      return { variant: 'title', title: 'Profile' };
    case 'cart':
      return { variant: 'title', title: 'Cart', showCartCount: true };
    case 'notification':
      return { variant: 'title', title: 'Notifications' };
    case 'product':
      return { variant: 'back', showCart: true };
    case 'checkout':
      return { variant: 'back', title: 'Checkout' };
    case 'order-success':
      return { variant: 'back', title: 'Order Success' };
    case 'not-found':
    default:
      return { variant: 'back', title: 'Page Not Found' };
  }
};

const HeaderContainer: React.FC<{ children: React.ReactNode; spacious?: boolean }> = ({
  children,
  spacious = false,
}) => (
  <header className="shrink-0 w-full bg-white border-b border-neutral-200/80 px-3 sm:px-4">
    <div
      className={`max-w-[500px] mx-auto w-full flex items-center gap-3 ${spacious ? 'py-3' : ''}`}
      style={{ minHeight: spacious ? designSystem.components.Header.spaciousHeight : designSystem.components.Header.defaultHeight }}
    >
      {children}
    </div>
  </header>
);

const HeaderLeft: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center gap-2 min-w-0 shrink-0">{children}</div>
);

const HeaderCenter: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex-1 min-w-0">{children}</div>
);

const HeaderRight: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center justify-end gap-2 shrink-0">{children}</div>
);

const PageTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h1 className="text-lg font-bold tracking-tight text-neutral-900 truncate">
    {children}
  </h1>
);

const HeaderSearch: React.FC<{
  value: string;
  onChange: (value: string) => void;
}> = ({ value, onChange }) => (
  <div className="relative w-full min-w-0">
    <Search
      aria-hidden="true"
      className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
    />
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Search products or brands..."
      aria-label="Search products or brands"
      className="w-full h-11 pl-9 pr-12 rounded-xl bg-neutral-100/90 border border-transparent focus:border-neutral-300 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors"
    />
    {value.length > 0 && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Clear search"
        className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl flex items-center justify-center text-neutral-400 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500"
      >
        <X aria-hidden="true" className="w-4 h-4" />
      </button>
    )}
  </div>
);

const BackButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Go back"
    className="w-11 h-11 rounded-xl flex items-center justify-center text-neutral-800 hover:bg-neutral-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500"
  >
    <ChevronLeft aria-hidden="true" className="w-5 h-5" />
  </button>
);

const CartButton: React.FC<{ count: number; onClick: () => void }> = ({
  count,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`Open cart (${count} ${count === 1 ? 'item' : 'items'})`}
    className="relative w-11 h-11 rounded-xl flex items-center justify-center text-neutral-800 hover:bg-neutral-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500"
  >
    <ShoppingCart aria-hidden="true" className="w-5 h-5" />
    {count > 0 && (
      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-neutral-900 text-white text-[10px] font-bold flex items-center justify-center">
        {count > 99 ? '99+' : count}
      </span>
    )}
  </button>
);

const GlobalHeader: React.FC = () => {
  const { route, navigate, goBack } = useAppRouter();
  const { openOverlay } = useOverlay();
  const { searchQuery, setSearchQuery, cartCount } = useStore();
  const config = getHeaderConfig(route);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (route.name === 'home' && value.trim().length > 0) {
      navigate('/shop');
    }
  };

  if (config.variant === 'home') {
    return (
      <HeaderContainer spacious>
        <HeaderLeft>
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="TRX Home"
            className="min-h-11 flex items-center gap-2 shrink-0 text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500"
          >
            <span className="w-8 h-8 rounded-xl bg-neutral-900 text-white font-bold text-sm flex items-center justify-center tracking-tight">
              TRX
            </span>
            <span className="font-bold text-base tracking-tight text-neutral-900 hidden sm:inline">
              TRX App
            </span>
          </button>
        </HeaderLeft>
        <HeaderCenter>
          <HeaderSearch value={searchQuery} onChange={handleSearchChange} />
        </HeaderCenter>
        <HeaderRight><CartButton count={cartCount} onClick={() => openOverlay('right-sheet')} /></HeaderRight>
      </HeaderContainer>
    );
  }

  if (config.variant === 'search') {
    return (
      <HeaderContainer spacious>
        <HeaderLeft>
          <PageTitle>{config.title}</PageTitle>
        </HeaderLeft>
        <HeaderCenter>
          <HeaderSearch value={searchQuery} onChange={handleSearchChange} />
        </HeaderCenter>
        <HeaderRight><CartButton count={cartCount} onClick={() => openOverlay('right-sheet')} /></HeaderRight>
      </HeaderContainer>
    );
  }

  if (config.variant === 'title') {
    return (
      <HeaderContainer>
        <HeaderCenter>
          <PageTitle>{config.title}</PageTitle>
        </HeaderCenter>
        {config.showCartCount && cartCount > 0 && (
          <HeaderRight>
            <span className="text-xs font-medium text-neutral-500 whitespace-nowrap">
              {cartCount} {cartCount === 1 ? 'item' : 'items'}
            </span>
          </HeaderRight>
        )}
      </HeaderContainer>
    );
  }

  return (
    <HeaderContainer>
      <HeaderLeft>
        <BackButton onClick={goBack} />
        {config.title && <PageTitle>{config.title}</PageTitle>}
      </HeaderLeft>
      {config.showCart && (
        <HeaderRight>
          <CartButton count={cartCount} onClick={() => openOverlay('right-sheet')} />
        </HeaderRight>
      )}
    </HeaderContainer>
  );
};

const BottomNav: React.FC = () => {
  const { route, navigate } = useAppRouter();
  const { cartCount, unreadCount } = useStore();
  const iconMap = { house: HomeIcon, 'shopping-bag': ShoppingBag, 'shopping-cart': ShoppingCart, bell: Bell, 'user-round': User };
  const items = designSystem.navigation.bottomNavigation.items;
  if (!designSystem.navigation.bottomNavigation.enabled) return null;

  return (
    <nav aria-label="Primary Navigation" className="shrink-0 bg-white border-t border-neutral-200/90 px-2 py-1.5">
      <div className="mx-auto grid gap-1" style={{ maxWidth: designSystem.navigation.bottomNavigation.maxWidth, gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap] || HomeIcon;
          const badge = item.badge === 'cartCount' ? cartCount : item.badge === 'unreadCount' ? unreadCount : 0;
          const active = route.name === item.id;
          return (
            <button key={item.id} type="button" onClick={() => navigate(item.route)} aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors ${active ? 'text-neutral-900 bg-neutral-100/90' : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'}`}>
              <div className="relative">
                <Icon aria-hidden="true" style={{ width: designSystem.components.BottomNavigation.iconSize, height: designSystem.components.BottomNavigation.iconSize }} />
                {badge > 0 && <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-neutral-900 text-white text-[10px] font-bold flex items-center justify-center">{badge > 99 ? '99+' : badge}</span>}
              </div>
              <span className={`mt-1 leading-none truncate max-w-full ${active ? 'font-semibold' : 'font-medium'}`} style={{ fontSize: designSystem.components.BottomNavigation.labelSize }}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

/**
 * MainLayout:
 * height: 100%; display: flex; flex-direction: column; overflow: hidden;
 * Natural flex flow for Header, MainContent (flex: 1, overflow-y: auto), BottomNav.
 */
const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const config = getLayoutDefinition('main');
  return (
    <div className="h-full w-full mx-auto min-h-0 flex flex-col overflow-hidden bg-neutral-50 text-neutral-900" style={{ maxWidth: designSystem.viewport.maxWidth }}>
      {config.header && <GlobalHeader />}
      {config.content && <main className="flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain"><div className="w-full">{children}</div></main>}
      {config.bottomNavigation && <BottomNav />}
    </div>
  );
};

/**
 * StandaloneLayout:
 * height: 100%; display: flex; flex-direction: column; overflow: hidden;
 * Natural flex flow for Header, MainContent (flex: 1, overflow-y: auto), BottomAction.
 */
const StandaloneLayout: React.FC<{
  children: React.ReactNode;
  bottomAction?: React.ReactNode;
}> = ({ children, bottomAction }) => {
  const config = getLayoutDefinition('standalone');
  return (
    <div className="h-full w-full mx-auto min-h-0 flex flex-col overflow-hidden bg-neutral-50 text-neutral-900" style={{ maxWidth: designSystem.viewport.maxWidth }}>
      {config.header && <GlobalHeader />}
      {config.content && <main className="flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain"><div className="w-full">{children}</div></main>}
      {bottomAction && config.bottomAction !== false && <div className="shrink-0 w-full bg-white border-t border-neutral-200/90 px-4 py-3"><div className="w-full">{bottomAction}</div></div>}
    </div>
  );
};

/**
 * ============================================================================
 * 10. HOME PAGE SECTIONS (STRICT 6-SECTION ORDER)
 * 1. Hero Banner
 * 2. Featured Products (custom_label_0 = featured, max 5)
 * 3. Flash Sale (custom_label_0 = flash_sale + real countdown validation)
 * 4. Shop by Category (dynamic product_type + dynamic icon mapping)
 * 5. New Arrivals (custom_label_0 = new)
 * 6. Popular Products (custom_label_0 = popular)
 * ============================================================================
 */

const HeroBannerSection: React.FC = () => {
  const { navigate } = useAppRouter();
  const activeBanners = useMemo(
    () => HERO_BANNERS_CONFIG.filter((b) => b.active),
    []
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % activeBanners.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [activeBanners.length]);

  if (activeBanners.length === 0) return null;

  const current = activeBanners[activeIndex % activeBanners.length];
  const hasMultiple = activeBanners.length > 1;

  const prevSlide = () =>
    setActiveIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  const nextSlide = () =>
    setActiveIndex((prev) => (prev + 1) % activeBanners.length);

  return (
    <section aria-label="Hero Banner" className="px-4 pt-4">
      <div
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || !hasMultiple) return;
          const diff = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(diff) > 40) {
            if (diff < 0) nextSlide();
            else prevSlide();
          }
          touchStartX.current = null;
        }}
        className="relative rounded-2xl overflow-hidden bg-neutral-900 text-white border border-neutral-800 shadow-sm"
      >
        {isValidImageUrl(current.image) && (
          <img
            src={current.image}
            alt={current.title}
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
        )}

        <div className="relative z-10 p-6 sm:p-9 md:p-11 flex flex-col justify-between min-h-[190px] sm:min-h-[230px]">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-white text-[11px] font-medium tracking-wide uppercase mb-3">
              <Sparkles className="w-3 h-3" />
              TRX Storefront
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight leading-tight">
              {current.title}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 mt-2 line-clamp-2 leading-relaxed">
              {current.description}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate(current.destination || '/shop')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-neutral-900 text-xs sm:text-sm font-semibold hover:bg-neutral-100 transition-colors"
            >
              {current.ctaLabel}
              <ArrowRight className="w-4 h-4" />
            </button>

            {hasMultiple && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 mr-1">
                  {activeBanners.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActiveIndex(i)}
                      aria-label={`Go to slide ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        i === activeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/40'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous banner"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next banner"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const FlashSaleCountdown: React.FC<{ products: Product[] }> = ({ products }) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const activeEndMs = useMemo(() => {
    let nearestEnd: number | null = null;
    for (const p of products) {
      const period = parsePromoPeriod(p.sale_price_effective_date, nowMs);
      if (period && (nearestEnd === null || period.endMs < nearestEnd)) {
        nearestEnd = period.endMs;
      }
    }
    return nearestEnd;
  }, [products, nowMs]);

  useEffect(() => {
    if (activeEndMs === null) return;
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeEndMs]);

  if (activeEndMs === null) return null;

  const remaining = Math.max(0, activeEndMs - nowMs);
  if (remaining <= 0) return null;

  const totalSec = Math.floor(remaining / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-900 text-white text-xs font-mono"
      aria-label="Flash sale countdown"
    >
      <Clock className="w-3.5 h-3.5 text-amber-400" />
      {days > 0 && <span>{days}d</span>}
      <span>
        {pad(hours)}:{pad(minutes)}:{pad(seconds)}
      </span>
    </div>
  );
};

function getCategoryIcon(categoryName: string): React.ReactNode {
  const key = categoryName.toLowerCase();
  if (key.includes('shirt') || key.includes('apparel') || key.includes('cloth') || key.includes('wear')) {
    return <Tag className="w-5 h-5" />;
  }
  if (key.includes('bag') || key.includes('pack') || key.includes('tote')) {
    return <ShoppingBag className="w-5 h-5" />;
  }
  if (key.includes('tech') || key.includes('electro') || key.includes('gadget')) {
    return <Sparkles className="w-5 h-5" />;
  }
  if (key.includes('home') || key.includes('living')) {
    return <HomeIcon className="w-5 h-5" />;
  }
  return <Layers className="w-5 h-5" />;
}

const HomePage: React.FC = () => {
  const { products, loadingProducts, productsError, retryFetchProducts } = useStore();
  const { navigate } = useAppRouter();

  const matchesLabel = (p: Product, target: string) =>
    (p.custom_label_0 || '').trim().toLowerCase() === target.toLowerCase();

  // Section 2: Featured Products (custom_label_0 = featured, max 5, API order)
  const featuredProducts = useMemo(
    () => products.filter((p) => matchesLabel(p, 'featured')).slice(0, 5),
    [products]
  );

  // Section 3: Flash Sale (custom_label_0 = flash_sale)
  const flashSaleProducts = useMemo(
    () => products.filter((p) => matchesLabel(p, 'flash_sale')),
    [products]
  );

  // Section 4: Dynamic Categories from product_type
  const dynamicCategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const cat = p.product_type?.trim();
      if (!cat) continue;
      map.set(cat, (map.get(cat) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [products]);

  // Section 5: New Arrivals (custom_label_0 = new)
  const newArrivals = useMemo(
    () => products.filter((p) => matchesLabel(p, 'new')),
    [products]
  );

  // Section 6: Popular Products (custom_label_0 = popular)
  const popularProducts = useMemo(
    () => products.filter((p) => matchesLabel(p, 'popular')),
    [products]
  );

  return (
    <div className="pb-8 space-y-7">
      {/* 1. Hero Banner */}
      <HeroBannerSection />

      {loadingProducts && <LoadingState />}

      {!loadingProducts && productsError && (
        <ErrorState
          title="Could Not Load Products"
          message={productsError}
          onRetry={retryFetchProducts}
        />
      )}

      {!loadingProducts && !productsError && products.length === 0 && (
        <EmptyState
          title="No Products Available"
          description="The store catalog is currently empty. Please check back soon."
          ctaLabel="Refresh Catalog"
          onCta={retryFetchProducts}
        />
      )}

      {!loadingProducts && !productsError && products.length > 0 && (
        <>
          {/* 2. Featured Products */}
          {featuredProducts.length > 0 && (
            <section aria-labelledby="sec-featured" className="px-4">
              <div className="flex items-center justify-between mb-3">
                <h2
                  id="sec-featured"
                  className="text-base sm:text-lg font-bold tracking-tight text-neutral-900"
                >
                  Featured Products
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 inline-flex items-center gap-1"
                >
                  View All <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <ProductCarousel products={featuredProducts} variantStyle="featured" />
            </section>
          )}

          {/* 3. Flash Sale */}
          {flashSaleProducts.length > 0 && (
            <section aria-labelledby="sec-flash-sale" className="px-4">
              <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <h2
                    id="sec-flash-sale"
                    className="text-base sm:text-lg font-bold tracking-tight text-neutral-900"
                  >
                    Flash Sale
                  </h2>
                  <FlashSaleCountdown products={flashSaleProducts} />
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 inline-flex items-center gap-1"
                >
                  Shop Deals <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <ProductCarousel products={flashSaleProducts} />
            </section>
          )}

          {/* 4. Shop by Category */}
          {dynamicCategories.length > 0 && (
            <section aria-labelledby="sec-categories" className="px-4">
              <div className="flex items-center justify-between mb-3">
                <h2
                  id="sec-categories"
                  className="text-base sm:text-lg font-bold tracking-tight text-neutral-900"
                >
                  Shop by Category
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                {dynamicCategories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() =>
                      navigate(`/shop?category=${encodeURIComponent(cat.name)}`)
                    }
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-neutral-200/80 hover:border-neutral-400 text-left transition-all shadow-2xs"
                  >
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center shrink-0">
                      {getCategoryIcon(cat.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-neutral-900 truncate">
                        {cat.name}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        {cat.count} {cat.count === 1 ? 'item' : 'items'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 5. New Arrivals */}
          {newArrivals.length > 0 && (
            <section aria-labelledby="sec-new-arrivals" className="px-4">
              <div className="flex items-center justify-between mb-3">
                <h2
                  id="sec-new-arrivals"
                  className="text-base sm:text-lg font-bold tracking-tight text-neutral-900"
                >
                  New Arrivals
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 inline-flex items-center gap-1"
                >
                  See More <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <ProductCarousel products={newArrivals} />
            </section>
          )}

          {/* 6. Popular Products */}
          {popularProducts.length > 0 && (
            <section aria-labelledby="sec-popular" className="px-4">
              <div className="flex items-center justify-between mb-3">
                <h2
                  id="sec-popular"
                  className="text-base sm:text-lg font-bold tracking-tight text-neutral-900"
                >
                  Popular Products
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 inline-flex items-center gap-1"
                >
                  Browse All <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <ProductGrid products={popularProducts} />
            </section>
          )}

          {/* Fallback catalog preview if API products lack custom_label_0 tags */}
          {featuredProducts.length === 0 &&
            flashSaleProducts.length === 0 &&
            newArrivals.length === 0 &&
            popularProducts.length === 0 && (
              <section aria-labelledby="sec-catalog" className="px-4">
                <div className="flex items-center justify-between mb-3">
                  <h2
                    id="sec-catalog"
                    className="text-base sm:text-lg font-bold tracking-tight text-neutral-900"
                  >
                    Store Catalog
                  </h2>
                </div>
                <ProductGrid products={products} />
              </section>
            )}
        </>
      )}
    </div>
  );
};

/**
 * ============================================================================
 * 11. SHOP PAGE (SEARCH + CATEGORY CHIPS/BOTTOMSHEET + GLOBAL BOTTOMSHEET SORT)
 * ============================================================================
 */

const ShopPage: React.FC<{ initialCategory?: string }> = ({ initialCategory }) => {
  const {
    products,
    loadingProducts,
    productsError,
    retryFetchProducts,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory || 'All'
  );
  const [sortBy, setSortBy] = useState<string>('newest');
  const [activeSheet, setActiveSheet] = useState<'category' | 'sort' | null>(null);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const p of products) {
      if (p.product_type && p.product_type.trim()) {
        unique.add(p.product_type.trim());
      }
    }
    return ['All', ...Array.from(unique)];
  }, [products]);

  const categorySheetOptions: BottomSheetOption[] = useMemo(
    () =>
      categories.map((cat) => ({
        value: cat,
        label: cat,
        sublabel:
          cat === 'All'
            ? `All ${products.length} products`
            : `${
                products.filter((p) => p.product_type === cat).length
              } products`,
      })),
    [categories, products]
  );

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((p) => {
      const matchCategory =
        selectedCategory === 'All' || p.product_type === selectedCategory;
      if (!matchCategory) return false;

      if (!q) return true;
      const inTitle = p.title.toLowerCase().includes(q);
      const inBrand = p.brand.toLowerCase().includes(q);
      return inTitle || inBrand;
    });

    if (sortBy === 'newest') {
      return filtered; // Preserves original API order
    }

    const copy = [...filtered];
    if (sortBy === 'price_asc') {
      copy.sort(
        (a, b) =>
          getProductRepresentativePrice(a) - getProductRepresentativePrice(b)
      );
    } else if (sortBy === 'price_desc') {
      copy.sort(
        (a, b) =>
          getProductRepresentativePrice(b) - getProductRepresentativePrice(a)
      );
    } else if (sortBy === 'name_asc') {
      copy.sort((a, b) => a.title.localeCompare(b.title));
    }
    return copy;
  }, [products, searchQuery, selectedCategory, sortBy]);

  const currentSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || 'Newest';

  return (
    <div className="pb-8">
      {/* Filter & Sort Controls Bar */}
      <div className="bg-white border-b border-neutral-200/80 px-4 py-3 space-y-3">
        {/* Horizontal Scrollable Category Chips */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar"
          role="tablist"
          aria-label="Product categories"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                  active
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Category Select & Sort Select (Both powered by GlobalBottomSheet) */}
        <div className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setActiveSheet('category')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-medium text-neutral-800 transition-colors min-w-0"
          >
            <Layers className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
            <span className="truncate">Category: {selectedCategory}</span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('sort')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-medium text-neutral-800 transition-colors shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-500" />
            <span>Sort: {currentSortLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
          </button>
        </div>
      </div>

      {/* Results Area */}
      <div className="px-4 pt-4">
        {loadingProducts && <LoadingState />}

        {!loadingProducts && productsError && (
          <ErrorState
            title="Failed to Load Shop"
            message={productsError}
            onRetry={retryFetchProducts}
          />
        )}

        {!loadingProducts && !productsError && filteredAndSorted.length === 0 && (
          <EmptyState
            icon={<Search className="w-6 h-6" />}
            title="No Matching Products"
            description="Try adjusting your search keywords or selecting another category."
            ctaLabel="Reset Filters"
            onCta={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSortBy('newest');
            }}
          />
        )}

        {!loadingProducts && !productsError && filteredAndSorted.length > 0 && (
          <>
            <p className="text-xs text-neutral-500 mb-3">
              Showing {filteredAndSorted.length}{' '}
              {filteredAndSorted.length === 1 ? 'product' : 'products'}
            </p>
            <ProductGrid products={filteredAndSorted} />
          </>
        )}
      </div>

      {/* Global BottomSheet Instances */}
      <GlobalBottomSheet
        isOpen={activeSheet === 'category'}
        title="Select Category"
        subtitle="Filter catalog by product type"
        options={categorySheetOptions}
        selectedValue={selectedCategory}
        onSelect={(val) => setSelectedCategory(val)}
        onClose={() => setActiveSheet(null)}
      />

      <GlobalBottomSheet
        isOpen={activeSheet === 'sort'}
        title="Sort Products"
        subtitle="Choose how products are ordered"
        options={SORT_OPTIONS}
        selectedValue={sortBy}
        onSelect={(val) => setSortBy(val)}
        onClose={() => setActiveSheet(null)}
      />
    </div>
  );
};

/**
 * ============================================================================
 * 12. PRODUCT DETAIL PAGE (StandaloneLayout + Variant Gallery + API Variant Selection)
 * ============================================================================
 */

const ProductDetailPage: React.FC<{ itemGroupId: string }> = ({ itemGroupId }) => {
  const { navigate } = useAppRouter();
  const {
    products,
    loadingProducts,
    productsError,
    retryFetchProducts,
    isWishlisted,
    toggleWishlist,
    addToCart,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.item_group_id === itemGroupId) || null,
    [products, itemGroupId]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [variantSheetOpen, setVariantSheetOpen] = useState<boolean>(false);

  // Auto-select valid initial variant when product loads or changes
  useEffect(() => {
    if (!product || product.variants.length === 0) {
      setSelectedVariantId('');
      return;
    }
    const existing = product.variants.find((v) => v.id === selectedVariantId);
    if (existing) return;

    const firstPurchasable = product.variants.find((v) =>
      isVariantPurchasable(product, v)
    );
    setSelectedVariantId((firstPurchasable || product.variants[0]).id);
    setActiveImageIndex(0);
    setQuantity(1);
  }, [product, selectedVariantId]);

  const selectedVariant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find((v) => v.id === selectedVariantId) ||
      product.variants[0] ||
      null
    );
  }, [product, selectedVariantId]);

  // Reset gallery index whenever active variant changes
  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedVariant?.id]);

  // Build Variant-Based Image Gallery (main image_link + parsed comma-separated additional_image_link)
  const galleryImages = useMemo(() => {
    if (!selectedVariant) return [];
    const urls: string[] = [];
    if (isValidImageUrl(selectedVariant.image_link)) {
      urls.push(selectedVariant.image_link);
    }
    const extras = parseAdditionalImages(selectedVariant.additional_image_link);
    for (const url of extras) {
      if (!urls.includes(url)) {
        urls.push(url);
      }
    }
    return urls;
  }, [selectedVariant]);

  // Actual distinct colors and sizes from API variants (no virtual combinations)
  const distinctColors = useMemo(() => {
    if (!product) return [];
    const set = new Set<string>();
    for (const v of product.variants) {
      if (v.color && v.color.trim()) set.add(v.color.trim());
    }
    return Array.from(set);
  }, [product]);

  const distinctSizes = useMemo(() => {
    if (!product) return [];
    const set = new Set<string>();
    for (const v of product.variants) {
      if (v.size && v.size.trim()) set.add(v.size.trim());
    }
    return Array.from(set);
  }, [product]);

  const handleSelectColor = (color: string) => {
    if (!product) return;
    // Prefer an actual variant matching color + current size, otherwise any actual variant with this color
    const exactMatch = product.variants.find(
      (v) =>
        v.color === color &&
        v.size === (selectedVariant?.size ?? null) &&
        isVariantPurchasable(product, v)
    );
    const anyPurchasableColor = product.variants.find(
      (v) => v.color === color && isVariantPurchasable(product, v)
    );
    const fallbackColor = product.variants.find((v) => v.color === color);
    const chosen = exactMatch || anyPurchasableColor || fallbackColor;
    if (chosen) setSelectedVariantId(chosen.id);
  };

  const handleSelectSize = (size: string) => {
    if (!product) return;
    const exactMatch = product.variants.find(
      (v) =>
        v.size === size &&
        v.color === (selectedVariant?.color ?? null) &&
        isVariantPurchasable(product, v)
    );
    const anyPurchasableSize = product.variants.find(
      (v) => v.size === size && isVariantPurchasable(product, v)
    );
    const fallbackSize = product.variants.find((v) => v.size === size);
    const chosen = exactMatch || anyPurchasableSize || fallbackSize;
    if (chosen) setSelectedVariantId(chosen.id);
  };

  if (loadingProducts) {
    return (
      <StandaloneLayout>
        <LoadingState message="Loading product details..." />
      </StandaloneLayout>
    );
  }

  if (productsError) {
    return (
      <StandaloneLayout>
        <ErrorState
          title="Unable to Load Product"
          message={productsError}
          onRetry={retryFetchProducts}
        />
      </StandaloneLayout>
    );
  }

  if (!product) {
    return (
      <StandaloneLayout>
        <EmptyState
          title="Product Not Found"
          description="This product may no longer be available in the catalog."
          ctaLabel="Back to Shop"
          onCta={() => navigate('/shop')}
        />
      </StandaloneLayout>
    );
  }

  const purchasable = isVariantPurchasable(product, selectedVariant);
  const wishlisted = isWishlisted(product.item_group_id);
  const regularPrice = selectedVariant?.price ?? null;
  const salePrice =
    selectedVariant && hasActiveDiscount(selectedVariant)
      ? selectedVariant.sale_price
      : null;
  const effectivePrice = selectedVariant
    ? getVariantEffectivePrice(selectedVariant)
    : null;

  const variantSheetOptions: BottomSheetOption[] = product.variants.map((v) => {
    const vPurchasable = isVariantPurchasable(product, v);
    const vPrice = getVariantEffectivePrice(v);
    return {
      value: v.id,
      label: formatVariantLabel(v.color, v.size),
      sublabel: vPurchasable
        ? formatAmount(vPrice, product.currency)
        : 'Unavailable',
      disabled: !vPurchasable,
    };
  });

  const handleAddToCart = () => {
    if (!selectedVariant || !purchasable) return;
    addToCart(product, selectedVariant, quantity);
  };

  const handleBuyNow = () => {
    if (!selectedVariant || !purchasable) return;
    const added = addToCart(product, selectedVariant, quantity);
    if (added) {
      navigate('/checkout');
    }
  };

  const bottomActionBar = (
    <div className="flex items-center gap-3">
      <button
        type="button"
        disabled={!purchasable}
        onClick={handleAddToCart}
        className="flex-1 h-12 px-4 rounded-xl border border-neutral-900 bg-white text-neutral-900 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Add to Cart
      </button>
      <button
        type="button"
        disabled={!purchasable}
        onClick={handleBuyNow}
        className="flex-1 h-12 px-4 rounded-xl bg-neutral-900 text-white text-sm font-semibold hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Buy Now
      </button>
    </div>
  );

  return (
    <StandaloneLayout bottomAction={bottomActionBar}>
      <div className="pb-8 md:grid md:grid-cols-2 md:gap-8 md:p-6">
        {/* Variant-Based Image Gallery */}
        <div>
          <div className="relative aspect-square w-full bg-neutral-100 md:rounded-2xl overflow-hidden border-b md:border border-neutral-200/80">
            <ProductImage
              src={galleryImages[activeImageIndex] || selectedVariant?.image_link}
              alt={product.title}
              className="w-full h-full"
            />
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/90 backdrop-blur-xs border border-neutral-200 flex items-center justify-center text-neutral-800 hover:text-red-500 transition-colors shadow-xs"
            >
              <Heart
                className={`w-5 h-5 ${
                  wishlisted ? 'fill-red-500 text-red-500' : ''
                }`}
              />
            </button>
          </div>

          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2.5 px-4 md:px-0 mt-3 overflow-x-auto pb-1 no-scrollbar">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    idx === activeImageIndex
                      ? 'border-neutral-900 scale-[1.02]'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ProductImage
                    src={imgUrl}
                    alt={`${product.title} thumbnail ${idx + 1}`}
                    className="w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Variant Controls */}
        <div className="px-4 md:px-0 pt-4 md:pt-0 space-y-5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {product.brand}
              </span>
              {product.product_type && (
                <span className="text-xs text-neutral-400">
                  • {product.product_type}
                </span>
              )}
              <span
                className={`ml-auto px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                  purchasable
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-neutral-100 text-neutral-600 border border-neutral-200'
                }`}
              >
                {purchasable ? 'In Stock' : 'Unavailable'}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 mt-1.5 leading-snug">
              {product.title}
            </h1>

            {/* Dynamic Variant Price */}
            <div className="mt-3 flex items-baseline gap-2.5 flex-wrap">
              {salePrice !== null ? (
                <>
                  <span className="text-2xl font-bold text-neutral-900">
                    {formatAmount(salePrice, product.currency)}
                  </span>
                  {regularPrice !== null && (
                    <span className="text-sm text-neutral-400 line-through">
                      {formatAmount(regularPrice, product.currency)}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-2xl font-bold text-neutral-900">
                  {formatAmount(effectivePrice, product.currency)}
                </span>
              )}
            </div>
          </div>

          {/* Color Swatch / Buttons (from actual variants) */}
          {distinctColors.length > 0 && (
            <div>
              <span className="block text-xs font-semibold text-neutral-700 mb-2">
                Color:{' '}
                <span className="font-normal text-neutral-500">
                  {selectedVariant?.color || '-'}
                </span>
              </span>
              <div className="flex flex-wrap gap-2">
                {distinctColors.map((color) => {
                  const active = selectedVariant?.color === color;
                  const anyValid = product.variants.some(
                    (v) => v.color === color && isVariantPurchasable(product, v)
                  );
                  return (
                    <button
                      key={color}
                      type="button"
                      disabled={!anyValid}
                      onClick={() => handleSelectColor(color)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                        !anyValid
                          ? 'border-neutral-200 bg-neutral-50 text-neutral-300 cursor-not-allowed line-through'
                          : active
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400'
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Buttons (from actual variants, strictly checking real combinations) */}
          {distinctSizes.length > 0 && (
            <div>
              <span className="block text-xs font-semibold text-neutral-700 mb-2">
                Size:{' '}
                <span className="font-normal text-neutral-500">
                  {selectedVariant?.size || '-'}
                </span>
              </span>
              <div className="flex flex-wrap gap-2">
                {distinctSizes.map((size) => {
                  const active = selectedVariant?.size === size;
                  // Check if actual variant exists for current color + size or any valid size
                  const matchingCombo = product.variants.find(
                    (v) =>
                      v.size === size &&
                      (distinctColors.length === 0 ||
                        v.color === selectedVariant?.color) &&
                      isVariantPurchasable(product, v)
                  );
                  const anyValidSize = product.variants.some(
                    (v) => v.size === size && isVariantPurchasable(product, v)
                  );
                  const enabled = Boolean(matchingCombo || anyValidSize);

                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!enabled}
                      onClick={() => handleSelectSize(size)}
                      className={`min-w-[44px] px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                        !enabled
                          ? 'border-neutral-200 bg-neutral-50 text-neutral-300 cursor-not-allowed line-through'
                          : active
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* GlobalBottomSheet Variant Selector for quick list selection */}
          {product.variants.length > 1 && (
            <BottomSheetSelectTrigger
              label="Selected Option"
              placeholder="Choose variant"
              valueLabel={
                selectedVariant
                  ? formatVariantLabel(selectedVariant.color, selectedVariant.size)
                  : undefined
              }
              onClick={() => setVariantSheetOpen(true)}
            />
          )}

          {/* Quantity Selector */}
          <div>
            <span className="block text-xs font-semibold text-neutral-700 mb-2">
              Quantity
            </span>
            <div className="inline-flex items-center rounded-xl border border-neutral-200 bg-white">
              <button
                type="button"
                disabled={quantity <= 1 || !purchasable}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 flex items-center justify-center text-neutral-700 disabled:opacity-35"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold text-neutral-900">
                {quantity}
              </span>
              <button
                type="button"
                disabled={!purchasable}
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-10 h-10 flex items-center justify-center text-neutral-700 disabled:opacity-35"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div className="pt-3 border-t border-neutral-200/80">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                Description
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>

      <GlobalBottomSheet
        isOpen={variantSheetOpen}
        title="Select Variant"
        subtitle={product.title}
        options={variantSheetOptions}
        selectedValue={selectedVariant?.id || ''}
        onSelect={(val) => setSelectedVariantId(val)}
        onClose={() => setVariantSheetOpen(false)}
      />
    </StandaloneLayout>
  );
};

/**
 * ============================================================================
 * 13. CART PAGE (DETAILED CART + FREE SHIPPING + LOCALSTORAGE PERSISTENCE)
 * ============================================================================
 */

const CartPage: React.FC<{ hideCheckout?: boolean }> = ({ hideCheckout = false }) => {
  const { navigate } = useAppRouter();
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart } = useStore();

  if (cart.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart className="w-6 h-6" />}
        title="Your Cart is Empty"
        description="Browse our catalog and add items to your cart to get started."
        ctaLabel="Back to Shop"
        onCta={() => navigate('/shop')}
      />
    );
  }

  const displayCurrency = cart[0]?.currency || '';

  return (
    <div className="p-4 pb-8 space-y-5">
      {/* Detailed Cart Items */}
      <div className="space-y-3">
        {cart.map((item) => {
          const itemSubtotal = item.effectivePrice * item.quantity;
          return (
            <div
              key={cartItemKey(item)}
              className="rounded-2xl bg-white border border-neutral-200/80 p-3.5 flex gap-3.5 shadow-2xs"
            >
              <button
                type="button"
                onClick={() =>
                  navigate(`/product/${encodeURIComponent(item.productId)}`)
                }
                className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0"
              >
                <ProductImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full"
                />
              </button>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-neutral-400 truncate">
                      {item.brand}
                    </p>
                    <h2 className="text-sm font-semibold text-neutral-900 line-clamp-1">
                      {item.title}
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {formatVariantLabel(item.color, item.size)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(getCartItemIdentity(item))}
                    aria-label={`Remove ${item.title} from cart`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Price & Quantity Row */}
                <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-bold text-neutral-900">
                        {formatAmount(item.effectivePrice, item.currency)}
                      </span>
                      {item.salePrice !== null && (
                        <span className="text-[11px] text-neutral-400 line-through">
                          {formatAmount(item.regularPrice, item.currency)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      Subtotal: {formatAmount(itemSubtotal, item.currency)}
                    </p>
                  </div>

                  <div className="inline-flex items-center rounded-xl border border-neutral-200 bg-neutral-50">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        updateCartQuantity(getCartItemIdentity(item), item.quantity - 1)
                      }
                      aria-label="Decrease quantity"
                      className="w-8 h-8 flex items-center justify-center text-neutral-700 disabled:opacity-35"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold text-neutral-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(getCartItemIdentity(item), item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                      className="w-8 h-8 flex items-center justify-center text-neutral-700"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cart Summary Card */}
      <div className="rounded-2xl bg-white border border-neutral-200/80 p-4 space-y-3 shadow-2xs">
        <h3 className="text-sm font-bold text-neutral-900">Order Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-neutral-600">
            <span>Subtotal</span>
            <span className="font-medium text-neutral-900">
              {formatAmount(cartSubtotal, displayCurrency)}
            </span>
          </div>
          <div className="flex items-center justify-between text-neutral-600">
            <span>Shipping Cost</span>
            <span className="font-semibold text-emerald-700">FREE</span>
          </div>
          <div className="pt-2.5 border-t border-neutral-100 flex items-center justify-between">
            <span className="font-bold text-neutral-900">Total</span>
            <span className="text-base font-bold text-neutral-900">
              {formatAmount(cartSubtotal, displayCurrency)}
            </span>
          </div>
        </div>

        {!hideCheckout && (        <button
          type="button"
          onClick={() => navigate('/checkout')}
          className="w-full h-12 rounded-xl bg-neutral-900 text-white text-sm font-semibold hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 mt-2"
        >
          Checkout
          <ArrowRight className="w-4 h-4" />
        </button>)}
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 14. CHECKOUT PAGE (StandaloneLayout + Grouped Payment BottomSheet + WhatsApp)
 * ============================================================================
 */

const CheckoutPage: React.FC = () => {
  const { navigate } = useAppRouter();
  const {
    products,
    cart,
    cartSubtotal,
    checkoutInfo,
    setCheckoutInfo,
    setLastOrderSummary,
    clearCart,
    showToast,
  } = useStore();

  const [form, setForm] = useState<CustomerInfo>(checkoutInfo);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Grouped Payment Selection State
  const [selectedPaymentCategory, setSelectedPaymentCategory] = useState<string>('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [activeSheet, setActiveSheet] = useState<
    'payment_category' | 'payment_method' | null
  >(null);

  // Fallback modal if popup blocker blocks WhatsApp window
  const [blockedWhatsappOrder, setBlockedWhatsappOrder] =
    useState<OrderSummary | null>(null);

  const currentGroup = useMemo(
    () => PAYMENT_GROUPS.find((g) => g.id === selectedPaymentCategory) || null,
    [selectedPaymentCategory]
  );

  const currentMethod = useMemo(
    () =>
      currentGroup?.methods.find((m) => m.id === selectedPaymentMethod) || null,
    [currentGroup, selectedPaymentMethod]
  );

  const paymentCategoryOptions: BottomSheetOption[] = useMemo(
    () =>
      PAYMENT_GROUPS.map((g) => ({
        value: g.id,
        label: g.label,
        sublabel: `${g.methods.length} ${
          g.methods.length === 1 ? 'method' : 'methods'
        } available`,
      })),
    []
  );

  const paymentMethodOptions: BottomSheetOption[] = useMemo(() => {
    if (!currentGroup) return [];
    return currentGroup.methods.map((m) => ({
      value: m.id,
      label: m.label,
      sublabel: currentGroup.label,
    }));
  }, [currentGroup]);

  if (cart.length === 0 && !blockedWhatsappOrder) {
    return (
      <StandaloneLayout>
        <EmptyState
          icon={<ShoppingBag className="w-6 h-6" />}
          title="No Items to Checkout"
          description="Your cart is empty. Add products before proceeding to checkout."
          ctaLabel="Browse Shop"
          onCta={() => navigate('/shop')}
        />
      </StandaloneLayout>
    );
  }

  const displayCurrency = cart[0]?.currency || '';

  const updateField = (field: keyof CustomerInfo, value: string) => {
    const next = { ...form, [field]: value };
    setForm(next);
    setCheckoutInfo(next);
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const validateAndPlaceOrder = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Full Name is required';
    if (!form.whatsappNumber.trim())
      nextErrors.whatsappNumber = 'WhatsApp Number is required';
    if (!form.shippingAddress.trim())
      nextErrors.shippingAddress = 'Shipping Address is required';
    if (!form.city.trim()) nextErrors.city = 'City is required';
    if (!form.postalCode.trim())
      nextErrors.postalCode = 'Postal Code is required';
    if (!currentGroup)
      nextErrors.paymentCategory = 'Please select a payment category';
    if (!currentMethod)
      nextErrors.paymentMethod = 'Please select a payment method';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast('Please complete all required fields');
      return;
    }

    // Validate Cart & Variant Availability against live products if loaded
    if (products.length > 0) {
      for (const item of cart) {
        const prod = products.find((p) => p.item_group_id === item.productId);
        const variant = prod?.variants.find((v) => v.id === item.variantId);
        if (!prod || !variant || !isVariantPurchasable(prod, variant)) {
          showToast(`"${item.title}" is no longer available`);
          return;
        }
      }
    }

    const orderId = `TRX-${Date.now().toString().slice(-6)}`;
    const lines: string[] = [
      `*NEW ORDER — ${STORE_CONFIG.storeName}*`,
      `Order Ref: ${orderId}`,
      '',
      '*Customer Details:*',
      `Name: ${form.fullName.trim()}`,
      `WhatsApp: ${form.whatsappNumber.trim()}`,
      `Address: ${form.shippingAddress.trim()}`,
      `City: ${form.city.trim()}`,
      `Postal Code: ${form.postalCode.trim()}`,
    ];

    if (form.orderNotes.trim()) {
      lines.push(`Notes: ${form.orderNotes.trim()}`);
    }

    lines.push('', '*Order Items:*');
    cart.forEach((item, index) => {
      const sub = item.effectivePrice * item.quantity;
      lines.push(
        `${index + 1}. ${item.title}`,
        `   Variant: ${formatVariantLabel(item.color, item.size)}`,
        `   Qty: ${item.quantity} × ${formatAmount(
          item.effectivePrice,
          item.currency
        )} = ${formatAmount(sub, item.currency)}`
      );
    });

    lines.push(
      '',
      `*Payment Method:* ${currentGroup!.label} — ${currentMethod!.label}`,
      `*Subtotal:* ${formatAmount(cartSubtotal, displayCurrency)}`,
      `*Shipping Cost:* FREE`,
      `*Order Total:* ${formatAmount(cartSubtotal, displayCurrency)}`
    );

    const whatsappMessage = lines.join('\n');
    const whatsappUrl = `https://wa.me/${
      STORE_CONFIG.whatsappNumber
    }?text=${encodeURIComponent(whatsappMessage)}`;

    const summary: OrderSummary = {
      orderId,
      createdAt: new Date().toISOString(),
      customer: {
        fullName: form.fullName.trim(),
        whatsappNumber: form.whatsappNumber.trim(),
        shippingAddress: form.shippingAddress.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
        orderNotes: form.orderNotes.trim(),
      },
      payment: {
        categoryId: currentGroup!.id,
        categoryLabel: currentGroup!.label,
        methodId: currentMethod!.id,
        methodLabel: currentMethod!.label,
      },
      items: [...cart],
      subtotal: cartSubtotal,
      shippingCost: 'FREE',
      total: cartSubtotal,
      currency: displayCurrency,
      whatsappUrl,
      whatsappMessage,
    };

    setLastOrderSummary(summary);
    clearCart();

    const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (!popup) {
      // Browser blocked automatic popup: offer manual WhatsApp open or copy message before going to OrderSuccess
      setBlockedWhatsappOrder(summary);
      return;
    }

    navigate('/order-success');
  };

  return (
    <StandaloneLayout
      bottomAction={
        <button
          type="button"
          onClick={validateAndPlaceOrder}
          className="w-full h-12 rounded-xl bg-neutral-900 text-white text-sm font-semibold hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          Place Order via WhatsApp
        </button>
      }
    >
      <div className="p-4 pb-8 space-y-5">
        {/* Customer Information Form */}
        <section className="rounded-2xl bg-white border border-neutral-200/80 p-4 space-y-3.5 shadow-2xs">
          <h2 className="text-sm font-bold text-neutral-900">
            Customer Information
          </h2>

          <div>
            <label
              htmlFor="checkout-fullname"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              id="checkout-fullname"
              type="text"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="Enter your full name"
              className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 focus:border-neutral-900 text-sm outline-none"
            />
            {errors.fullName && (
              <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-whatsapp"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              WhatsApp Number <span className="text-red-500">*</span>
            </label>
            <input
              id="checkout-whatsapp"
              type="tel"
              value={form.whatsappNumber}
              onChange={(e) => updateField('whatsappNumber', e.target.value)}
              placeholder="e.g. +60123456789"
              className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 focus:border-neutral-900 text-sm outline-none"
            />
            {errors.whatsappNumber && (
              <p className="text-xs text-red-600 mt-1">
                {errors.whatsappNumber}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-address"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Shipping Address <span className="text-red-500">*</span>
            </label>
            <textarea
              id="checkout-address"
              rows={2}
              value={form.shippingAddress}
              onChange={(e) => updateField('shippingAddress', e.target.value)}
              placeholder="Street address, unit, building"
              className="w-full p-3.5 rounded-xl border border-neutral-200 focus:border-neutral-900 text-sm outline-none resize-none"
            />
            {errors.shippingAddress && (
              <p className="text-xs text-red-600 mt-1">
                {errors.shippingAddress}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="checkout-city"
                className="block text-xs font-medium text-neutral-700 mb-1"
              >
                City <span className="text-red-500">*</span>
              </label>
              <input
                id="checkout-city"
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="City"
                className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 focus:border-neutral-900 text-sm outline-none"
              />
              {errors.city && (
                <p className="text-xs text-red-600 mt-1">{errors.city}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-postal"
                className="block text-xs font-medium text-neutral-700 mb-1"
              >
                Postal Code <span className="text-red-500">*</span>
              </label>
              <input
                id="checkout-postal"
                type="text"
                value={form.postalCode}
                onChange={(e) => updateField('postalCode', e.target.value)}
                placeholder="Postal code"
                className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 focus:border-neutral-900 text-sm outline-none"
              />
              {errors.postalCode && (
                <p className="text-xs text-red-600 mt-1">{errors.postalCode}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-notes"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Order Notes <span className="text-neutral-400">(Optional)</span>
            </label>
            <input
              id="checkout-notes"
              type="text"
              value={form.orderNotes}
              onChange={(e) => updateField('orderNotes', e.target.value)}
              placeholder="Delivery notes or instructions"
              className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 focus:border-neutral-900 text-sm outline-none"
            />
          </div>
        </section>

        {/* Payment Method Selection (Grouped Selection via GlobalBottomSheet) */}
        <section className="rounded-2xl bg-white border border-neutral-200/80 p-4 space-y-3.5 shadow-2xs">
          <div>
            <h2 className="text-sm font-bold text-neutral-900">
              Payment Method
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Manual payment confirmation will be completed via WhatsApp.
            </p>
          </div>

          <BottomSheetSelectTrigger
            id="payment-category-trigger"
            label="Payment Category *"
            placeholder="Select payment category"
            valueLabel={currentGroup?.label}
            error={errors.paymentCategory}
            onClick={() => setActiveSheet('payment_category')}
          />

          <BottomSheetSelectTrigger
            id="payment-method-trigger"
            label="Payment Method *"
            placeholder={
              currentGroup
                ? 'Select payment method'
                : 'Select payment category first'
            }
            valueLabel={currentMethod?.label}
            disabled={!currentGroup}
            error={errors.paymentMethod}
            onClick={() => setActiveSheet('payment_method')}
          />

          {currentGroup && currentMethod && (
            <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/70 flex items-center justify-between text-xs">
              <span className="text-neutral-500">Selected Payment:</span>
              <span className="font-semibold text-neutral-900">
                {currentGroup.label} — {currentMethod.label}
              </span>
            </div>
          )}
        </section>

        {/* Order Review */}
        <section className="rounded-2xl bg-white border border-neutral-200/80 p-4 space-y-3 shadow-2xs">
          <h2 className="text-sm font-bold text-neutral-900">Order Review</h2>
          <div className="divide-y divide-neutral-100">
            {cart.map((item) => (
              <div
                key={cartItemKey(item)}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-neutral-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-neutral-500">
                    {formatVariantLabel(item.color, item.size)} × {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-neutral-900 shrink-0">
                  {formatAmount(
                    item.effectivePrice * item.quantity,
                    item.currency
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-neutral-100 space-y-1.5 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>{formatAmount(cartSubtotal, displayCurrency)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Shipping Cost</span>
              <span className="font-semibold text-emerald-700">FREE</span>
            </div>
            <div className="flex justify-between font-bold text-neutral-900 pt-1">
              <span>Total</span>
              <span>{formatAmount(cartSubtotal, displayCurrency)}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Global BottomSheet for Payment Category & Payment Method */}
      <GlobalBottomSheet
        isOpen={activeSheet === 'payment_category'}
        title="Select Payment Category"
        subtitle="Choose how you would like to pay"
        options={paymentCategoryOptions}
        selectedValue={selectedPaymentCategory}
        onSelect={(catId) => {
          setSelectedPaymentCategory(catId);
          const group = PAYMENT_GROUPS.find((g) => g.id === catId);
          // Auto-select if group has a single method (e.g. Cash -> Tunai, QR -> DuitNow QR)
          if (group && group.methods.length === 1) {
            setSelectedPaymentMethod(group.methods[0].id);
          } else {
            setSelectedPaymentMethod('');
          }
          setErrors((prev) => {
            const copy = { ...prev };
            delete copy.paymentCategory;
            delete copy.paymentMethod;
            return copy;
          });
        }}
        onClose={() => setActiveSheet(null)}
      />

      <GlobalBottomSheet
        isOpen={activeSheet === 'payment_method'}
        title="Select Payment Method"
        subtitle={currentGroup?.label}
        options={paymentMethodOptions}
        selectedValue={selectedPaymentMethod}
        onSelect={(methodId) => {
          setSelectedPaymentMethod(methodId);
          setErrors((prev) => {
            const copy = { ...prev };
            delete copy.paymentMethod;
            return copy;
          });
        }}
        onClose={() => setActiveSheet(null)}
      />

      {/* Popup Blocked Fallback Sheet */}
      {blockedWhatsappOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-neutral-900">
              Continue to WhatsApp
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Your browser prevented opening WhatsApp automatically. Use the
              button below to open WhatsApp manually or copy your prepared order
              summary.
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={blockedWhatsappOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => navigate('/order-success')}
                className="w-full h-11 rounded-xl bg-neutral-900 text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Open WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    blockedWhatsappOrder.whatsappMessage
                  );
                  showToast('Order message copied');
                  navigate('/order-success');
                }}
                className="w-full h-11 rounded-xl border border-neutral-200 text-neutral-800 text-sm font-medium flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy Order Message & Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </StandaloneLayout>
  );
};

/**
 * ============================================================================
 * 15. ORDER SUCCESS PAGE (StandaloneLayout + Real Prepared Order Summary)
 * ============================================================================
 */

const OrderSuccessPage: React.FC = () => {
  const { navigate } = useAppRouter();
  const { lastOrderSummary, showToast } = useStore();

  if (!lastOrderSummary) {
    return (
      <StandaloneLayout>
        <EmptyState
          title="No Recent Order Summary"
          description="Complete checkout to prepare your WhatsApp order summary."
          ctaLabel="Back to Home"
          onCta={() => navigate('/')}
        />
      </StandaloneLayout>
    );
  }

  return (
    <StandaloneLayout>
      <div className="p-4 pb-8 space-y-5">
        {/* Visual Indicator & Clear Confirmation Status */}
        <div className="rounded-2xl bg-white border border-neutral-200/80 p-5 text-center space-y-2.5 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 text-[11px] font-mono">
            {lastOrderSummary.orderId}
          </span>
          <h2 className="text-lg font-bold text-neutral-900">
            Pesanan Telah Disiapkan
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed max-w-md mx-auto">
            Pesanan telah disiapkan. Silakan lanjutkan konfirmasi melalui
            WhatsApp untuk menyelesaikan proses pemesanan dan pembayaran.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <a
              href={lastOrderSummary.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-neutral-900 text-white text-xs sm:text-sm font-semibold hover:bg-neutral-800 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Open WhatsApp Confirmation
            </a>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(
                  lastOrderSummary.whatsappMessage
                );
                showToast('Order summary copied');
              }}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-neutral-200 text-neutral-800 text-xs sm:text-sm font-medium hover:bg-neutral-50 transition-colors"
            >
              <Copy className="w-4 h-4" />
              Copy Order Message
            </button>
          </div>
        </div>

        {/* Ordered Items Summary */}
        <div className="rounded-2xl bg-white border border-neutral-200/80 p-4 space-y-3 shadow-2xs">
          <h3 className="text-sm font-bold text-neutral-900">
            Ringkasan Produk
          </h3>
          <div className="divide-y divide-neutral-100">
            {lastOrderSummary.items.map((item) => (
              <div
                key={cartItemKey(item)}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-neutral-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-neutral-500">
                    {formatVariantLabel(item.color, item.size)} • Qty:{' '}
                    {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-neutral-900 shrink-0">
                  {formatAmount(
                    item.effectivePrice * item.quantity,
                    item.currency
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-neutral-100 space-y-1.5 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>
                {formatAmount(
                  lastOrderSummary.subtotal,
                  lastOrderSummary.currency
                )}
              </span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span className="font-semibold text-emerald-700">
                Free Shipping
              </span>
            </div>
            <div className="flex justify-between font-bold text-neutral-900 pt-1">
              <span>Total</span>
              <span>
                {formatAmount(
                  lastOrderSummary.total,
                  lastOrderSummary.currency
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Payment & Customer Details */}
        <div className="rounded-2xl bg-white border border-neutral-200/80 p-4 space-y-3 text-xs shadow-2xs">
          <h3 className="text-sm font-bold text-neutral-900">
            Customer & Payment Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-neutral-700">
            <div>
              <span className="text-neutral-400 block">Payment Method</span>
              <span className="font-semibold text-neutral-900">
                {lastOrderSummary.payment.categoryLabel} —{' '}
                {lastOrderSummary.payment.methodLabel}
              </span>
            </div>
            <div>
              <span className="text-neutral-400 block">Recipient</span>
              <span className="font-semibold text-neutral-900">
                {lastOrderSummary.customer.fullName} (
                {lastOrderSummary.customer.whatsappNumber})
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-neutral-400 block">Shipping Address</span>
              <span className="font-medium text-neutral-900">
                {lastOrderSummary.customer.shippingAddress},{' '}
                {lastOrderSummary.customer.city}{' '}
                {lastOrderSummary.customer.postalCode}
              </span>
            </div>
            {lastOrderSummary.customer.orderNotes && (
              <div className="sm:col-span-2">
                <span className="text-neutral-400 block">Order Notes</span>
                <span className="text-neutral-800">
                  {lastOrderSummary.customer.orderNotes}
                </span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full h-12 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm font-semibold hover:bg-neutral-100 transition-colors"
        >
          Back to Home
        </button>
      </div>
    </StandaloneLayout>
  );
};

/**
 * ============================================================================
 * 16. NOTIFICATION PAGE (LOCAL ACTIVITY + STORE ANNOUNCEMENTS + PERSISTENCE)
 * ============================================================================
 */

const NotificationPage: React.FC = () => {
  const { navigate } = useAppRouter();
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useStore();

  const [selectedNotification, setSelectedNotification] =
    useState<AppNotification | null>(null);

  if (notifications.length === 0) {
    return (
      <EmptyState
        icon={<Bell className="w-6 h-6" />}
        title="No Notifications Yet"
        description="Your cart updates, wishlist actions, and store announcements will appear here."
        ctaLabel="Explore Shop"
        onCta={() => navigate('/shop')}
      />
    );
  }

  return (
    <div className="p-4 pb-8 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-neutral-500">
          {unreadCount} unread{' '}
          {unreadCount === 1 ? 'notification' : 'notifications'}
        </span>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="text-xs font-semibold text-neutral-900 hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {notifications.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              markNotificationRead(item.id);
              setSelectedNotification(item);
            }}
            className={`w-full text-left rounded-2xl border p-3.5 transition-colors flex items-start gap-3 ${
              item.read
                ? 'bg-white border-neutral-200/70'
                : 'bg-neutral-900/[0.03] border-neutral-300'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                item.type === 'announcement'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-700'
              }`}
            >
              {item.type === 'announcement' ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-neutral-900 truncate">
                  {item.title}
                </span>
                <span className="text-[11px] text-neutral-400 shrink-0">
                  {item.date}
                </span>
              </div>
              <p className="text-xs text-neutral-600 line-clamp-2 mt-0.5">
                {item.description}
              </p>
            </div>

            {!item.read && (
              <span
                className="w-2 h-2 rounded-full bg-neutral-900 shrink-0 mt-2"
                aria-label="Unread"
              />
            )}
          </button>
        ))}
      </div>

      {/* Notification Detail Modal */}
      {selectedNotification && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-neutral-950/50 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedNotification(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 space-y-3.5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                  {selectedNotification.type === 'announcement'
                    ? 'Store Announcement'
                    : 'Activity'}
                </span>
                <h3 className="text-base font-bold text-neutral-900 mt-0.5">
                  {selectedNotification.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                aria-label="Close notification detail"
                className="w-8 h-8 rounded-full hover:bg-neutral-100 flex items-center justify-center text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-neutral-600 leading-relaxed">
              {selectedNotification.description}
            </p>

            <div className="pt-2 flex items-center justify-end gap-2">
              {selectedNotification.destination && (
                <button
                  type="button"
                  onClick={() => {
                    const dest = selectedNotification.destination!;
                    setSelectedNotification(null);
                    navigate(dest);
                  }}
                  className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold"
                >
                  Open Link
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                className="px-4 py-2 rounded-xl border border-neutral-200 text-neutral-700 text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * ============================================================================
 * 17. PROFILE PAGE (GUEST PROFILE + WISHLIST ACCESS + STORE CONFIG)
 * ============================================================================
 */

const ProfilePage: React.FC = () => {
  const { navigate } = useAppRouter();
  const { products, wishlistIds, toggleWishlist } = useStore();
  const [showWishlistSection, setShowWishlistSection] = useState<boolean>(true);

  const wishlistedProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.item_group_id)),
    [products, wishlistIds]
  );

  return (
    <div className="p-4 pb-8 space-y-5">
      {/* Guest Profile Banner */}
      <div className="rounded-2xl bg-white border border-neutral-200/80 p-4 flex items-center gap-3.5 shadow-2xs">
        <div className="w-12 h-12 rounded-2xl bg-neutral-900 text-white flex items-center justify-center shrink-0">
          <User className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-neutral-900">Guest Shopper</h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Cart, Wishlist, and Notifications are saved locally on this device.
          </p>
        </div>
      </div>

      {/* Wishlist Section */}
      <section className="rounded-2xl bg-white border border-neutral-200/80 p-4 space-y-3.5 shadow-2xs">
        <button
          type="button"
          onClick={() => setShowWishlistSection((s) => !s)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <Heart className="w-4 h-4 fill-red-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-900">My Wishlist</h3>
              <p className="text-xs text-neutral-500">
                {wishlistIds.length} saved{' '}
                {wishlistIds.length === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-neutral-500 transition-transform ${
              showWishlistSection ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showWishlistSection && (
          <div className="pt-2 border-t border-neutral-100">
            {wishlistedProducts.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-neutral-500">
                  No saved items in your Wishlist yet.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold"
                >
                  Explore Products
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {wishlistedProducts.map((product) => {
                  const rep = getRepresentativeVariant(product);
                  const price = rep ? getVariantEffectivePrice(rep) : null;
                  return (
                    <div
                      key={product.item_group_id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-neutral-100 hover:bg-neutral-50"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/product/${encodeURIComponent(
                              product.item_group_id
                            )}`
                          )
                        }
                        className="flex items-center gap-3 min-w-0 flex-1 text-left"
                      >
                        <ProductImage
                          src={rep?.image_link}
                          alt={product.title}
                          className="w-12 h-12 rounded-lg shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-neutral-900 truncate">
                            {product.title}
                          </p>
                          <p className="text-xs font-bold text-neutral-700 mt-0.5">
                            {formatAmount(price, product.currency)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        aria-label="Remove from wishlist"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-red-600 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Store Contact & Service Information (from STORE_CONFIG) */}
      <section className="rounded-2xl bg-white border border-neutral-200/80 p-4 space-y-3 shadow-2xs">
        <h3 className="text-sm font-bold text-neutral-900">
          Store & Service Information
        </h3>

        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between py-2 border-b border-neutral-100">
            <span className="text-neutral-500">Store Name</span>
            <span className="font-semibold text-neutral-900">
              {STORE_CONFIG.storeName}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-neutral-100">
            <span className="text-neutral-500">Store WhatsApp</span>
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-neutral-900 hover:underline"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />+
              {STORE_CONFIG.whatsappNumber}
            </a>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-neutral-100">
            <span className="text-neutral-500">Shipping Policy</span>
            <span className="font-semibold text-emerald-700">
              {STORE_CONFIG.shippingPolicy}
            </span>
          </div>

          <div className="py-1.5">
            <span className="text-neutral-500 block mb-0.5">Service Hours</span>
            <span className="text-neutral-800">{STORE_CONFIG.serviceHours}</span>
          </div>

          <div className="py-1.5">
            <span className="text-neutral-500 block mb-0.5">Store Info</span>
            <span className="text-neutral-800">{STORE_CONFIG.storeLocation}</span>
          </div>

          <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-neutral-400">
            <span className="inline-flex items-center gap-1">
              <Info className="w-3.5 h-3.5" /> App Version
            </span>
            <span>{STORE_CONFIG.appVersion}</span>
          </div>
        </div>
      </section>
    </div>
  );
};

/**
 * ============================================================================
 * 18. ROOT APP & ROUTE SWITCHER
 * ============================================================================
 */

const CartRightSheet: React.FC = () => {
  const { activeOverlay, closeOverlay } = useOverlay();
  const { navigate } = useAppRouter();
  const { cart, cartSubtotal } = useStore();
  const panelRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isOpen = activeOverlay === 'right-sheet';

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const scrollY = window.scrollY;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeOverlay();
        return;
      }
      if (event.key === 'Tab' && panelRef.current) {
        const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ));
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.scrollTo({ top: scrollY, behavior: 'auto' });
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, closeOverlay]);

  if (!isOpen) return null;
  const currency = cart[0]?.currency || 'MYR';
  return createPortal(
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: designSystem.overlay.zIndex.backdrop }}>
      <button type="button" aria-label="Close cart panel" onClick={closeOverlay} className="absolute inset-0 bg-neutral-950/50 backdrop-blur-[2px] pointer-events-auto" />
      <aside ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="right-sheet-cart-title" className="absolute top-0 right-0 h-full w-full md:w-[400px] max-w-full bg-white text-neutral-900 shadow-2xl flex flex-col overflow-hidden pointer-events-auto" style={{ height: '100%', width: `min(100%, ${designSystem.rightSheet.width.desktop})`, zIndex: designSystem.overlay.zIndex.panel }}>
        <header className="shrink-0 h-14 px-4 border-b border-neutral-200 flex items-center justify-between">
          <h2 id="right-sheet-cart-title" className="text-base font-semibold">Your Cart <span className="text-xs font-normal text-neutral-500">({cart.reduce((sum, item) => sum + item.quantity, 0)})</span></h2>
          <button ref={closeButtonRef} type="button" onClick={closeOverlay} aria-label="Close cart" className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-neutral-100"><X className="w-5 h-5" /></button>
        </header>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          <CartPage hideCheckout />
        </div>
        <footer className="shrink-0 border-t border-neutral-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between text-sm"><span className="text-neutral-500">Subtotal</span><strong>{formatAmount(cartSubtotal, currency)}</strong></div>
          <button type="button" disabled={cart.length === 0} onClick={() => { closeOverlay(); navigate('/checkout'); }} className="w-full h-12 rounded-xl bg-neutral-900 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
            Checkout <ArrowRight className="w-4 h-4" />
          </button>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

const AppRoutes: React.FC = () => {
  const { route, navigate, currentPath } = useAppRouter();
  const { activeOverlay, closeOverlay } = useOverlay();
  useEffect(() => { if (activeOverlay) closeOverlay(); }, [currentPath]);
  const { toastMessage } = useStore();
  const routeConfig = getRouteDefinition(route.name);

  const renderPage = (): React.ReactNode => {
    switch (route.name) {
      case 'home': return <HomePage />;
      case 'shop': return <ShopPage initialCategory={route.category} />;
      case 'profile': return <ProfilePage />;
      case 'cart': return <CartPage />;
      case 'notification': return <NotificationPage />;
      case 'product': return <ProductDetailPage itemGroupId={route.id} />;
      case 'checkout': return <CheckoutPage />;
      case 'order-success': return <OrderSuccessPage />;
      case 'not-found':
      default:
        return <EmptyState title="Page Not Found" description="The page you requested does not exist." ctaLabel="Return Home" onCta={() => navigate('/')} />;
    }
  };

  const page = renderPage();
  const view = routeConfig.layout === 'main'
    ? <MainLayout>{page}</MainLayout>
    : <StandaloneLayout>{page}</StandaloneLayout>;

  return (
    <div className="h-full w-full overflow-hidden bg-neutral-100 flex justify-center">
      <div className="h-full w-full flex flex-col overflow-hidden relative" style={{ maxWidth: designSystem.viewport.maxWidth, fontFamily: [designSystem.theme.typography.fontFamily, ...designSystem.theme.typography.fallback].join(', '), color: designSystem.theme.color.foreground, backgroundColor: designSystem.theme.color.background }}>
        {view}
        {toastMessage && <div role="status" aria-live="polite" className="pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-neutral-900/95 text-white text-xs font-medium shadow-lg">{toastMessage}</div>}
      </div>
      <CartRightSheet />
    </div>
  );
};

export default function App() {
  return (
    <RouterProvider>
      <StoreProvider>
        <OverlayProvider>
          <AppRoutes />
        </OverlayProvider>
      </StoreProvider>
    </RouterProvider>
  );
}
