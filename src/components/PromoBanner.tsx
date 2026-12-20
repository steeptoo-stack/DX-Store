import React from 'react';
import { useStore } from '../context/StoreContext';
import { ArrowRight, Truck, Wallet } from 'lucide-react';

export const PromoBanner: React.FC = () => {
  const { settings, setActiveView, setSelectedCategory } = useStore();
  const hp = settings.homepage;

  if (!hp.bannerEnabled) return null;

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
      <div className="rounded-2xl overflow-hidden border border-[#f85606]/20 bg-gradient-to-r from-[#fff2eb] via-white to-[#fff7f3] shadow-[0_1px_6px_rgba(15,23,42,0.04)]">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center">
          <div className="md:col-span-8 p-5 sm:p-8 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f85606] text-white text-[11px] font-bold">
              <Wallet className="w-3.5 h-3.5" />
              <span>Easy Advance Delivery COD</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug text-balance">
              {hp.bannerTitle || 'Pay Only Delivery Charge in Advance'}
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
              {hp.bannerSubtitle ||
                'Confirm your order by sending only the delivery charge via Nagad, Rocket, Upay, or bKash. Pay the remaining product price in cash upon delivery.'}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setActiveView('shop');
                  window.location.hash = '#/products';
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="h-10 px-5 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-xs sm:text-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>{hp.bannerBtnText || 'Shop Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#059669]">
                <Truck className="w-4 h-4" />
                <span>Inside Dhaka ৳{settings.delivery.insideDhakaCharge} • Outside ৳{settings.delivery.outsideDhakaCharge}</span>
              </span>
            </div>
          </div>

          <div className="hidden md:block md:col-span-4 h-full min-h-[200px] bg-slate-100">
            <img
              src={hp.bannerImage || './placeholder-product.svg'}
              alt={hp.bannerTitle || 'Special Offer'}
              referrerPolicy="no-referrer"
              onError={e => {
                const img = e.target as HTMLImageElement;
                if (!img.src.endsWith('placeholder-product.svg')) {
                  img.src = './placeholder-product.svg';
                }
              }}
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
