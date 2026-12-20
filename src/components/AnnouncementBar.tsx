import React from 'react';
import { useStore } from '../context/StoreContext';
import { Phone, ShieldCheck, Truck } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  const { settings } = useStore();

  if (!settings.website.announcementBarEnabled) {
    return null;
  }

  const phone = settings.contact.phone || '01761861680';
  const text =
    settings.website.announcementBarText ||
    'Nationwide Cash on Delivery — Pay only delivery charge in advance';

  return (
    <div className="bg-[#f85606] text-white text-[11px] sm:text-xs py-1.5 px-3 sm:px-4 relative z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 font-medium truncate">
          <Truck className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{text}</span>
        </div>

        <div className="hidden sm:flex items-center gap-3 shrink-0 text-[11px] font-medium">
          <span className="hidden md:inline-flex items-center gap-1 text-white/95">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% Genuine Products</span>
          </span>
          <span className="hidden md:inline-block text-white/40">|</span>
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-1 hover:underline font-mono whitespace-nowrap"
          >
            <Phone className="w-3 h-3" />
            <span>{phone}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
