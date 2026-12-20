import React, { useState, useMemo, useEffect } from 'react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';
import {
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Zap,
  Star,
  Truck,
  ShieldCheck,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';

interface ProductDetailsPageProps {
  product: Product;
  onDirectCheckout: (product: Product, quantity: number) => void;
}

export const ProductDetailsPage: React.FC<ProductDetailsPageProps> = ({
  product,
  onDirectCheckout,
}) => {
  const {
    settings,
    products,
    addToCart,
    toggleWishlist,
    isWishlisted,
    setActiveView,
    setSelectedCategory,
  } = useStore();

  const currency = settings.store?.currencySymbol || '৳';
  const wishlisted = isWishlisted(product.id);

  const gallery = useMemo(() => {
    const list: string[] = [];
    if (product.mainImage) list.push(product.mainImage);
    if (Array.isArray(product.images)) {
      for (const img of product.images) {
        if (img && !list.includes(img)) list.push(img);
      }
    }
    return list.length > 0 ? list : ['./placeholder-product.svg'];
  }, [product]);

  const [selectedImage, setSelectedImage] = useState<string>(gallery[0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specs'>('description');

  useEffect(() => {
    setSelectedImage(gallery[0]);
    setQuantity(1);
    setActiveTab('description');
  }, [product.id, gallery]);

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const displayPrice = hasDiscount ? (product.discountPrice as number) : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - displayPrice) / product.price) * 100)
    : 0;
  const savingsAmount = hasDiscount ? product.price - displayPrice : 0;

  const relatedProducts = useMemo(() => {
    return products
      .filter(
        p =>
          p.id !== product.id &&
          p.isVisible &&
          p.status !== 'inactive' &&
          p.status !== 'draft'
      )
      .sort((a, b) => {
        const sameA = a.category.toLowerCase() === product.category.toLowerCase() ? 1 : 0;
        const sameB = b.category.toLowerCase() === product.category.toLowerCase() ? 1 : 0;
        return sameB - sameA;
      })
      .slice(0, 6);
  }, [products, product]);

  const inStock = product.stock > 0;
  const hasRating = product.rating !== null && product.rating !== undefined && product.rating > 0;
  const hasSold = product.soldCount !== null && product.soldCount !== undefined && product.soldCount > 0;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-28 sm:pb-12 space-y-6">
      {/* Breadcrumb Bar */}
      <div className="flex items-center justify-between gap-2">
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setActiveView('home');
              window.location.hash = '#/';
            }}
            className="hover:text-[#f85606] whitespace-nowrap cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(product.category);
              setActiveView('shop');
              window.location.hash = '#/products';
            }}
            className="hover:text-[#f85606] whitespace-nowrap cursor-pointer"
          >
            {product.category || 'Products'}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-slate-700 font-medium truncate max-w-[180px] sm:max-w-xs">
            {product.name}
          </span>
        </nav>

        <button
          type="button"
          onClick={() => {
            setActiveView('shop');
            window.location.hash = '#/products';
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#f85606] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Products</span>
        </button>
      </div>

      {/* Main Contiguous Product Module */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-6 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left: Product Gallery */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative aspect-square w-full bg-slate-50 rounded-xl border border-slate-200/80 overflow-hidden flex items-center justify-center">
              <img
                src={selectedImage}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
                onError={e => {
                  const img = e.currentTarget;
                  if (!img.src.endsWith('placeholder-product.svg')) {
                    img.src = './placeholder-product.svg';
                  }
                }}
              />
              {hasDiscount && (
                <span className="absolute top-3 left-3 px-2 py-1 rounded-md bg-[#f85606] text-white text-xs font-bold tabular-nums shadow-sm">
                  -{discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Thumbnail Strip */}
            {gallery.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {gallery.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    aria-label={`View image ${idx + 1}`}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 shrink-0 bg-slate-50 transition-all cursor-pointer ${
                      selectedImage === img
                        ? 'border-[#f85606] ring-2 ring-[#f85606]/20'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={e => {
                        const target = e.currentTarget;
                        if (!target.src.endsWith('placeholder-product.svg')) {
                          target.src = './placeholder-product.svg';
                        }
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Purchase Panel */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {/* Brand & SKU metadata */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-semibold uppercase tracking-wide text-[#f85606]">
                    {product.category}
                  </span>
                  {product.brand && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-700 font-medium">Brand: {product.brand}</span>
                    </>
                  )}
                </div>
                {product.sku && <span className="text-slate-400">SKU: {product.sku}</span>}
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-900 leading-snug">
                {product.name}
              </h1>

              {/* Rating, Sold & Wishlist Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3 text-xs sm:text-sm">
                  {hasRating && (
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700 tabular-nums">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      {Number(product.rating).toFixed(1)} / 5
                    </span>
                  )}
                  {hasSold && (
                    <span className="text-slate-500 tabular-nums">
                      {product.soldCount} sold
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      inStock ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {inStock ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>In Stock ({product.stock})</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4" />
                        <span>Out of Stock</span>
                      </>
                    )}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    wishlisted
                      ? 'border-[#f85606] bg-[#fff2eb] text-[#f85606]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-[#f85606] hover:text-[#f85606]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#f85606]' : ''}`} />
                  <span>{wishlisted ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              {/* Price Block */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <div className="flex items-baseline flex-wrap gap-3">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#f85606] tabular-nums">
                    {currency}{displayPrice.toLocaleString()}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-base text-slate-400 line-through tabular-nums">
                        {currency}{product.price.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-[#f85606] bg-[#fff2eb] border border-[#f85606]/30 px-2 py-0.5 rounded tabular-nums">
                        Save {currency}{savingsAmount.toLocaleString()} (-{discountPercent}%)
                      </span>
                    </>
                  )}
                </div>
                {product.shortDescription && (
                  <p className="text-xs sm:text-sm text-slate-600 pt-1 leading-relaxed">
                    {product.shortDescription}
                  </p>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center flex-wrap gap-4 pt-1">
                <span className="text-sm font-semibold text-slate-700">Quantity</span>
                <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-slate-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.min(product.stock || 1, q + 1))}
                    disabled={!inStock || quantity >= product.stock}
                    aria-label="Increase quantity"
                    className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-xs sm:text-sm text-slate-500 tabular-nums">
                  Total: <strong className="text-slate-900">{currency}{(displayPrice * quantity).toLocaleString()}</strong>
                </span>
              </div>

              {/* Desktop Action Buttons */}
              <div className="hidden sm:grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => addToCart(product, quantity)}
                  disabled={!inStock}
                  className="h-12 px-5 rounded-xl bg-[#fff2eb] hover:bg-[#ffe4d6] text-[#f85606] border border-[#f85606]/40 font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDirectCheckout(product, quantity)}
                  disabled={!inStock}
                  className="h-12 px-5 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>

            {/* Delivery & Payment Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-4 border-t border-slate-100 text-xs">
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50">
                <Truck className="w-4 h-4 text-[#f85606] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800">Fast Delivery</p>
                  <p className="text-slate-500 tabular-nums">
                    Dhaka {currency}{settings.delivery.insideDhakaCharge} • Outside {currency}{settings.delivery.outsideDhakaCharge}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50">
                <Wallet className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800">Pay Delivery Advance</p>
                  <p className="text-slate-500">Nagad, Rocket, Upay & COD</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800">Verified Authentic</p>
                  <p className="text-slate-500">{product.warranty || 'Official Store Guarantee'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Description / Features / Specifications Tabs */}
      <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="flex items-center border-b border-slate-200 px-3 sm:px-6 gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('description')}
            className={`py-3.5 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'description'
                ? 'border-[#f85606] text-[#f85606]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Product Details
          </button>
          {product.specifications && product.specifications.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              className={`py-3.5 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'specs'
                  ? 'border-[#f85606] text-[#f85606]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Specifications ({product.specifications.length})
            </button>
          )}
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {activeTab === 'description' ? (
            <>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {product.description || product.shortDescription || 'Contact DX STORE for additional product specifications and details.'}
              </p>

              {product.features && product.features.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <h2 className="text-sm font-bold text-slate-900">Key Features</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <tbody>
                  {product.specifications.map((spec, idx) => (
                    <tr
                      key={idx}
                      className={idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}
                    >
                      <th className="py-2.5 px-4 font-semibold text-slate-600 w-2/5 sm:w-1/3 border-b border-slate-100">
                        {spec.label}
                      </th>
                      <td className="py-2.5 px-4 text-slate-800 border-b border-slate-100">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Related Products (2-Column Mobile Grid) */}
      {relatedProducts.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Related Products
            </h2>
            <button
              type="button"
              onClick={() => {
                setActiveView('shop');
                window.location.hash = '#/products';
              }}
              className="text-xs sm:text-sm font-semibold text-[#f85606] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {relatedProducts.map(rel => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Bottom Buy Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 px-3 py-2.5 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer ${
            wishlisted
              ? 'border-[#f85606] bg-[#fff2eb] text-[#f85606]'
              : 'border-slate-200 text-slate-600'
          }`}
        >
          <Heart className={`w-5 h-5 ${wishlisted ? 'fill-[#f85606]' : ''}`} />
        </button>
        <button
          type="button"
          onClick={() => addToCart(product, quantity)}
          disabled={!inStock}
          className="flex-1 h-11 rounded-xl bg-[#fff2eb] text-[#f85606] border border-[#f85606]/40 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Add to Cart</span>
        </button>
        <button
          type="button"
          onClick={() => onDirectCheckout(product, quantity)}
          disabled={!inStock}
          className="flex-1 h-11 rounded-xl bg-[#f85606] text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <Zap className="w-4 h-4 fill-current" />
          <span>Buy Now</span>
        </button>
      </div>
    </div>
  );
};
