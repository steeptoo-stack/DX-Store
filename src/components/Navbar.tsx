import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import {
  Search,
  ShoppingCart,
  Heart,
  Menu,
  X,
  Truck,
  ChevronDown,
  Phone,
  MessageCircle,
  Lock,
  Home,
  LayoutGrid,
  User,
  ShoppingBag,
  Tag,
} from 'lucide-react';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenTrackOrder: () => void;
  onOpenAdminLogin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCart,
  onOpenTrackOrder,
  onOpenAdminLogin,
}) => {
  const {
    settings,
    cartCount,
    wishlistIds,
    categories,
    activeView,
    setActiveView,
    setSelectedCategory,
    globalSearchQuery,
    setGlobalSearchQuery,
    isAdminAuthenticated,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(globalSearchQuery);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalSearch(globalSearchQuery);
  }, [globalSearchQuery]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const phone = settings.contact.phone || '01761861680';
  const whatsappNumber = settings.contact.whatsapp || '01761861680';
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');
  const storeName = settings.store?.name || 'DX STORE';
  const tagline = settings.store?.tagline || 'Everything You Need, All in One Store';
  const waUrl = `https://wa.me/88${
    cleanWhatsApp.startsWith('88') ? cleanWhatsApp.slice(2) : cleanWhatsApp
  }?text=${encodeURIComponent(`Hello ${storeName}! I have an inquiry regarding your products.`)}`;

  const handleNavClick = (view: string) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    setCategoryDropdownOpen(false);
    if (view === 'home') {
      window.location.hash = '#/';
    } else if (view === 'shop') {
      window.location.hash = '#/products';
    } else if (view === 'wishlist') {
      window.location.hash = '#/wishlist';
    } else if (view === 'about') {
      window.location.hash = '#/about';
    } else if (view === 'contact') {
      window.location.hash = '#/contact';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalSearchQuery(localSearch.trim());
    setActiveView('shop');
    window.location.hash = '#/products';
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enabledCategories = categories.filter(c => c.isEnabled);

  return (
    <>
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-[0_1px_6px_rgba(15,23,42,0.06)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* Primary Row */}
          <div className="flex items-center justify-between h-16 sm:h-[68px] gap-2 sm:gap-4">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group shrink-0 text-left focus:outline-none"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#f85606] text-white flex items-center justify-center shadow-sm shadow-[#f85606]/25 group-hover:bg-[#e04b00] transition-colors shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg sm:text-xl font-black tracking-tight text-slate-900 whitespace-nowrap leading-none">
                    {storeName}
                  </span>
                  <span className="hidden xs:inline-block text-[9px] font-bold uppercase tracking-wider px-1 py-0.5 rounded bg-[#fff2eb] text-[#f85606] border border-[#f85606]/20 leading-none">
                    BD
                  </span>
                </div>
                <p className="hidden sm:block text-[10px] text-slate-500 font-medium truncate max-w-[180px] leading-tight mt-0.5">
                  {tagline}
                </p>
              </div>
            </button>

            {/* Desktop Inline Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex flex-1 max-w-xl items-center relative"
            >
              <input
                type="text"
                value={localSearch}
                onChange={e => setLocalSearch(e.target.value)}
                placeholder={`Search in ${storeName}...`}
                aria-label="Search products"
                className="w-full h-10 pl-4 pr-24 rounded-xl bg-[#f5f5f5] border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-[#f85606] focus:outline-none focus:ring-2 focus:ring-[#f85606]/15 transition-all"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    setGlobalSearchQuery('');
                  }}
                  aria-label="Clear search"
                  className="absolute right-16 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1 top-1 bottom-1 px-4 rounded-lg bg-[#f85606] hover:bg-[#e04b00] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* Action Icons */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {/* Track Order (Desktop) */}
              <button
                type="button"
                onClick={onOpenTrackOrder}
                className="hidden lg:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:text-[#f85606] hover:bg-[#fff2eb] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Truck className="w-4 h-4 text-[#059669]" />
                <span>Track Order</span>
              </button>

              {/* Wishlist */}
              <button
                type="button"
                onClick={() => handleNavClick('wishlist')}
                aria-label="Wishlist"
                className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  activeView === 'wishlist'
                    ? 'bg-[#fff2eb] text-[#f85606]'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#f85606]'
                }`}
              >
                <Heart className="w-5 h-5" />
                {wishlistIds.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#f85606] text-white text-[10px] font-bold flex items-center justify-center leading-none tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </button>

              {/* Cart */}
              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Shopping Cart"
                className="relative h-10 px-2.5 sm:px-3 rounded-xl flex items-center gap-1.5 text-slate-800 hover:bg-[#fff2eb] hover:text-[#f85606] transition-colors shrink-0 cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="hidden xl:inline text-xs font-semibold whitespace-nowrap">Cart</span>
                {cartCount > 0 && (
                  <span className="absolute top-1 left-6 sm:static sm:min-w-[20px] min-w-[16px] h-4 sm:h-5 px-1 rounded-full bg-[#f85606] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center leading-none tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Admin */}
              <button
                type="button"
                onClick={() => {
                  if (isAdminAuthenticated) {
                    setActiveView('admin');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    onOpenAdminLogin();
                  }
                }}
                aria-label="Admin Portal"
                className={`h-10 px-2.5 sm:px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
                  isAdminAuthenticated
                    ? 'bg-[#fff2eb] border-[#f85606]/30 text-[#f85606]'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </button>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
                className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <form onSubmit={handleSearchSubmit} className="md:hidden pb-2.5 flex items-center relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              placeholder={`Search products in ${storeName}...`}
              aria-label="Search products mobile"
              className="w-full h-10 pl-9 pr-20 rounded-xl bg-[#f5f5f5] border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-[#f85606] focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1 top-1 h-8 px-3 rounded-lg bg-[#f85606] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Search
            </button>
          </form>

          {/* Secondary Desktop Navigation Row */}
          <nav className="hidden md:flex items-center justify-between h-10 border-t border-slate-100 text-xs font-semibold text-slate-600">
            <div className="flex items-center gap-6">
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setCategoryDropdownOpen(v => !v)}
                  className="flex items-center gap-1.5 text-slate-800 hover:text-[#f85606] transition-colors py-1.5 cursor-pointer whitespace-nowrap"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[#f85606]" />
                  <span>Categories</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                      categoryDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {categoryDropdownOpen && (
                  <div className="absolute left-0 top-full mt-1 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 max-h-80 overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('ALL');
                        handleNavClick('shop');
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-bold text-[#f85606] hover:bg-[#fff2eb] rounded-xl flex items-center justify-between cursor-pointer"
                    >
                      <span>All Categories</span>
                      <Tag className="w-3.5 h-3.5" />
                    </button>
                    {enabledCategories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.name);
                          handleNavClick('shop');
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:text-[#f85606] hover:bg-[#fff2eb] rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer"
                      >
                        {cat.image ? (
                          <img
                            src={cat.image}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 rounded-md object-cover bg-slate-100 shrink-0"
                            onError={e => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                            <Tag className="w-3 h-3" />
                          </div>
                        )}
                        <span className="truncate">{cat.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`transition-colors whitespace-nowrap cursor-pointer ${
                  activeView === 'home' ? 'text-[#f85606]' : 'hover:text-[#f85606]'
                }`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  handleNavClick('shop');
                }}
                className={`transition-colors whitespace-nowrap cursor-pointer ${
                  activeView === 'shop' ? 'text-[#f85606]' : 'hover:text-[#f85606]'
                }`}
              >
                Products
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className={`transition-colors whitespace-nowrap cursor-pointer ${
                  activeView === 'about' ? 'text-[#f85606]' : 'hover:text-[#f85606]'
                }`}
              >
                About
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className={`transition-colors whitespace-nowrap cursor-pointer ${
                  activeView === 'contact' ? 'text-[#f85606]' : 'hover:text-[#f85606]'
                }`}
              >
                Contact
              </button>
            </div>

            <div className="flex items-center gap-4 text-[11px] font-medium text-slate-500">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#059669] hover:underline whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Support</span>
              </a>
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center gap-1 hover:text-slate-800 whitespace-nowrap font-mono"
              >
                <Phone className="w-3.5 h-3.5 text-[#f85606]" />
                <span>{phone}</span>
              </a>
            </div>
          </nav>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-3 py-4 space-y-3 shadow-lg">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`h-11 px-3 rounded-xl text-left text-sm font-semibold ${
                  activeView === 'home'
                    ? 'bg-[#fff2eb] text-[#f85606]'
                    : 'bg-[#f5f5f5] text-slate-700'
                }`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  handleNavClick('shop');
                }}
                className={`h-11 px-3 rounded-xl text-left text-sm font-semibold ${
                  activeView === 'shop'
                    ? 'bg-[#fff2eb] text-[#f85606]'
                    : 'bg-[#f5f5f5] text-slate-700'
                }`}
              >
                All Products
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className={`h-11 px-3 rounded-xl text-left text-sm font-semibold ${
                  activeView === 'about'
                    ? 'bg-[#fff2eb] text-[#f85606]'
                    : 'bg-[#f5f5f5] text-slate-700'
                }`}
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className={`h-11 px-3 rounded-xl text-left text-sm font-semibold ${
                  activeView === 'contact'
                    ? 'bg-[#fff2eb] text-[#f85606]'
                    : 'bg-[#f5f5f5] text-slate-700'
                }`}
              >
                Contact
              </button>
            </div>

            {enabledCategories.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Shop by Category
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {enabledCategories.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.name);
                        handleNavClick('shop');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#f5f5f5] text-slate-700 text-xs font-medium hover:bg-[#fff2eb] hover:text-[#f85606]"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTrackOrder();
                }}
                className="w-full h-11 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-[#059669] text-sm font-semibold flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <Truck className="w-4 h-4" /> Track My Order
                </span>
                <span className="text-xs opacity-75">Order ID / Phone</span>
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 rounded-xl bg-[#059669] text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp ({whatsappNumber})
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Fixed Mobile Bottom Navigation Bar (hidden on Product Details & Admin views) */}
      {activeView !== 'product' && activeView !== 'admin' && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 shadow-[0_-2px_10px_rgba(15,23,42,0.06)] h-16 px-1"
        >
          <div className="grid grid-cols-5 h-full">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                activeView === 'home' ? 'text-[#f85606]' : 'text-slate-500'
              }`}
            >
              <Home className="w-5 h-5" />
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL');
                handleNavClick('shop');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                activeView === 'shop' ? 'text-[#f85606]' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-5 h-5" />
              <span>Products</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('wishlist')}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                activeView === 'wishlist' ? 'text-[#f85606]' : 'text-slate-500'
              }`}
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-2 right-1/2 translate-x-4 min-w-[15px] h-[15px] px-1 rounded-full bg-[#f85606] text-white text-[9px] font-bold flex items-center justify-center leading-none tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
              <span>Wishlist</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-slate-500 cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-2 right-1/2 translate-x-4 min-w-[15px] h-[15px] px-1 rounded-full bg-[#f85606] text-white text-[9px] font-bold flex items-center justify-center leading-none tabular-nums">
                  {cartCount}
                </span>
              )}
              <span>Cart</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isAdminAuthenticated) {
                  setActiveView('admin');
                } else {
                  onOpenTrackOrder();
                }
              }}
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-slate-500 cursor-pointer"
            >
              <User className="w-5 h-5" />
              <span>{isAdminAuthenticated ? 'Admin' : 'Track'}</span>
            </button>
          </div>
        </nav>
      )}
    </>
  );
};
