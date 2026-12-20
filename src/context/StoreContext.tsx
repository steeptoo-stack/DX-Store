import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  StoreSettings,
  Product,
  Category,
  Order,
  Customer,
  CartItem,
  OrderStatus,
  PaymentStatus,
  PaymentMethod,
} from '../types';
import {
  initialStoreSettings,
  initialCategories,
  initialProducts,
  initialOrders,
  initialCustomers,
} from '../data/initialData';
import {
  supabase,
  isSupabaseConfigured,
  SUPABASE_STORAGE_BUCKET,
  SUPABASE_PAYMENT_BUCKET,
  initialRecoverySnapshot,
  getPasswordResetRedirectUrl,
  clearRecoveryParamsFromUrl,
  didSeeEarlyPasswordRecovery,
  getEarlyRecoveryEmail,
  resetEarlyPasswordRecoveryFlag,
  verifyRecoveryTokenHashOnce,
} from '../lib/supabase';

export type RecoveryStatus = 'idle' | 'verifying' | 'ready' | 'invalid' | 'success';

interface AdminUser {
  email: string;
  role: string;
  id?: string;
}

interface StoreContextType {
  settings: StoreSettings;
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: Customer[];
  cart: CartItem[];
  wishlistIds: string[];
  isLoadingStorefront: boolean;
  isAdminAuthenticated: boolean;
  isPasswordRecovery: boolean;
  recoveryStatus: RecoveryStatus;
  recoveryError: string | null;
  recoveryEmail: string | null;
  adminUser: AdminUser | null;
  adminToken: string | null;
  activeView: string;
  selectedCategory: string;
  selectedProductId: string | null;
  globalSearchQuery: string;
  trackingOrderId: string | null;
  notification: { message: string; type: 'success' | 'error' | 'info' } | null;

  // Navigation & UI
  setActiveView: (view: string) => void;
  openResetPasswordPage: () => void;
  setSelectedCategory: (category: string) => void;
  setSelectedProductId: (id: string | null) => void;
  openProductDetail: (product: Product) => void;
  setGlobalSearchQuery: (q: string) => void;
  setTrackingOrderId: (id: string | null) => void;
  showNotification: (message: string, type?: 'success' | 'error' | 'info') => void;

  // Wishlist Actions
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Cart Actions
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartSubtotal: number;
  cartCount: number;

  // Checkout & Order Actions
  uploadPaymentScreenshot: (file: File) => Promise<{ url: string }>;
  getPaymentScreenshotUrl: (storedPath?: string) => Promise<string | null>;
  placeOrder: (orderData: {
    customerName: string;
    phone: string;
    email: string;
    address: string;
    district: string;
    thana: string;
    notes?: string;
    paymentMethod: PaymentMethod;
    paymentPhoneNumber?: string;
    transactionId?: string;
    paymentScreenshotUrl?: string;
  }) => Promise<Order>;
  trackOrderByQuery: (query: string) => Promise<Order | null>;

  // Admin Actions
  loginAdmin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  requestAdminPasswordReset: (
    email: string
  ) => Promise<{ success: boolean; error?: string; message?: string }>;
  completePasswordRecovery: (
    newPassword: string,
    confirmNewPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  cancelPasswordRecovery: () => Promise<void>;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string,
    confirmNewPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  uploadProductImage: (file: File) => Promise<{ url: string }>;
  uploadCategoryImage: (file: File) => Promise<{ url: string }>;
  updateSettings: (newSettings: Partial<StoreSettings>) => Promise<void>;

  // Products
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  duplicateProduct: (id: string) => Promise<void>;

  // Categories
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, category: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  // Orders
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<void>;
  updatePaymentStatus: (orderId: string, status: PaymentStatus, note?: string) => Promise<void>;

  // Factory Reset
  resetToDefaults: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'dx_security_store_state_v1';
const WISHLIST_STORAGE_KEY = 'dx_store_wishlist_v1';
const TOKEN_KEY = 'dx_admin_token';

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const isMissingColumnError = (error: any): boolean => {
  const code = String(error?.code || '');
  const msg = String(error?.message || '').toLowerCase();
  return (
    code === 'PGRST204' ||
    code === '42703' ||
    msg.includes('could not find the') ||
    msg.includes('column') && msg.includes('does not exist')
  );
};

const mergeStoreSettings = (remote?: Partial<StoreSettings> | null): StoreSettings => {
  if (!remote || typeof remote !== 'object') return initialStoreSettings;
  const mergedPayment = { ...initialStoreSettings.payment, ...(remote.payment || {}) };
  // Upgrade untouched legacy placeholder to configured default Nagad number only if absent/legacy
  if (!mergedPayment.nagadNumber) {
    mergedPayment.nagadNumber = initialStoreSettings.payment.nagadNumber;
  }
  if (!mergedPayment.rocketNumber) {
    mergedPayment.rocketNumber = initialStoreSettings.payment.rocketNumber;
  }
  if (!mergedPayment.upayNumber) {
    mergedPayment.upayNumber = initialStoreSettings.payment.upayNumber;
  }
  return {
    store: { ...initialStoreSettings.store, ...(remote.store || {}) },
    contact: { ...initialStoreSettings.contact, ...(remote.contact || {}) },
    payment: mergedPayment,
    delivery: { ...initialStoreSettings.delivery, ...(remote.delivery || {}) },
    homepage: { ...initialStoreSettings.homepage, ...(remote.homepage || {}) },
    website: { ...initialStoreSettings.website, ...(remote.website || {}) },
    social: { ...initialStoreSettings.social, ...(remote.social || {}) },
    about: {
      ...initialStoreSettings.about,
      ...(remote.about || {}),
      whyChooseUs: Array.isArray(remote.about?.whyChooseUs)
        ? remote.about.whyChooseUs
        : initialStoreSettings.about.whyChooseUs,
    },
    policies: { ...initialStoreSettings.policies, ...(remote.policies || {}) },
  };
};

const mapRowToCategory = (row: any): Category => ({
  id: String(row.id),
  name: row.name || '',
  slug: row.slug || slugify(row.name || ''),
  description: row.description || '',
  image: row.image || '',
  isEnabled: row.is_enabled ?? true,
});

const mapCategoryToRow = (cat: Category) => ({
  id: cat.id,
  name: cat.name,
  slug: cat.slug,
  description: cat.description || '',
  image: cat.image || '',
  is_enabled: cat.isEnabled ?? true,
});

const mapRowToProduct = (row: any): Product => ({
  id: String(row.id),
  name: row.name || '',
  slug: row.slug || '',
  category: row.category || '',
  brand: row.brand || undefined,
  price: Number(row.price) || 0,
  discountPrice:
    row.discount_price !== null && row.discount_price !== undefined
      ? Number(row.discount_price)
      : null,
  stock: Number(row.stock) || 0,
  sku: row.sku || '',
  images: Array.isArray(row.images) ? row.images : [],
  mainImage: row.main_image || (Array.isArray(row.images) && row.images[0]) || '',
  status: row.status || 'active',
  isFeatured: Boolean(row.is_featured),
  isNewArrival: Boolean(row.is_new_arrival),
  isVisible: row.is_visible ?? true,
  shortDescription: row.short_description || '',
  description: row.description || '',
  specifications: Array.isArray(row.specifications) ? row.specifications : [],
  features: Array.isArray(row.features) ? row.features : [],
  warranty: row.warranty || '',
  rating:
    row.rating !== null && row.rating !== undefined && !Number.isNaN(Number(row.rating))
      ? Number(row.rating)
      : null,
  soldCount:
    row.sold_count !== null && row.sold_count !== undefined && !Number.isNaN(Number(row.sold_count))
      ? Number(row.sold_count)
      : null,
  promoBadge: typeof row.promo_badge === 'string' && row.promo_badge.trim() ? row.promo_badge.trim() : undefined,
  createdAt: row.created_at || undefined,
});

const mapProductToRow = (product: Product, includeExtended = true): Record<string, any> => {
  const base: Record<string, any> = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    category: product.category,
    brand: product.brand?.trim() || null,
    price: Number(product.price) || 0,
    discount_price:
      product.discountPrice !== null &&
      product.discountPrice !== undefined &&
      Number(product.discountPrice) > 0
        ? Number(product.discountPrice)
        : null,
    stock: Math.max(0, Math.floor(Number(product.stock) || 0)),
    sku: product.sku || '',
    images: Array.isArray(product.images) ? product.images : [],
    main_image: product.mainImage || (Array.isArray(product.images) && product.images[0]) || '',
    status: product.status || 'active',
    is_featured: Boolean(product.isFeatured),
    is_new_arrival: Boolean(product.isNewArrival),
    is_visible: product.isVisible ?? true,
    short_description: product.shortDescription || '',
    description: product.description || '',
    specifications: Array.isArray(product.specifications) ? product.specifications : [],
    features: Array.isArray(product.features) ? product.features : [],
    warranty: product.warranty || '',
    created_at: product.createdAt || new Date().toISOString(),
  };

  if (includeExtended) {
    base.rating =
      product.rating !== null && product.rating !== undefined && !Number.isNaN(Number(product.rating))
        ? Math.min(5, Math.max(0, Number(product.rating)))
        : null;
    base.sold_count =
      product.soldCount !== null && product.soldCount !== undefined && !Number.isNaN(Number(product.soldCount))
        ? Math.max(0, Math.floor(Number(product.soldCount)))
        : 0;
    base.promo_badge = product.promoBadge?.trim() || '';
  }

  return base;
};

const mapRowToOrder = (row: any): Order => {
  const total = Number(row.total) || 0;
  const deliveryCharge = Number(row.delivery_charge) || 0;
  const advanceAmount =
    row.advance_amount !== null && row.advance_amount !== undefined
      ? Number(row.advance_amount)
      : row.payment_method === 'cod'
      ? 0
      : deliveryCharge;
  const remainingCodAmount =
    row.remaining_cod_amount !== null && row.remaining_cod_amount !== undefined
      ? Number(row.remaining_cod_amount)
      : Math.max(0, total - advanceAmount);

  return {
    id: String(row.id),
    customerName: row.customer_name || '',
    phone: row.phone || '',
    email: row.email || '',
    address: row.address || '',
    district: row.district || '',
    thana: row.thana || '',
    notes: row.notes || undefined,
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal) || 0,
    deliveryCharge,
    total,
    advanceAmount,
    remainingCodAmount,
    paymentMethod: row.payment_method || 'cod',
    paymentStatus: row.payment_status || 'Pending',
    paymentPhoneNumber: row.payment_phone_number || undefined,
    transactionId: row.transaction_id || undefined,
    paymentScreenshotUrl: row.payment_screenshot_url || undefined,
    orderStatus: row.order_status || 'Pending',
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
  };
};

