import React from 'react';
import { useStore } from '../context/StoreContext';
import { ArrowRight, ShieldCheck, Truck, Wallet } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  const { settings, setActiveView, setSelectedCategory } = useStore();
  const hp = settings.homepage;
  const storeName = settings.store?.name || 'DX STORE';

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-5">
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Left Content */}
          <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fff2eb] text-[#f85606] text-[11px] sm:text-xs font-bold border border-[#f85606]/15">
              <span>{hp.heroBadge || 'Everything You Need, All in One Store'}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-900 leading-[1.15] text-balance">
              {hp.heroTitle || 'Everything You Need, All in One Store'}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              {hp.heroSubtitle ||
                `Shop genuine electronics, gadgets, fashion, and home essentials at ${storeName} with fast nationwide delivery across Bangladesh.`}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setActiveView('shop');
                  window.location.hash = '#/products';
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="h-11 px-6 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm shadow-sm shadow-[#f85606]/25 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>{hp.heroBtnText || 'Shop All Products'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('home-featured-section');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    setActiveView('shop');
                  }
                }}
                className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Deals
              </button>
            </div>

            {/* Trust strip */}
            <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 sm:gap-4 text-[11px] sm:text-xs text-slate-600">
              <div className="flex items-center gap-1.5 min-w-0">
                <Truck className="w-4 h-4 text-[#f85606] shrink-0" />
                <span className="truncate font-medium">64-District Delivery</span>
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <Wallet className="w-4 h-4 text-[#059669] shrink-0" />
                <span className="truncate font-medium">COD Available</span>
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate font-medium">Authentic Warranty</span>
              </div>
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-5 relative bg-slate-100 aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px]">
            <img
              src={hp.heroImage || './placeholder-product.svg'}
              alt={`${storeName} Featured Showcase`}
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
