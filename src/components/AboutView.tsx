import React from 'react';
import { useStore } from '../context/StoreContext';
import { Target, Eye, CheckCircle2 } from 'lucide-react';

export const AboutView: React.FC = () => {
  const { settings, setActiveView } = useStore();
  const ab = settings.about;
  const storeName = settings.store?.name || 'DX STORE';

  return (
    <div className="py-8 sm:py-12 px-3 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 text-center space-y-3 shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#f85606] bg-[#fff2eb] px-3 py-1 rounded-full">
          About {storeName}
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          {ab.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {ab.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#fff2eb] text-[#f85606] flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Our Mission</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{ab.mission}</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Eye className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Our Vision</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{ab.vision}</p>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Quality, Reliability & Customer Trust</h2>
        <p className="text-sm text-slate-600 leading-relaxed">{ab.companyInfo}</p>
      </div>

      <div className="space-y-4">
        <div className="text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Why Shop with {storeName}</h2>
          <p className="text-xs text-slate-500 mt-1">Our promise to customers across Bangladesh</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {ab.whyChooseUs.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">{item}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center pt-2">
        <button
          type="button"
          onClick={() => {
            setActiveView('shop');
            window.location.hash = '#/products';
          }}
          className="h-11 px-8 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm transition-colors cursor-pointer"
        >
          Browse All Products
        </button>
      </div>
    </div>
  );
};
