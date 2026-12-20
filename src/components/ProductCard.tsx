import React from 'react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { Heart, Star, ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onSelectProduct?: (product: Product) => void;
  onDirectCheckout?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
}) => {
  const { settings, openProductDetail, toggleWishlist, isWishlisted, addToCart } = useStore();
  const currency = settings.store?.currencySymbol || '৳';

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const displayPrice = hasDiscount ? (product.discountPrice as number) : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - displayPrice) / product.price) * 100)
    : 0;

  const wishlisted = isWishlisted(product.id);

  // Single optional subtle promo badge (never spam multiple badges)
  const promoLabel =
    product.promoBadge?.trim() ||
    (product.stock <= 0
      ? 'Sold Out'
      : product.isNewArrival
      ? 'NEW'
      : product.isFeatured
      ? 'TOP'
      : '');

  const handleOpen = () => {
    if (onSelectProduct) {
      onSelectProduct(product);
    } else {
      openProductDetail(product);
    }
  };

  const formatSoldCount = (count: number) => {
    if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k sold`;
    return `${count} sold`;
  };

  const hasRating = product.rating !== null && product.rating !== undefined && product.rating > 0;
  const hasSold = product.soldCount !== null && product.soldCount !== undefined && product.soldCount > 0;

  return (
    <article
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen();
        }
      }}
      className="group relative bg-white rounded-xl border border-slate-200/80 hover:border-[#f85606]/40 overflow-hidden flex flex-col h-full cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#f85606]/40"
    >
      {/* Consistent Square Product Image */}
      <div className="relative aspect-square w-full bg-slate-50 overflow-hidden shrink-0">
        <img
          src={product.mainImage || (product.images && product.images[0]) || './placeholder-product.svg'}
          alt={product.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          onError={e => {
            const img = e.currentTarget;
            if (!img.src.endsWith('placeholder-product.svg')) {
              img.src = './placeholder-product.svg';
            }
          }}
        />

        {/* Single Optional Promotional Badge */}
        {promoLabel && (
          <span
            className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide leading-tight shadow-xs ${
              product.stock <= 0
                ? 'bg-slate-800/90 text-white'
                : 'bg-[#f85606] text-white'
            }`}
          >
            {promoLabel}
          </span>
        )}

        {/* Wishlist Heart Toggle */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 flex items-center justify-center shadow-xs transition-transform active:scale-90 cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              wishlisted ? 'fill-[#f85606] text-[#f85606]' : 'text-slate-500 hover:text-[#f85606]'
            }`}
          />
        </button>

        {/* Subtle Desktop Quick Add */}
        {product.stock > 0 && (
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              addToCart(product, 1);
            }}
            aria-label={`Add ${product.name} to cart`}
            className="hidden sm:flex absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[#f85606] hover:bg-[#e04b00] text-white items-center justify-center shadow-md opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Daraz-Style Clean Card Body */}
      <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between gap-1.5">
        <h3 className="text-[12.5px] sm:text-[13.5px] font-medium text-slate-800 leading-[1.35] line-clamp-2 min-h-[2.7em] group-hover:text-[#f85606] transition-colors">
          {product.name}
        </h3>

        <div className="space-y-1 mt-auto">
          {/* Current Price */}
          <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5">
            <span className="text-[15px] sm:text-[17px] font-bold text-[#f85606] tabular-nums leading-none">
              {currency}{displayPrice.toLocaleString()}
            </span>
          </div>

          {/* Previous Price & Discount Percentage */}
          <div className="flex items-center gap-1.5 min-h-[16px]">
            {hasDiscount ? (
              <>
                <span className="text-[11px] sm:text-xs text-slate-400 line-through tabular-nums">
                  {currency}{product.price.toLocaleString()}
                </span>
                <span className="text-[11px] font-semibold text-slate-700 tabular-nums">
                  -{discountPercent}%
                </span>
              </>
            ) : (
              <span className="text-[11px] text-slate-400 truncate">
                {product.brand || product.category}
              </span>
            )}
          </div>

          {/* Rating & Sold Count Row */}
          {(hasRating || hasSold) && (
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-0.5">
              {hasRating && (
                <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold tabular-nums">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                  <span className="text-slate-600">{Number(product.rating).toFixed(1)}</span>
                </span>
              )}
              {hasRating && hasSold && <span className="text-slate-300">|</span>}
              {hasSold && (
                <span className="text-slate-500 tabular-nums truncate">
                  {formatSoldCount(product.soldCount as number)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
