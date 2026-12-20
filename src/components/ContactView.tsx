import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Phone, MessageCircle, Mail, MapPin, Clock, Send } from 'lucide-react';

export const ContactView: React.FC = () => {
  const { settings, showNotification } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const storeName = settings.store?.name || 'DX STORE';
  const hotline = settings.contact.phone || '01761861680';
  const whatsapp = settings.contact.whatsapp || '01761861680';
  const cleanWA = whatsapp.replace(/[^0-9]/g, '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      showNotification('Please fill in your name, phone, and message', 'error');
      return;
    }

    const waText = `Hello ${storeName}!
Inquiry from Website:
Name: ${name}
Phone: ${phone}
Message: ${message}`;

    const waUrl = `https://wa.me/88${
      cleanWA.startsWith('88') ? cleanWA.slice(2) : cleanWA
    }?text=${encodeURIComponent(waText)}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showNotification('Inquiry opened in WhatsApp Support', 'success');
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="py-8 sm:py-12 px-3 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#f85606] bg-[#fff2eb] px-3 py-1 rounded-full">
          Customer Support
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Contact {storeName}</h1>
        <p className="text-sm text-slate-600">
          {settings.contact.supportMessage ||
            'Call or WhatsApp our support desk for product inquiries, order updates, and quotations.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-5">
            <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-2.5">
              Get in Touch Directly
            </h3>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#fff2eb] text-[#f85606] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Customer Hotline</p>
                <a
                  href={`tel:${hotline}`}
                  className="text-sm font-bold font-mono text-slate-900 hover:text-[#f85606]"
                >
                  {hotline}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">WhatsApp Instant Chat</p>
                <span className="text-sm font-bold font-mono text-[#059669]">{whatsapp}</span>
                <p className="text-[11px] text-slate-400">Fast response during operating hours</p>
              </div>
            </div>

            {settings.contact.email && settings.contact.email !== 'Not configured' && (
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Official Email</p>
                  <a
                    href={`mailto:${settings.contact.email}`}
                    className="text-xs font-mono text-slate-800 hover:text-[#f85606] break-all"
                  >
                    {settings.contact.email}
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-[#f85606]" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Store Address</p>
                <p className="text-xs text-slate-700 leading-snug">{settings.contact.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Operating Hours</p>
                <p className="text-xs text-slate-700">{settings.contact.businessHours}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-4"
          >
            <div>
              <h3 className="font-bold text-slate-900 text-base">Send a Product Inquiry</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Questions about specifications, stock, or delivery? Message us directly.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Asif Mahmud"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#f5f5f5] border border-slate-200 text-sm text-slate-900 focus:bg-white focus:border-[#f85606] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#f5f5f5] border border-slate-200 text-sm font-mono text-slate-900 focus:bg-white focus:border-[#f85606] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Tell us about your order or product question..."
                  className="w-full p-3.5 rounded-xl bg-[#f5f5f5] border border-slate-200 text-sm text-slate-900 focus:bg-white focus:border-[#f85606] focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send Message via WhatsApp</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
