import React from 'react';
import { useStore } from '../context/StoreContext';
import { X, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Minus, Plus } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onProceedToCheckout,
}) => {
  const { cart, removeFromCart, updateCartQuantity, cartSubtotal, settings } = useStore();
  const currency = settings.store?.currencySymbol || '৳';
  const freeThreshold = settings.delivery.freeDeliveryThreshold || 0;
  const isFreeDelivery = freeThreshold > 0 && cartSubtotal >= freeThreshold;
  const progressPercent =
    freeThreshold > 0 ? Math.min(100, Math.round((cartSubtotal / freeThreshold) * 100)) : 0;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-8 sm:pl-10">
        <div
          className="w-screen max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-4 sm:px-5 py-4 border-b border-slate-200 bg-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#f85606]" />
              <h2 className="text-base font-bold text-slate-900">Shopping Cart</h2>
              <span className="text-[11px] bg-[#fff2eb] text-[#f85606] px-2 py-0.5 rounded-full font-bold tabular-nums">
                {cart.length}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Delivery Progress */}
          {freeThreshold > 0 && cart.length > 0 && (
            <div className="px-4 sm:px-5 py-3 bg-[#fafafa] border-b border-slate-100 text-xs">
              {isFreeDelivery ? (
                <div className="text-[#059669] font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>You unlocked Free Delivery across Bangladesh!</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Add{' '}
                      <strong className="text-slate-900 tabular-nums">
                        {currency}
                        {(freeThreshold - cartSubtotal).toLocaleString()}
                      </strong>{' '}
                      more for Free Delivery
                    </span>
                    <span className="font-semibold text-[#f85606] tabular-nums">
                      {progressPercent}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#f85606] transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Items */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 bg-[#f5f5f5]">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-300">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-base font-bold text-slate-800">Your cart is empty</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Add products to your cart to place an order.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-6 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              cart.map(({ product, quantity }) => {
                const itemPrice = product.discountPrice ?? product.price;
                return (
                  <div
                    key={product.id}
                    className="p-3 bg-white border border-slate-200 rounded-xl flex items-center gap-3"
                  >
                    <img
                      src={
                        product.mainImage ||
                        (product.images && product.images[0]) ||
                        './placeholder-product.svg'
                      }
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 object-cover rounded-lg border border-slate-100 bg-slate-50 shrink-0"
                      onError={e => {
                        const img = e.target as HTMLImageElement;
                        if (!img.src.endsWith('placeholder-product.svg')) {
                          img.src = './placeholder-product.svg';
                        }
                      }}
                    />

                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-slate-900 line-clamp-2 leading-snug">
                        {product.name}
                      </h4>
                      <p className="text-sm font-bold text-[#f85606] tabular-nums mt-0.5">
                        {currency}
                        {itemPrice.toLocaleString()}
                      </p>

                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-[#f5f5f5] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity - 1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-slate-900 tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity + 1)}
                            aria-label="Increase quantity"
                            disabled={quantity >= product.stock}
                            className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label="Remove item"
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-slate-200 bg-white space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Product Subtotal</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {currency}
                    {cartSubtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Delivery Charge</span>
                  <span>
                    {isFreeDelivery ? (
                      <span className="text-[#059669] font-semibold">FREE</span>
                    ) : (
                      'Selected at checkout'
                    )}
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
                  <span>Subtotal</span>
                  <span className="text-lg font-extrabold text-[#f85606] tabular-nums">
                    {currency}
                    {cartSubtotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full h-12 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
