import React from 'react';
import { useStore } from '../context/StoreContext';
import { MessageCircle } from 'lucide-react';

export const FloatingWhatsApp: React.FC = () => {
  const { settings, activeView } = useStore();
  const whatsappNumber = settings.contact.whatsapp || '01761861680';
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
  const storeName = settings.store?.name || 'DX STORE';

  if (activeView === 'admin') return null;

  const waUrl = `https://wa.me/88${
    cleanNumber.startsWith('88') ? cleanNumber.slice(2) : cleanNumber
  }?text=${encodeURIComponent(`Hello ${storeName}! I have an inquiry about your products.`)}`;

  return (
    <aside
      aria-label="WhatsApp Support"
      className={`fixed right-3 sm:right-5 z-20 ${
        activeView === 'product' ? 'bottom-24 lg:bottom-6' : 'bottom-20 lg:bottom-6'
      }`}
    >
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with ${storeName} on WhatsApp at ${whatsappNumber}`}
        className="flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:px-4 bg-[#059669] hover:bg-emerald-700 text-white font-bold rounded-full shadow-lg shadow-emerald-900/20 transition-colors"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline text-xs whitespace-nowrap">WhatsApp</span>
      </a>
    </aside>
  );
};
