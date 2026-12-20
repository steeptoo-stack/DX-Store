import React from 'react';
import { useStore } from '../context/StoreContext';
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  ShieldCheck,
  Clock,
  Truck,
  Wallet,
  Facebook,
  Youtube,
  ShoppingBag,
} from 'lucide-react';

interface FooterProps {
  onOpenPolicy: (policy: 'privacy' | 'terms' | 'return' | 'delivery') => void;
  onOpenTrackOrder: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPolicy, onOpenTrackOrder }) => {
  const { settings, setActiveView, setSelectedCategory } = useStore();

  const phone = settings.contact.phone || '01761861680';
  const whatsapp = settings.contact.whatsapp || '01761861680';
  const email = settings.contact.email;
  const storeName = settings.store?.name || 'DX STORE';
  const pay = settings.payment;

  return (
    <footer className="relative z-10 bg-white border-t border-slate-200 text-slate-600 text-xs mt-8">
      {/* Service Highlights Strip */}
      <div className="border-b border-slate-100 bg-[#fafafa]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#fff2eb] text-[#f85606] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 text-xs truncate">Genuine Quality</p>
                <p className="text-[11px] text-slate-500 truncate">Verified products</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 text-xs truncate">Nationwide Delivery</p>
                <p className="text-[11px] text-slate-500 truncate">All 64 districts</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 text-xs truncate">Flexible Payment</p>
                <p className="text-[11px] text-slate-500 truncate">Nagad, Rocket, Upay, bKash</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 text-xs truncate">Fast Support</p>
                <p className="text-[11px] text-slate-500 truncate">WhatsApp & Hotline</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand */}
          <div className="md:col-span-4 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#f85606] text-white flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <p className="text-lg font-black text-slate-900 leading-none">{storeName}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {settings.store?.tagline || 'Everything You Need, All in One Store'}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              {settings.store?.description ||
                'Your trusted online store in Bangladesh for electronics, gadgets, fashion, accessories, and everyday essentials.'}
            </p>

            {/* Accepted Payments */}
            <div className="space-y-2 pt-1">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Accepted Payment Methods
              </p>
              <div className="flex flex-wrap gap-1.5">
                {pay.nagadEnabled !== false && (
                  <span className="px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-200 text-[11px] font-semibold text-orange-700">
                    Nagad: <span className="font-mono">{pay.nagadNumber}</span>
                  </span>
                )}
                {pay.rocketEnabled !== false && (
                  <span className="px-2.5 py-1 rounded-lg bg-purple-50 border border-purple-200 text-[11px] font-semibold text-purple-700">
                    Rocket: <span className="font-mono">{pay.rocketNumber}</span>
                  </span>
                )}
                {pay.upayEnabled !== false && (
                  <span className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-[11px] font-semibold text-sky-700">
                    Upay: <span className="font-mono">{pay.upayNumber}</span>
                  </span>
                )}
                {pay.bkashEnabled !== false && (
                  <span className="px-2.5 py-1 rounded-lg bg-pink-50 border border-pink-200 text-[11px] font-semibold text-pink-700">
                    bKash: <span className="font-mono">{pay.bkashNumber}</span>
                  </span>
                )}
                {pay.codEnabled !== false && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-[#059669]">
                    Cash on Delivery
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('home');
                    window.location.hash = '#/';
                    window.scrollTo(0, 0);
                  }}
                  className="hover:text-[#f85606] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('ALL');
                    setActiveView('shop');
                    window.location.hash = '#/products';
                    window.scrollTo(0, 0);
                  }}
                  className="hover:text-[#f85606] transition-colors cursor-pointer"
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('wishlist');
                    window.location.hash = '#/wishlist';
                    window.scrollTo(0, 0);
                  }}
                  className="hover:text-[#f85606] transition-colors cursor-pointer"
                >
                  My Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTrackOrder}
                  className="hover:text-[#f85606] transition-colors cursor-pointer"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('about');
                    window.location.hash = '#/about';
                    window.scrollTo(0, 0);
                  }}
                  className="hover:text-[#f85606] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Customer Policies
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('return')}
                  className="hover:text-[#f85606] transition-colors text-left cursor-pointer"
                >
                  Return & Refund Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('delivery')}
                  className="hover:text-[#f85606] transition-colors text-left cursor-pointer"
                >
                  Delivery Guidelines
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-[#f85606] transition-colors text-left cursor-pointer"
                >
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-[#f85606] transition-colors text-left cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Contact Us</h4>
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#f85606] shrink-0 mt-0.5" />
                <span className="leading-snug">{settings.contact.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#f85606] shrink-0" />
                <a href={`tel:${phone}`} className="font-mono hover:text-[#f85606] font-medium">
                  {phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#059669] shrink-0" />
                <span className="font-mono">WhatsApp: {whatsapp}</span>
              </div>
              {email && email !== 'Not configured' && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <a href={`mailto:${email}`} className="hover:text-[#f85606] break-all">
                    {email}
                  </a>
                </div>
              )}
            </div>

            <div className="pt-1 flex items-center gap-2">
              {settings.social.facebookUrl && (
                <a
                  href={settings.social.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#f85606] hover:text-white flex items-center justify-center transition-colors text-slate-600"
                  aria-label="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {settings.social.youtubeUrl && (
                <a
                  href={settings.social.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-600 hover:text-white flex items-center justify-center transition-colors text-slate-600"
                  aria-label="YouTube"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-100 py-4 px-4 pb-20 lg:pb-4 text-center text-[11px] text-slate-400">
        <p>{settings.website.copyrightText || `© 2026 ${storeName}. All rights reserved.`}</p>
      </div>
    </footer>
  );
};