const mapOrderToRow = (order: Order, includeExtended = true): Record<string, any> => {
  const base: Record<string, any> = {
    id: order.id,
    customer_name: order.customerName,
    phone: order.phone,
    email: order.email || '',
    address: order.address,
    district: order.district,
    thana: order.thana || '',
    notes: order.notes || null,
    items: order.items,
    subtotal: order.subtotal,
    delivery_charge: order.deliveryCharge,
    total: order.total,
    payment_method: order.paymentMethod,
    payment_status: order.paymentStatus,
    payment_phone_number: order.paymentPhoneNumber || null,
    transaction_id: order.transactionId || null,
    order_status: order.orderStatus,
    timeline: order.timeline,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
  };

  if (includeExtended) {
    base.advance_amount = order.advanceAmount ?? 0;
    base.remaining_cod_amount = order.remainingCodAmount ?? order.total;
    base.payment_screenshot_url = order.paymentScreenshotUrl || null;
  }

  return base;
};

const deriveCustomersFromOrders = (ordersList: Order[]): Customer[] => {
  const byPhone = new Map<string, Customer>();
  for (const ord of ordersList) {
    const key = ord.phone || ord.id;
    const existing = byPhone.get(key);
    if (existing) {
      existing.ordersCount += 1;
      existing.totalSpent += ord.total;
      if (ord.createdAt > existing.lastOrderDate) {
        existing.lastOrderDate = ord.createdAt;
        existing.address = ord.address || existing.address;
      }
    } else {
      byPhone.set(key, {
        id: `cust-${key}`,
        name: ord.customerName,
        phone: ord.phone,
        email: ord.email || '',
        address: ord.address,
        district: ord.district,
        ordersCount: 1,
        totalSpent: ord.total,
        lastOrderDate: ord.createdAt,
      });
    }
  }
  return Array.from(byPhone.values());
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StoreSettings>(() => {
    if (isSupabaseConfigured) return initialStoreSettings;
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_settings`);
      return saved ? mergeStoreSettings(JSON.parse(saved)) : initialStoreSettings;
    } catch {
      return initialStoreSettings;
    }
  });

  const [products, setProducts] = useState<Product[]>(() => {
    if (isSupabaseConfigured) return [];
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_products`);
      return saved ? JSON.parse(saved) : initialProducts;
    } catch {
      return initialProducts;
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    if (isSupabaseConfigured) return [];
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_categories`);
      return saved ? JSON.parse(saved) : initialCategories;
    } catch {
      return initialCategories;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    if (isSupabaseConfigured) return [];
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_orders`);
      return saved ? JSON.parse(saved) : initialOrders;
    } catch {
      return initialOrders;
    }
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    if (isSupabaseConfigured) return [];
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_customers`);
      return saved ? JSON.parse(saved) : initialCustomers;
    } catch {
      return initialCustomers;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_cart`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [isLoadingStorefront, setIsLoadingStorefront] = useState<boolean>(isSupabaseConfigured);

  const [adminToken, setAdminToken] = useState<string | null>(() => {
    if (isSupabaseConfigured) return null;
    try {
      return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || null;
    } catch {
      return null;
    }
  });

  const initialHasTokenAttempt = Boolean(
    (initialRecoverySnapshot.hasRecoveryType && initialRecoverySnapshot.hasImplicitTokens) ||
      (initialRecoverySnapshot.tokenHash && initialRecoverySnapshot.hasRecoveryType) ||
      (initialRecoverySnapshot.pkceCode && initialRecoverySnapshot.isResetRoute) ||
      didSeeEarlyPasswordRecovery()
  );

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(() =>
    Boolean(initialRecoverySnapshot.shouldTreatAsRecovery || didSeeEarlyPasswordRecovery())
  );
  const [recoveryStatus, setRecoveryStatus] = useState<RecoveryStatus>(() => {
    if (initialRecoverySnapshot.urlError) return 'invalid';
    if (didSeeEarlyPasswordRecovery()) return 'ready';
    if (initialHasTokenAttempt) return 'verifying';
    return 'idle';
  });
  const [recoveryError, setRecoveryError] = useState<string | null>(() => {
    if (!initialRecoverySnapshot.urlError) return null;
    if (initialRecoverySnapshot.urlErrorCode === 'otp_expired') {
      return 'This password reset link has expired or was already used.';
    }
    return initialRecoverySnapshot.urlError;
  });
  const [recoveryEmail, setRecoveryEmail] = useState<string | null>(() =>
    getEarlyRecoveryEmail()
  );

  const recoveryFlowActiveRef = React.useRef<boolean>(
    Boolean(
      initialRecoverySnapshot.shouldTreatAsRecovery ||
        initialHasTokenAttempt ||
        didSeeEarlyPasswordRecovery()
    )
  );
  const recoveryResolvedRef = React.useRef<boolean>(
    Boolean(initialRecoverySnapshot.urlError || didSeeEarlyPasswordRecovery())
  );

  const [activeView, setActiveView] = useState<string>(() =>
    initialRecoverySnapshot.shouldTreatAsRecovery || didSeeEarlyPasswordRecovery()
      ? 'reset-password'
      : 'home'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  const showNotification = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      setNotification({ message, type });
      setTimeout(() => {
        setNotification(prev => (prev?.message === message ? null : prev));
      }, 4000);
    },
    []
  );

  const getFallbackAuthHeaders = useCallback((): Record<string, string> => {
    const token = adminToken || sessionStorage.getItem(TOKEN_KEY) || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, [adminToken]);

  const openProductDetail = useCallback((product: Product) => {
    setSelectedProductId(product.id);
    setActiveView('product');
    try {
      const target = `#/product/${encodeURIComponent(product.slug || product.id)}`;
      if (window.location.hash !== target) {
        window.history.pushState(null, '', target);
      }
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openResetPasswordPage = useCallback(() => {
    setActiveView('reset-password');
    try {
      const origin = window.location.origin;
      const pathname = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
      if (pathname === '/' || /^\/reset-password$/i.test(pathname)) {
        if (!/^\/reset-password\/?$/i.test(window.location.pathname)) {
          window.history.pushState(null, '', `${origin}/reset-password`);
        }
      } else {
        window.location.hash = '#/reset-password';
      }
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Hash & history navigation support (back/forward buttons)
  useEffect(() => {
    const syncFromLocation = () => {
      const pathname = window.location.pathname || '/';
      const hash = window.location.hash || '';

      // Never override an active password recovery page back to home
      if (
        /\/reset-password\/?$/i.test(pathname) ||
        hash === '#/reset-password' ||
        hash.startsWith('#/reset-password?') ||
        hash.startsWith('#/reset-password/') ||
        hash.includes('type=recovery') ||
        hash.includes('error_code=otp_expired')
      ) {
        setActiveView('reset-password');
        return;
      }

      if (recoveryFlowActiveRef.current) {
        return;
      }

      if (hash.startsWith('#/product/')) {
        const key = decodeURIComponent(hash.replace('#/product/', ''));
        const match = products.find(p => p.slug === key || p.id === key);
        if (match) {
          setSelectedProductId(match.id);
          setActiveView('product');
        }
      } else if (hash === '#/products') {
        setActiveView('shop');
      } else if (hash === '#/wishlist') {
        setActiveView('wishlist');
      } else if (hash === '#/about') {
        setActiveView('about');
      } else if (hash === '#/contact') {
        setActiveView('contact');
      } else if (hash === '#/' || hash === '') {
        setActiveView(prev => (prev === 'admin' || prev === 'reset-password' ? prev : 'home'));
      }
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, [products]);

  const loadSupabaseStorefront = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setIsLoadingStorefront(true);
    try {
      const [settingsRes, categoriesRes, productsRes] = await Promise.all([
        supabase
          .from('store_settings')
          .select('settings')
          .eq('id', 'default')
          .maybeSingle(),
        supabase
          .from('categories')
          .select('*')
          .order('created_at', { ascending: true }),
        supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false }),
      ]);

      if (settingsRes.error) {
        console.error('Supabase store_settings load error:', settingsRes.error);
      } else if (settingsRes.data?.settings) {
        setSettings(mergeStoreSettings(settingsRes.data.settings));
      }

      if (categoriesRes.error) {
        console.error('Supabase categories load error:', categoriesRes.error);
      } else if (Array.isArray(categoriesRes.data)) {
        setCategories(categoriesRes.data.map(mapRowToCategory));
      }

      if (productsRes.error) {
        console.error('Supabase products load error:', productsRes.error);
        const msg =
          productsRes.error.code === '42501'
            ? 'Supabase table permissions missing (42501). Run the GRANT SQL in Supabase SQL Editor.'
            : `Failed to load products: ${productsRes.error.message}`;
        showNotification(msg, 'error');
      } else if (Array.isArray(productsRes.data)) {
        setProducts(productsRes.data.map(mapRowToProduct));
      }
    } catch (err) {
      console.error('Failed to load storefront data from Supabase:', err);
    } finally {
      setIsLoadingStorefront(false);
    }
  }, [showNotification]);

  const loadSupabaseAdminOrders = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase admin orders load error:', error);
        showNotification(`Failed to load orders: ${error.message}`, 'error');
        return;
      }

      if (Array.isArray(data)) {
        const mappedOrders = data.map(mapRowToOrder);
        setOrders(mappedOrders);
        setCustomers(deriveCustomersFromOrders(mappedOrders));
      }
    } catch (err) {
      console.error('Failed to load orders from Supabase:', err);
    }
  }, [showNotification]);

  const checkAdminMembership = useCallback(
    async (
      userId: string,
      email?: string,
      accessToken?: string
    ): Promise<{ isAdmin: boolean; error?: string }> => {
      if (!supabase) return { isAdmin: false, error: 'Supabase is not configured.' };
      try {
        const { data, error } = await supabase
          .from('admin_users')
          .select('user_id, email, role')
          .eq('user_id', userId)
          .maybeSingle();

        if (error) {
          console.error('Supabase admin_users check error:', error);
          setIsAdminAuthenticated(false);
          setAdminToken(null);
          setAdminUser(null);
          const msg =
            error.code === '42501'
              ? 'Database permission denied for table admin_users (42501). Run the GRANT SQL in Supabase SQL Editor.'
              : error.message;
          return { isAdmin: false, error: msg };
        }

        if (data) {
          setIsAdminAuthenticated(true);
          setAdminToken(accessToken || null);
          setAdminUser({
            id: data.user_id,
            email: data.email || email || '',
            role: data.role || 'admin',
          });
          await Promise.all([loadSupabaseStorefront(), loadSupabaseAdminOrders()]);
          return { isAdmin: true };
        }
      } catch (err: any) {
        console.error('Admin verification failed:', err);
        setIsAdminAuthenticated(false);
        setAdminToken(null);
        setAdminUser(null);
        return { isAdmin: false, error: err?.message || 'Admin verification failed.' };
      }

      setIsAdminAuthenticated(false);
      setAdminToken(null);
      setAdminUser(null);
      return { isAdmin: false };
    },
    [loadSupabaseStorefront, loadSupabaseAdminOrders]
  );

  // Sync on mount
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      loadSupabaseStorefront();

      let verifyTimer: ReturnType<typeof setTimeout> | null = null;
      const enterRecoveryReady = (email?: string | null) => {
        if (verifyTimer) {
          clearTimeout(verifyTimer);
          verifyTimer = null;
        }
        recoveryFlowActiveRef.current = true;
        recoveryResolvedRef.current = true;
        setIsPasswordRecovery(true);
        setRecoveryStatus('ready');
        setRecoveryError(null);
        if (email) setRecoveryEmail(email);
        setActiveView('reset-password');
        clearRecoveryParamsFromUrl();
      };

      const enterRecoveryInvalid = (message: string) => {
        if (verifyTimer) {
          clearTimeout(verifyTimer);
          verifyTimer = null;
        }
        recoveryFlowActiveRef.current = true;
        recoveryResolvedRef.current = true;
        setIsPasswordRecovery(true);
        setRecoveryStatus('invalid');
        setRecoveryError(message);
        setActiveView('reset-password');
        clearRecoveryParamsFromUrl();
      };

      // Case 1: Supabase returned an explicit error in the URL (e.g., otp_expired)
      if (initialRecoverySnapshot.urlError && initialRecoverySnapshot.shouldTreatAsRecovery) {
        const readableErr =
          initialRecoverySnapshot.urlErrorCode === 'otp_expired'
            ? 'This password reset link has expired or was already used.'
            : initialRecoverySnapshot.urlError;
        enterRecoveryInvalid(readableErr);
      }
      // Case 2: Direct token_hash recovery link (SSR/custom email template format)
      else if (initialRecoverySnapshot.tokenHash && initialRecoverySnapshot.hasRecoveryType) {
        recoveryFlowActiveRef.current = true;
        setActiveView('reset-password');
        setRecoveryStatus('verifying');
        verifyRecoveryTokenHashOnce(initialRecoverySnapshot.tokenHash).then(res => {
          if (res.error) {
            enterRecoveryInvalid(res.error);
          } else {
            enterRecoveryReady(res.email);
          }
        });
      }
      // Case 3: Early PASSWORD_RECOVERY already fired before React mounted
      else if (didSeeEarlyPasswordRecovery()) {
        enterRecoveryReady(getEarlyRecoveryEmail());
      }
      // Case 4: Implicit recovery hash (#access_token=...&type=recovery) or PKCE code on /reset-password
      else if (
        (initialRecoverySnapshot.hasRecoveryType && initialRecoverySnapshot.hasImplicitTokens) ||
        (initialRecoverySnapshot.pkceCode && initialRecoverySnapshot.isResetRoute)
      ) {
        recoveryFlowActiveRef.current = true;
        setActiveView('reset-password');
        setRecoveryStatus('verifying');
        // Safety timeout: if Supabase fails to exchange an expired/cross-browser token, show a clear error instead of hanging
        const client = supabase;
        verifyTimer = setTimeout(() => {
          if (!recoveryResolvedRef.current) {
            client.auth.getSession().then(({ data }) => {
              if (data?.session?.user) {
                enterRecoveryReady(data.session.user.email);
              } else {
                enterRecoveryInvalid(
                  'This password reset link has expired, was already used, or was opened in a different browser than where it was requested.'
                );
              }
            });
          }
        }, 2500);
      }

      supabase.auth.getSession().then(({ data }) => {
        const session = data?.session;
        if (session?.user) {
          // If this tab opened via a recovery URL, treat the session as a valid recovery session
          if (recoveryFlowActiveRef.current && !recoveryResolvedRef.current) {
            enterRecoveryReady(session.user.email);
            return;
          }
          if (recoveryFlowActiveRef.current) {
            if (session.user.email) setRecoveryEmail(session.user.email);
            return;
          }
          checkAdminMembership(session.user.id, session.user.email, session.access_token);
        } else {
          setIsAdminAuthenticated(false);
          setAdminToken(null);
          setAdminUser(null);
        }
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          enterRecoveryReady(session?.user?.email || null);
          return;
        }
        if (
          recoveryFlowActiveRef.current &&
          session?.user &&
          (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED')
        ) {
          // In PKCE recovery flow, Supabase emits SIGNED_IN instead of PASSWORD_RECOVERY
          if (!recoveryResolvedRef.current) {
            enterRecoveryReady(session.user.email);
          } else if (session.user.email) {
            setRecoveryEmail(session.user.email);
          }
          return;
        }
        if (session?.user) {
          checkAdminMembership(session.user.id, session.user.email, session.access_token);
        } else {
          if (!recoveryFlowActiveRef.current) {
            setIsPasswordRecovery(false);
          }
          setIsAdminAuthenticated(false);
          setAdminToken(null);
          setAdminUser(null);
          setOrders([]);
          setCustomers([]);
          loadSupabaseStorefront();
        }
      });

      return () => {
        if (verifyTimer) clearTimeout(verifyTimer);
        subscription.unsubscribe();
      };
    }

    // Express fallback when Supabase env vars are not configured
    const fetchData = async () => {
      try {
        const res = await fetch('/api/data');
        if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
          const data = await res.json();
          if (data.settings) setSettings(mergeStoreSettings(data.settings));
          if (Array.isArray(data.products)) setProducts(data.products);
          if (Array.isArray(data.categories)) setCategories(data.categories);
          if (Array.isArray(data.orders)) setOrders(data.orders);
          if (Array.isArray(data.customers)) setCustomers(data.customers);
        }
      } catch {}
    };

    const verifySession = async () => {
      const token = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
      if (!token) {
        setIsAdminAuthenticated(false);
        setAdminUser(null);
        return;
      }

      try {
        const res = await fetch('/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
          const data = await res.json();
          setIsAdminAuthenticated(true);
          setAdminToken(token);
          setAdminUser(data.user);
        } else {
          sessionStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(TOKEN_KEY);
          setIsAdminAuthenticated(false);
          setAdminToken(null);
          setAdminUser(null);
        }
      } catch {
        setIsAdminAuthenticated(false);
        setAdminToken(null);
        setAdminUser(null);
      }
    };

    fetchData();
    verifySession();
  }, [loadSupabaseStorefront, checkAdminMembership]);

  // Persist local fallback state only when Supabase is NOT configured
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_settings`, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_products`, JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_categories`, JSON.stringify(categories));
    } catch {}
  }, [categories]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_orders`, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_customers`, JSON.stringify(customers));
    } catch {}
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_cart`, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds]);

  useEffect(() => {
    if (settings.website?.siteTitle) {
      document.title = settings.website.siteTitle;
    }
  }, [settings.website?.siteTitle]);

  // Wishlist operations
  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds(prev => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter(id => id !== productId) : [...prev, productId];
        showNotification(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
        return next;
      });
    },
    [showNotification]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  // Cart operations
  const addToCart = (product: Product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock || 999, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    showNotification(`Added ${product.name.slice(0, 32)} to Cart`, 'success');
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    showNotification('Item removed from cart', 'info');
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartSubtotal = cart.reduce((sum, item) => {
    const itemPrice = item.product.discountPrice ?? item.product.price;
    return sum + itemPrice * item.quantity;
  }, 0);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartSubtotal;

  // ====================================================
  // ADMIN AUTHENTICATION
  // ====================================================

  const loginAdmin = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error || !data.user || !data.session) {
          const msg = error?.message || 'Invalid email or password.';
          showNotification(msg, 'error');
          return { success: false, error: msg };
        }

        const membership = await checkAdminMembership(
          data.user.id,
          data.user.email,
          data.session.access_token
        );

        if (!membership.isAdmin) {
          await supabase.auth.signOut();
          const msg = membership.error || 'This account does not have admin privileges.';
          showNotification(msg, 'error');
          return { success: false, error: msg };
        }

        showNotification('Signed in to DX STORE Admin Portal', 'success');
        return { success: true };
      } catch (err: any) {
        const msg = err?.message || 'Authentication failed.';
        showNotification(msg, 'error');
        return { success: false, error: msg };
      }
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        const data = await res.json();
        setAdminToken(data.token);
        setAdminUser(data.user);
        setIsAdminAuthenticated(true);
        try {
          sessionStorage.setItem(TOKEN_KEY, data.token);
        } catch {}
        showNotification('Welcome to DX STORE Admin Portal', 'success');
        return { success: true };
      }

      const data = await res.json().catch(() => ({}));
      const err = data.error || 'Invalid email or password.';
      showNotification(err, 'error');
      return { success: false, error: err };
    } catch {
      const msg = 'Unable to connect to authentication server.';
      showNotification(msg, 'error');
      return { success: false, error: msg };
    }
  };

  const logoutAdmin = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      const token = adminToken || sessionStorage.getItem(TOKEN_KEY);
      if (token) {
        try {
          await fetch('/api/auth/logout', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
          });
        } catch {}
      }
      try {
        sessionStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(TOKEN_KEY);
      } catch {}
    }

    recoveryFlowActiveRef.current = false;
    recoveryResolvedRef.current = false;
    resetEarlyPasswordRecoveryFlag();
    setAdminToken(null);
    setAdminUser(null);
    setIsAdminAuthenticated(false);
    setIsPasswordRecovery(false);
    setRecoveryStatus('idle');
    setRecoveryError(null);
    setRecoveryEmail(null);
    setActiveView('home');
    showNotification('Logged out from Admin Portal', 'info');
  };

  const requestAdminPasswordReset = async (
    email: string
  ): Promise<{ success: boolean; error?: string; message?: string }> => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: 'Please enter a valid admin email address.' };
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const redirectTo = getPasswordResetRedirectUrl();
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo,
        });

        if (error) {
          const isRateLimit =
            (error as any)?.status === 429 ||
            /rate limit|over_email_send_rate_limit|too many/i.test(error.message || '');
          const msg = isRateLimit
            ? 'Email rate limit exceeded. Please wait before requesting another reset email (Supabase limits recovery emails per hour).'
            : error.message || 'Unable to send password reset email right now.';
          showNotification(msg, 'error');
          return { success: false, error: msg };
        }

        const msg =
          'If this email is registered, a password reset link has been sent. Open it in this same browser to set a new password without your old password.';
        showNotification('Password reset instructions sent.', 'success');
        return { success: true, message: msg };
      } catch (err: any) {
        const msg = err?.message || 'Unable to request password reset.';
        showNotification(msg, 'error');
        return { success: false, error: msg };
      }
    }

    return {
      success: false,
      error:
        'Email password reset is unavailable in local mode. Set the ADMIN_INITIAL_PASSWORD environment variable on the server and restart it to reset the admin password.',
    };
  };

  const completePasswordRecovery = async (
    newPassword: string,
    confirmNewPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (newPassword.length < 8) {
      return { success: false, error: 'New password must be at least 8 characters long.' };
    }
    if (newPassword !== confirmNewPassword) {
      return { success: false, error: 'New passwords do not match.' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Password recovery link is only supported with Supabase Auth.',
      };
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session?.user) {
        setRecoveryStatus('invalid');
        setRecoveryError('Recovery session expired. Please request a new password reset link.');
        return {
          success: false,
          error: 'Recovery session expired. Please request a new password reset link.',
        };
      }

      const { data: updated, error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateErr) {
        const msg = updateErr.message || 'Failed to update password.';
        showNotification(msg, 'error');
        return { success: false, error: msg };
      }

      clearRecoveryParamsFromUrl();

      const user = updated?.user || sessionData.session.user;
      const membership = await checkAdminMembership(
        user.id,
        user.email,
        sessionData.session.access_token
      );

      recoveryFlowActiveRef.current = false;
      recoveryResolvedRef.current = true;
      resetEarlyPasswordRecoveryFlag();
      setIsPasswordRecovery(false);

      if (!membership.isAdmin) {
        await supabase.auth.signOut();
        const msg =
          membership.error ||
          'Password updated, but this account does not have Admin permissions in public.admin_users yet.';
        setRecoveryStatus('success');
        setRecoveryError(msg);
        showNotification(msg, 'error');
        return { success: false, error: msg };
      }

      setRecoveryStatus('success');
      setRecoveryError(null);
      setRecoveryEmail(user.email || null);
      showNotification('Admin password updated successfully!', 'success');
      return { success: true };
    } catch (err: any) {
      const msg = err?.message || 'Failed to complete password reset.';
      showNotification(msg, 'error');
      return { success: false, error: msg };
    }
  };

  const cancelPasswordRecovery = async () => {
    const wasActiveRecovery = recoveryStatus === 'ready' || recoveryStatus === 'verifying';
    recoveryFlowActiveRef.current = false;
    recoveryResolvedRef.current = false;
    resetEarlyPasswordRecoveryFlag();
    setIsPasswordRecovery(false);
    setRecoveryStatus('idle');
    setRecoveryError(null);
    setRecoveryEmail(null);
    clearRecoveryParamsFromUrl('/');
    if (wasActiveRecovery && isSupabaseConfigured && supabase && !isAdminAuthenticated) {
      await supabase.auth.signOut().catch(() => {});
    }
  };

  const changeAdminPassword = async (
    currentPassword: string,
    newPassword: string,
    confirmNewPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (newPassword.length < 8) {
      return { success: false, error: 'New password must be at least 8 characters long.' };
    }
    if (newPassword !== confirmNewPassword) {
      return { success: false, error: 'New passwords do not match.' };
    }

    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated || !adminUser?.email) {
        return { success: false, error: 'Unauthorized. Please log in.' };
      }

      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: adminUser.email,
        password: currentPassword,
      });

      if (verifyErr) {
        const msg = 'Current password is incorrect.';
        showNotification(msg, 'error');
        return { success: false, error: msg };
      }

      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateErr) {
        const msg = updateErr.message || 'Failed to update password.';
        showNotification(msg, 'error');
        return { success: false, error: msg };
      }

      showNotification('Password changed successfully.', 'success');
      return { success: true };
    }

    const token = adminToken || sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
      return { success: false, error: 'Unauthorized. Please log in.' };
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword }),
      });

      if (res.ok) {
        showNotification('Password changed successfully.', 'success');
        return { success: true };
      }

      const data = await res.json().catch(() => ({}));
      const err = data.error || 'Failed to change password.';
      showNotification(err, 'error');
      return { success: false, error: err };
    } catch (err: any) {
      const msg = err.message || 'Failed to update password.';
      showNotification(msg, 'error');
      return { success: false, error: msg };
    }
  };

  // ====================================================
  // IMAGE UPLOADS (PRODUCTS, CATEGORIES, PAYMENT PROOFS)
  // ====================================================

  const uploadToPublicBucket = async (file: File, folder: 'products' | 'categories'): Promise<{ url: string }> => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      throw new Error('Please select a JPG, PNG or WEBP image.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image size must be less than 5MB.');
    }

    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        throw new Error('Please sign in as an admin to upload images.');
      }

      const rawExt = file.name.split('.').pop()?.toLowerCase() || '';
      const ext = ['jpg', 'jpeg', 'png', 'webp'].includes(rawExt) ? rawExt : 'jpg';
      const uniquePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 10)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .upload(uniquePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw new Error(uploadError.message || 'Failed to upload image to Supabase Storage.');
      }

      const { data: publicUrlData } = supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .getPublicUrl(uniquePath);

      if (!publicUrlData?.publicUrl) {
        throw new Error('Could not generate public URL for uploaded image.');
      }

      return { url: publicUrlData.publicUrl };
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const token = adminToken || sessionStorage.getItem(TOKEN_KEY);
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              fileName: file.name,
              fileType: file.type,
              fileData: reader.result,
            }),
          });

          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || 'Image upload failed. Please try again.');
          }

          const data = await res.json();
          resolve({ url: data.url });
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
  };

  const uploadProductImage = (file: File) => uploadToPublicBucket(file, 'products');
  const uploadCategoryImage = (file: File) => uploadToPublicBucket(file, 'categories');

  const uploadPaymentScreenshot = async (file: File): Promise<{ url: string }> => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      throw new Error('Please upload a JPG, JPEG, PNG, or WEBP screenshot.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Screenshot size must be less than 5MB.');
    }

    if (isSupabaseConfigured && supabase) {
      const rawExt = file.name.split('.').pop()?.toLowerCase() || '';
      const ext = ['jpg', 'jpeg', 'png', 'webp'].includes(rawExt) ? rawExt : 'jpg';
      const uniquePath = `proofs/${Date.now()}_${Math.random().toString(36).slice(2, 10)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(SUPABASE_PAYMENT_BUCKET)
        .upload(uniquePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw new Error(
          uploadError.message ||
            'Could not upload payment screenshot. Ensure migration 003_payment_system.sql is run.'
        );
      }

      return { url: `sb-private:${uniquePath}` };
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const res = await fetch('/api/upload-payment-proof', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileType: file.type,
              fileData: reader.result,
            }),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || 'Screenshot upload failed.');
          }
          const data = await res.json();
          resolve({ url: data.url });
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read screenshot file.'));
      reader.readAsDataURL(file);
    });
  };

  const getPaymentScreenshotUrl = useCallback(
    async (storedPath?: string): Promise<string | null> => {
      if (!storedPath) return null;
      if (storedPath.startsWith('http://') || storedPath.startsWith('https://') || storedPath.startsWith('data:')) {
        return storedPath;
      }
      if (storedPath.startsWith('sb-private:') && isSupabaseConfigured && supabase) {
        const objectPath = storedPath.replace('sb-private:', '');
        const { data, error } = await supabase.storage
          .from(SUPABASE_PAYMENT_BUCKET)
          .createSignedUrl(objectPath, 3600);
        if (error || !data?.signedUrl) {
          console.error('Failed to sign payment screenshot URL:', error);
          return null;
        }
        return data.signedUrl;
      }
      if (storedPath.startsWith('/api/payment-proofs/')) {
        const token = adminToken || sessionStorage.getItem(TOKEN_KEY);
        if (!token) return null;
        const res = await fetch(storedPath, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return null;
        const blob = await res.blob();
        return URL.createObjectURL(blob);
      }
      return storedPath;
    },
    [adminToken]
  );

  // ====================================================
  // STORE SETTINGS
  // ====================================================

  const updateSettings = async (newSettings: Partial<StoreSettings>) => {
    const merged = mergeStoreSettings({ ...settings, ...newSettings });

    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        showNotification('Admin login required to save settings.', 'error');
        return;
      }

      const { error } = await supabase
        .from('store_settings')
        .upsert(
          {
            id: 'default',
            settings: merged,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

      if (error) {
        showNotification(`Failed to save settings: ${error.message}`, 'error');
        return;
      }

      setSettings(merged);
      showNotification('Settings saved to Supabase!', 'success');
      return;
    }

    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: getFallbackAuthHeaders(),
      body: JSON.stringify(newSettings),
    }).catch(() => null);

    if (res && !res.ok) {
      const data = await res.json().catch(() => ({}));
      showNotification(data.error || 'Failed to save settings.', 'error');
      return;
    }

    setSettings(merged);
    showNotification('Settings successfully updated!', 'success');
  };

  // ====================================================
  // CATEGORIES & PRODUCTS
  // ====================================================

  const ensureCategoryExists = async (categoryName?: string): Promise<string> => {
    const trimmed = (categoryName || '').trim();
    if (!trimmed) return 'Uncategorized';

    const existing = categories.find(
      c => c.name.trim().toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) return existing.name;

    const baseSlug = slugify(trimmed) || `cat-${Date.now()}`;
    const slugTaken = categories.some(c => c.slug === baseSlug);
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: trimmed,
      slug: slugTaken ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug,
      description: '',
      image: '',
      isEnabled: true,
    };

    if (isSupabaseConfigured && supabase) {
      const { data: existingRemote } = await supabase
        .from('categories')
        .select('*')
        .ilike('name', trimmed)
        .maybeSingle();

      if (existingRemote) {
        const mapped = mapRowToCategory(existingRemote);
        setCategories(prev =>
          prev.some(c => c.id === mapped.id) ? prev : [...prev, mapped]
        );
        return mapped.name;
      }

      const { data, error } = await supabase
        .from('categories')
        .insert(mapCategoryToRow(newCat))
        .select()
        .single();

      if (error) {
        throw new Error(error.message || 'Failed to save category');
      }

      const savedCat = mapRowToCategory(data);
      setCategories(prev => [...prev, savedCat]);
      return savedCat.name;
    }

    setCategories(prev => {
      const already = prev.some(c => c.name.trim().toLowerCase() === trimmed.toLowerCase());
      return already ? prev : [...prev, newCat];
    });

    try {
      await fetch('/api/categories', {
        method: 'POST',
        headers: getFallbackAuthHeaders(),
        body: JSON.stringify(newCat),
      });
    } catch {}

    return newCat.name;
  };

  const addProduct = async (productData: Omit<Product, 'id'>) => {
    try {
      const resolvedCategory = await ensureCategoryExists(productData.category);
      const status = productData.status || 'active';
      const isVisible =
        productData.isVisible !== undefined
          ? productData.isVisible && status !== 'inactive' && status !== 'draft'
          : status !== 'inactive' && status !== 'draft';

      const newProduct: Product = {
        ...productData,
        id: `prod-${Date.now()}`,
        category: resolvedCategory,
        brand: productData.brand?.trim() || undefined,
        slug: productData.slug?.trim() || `${slugify(productData.name || 'product')}-${Date.now()}`,
        sku: productData.sku?.trim() || `DX-${Math.floor(1000 + Math.random() * 9000)}`,
        status,
        isVisible,
        images: Array.isArray(productData.images) ? productData.images : [],
        mainImage: productData.mainImage || (productData.images && productData.images[0]) || '',
        shortDescription: productData.shortDescription ?? '',
        description: productData.description ?? '',
        specifications: Array.isArray(productData.specifications) ? productData.specifications : [],
        features: Array.isArray(productData.features) ? productData.features : [],
        warranty: productData.warranty ?? '',
        createdAt: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase) {
        if (!isAdminAuthenticated) {
          showNotification('Admin login required to add products.', 'error');
          return;
        }

        let res = await supabase
          .from('products')
          .insert(mapProductToRow(newProduct, true))
          .select()
          .single();

        if (res.error && isMissingColumnError(res.error)) {
          res = await supabase
            .from('products')
            .insert(mapProductToRow(newProduct, false))
            .select()
            .single();
        }

        if (res.error) {
          showNotification(`Failed to save product: ${res.error.message}`, 'error');
          return;
        }

        const saved = mapRowToProduct(res.data);
        setProducts(prev => [saved, ...prev]);
        showNotification(`Product "${saved.name}" saved to Supabase`, 'success');
        return;
      }

      const apiRes = await fetch('/api/products', {
        method: 'POST',
        headers: getFallbackAuthHeaders(),
        body: JSON.stringify(newProduct),
      }).catch(() => null);

      if (apiRes && !apiRes.ok) {
        const errData = await apiRes.json().catch(() => ({}));
        showNotification(errData.error || 'Failed to add product.', 'error');
        return;
      }

      setProducts(prev => [newProduct, ...prev]);
      showNotification(`Product "${newProduct.name}" created`, 'success');
    } catch (err: any) {
      showNotification(err?.message || 'Failed to add product', 'error');
    }
  };

  const updateProduct = async (id: string, updatedFields: Partial<Product>) => {
    try {
      const fieldsToSave: Partial<Product> = { ...updatedFields };
      if (fieldsToSave.category !== undefined) {
        fieldsToSave.category = await ensureCategoryExists(fieldsToSave.category);
      }
      if (fieldsToSave.brand !== undefined) {
        fieldsToSave.brand = fieldsToSave.brand.trim() || undefined;
      }

      if (isSupabaseConfigured && supabase) {
        if (!isAdminAuthenticated) {
          showNotification('Admin login required to edit products.', 'error');
          return;
        }

        const dbPatch: Record<string, any> = {};
        if (fieldsToSave.name !== undefined) dbPatch.name = fieldsToSave.name;
        if (fieldsToSave.slug !== undefined) dbPatch.slug = fieldsToSave.slug;
        if (fieldsToSave.category !== undefined) dbPatch.category = fieldsToSave.category;
        if (fieldsToSave.brand !== undefined) dbPatch.brand = fieldsToSave.brand || null;
        if (fieldsToSave.price !== undefined) dbPatch.price = Number(fieldsToSave.price) || 0;
        if (fieldsToSave.discountPrice !== undefined) {
          dbPatch.discount_price =
            fieldsToSave.discountPrice && Number(fieldsToSave.discountPrice) > 0
              ? Number(fieldsToSave.discountPrice)
              : null;
        }
        if (fieldsToSave.stock !== undefined) dbPatch.stock = Math.max(0, Math.floor(Number(fieldsToSave.stock) || 0));
        if (fieldsToSave.sku !== undefined) dbPatch.sku = fieldsToSave.sku;
        if (fieldsToSave.images !== undefined) dbPatch.images = fieldsToSave.images;
        if (fieldsToSave.mainImage !== undefined) dbPatch.main_image = fieldsToSave.mainImage;
        if (fieldsToSave.status !== undefined) dbPatch.status = fieldsToSave.status;
        if (fieldsToSave.isFeatured !== undefined) dbPatch.is_featured = fieldsToSave.isFeatured;
        if (fieldsToSave.isNewArrival !== undefined) dbPatch.is_new_arrival = fieldsToSave.isNewArrival;
        if (fieldsToSave.isVisible !== undefined) dbPatch.is_visible = fieldsToSave.isVisible;
        if (fieldsToSave.shortDescription !== undefined) dbPatch.short_description = fieldsToSave.shortDescription;
        if (fieldsToSave.description !== undefined) dbPatch.description = fieldsToSave.description;
        if (fieldsToSave.specifications !== undefined) dbPatch.specifications = fieldsToSave.specifications;
        if (fieldsToSave.features !== undefined) dbPatch.features = fieldsToSave.features;
        if (fieldsToSave.warranty !== undefined) dbPatch.warranty = fieldsToSave.warranty;

        const extendedPatch: Record<string, any> = { ...dbPatch };
        if (fieldsToSave.rating !== undefined) {
          extendedPatch.rating =
            fieldsToSave.rating === null || Number.isNaN(Number(fieldsToSave.rating))
              ? null
              : Math.min(5, Math.max(0, Number(fieldsToSave.rating)));
        }
        if (fieldsToSave.soldCount !== undefined) {
          extendedPatch.sold_count =
            fieldsToSave.soldCount === null || Number.isNaN(Number(fieldsToSave.soldCount))
              ? 0
              : Math.max(0, Math.floor(Number(fieldsToSave.soldCount)));
        }
        if (fieldsToSave.promoBadge !== undefined) {
          extendedPatch.promo_badge = fieldsToSave.promoBadge?.trim() || '';
        }

        let res = await supabase
          .from('products')
          .update(extendedPatch)
          .eq('id', id)
          .select()
          .single();

        if (res.error && isMissingColumnError(res.error)) {
          res = await supabase
            .from('products')
            .update(dbPatch)
            .eq('id', id)
            .select()
            .single();
        }

        if (res.error) {
          showNotification(`Failed to update product: ${res.error.message}`, 'error');
          return;
        }

        const updatedProduct = mapRowToProduct(res.data);
        setProducts(prev => prev.map(p => (p.id === id ? updatedProduct : p)));
        showNotification('Product updated in Supabase', 'success');
        return;
      }

      const apiRes = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: getFallbackAuthHeaders(),
        body: JSON.stringify(fieldsToSave),
      }).catch(() => null);

      if (apiRes && !apiRes.ok) {
        const errData = await apiRes.json().catch(() => ({}));
        showNotification(errData.error || 'Failed to update product.', 'error');
        return;
      }

      setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...fieldsToSave } : p)));
      showNotification('Product details updated', 'success');
    } catch (err: any) {
      showNotification(err?.message || 'Failed to update product', 'error');
    }
  };

  const deleteProduct = async (id: string) => {
    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        showNotification('Admin login required to delete products.', 'error');
        return;
      }

      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        showNotification(`Failed to delete product: ${error.message}`, 'error');
        return;
      }

      setProducts(prev => prev.filter(p => p.id !== id));
      showNotification('Product deleted from Supabase', 'info');
      return;
    }

    const apiRes = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: getFallbackAuthHeaders(),
    }).catch(() => null);

    if (apiRes && !apiRes.ok) {
      showNotification('Failed to delete product.', 'error');
      return;
    }

    setProducts(prev => prev.filter(p => p.id !== id));
    showNotification('Product deleted', 'info');
  };

  const duplicateProduct = async (id: string) => {
    const source = products.find(p => p.id === id);
    if (!source) return;

    const suffix = Date.now().toString().slice(-5);
    const duplicated: Product = {
      ...source,
      id: `prod-${Date.now()}`,
      name: `${source.name} (Copy)`,
      slug: `${source.slug || slugify(source.name)}-copy-${suffix}`,
      sku: `${source.sku || 'DX'}-COPY-${suffix}`,
      images: [...(source.images || [])],
      mainImage: source.mainImage,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        showNotification('Admin login required to duplicate products.', 'error');
        return;
      }

      let res = await supabase
        .from('products')
        .insert(mapProductToRow(duplicated, true))
        .select()
        .single();

      if (res.error && isMissingColumnError(res.error)) {
        res = await supabase
          .from('products')
          .insert(mapProductToRow(duplicated, false))
          .select()
          .single();
      }

      if (res.error) {
        showNotification(`Failed to duplicate product: ${res.error.message}`, 'error');
        return;
      }

      const saved = mapRowToProduct(res.data);
      setProducts(prev => [saved, ...prev]);
      showNotification(`Duplicated product saved: ${saved.name}`, 'success');
      return;
    }

    const apiRes = await fetch('/api/products', {
      method: 'POST',
      headers: getFallbackAuthHeaders(),
      body: JSON.stringify(duplicated),
    }).catch(() => null);

    if (apiRes && !apiRes.ok) {
      showNotification('Failed to duplicate product.', 'error');
      return;
    }

    setProducts(prev => [duplicated, ...prev]);
    showNotification(`Duplicated product created: ${duplicated.name}`, 'success');
  };

  const addCategory = async (catData: Omit<Category, 'id'>) => {
    const trimmedName = catData.name.trim();
    const existing = categories.find(
      c => c.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (existing) {
      showNotification(`Category "${existing.name}" already exists`, 'info');
      return;
    }

    const baseSlug = catData.slug?.trim() || slugify(trimmedName) || `cat-${Date.now()}`;
    const slugTaken = categories.some(c => c.slug === baseSlug);
    const newCat: Category = {
      ...catData,
      name: trimmedName,
      slug: slugTaken ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug,
      id: `cat-${Date.now()}`,
      description: catData.description || '',
      image: catData.image || '',
      isEnabled: catData.isEnabled ?? true,
    };

    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        showNotification('Admin login required to add categories.', 'error');
        return;
      }

      const { data, error } = await supabase
        .from('categories')
        .insert(mapCategoryToRow(newCat))
        .select()
        .single();

      if (error) {
        showNotification(`Failed to add category: ${error.message}`, 'error');
        return;
      }

      const saved = mapRowToCategory(data);
      setCategories(prev => [...prev, saved]);
      showNotification(`Category "${saved.name}" saved to Supabase`, 'success');
      return;
    }

    const apiRes = await fetch('/api/categories', {
      method: 'POST',
      headers: getFallbackAuthHeaders(),
      body: JSON.stringify(newCat),
    }).catch(() => null);

    if (apiRes && !apiRes.ok) {
      showNotification('Failed to add category.', 'error');
      return;
    }

    setCategories(prev => [...prev, newCat]);
    showNotification(`Category "${newCat.name}" added`, 'success');
  };

  const updateCategory = async (id: string, updatedFields: Partial<Category>) => {
    const targetCategory = categories.find(c => c.id === id);
    const oldName = targetCategory?.name;
    const newName = updatedFields.name?.trim();
    const cleanFields: Partial<Category> = {
      ...updatedFields,
      ...(newName ? { name: newName, slug: updatedFields.slug?.trim() || slugify(newName) } : {}),
    };

    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        showNotification('Admin login required to edit categories.', 'error');
        return;
      }

      const dbPatch: Record<string, any> = {};
      if (cleanFields.name !== undefined) dbPatch.name = cleanFields.name;
      if (cleanFields.slug !== undefined) dbPatch.slug = cleanFields.slug;
      if (cleanFields.description !== undefined) dbPatch.description = cleanFields.description;
      if (cleanFields.image !== undefined) dbPatch.image = cleanFields.image;
      if (cleanFields.isEnabled !== undefined) dbPatch.is_enabled = cleanFields.isEnabled;

      const { data, error } = await supabase
        .from('categories')
        .update(dbPatch)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        showNotification(`Failed to update category: ${error.message}`, 'error');
        return;
      }

      const updatedCat = mapRowToCategory(data);
      setCategories(prev => prev.map(c => (c.id === id ? updatedCat : c)));

      if (oldName && newName && oldName !== newName) {
        const { error: prodSyncErr } = await supabase
          .from('products')
          .update({ category: newName })
          .eq('category', oldName);

        if (prodSyncErr) {
          showNotification(
            `Category renamed, but failed to sync products: ${prodSyncErr.message}`,
            'error'
          );
          return;
        }

        setProducts(prev =>
          prev.map(p => (p.category === oldName ? { ...p, category: newName } : p))
        );
        if (selectedCategory === oldName) {
          setSelectedCategory(newName);
        }
      }

      showNotification('Category updated in Supabase', 'success');
      return;
    }

    const apiRes = await fetch(`/api/categories/${id}`, {
      method: 'PUT',
      headers: getFallbackAuthHeaders(),
      body: JSON.stringify(cleanFields),
    }).catch(() => null);

    if (apiRes && !apiRes.ok) {
      showNotification('Failed to update category.', 'error');
      return;
    }

    setCategories(prev => prev.map(c => (c.id === id ? { ...c, ...cleanFields } : c)));

    if (oldName && newName && oldName !== newName) {
      const affectedProducts = products.filter(p => p.category === oldName);
      setProducts(prev =>
        prev.map(p => (p.category === oldName ? { ...p, category: newName } : p))
      );
      if (selectedCategory === oldName) {
        setSelectedCategory(newName);
      }
      for (const prod of affectedProducts) {
        try {
          await fetch(`/api/products/${prod.id}`, {
            method: 'PUT',
            headers: getFallbackAuthHeaders(),
            body: JSON.stringify({ category: newName }),
          });
        } catch {}
      }
    }

    showNotification('Category updated', 'success');
  };

  const deleteCategory = async (id: string) => {
    const target = categories.find(c => c.id === id);

    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        showNotification('Admin login required to delete categories.', 'error');
        return;
      }

      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) {
        showNotification(`Failed to delete category: ${error.message}`, 'error');
        return;
      }
    } else {
      const apiRes = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: getFallbackAuthHeaders(),
      }).catch(() => null);
      if (apiRes && !apiRes.ok) {
        showNotification('Failed to delete category.', 'error');
        return;
      }
    }

    setCategories(prev => prev.filter(c => c.id !== id));
    if (target && selectedCategory === target.name) {
      setSelectedCategory('ALL');
    }
    showNotification('Category deleted', 'info');
  };

  // ====================================================
  // ORDERS & TRACKING
  // ====================================================

  const placeOrder = async (orderData: {
    customerName: string;
    phone: string;
    email: string;
    address: string;
    district: string;
    thana: string;
    notes?: string;
    paymentMethod: PaymentMethod;
    paymentPhoneNumber?: string;
    transactionId?: string;
    paymentScreenshotUrl?: string;
  }): Promise<Order> => {
    const prefix = settings.store?.orderPrefix || 'DXS';
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const orderId = `${prefix}-${randomSuffix}`;

    const isInsideDhaka = orderData.district.toLowerCase().includes('dhaka');
    let deliveryFee = isInsideDhaka
      ? settings.delivery.insideDhakaCharge
      : settings.delivery.outsideDhakaCharge;

    if (
      settings.delivery.freeDeliveryThreshold > 0 &&
      cartSubtotal >= settings.delivery.freeDeliveryThreshold
    ) {
      deliveryFee = 0;
    }

    if (orderData.paymentMethod === 'cod' && settings.payment.codCharge > 0) {
      deliveryFee += settings.payment.codCharge;
    }

    const grandTotal = cartSubtotal + deliveryFee;
    const isMobileBanking = ['nagad', 'rocket', 'upay', 'bkash'].includes(orderData.paymentMethod);
    const advanceAmount =
      isMobileBanking && settings.payment.advanceDeliveryPolicyEnabled !== false
        ? deliveryFee
        : 0;
    const remainingCodAmount = Math.max(0, grandTotal - advanceAmount);

    const newOrder: Order = {
      id: orderId,
      customerName: orderData.customerName,
      phone: orderData.phone,
      email: orderData.email,
      address: orderData.address,
      district: orderData.district,
      thana: orderData.thana,
      notes: orderData.notes,
      items: cart.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.discountPrice ?? item.product.price,
        quantity: item.quantity,
        image:
          item.product.mainImage ||
          (item.product.images && item.product.images[0]) ||
          './placeholder-product.svg',
        sku: item.product.sku,
      })),
      subtotal: cartSubtotal,
      deliveryCharge: deliveryFee,
      total: grandTotal,
      advanceAmount,
      remainingCodAmount,
      paymentMethod: orderData.paymentMethod,
      paymentStatus: 'Pending',
      paymentPhoneNumber: orderData.paymentPhoneNumber,
      transactionId: orderData.transactionId,
      paymentScreenshotUrl: orderData.paymentScreenshotUrl,
      orderStatus: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      timeline: [
        {
          status: 'Order Placed',
          timestamp: new Date().toISOString(),
          note: `Order submitted via DX STORE. Payment: ${orderData.paymentMethod.toUpperCase()}${
            advanceAmount > 0 ? ` (Advance delivery charge: ৳${advanceAmount}, COD due: ৳${remainingCodAmount})` : ''
          }${orderData.transactionId ? ` • TrxID: ${orderData.transactionId}` : ''}${
            orderData.paymentScreenshotUrl ? ' • Screenshot uploaded' : ''
          }`,
        },
      ],
    };

    if (isSupabaseConfigured && supabase) {
      let res = await supabase.from('orders').insert(mapOrderToRow(newOrder, true));
      if (res.error && isMissingColumnError(res.error)) {
        res = await supabase.from('orders').insert(mapOrderToRow(newOrder, false));
      }
      if (res.error) {
        console.error('Supabase order insert error:', res.error);
        throw new Error(res.error.message || 'Failed to submit order to database.');
      }
    } else {
      try {
        await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newOrder),
        });
      } catch {}
    }

    setOrders(prev => [newOrder, ...prev]);

    setCustomers(prev => {
      const idx = prev.findIndex(c => c.phone === newOrder.phone);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          ordersCount: updated[idx].ordersCount + 1,
          totalSpent: updated[idx].totalSpent + newOrder.total,
          lastOrderDate: newOrder.createdAt,
          address: newOrder.address,
        };
        return updated;
      }
      return [
        {
          id: `cust-${Date.now()}`,
          name: newOrder.customerName,
          phone: newOrder.phone,
          email: newOrder.email,
          address: newOrder.address,
          district: newOrder.district,
          ordersCount: 1,
          totalSpent: newOrder.total,
          lastOrderDate: newOrder.createdAt,
        },
        ...prev,
      ];
    });

    setProducts(prevProducts =>
      prevProducts.map(p => {
        const orderedItem = newOrder.items.find(item => item.productId === p.id);
        if (orderedItem) {
          const newStock = Math.max(0, p.stock - orderedItem.quantity);
          return {
            ...p,
            stock: newStock,
            status: newStock === 0 ? 'out_of_stock' : p.status,
          };
        }
        return p;
      })
    );

    clearCart();
    return newOrder;
  };

  const trackOrderByQuery = async (query: string): Promise<Order | null> => {
    const raw = query.trim();
    const clean = raw.toLowerCase();
    if (!clean) return null;

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.rpc('track_order', { p_query: raw });
        if (error) {
          console.error('Supabase track_order RPC error:', error);
        } else if (Array.isArray(data) && data.length > 0) {
          return mapRowToOrder(data[0]);
        } else if (!isAdminAuthenticated) {
          return null;
        }
      } catch (err) {
        console.error('Supabase track_order lookup failed:', err);
      }
    }

    const cleanDigits = clean.replace(/[^0-9]/g, '');
    const localMatch = orders.find(
      o =>
        o.id.toLowerCase() === clean ||
        (cleanDigits.length >= 6 && o.phone.replace(/[^0-9]/g, '') === cleanDigits)
    );
    return localMatch || null;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, note?: string) => {
    const timestamp = new Date().toISOString();
    const target = orders.find(o => o.id === orderId);
    const updatedTimeline = [
      ...(target?.timeline || []),
      {
        status: `Status changed to ${status}`,
        timestamp,
        note: note || `Order updated to ${status} by admin.`,
      },
    ];

    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        showNotification('Admin login required to update orders.', 'error');
        return;
      }

      const { error } = await supabase
        .from('orders')
        .update({
          order_status: status,
          timeline: updatedTimeline,
          updated_at: timestamp,
        })
        .eq('id', orderId);

      if (error) {
        showNotification(`Failed to update order: ${error.message}`, 'error');
        return;
      }
    } else {
      const apiRes = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: getFallbackAuthHeaders(),
        body: JSON.stringify({ orderStatus: status, timeline: updatedTimeline }),
      }).catch(() => null);
      if (apiRes && !apiRes.ok) {
        showNotification('Failed to update order status.', 'error');
        return;
      }
    }

    setOrders(prev =>
      prev.map(ord =>
        ord.id === orderId
          ? {
              ...ord,
              orderStatus: status,
              updatedAt: timestamp,
              timeline: updatedTimeline,
            }
          : ord
      )
    );
    showNotification(`Order ${orderId} marked as ${status}`, 'success');
  };

  const updatePaymentStatus = async (orderId: string, status: PaymentStatus, note?: string) => {
    const timestamp = new Date().toISOString();
    const target = orders.find(o => o.id === orderId);
    const updatedTimeline = [
      ...(target?.timeline || []),
      {
        status: `Payment ${status}`,
        timestamp,
        note: note || `Payment verification changed to ${status} by admin verification desk.`,
      },
    ];

    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        showNotification('Admin login required to verify payments.', 'error');
        return;
      }

      const { error } = await supabase
        .from('orders')
        .update({
          payment_status: status,
          timeline: updatedTimeline,
          updated_at: timestamp,
        })
        .eq('id', orderId);

      if (error) {
        showNotification(`Failed to update payment status: ${error.message}`, 'error');
        return;
      }
    } else {
      const apiRes = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: getFallbackAuthHeaders(),
        body: JSON.stringify({ paymentStatus: status, timeline: updatedTimeline }),
      }).catch(() => null);
      if (apiRes && !apiRes.ok) {
        showNotification('Failed to update payment status.', 'error');
        return;
      }
    }

    setOrders(prev =>
      prev.map(ord =>
        ord.id === orderId
          ? {
              ...ord,
              paymentStatus: status,
              updatedAt: timestamp,
              timeline: updatedTimeline,
            }
          : ord
      )
    );
    showNotification(`Payment for ${orderId} updated to ${status}`, 'success');
  };

  const resetToDefaults = async () => {
    if (isSupabaseConfigured && supabase) {
      if (!isAdminAuthenticated) {
        showNotification('Admin login required to reset store defaults.', 'error');
        return;
      }

      const { error: settingsErr } = await supabase
        .from('store_settings')
        .upsert({ id: 'default', settings: initialStoreSettings }, { onConflict: 'id' });

      if (settingsErr) {
        showNotification(`Reset failed: ${settingsErr.message}`, 'error');
        return;
      }

      setSettings(initialStoreSettings);
      showNotification('Store settings reset to default configurations', 'info');
      return;
    }

    const apiRes = await fetch('/api/reset', {
      method: 'POST',
      headers: getFallbackAuthHeaders(),
    }).catch(() => null);
    if (apiRes && !apiRes.ok) {
      showNotification('Reset failed. Admin login required.', 'error');
      return;
    }

    setSettings(initialStoreSettings);
    setProducts(initialProducts);
    setCategories(initialCategories);
    setOrders(initialOrders);
    setCustomers(initialCustomers);
    showNotification('System reset to default configurations', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        settings,
        products,
        categories,
        orders,
        customers,
        cart,
        wishlistIds,
        isLoadingStorefront,
        isAdminAuthenticated,
        isPasswordRecovery,
        recoveryStatus,
        recoveryError,
        recoveryEmail,
        adminUser,
        adminToken,
        activeView,
        selectedCategory,
        selectedProductId,
        globalSearchQuery,
        trackingOrderId,
        notification,
        setActiveView,
        openResetPasswordPage,
        setSelectedCategory,
        setSelectedProductId,
        openProductDetail,
        setGlobalSearchQuery,
        setTrackingOrderId,
        showNotification,
        toggleWishlist,
        isWishlisted,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotal,
        cartSubtotal,
        cartCount,
        uploadPaymentScreenshot,
        getPaymentScreenshotUrl,
        placeOrder,
        trackOrderByQuery,
        loginAdmin,
        logoutAdmin,
        requestAdminPasswordReset,
        completePasswordRecovery,
        cancelPasswordRecovery,
        changeAdminPassword,
        uploadProductImage,
        uploadCategoryImage,
        updateSettings,
        addProduct,
        updateProduct,
        deleteProduct,
        duplicateProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        updateOrderStatus,
        updatePaymentStatus,
        resetToDefaults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
