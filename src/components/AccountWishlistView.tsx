import React, { useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';
import { Heart, Truck, ShoppingBag, ChevronRight } from 'lucide-react';

interface AccountWishlistViewProps {
  onOpenTrackOrder: () => void;
}

export const AccountWishlistView: React.FC<AccountWishlistViewProps> = ({
  onOpenTrackOrder,
}) => {
  const { products, wishlistIds, setActiveView } = useStore();

  const savedProducts = useMemo(
    () =>
      products.filter(
        p =>
          wishlistIds.includes(p.id) &&
          p.isVisible &&
          p.status !== 'inactive' &&
          p.status !== 'draft'
      ),
    [products, wishlistIds]
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <button
              type="button"
              onClick={() => {
                setActiveView('home');
                window.location.hash = '#/';
              }}
              className="hover:text-[#f85606] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-800 font-medium">Wishlist & Orders</span>
          </nav>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            My Saved Wishlist ({savedProducts.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenTrackOrder}
          className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-white hover:bg-[#fff2eb] text-[#f85606] border border-[#f85606]/40 text-sm font-bold shadow-xs cursor-pointer"
        >
          <Truck className="w-4 h-4" />
          <span>Track My Order</span>
        </button>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center mx-auto text-[#f85606]">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-800">
            Your wishlist is empty
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
            Tap the heart icon on any product to save it here for quick access later.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveView('shop');
              window.location.hash = '#/products';
            }}
            className="mt-2 inline-flex items-center gap-2 px-6 h-11 rounded-lg bg-[#f85606] hover:bg-[#e04b00] text-white text-sm font-bold cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Explore Products</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {savedProducts.map(prod => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      )}
    </div>
  );
};
