import React, { useState, useMemo } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { PromoBanner } from './components/PromoBanner';
import { ProductCard } from './components/ProductCard';
import { ProductsPage } from './components/ProductsPage';
import { ProductDetailsPage } from './components/ProductDetailsPage';
import { AccountWishlistView } from './components/AccountWishlistView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { OrderTrackModal } from './components/OrderTrackModal';
import { InvoiceModal } from './components/InvoiceModal';
import { AdminPanel } from './components/AdminPanel';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ResetPasswordPage } from './components/ResetPasswordPage';
import { AboutView } from './components/AboutView';
import { ContactView } from './components/ContactView';
import { PolicyModal } from './components/PolicyModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Product, Order } from './types';
import {
  ShieldCheck,
  ArrowRight,
  Tag,
  PackageOpen,
} from 'lucide-react';

const MainApp: React.FC = () => {
  const {
    settings,
    products,
    categories,
    orders,
    activeView,
    setActiveView,
    setSelectedCategory,
    selectedProductId,
    openProductDetail,
    trackingOrderId,
    setTrackingOrderId,
    isAdminAuthenticated,
    isLoadingStorefront,
    notification,
    addToCart,
  } = useStore();

  // Modals state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackOrderOpen, setIsTrackOrderOpen] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);
  const [activePolicy, setActivePolicy] = useState<'privacy' | 'terms' | 'return' | 'delivery' | null>(null);

  const visibleProducts = useMemo(
    () => products.filter(p => p.isVisible && p.status !== 'inactive' && p.status !== 'draft'),
    [products]
  );

  const enabledCategories = useMemo(
    () => categories.filter(c => c.isEnabled),
    [categories]
  );

  const featuredProducts = useMemo(
    () => visibleProducts.filter(p => p.isFeatured),
    [visibleProducts]
  );

  const newArrivals = useMemo(
    () => visibleProducts.filter(p => p.isNewArrival),
    [visibleProducts]
  );

  const selectedProduct = useMemo(
    () =>
      selectedProductId
        ? products.find(p => p.id === selectedProductId || p.slug === selectedProductId) || null
        : null,
    [products, selectedProductId]
  );

  const handleDirectCheckout = (product: Product, quantity = 1) => {
    addToCart(product, quantity);
    setIsCheckoutOpen(true);
  };

  const navigateToProducts = (cat = 'ALL') => {
    setSelectedCategory(cat);
    setActiveView('shop');
    window.location.hash = '#/products';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dedicated Password Recovery Page (handles valid tokens, expired links, and manual requests)
  if (activeView === 'reset-password') {
    return (
      <ResetPasswordPage
        onBackToStore={() => {
          setActiveView('home');
          try {
            if (/\/reset-password\/?$/i.test(window.location.pathname)) {
              window.history.pushState(null, '', '/');
            } else if (window.location.hash.startsWith('#/reset-password')) {
              window.location.hash = '#/';
            }
          } catch {}
        }}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onOpenAdminPanel={() => {
          setActiveView('admin');
          try {
            if (/\/reset-password\/?$/i.test(window.location.pathname)) {
              window.history.pushState(null, '', '/');
            } else if (window.location.hash.startsWith('#/reset-password')) {
              window.location.hash = '#/';
            }
          } catch {}
        }}
      />
    );
  }

  // Full-screen Admin Console when authenticated
  if (activeView === 'admin' && isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-bold text-white text-sm truncate">DX STORE Control Center</span>
            <span className="hidden sm:inline-block text-[11px] bg-[#f85606]/20 text-orange-300 border border-[#f85606]/40 px-2 py-0.5 rounded font-mono whitespace-nowrap">
              Live Admin
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveView('home');
              window.location.hash = '#/';
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>Back to Store</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </header>

        <AdminPanel onOpenInvoice={ord => setSelectedInvoiceOrder(ord)} />

        {selectedInvoiceOrder && (
          <InvoiceModal
            order={selectedInvoiceOrder}
            onClose={() => setSelectedInvoiceOrder(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-slate-900 flex flex-col selection:bg-[#f85606] selection:text-white">
      {/* Announcement Bar */}
      <AnnouncementBar />

      {/* Header & Navigation */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTrackOrder={() => setIsTrackOrderOpen(true)}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
      />

      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-20 right-3 sm:right-5 z-50 max-w-sm pointer-events-none">
          <div
            className={`px-4 py-3 rounded-xl border shadow-lg flex items-center gap-2 text-xs font-semibold ${
              notification.type === 'error'
                ? 'bg-red-50 text-red-800 border-red-200'
                : notification.type === 'info'
                ? 'bg-white text-slate-800 border-slate-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full">
        {/* HOME VIEW */}
        {activeView === 'home' && (
          <div className="space-y-6 sm:space-y-8 pb-8">
            <HeroBanner />

            {/* Shop by Category Grid */}
            {enabledCategories.length > 0 && (
              <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                    Categories
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateToProducts('ALL')}
                    className="text-xs font-bold text-[#f85606] hover:underline flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>See All</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3">
                  {enabledCategories.slice(0, 12).map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => navigateToProducts(cat.name)}
                      className="group bg-white border border-slate-200 hover:border-[#f85606]/40 rounded-xl p-2.5 sm:p-3 flex flex-col items-center text-center gap-2 transition-all hover:shadow-sm cursor-pointer"
                    >
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#f5f5f5] overflow-hidden flex items-center justify-center shrink-0">
                        {cat.image ? (
                          <img
                            src={cat.image}
                            alt={cat.name}
                            referrerPolicy="no-referrer"
                            onError={e => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <Tag className="w-5 h-5 text-[#f85606]" />
                        )}
                      </div>
                      <span className="text-[11px] sm:text-xs font-semibold text-slate-700 group-hover:text-[#f85606] line-clamp-2 leading-tight">
                        {cat.name}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Featured Products (ALWAYS 2 columns side-by-side on mobile) */}
            {settings.homepage.showFeatured && featuredProducts.length > 0 && (
              <section
                id="home-featured-section"
                className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                      Featured Products
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToProducts('ALL')}
                    className="text-xs font-bold text-[#f85606] hover:underline flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>View All</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {featuredProducts.slice(0, 10).map(prod => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onSelectProduct={openProductDetail}
                      onDirectCheckout={handleDirectCheckout}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Promo Banner */}
            <PromoBanner />

            {/* New Arrivals (ALWAYS 2 columns side-by-side on mobile) */}
            {settings.homepage.showNewArrivals && newArrivals.length > 0 && (
              <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                    New Arrivals
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateToProducts('ALL')}
                    className="text-xs font-bold text-[#f85606] hover:underline flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Shop New</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {newArrivals.slice(0, 10).map(prod => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onSelectProduct={openProductDetail}
                      onDirectCheckout={handleDirectCheckout}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Just For You / All Products Grid (ALWAYS 2 columns on mobile) */}
            <section
              id="products-section"
              className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                  Just For You
                </h2>
                <button
                  type="button"
                  onClick={() => navigateToProducts('ALL')}
                  className="text-xs font-bold text-[#f85606] hover:underline flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>All Products</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {isLoadingStorefront ? (
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-white rounded-xl border border-slate-200 overflow-hidden animate-pulse"
                    >
                      <div className="aspect-square bg-slate-200" />
                      <div className="p-2.5 space-y-2">
                        <div className="h-3 bg-slate-200 rounded w-4/5" />
                        <div className="h-3 bg-slate-200 rounded w-2/5" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : visibleProducts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
                  <PackageOpen className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-800">No products available yet</p>
                  <p className="text-xs text-slate-500">
                    Add products from the Admin Panel to display them here.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {visibleProducts.slice(0, 12).map(prod => (
                      <ProductCard
                        key={prod.id}
                        product={prod}
                        onSelectProduct={openProductDetail}
                        onDirectCheckout={handleDirectCheckout}
                      />
                    ))}
                  </div>

                  <div className="pt-3 text-center">
                    <button
                      type="button"
                      onClick={() => navigateToProducts('ALL')}
                      className="h-11 px-8 rounded-xl bg-white hover:bg-[#fff2eb] text-[#f85606] border border-[#f85606]/40 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                    >
                      Browse All Products ({visibleProducts.length})
                    </button>
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {/* DEDICATED PRODUCTS PAGE */}
        {activeView === 'shop' && <ProductsPage />}

        {/* DEDICATED FULL-PAGE PRODUCT DETAILS */}
        {activeView === 'product' &&
          (selectedProduct ? (
            <ProductDetailsPage
              product={selectedProduct}
              onDirectCheckout={handleDirectCheckout}
            />
          ) : (
            <ProductsPage />
          ))}

        {/* WISHLIST VIEW */}
        {activeView === 'wishlist' && (
          <AccountWishlistView onOpenTrackOrder={() => setIsTrackOrderOpen(true)} />
        )}

        {/* ABOUT VIEW */}
        {activeView === 'about' && <AboutView />}

        {/* CONTACT VIEW */}
        {activeView === 'contact' && <ContactView />}
      </main>

      {/* Footer */}
      <Footer
        onOpenPolicy={p => setActivePolicy(p)}
        onOpenTrackOrder={() => setIsTrackOrderOpen(true)}
      />

      {/* Floating WhatsApp */}
      <FloatingWhatsApp />

      {/* Modals & Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderPlaced={orderId => {
          setSuccessOrderId(orderId);
        }}
      />

      {successOrderId && (
        <OrderSuccessModal
          orderId={successOrderId}
          onClose={() => setSuccessOrderId(null)}
          onTrackOrder={ordId => {
            setSuccessOrderId(null);
            setTrackingOrderId(ordId);
            setIsTrackOrderOpen(true);
          }}
          onPrintInvoice={ordId => {
            const ord = orders.find(o => o.id === ordId);
            if (ord) {
              setSelectedInvoiceOrder(ord);
            }
            setSuccessOrderId(null);
          }}
        />
      )}

      <OrderTrackModal
        isOpen={isTrackOrderOpen}
        onClose={() => {
          setIsTrackOrderOpen(false);
          setTrackingOrderId(null);
        }}
        initialOrderId={trackingOrderId}
      />

      {selectedInvoiceOrder && (
        <InvoiceModal
          order={selectedInvoiceOrder}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      )}

      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccess={() => {
          setIsAdminLoginOpen(false);
          setActiveView('admin');
        }}
      />

      {activePolicy && (
        <PolicyModal policyType={activePolicy} onClose={() => setActivePolicy(null)} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MainApp />
    </StoreProvider>
  );
}
