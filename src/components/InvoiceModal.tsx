import React from 'react';
import { Order } from '../types';
import { useStore } from '../context/StoreContext';
import { X, Printer } from 'lucide-react';

interface InvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  const { settings } = useStore();

  if (!order) return null;

  const currency = settings.store?.currencySymbol || '৳';
  const storeName = settings.store?.name || 'DX STORE';
  const advancePaid = order.advanceAmount ?? 0;
  const remainingCod = order.remainingCodAmount ?? Math.max(0, order.total - advancePaid);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white print:static"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:border-none"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Action Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#f85606] bg-[#fff2eb] px-2.5 py-1 rounded">
              INVOICE
            </span>
            <span className="text-xs text-slate-600 font-mono">#{order.id}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="h-9 px-4 rounded-lg bg-[#f85606] hover:bg-[#e04b00] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Invoice</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Body */}
        <div id="printable-invoice" className="p-6 sm:p-10 overflow-y-auto space-y-6 bg-white text-slate-900">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#f85606] flex items-center justify-center text-white font-black text-sm">
                  DX
                </div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900">{storeName}</h1>
              </div>
              <p className="text-xs text-slate-600 mt-1 max-w-sm">{settings.contact.address}</p>
              <p className="text-xs text-slate-600 font-mono mt-0.5">
                Phone: {settings.contact.phone} | WhatsApp: {settings.contact.whatsapp}
              </p>
              {settings.contact.email && settings.contact.email !== 'Not configured' && (
                <p className="text-xs text-slate-600 font-mono">Email: {settings.contact.email}</p>
              )}
            </div>

            <div className="sm:text-right space-y-1">
              <span className="text-xl font-black text-[#f85606]">INVOICE</span>
              <p className="text-sm font-mono font-bold text-slate-900">#{order.id}</p>
              <p className="text-xs text-slate-600 font-mono">
                {new Date(order.createdAt).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
              <div className="pt-1">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold uppercase border ${
                    order.paymentStatus === 'Verified'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  Payment: {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold uppercase tracking-wider text-slate-500 mb-1">Bill To</p>
              <p className="font-bold text-sm text-slate-900">{order.customerName}</p>
              <p className="font-mono text-slate-700">Phone: {order.phone}</p>
              {order.email && <p className="text-slate-600">Email: {order.email}</p>}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold uppercase tracking-wider text-slate-500 mb-1">Ship To</p>
              <p className="text-slate-900 font-medium">{order.address}</p>
              <p className="text-slate-700">Thana: {order.thana}</p>
              <p className="text-slate-700">District: {order.district}</p>
              {order.notes && <p className="text-[11px] text-amber-700 italic">Note: {order.notes}</p>}
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Item</th>
                  <th className="py-2.5 px-3">SKU</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{item.name}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px]">{item.sku}</td>
                    <td className="py-2.5 px-3 font-mono text-center">{item.quantity}</td>
                    <td className="py-2.5 px-3 font-mono text-right">
                      {currency}
                      {item.price.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-right font-bold">
                      {currency}
                      {(item.price * item.quantity).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <p className="font-bold text-slate-700 uppercase tracking-wider mb-1">
                Payment Details
              </p>
              <p>
                Method: <span className="font-bold uppercase">{order.paymentMethod}</span>
              </p>
              {order.transactionId && (
                <p>
                  TrxID: <span className="font-mono font-bold">{order.transactionId}</span>
                </p>
              )}
              {order.paymentPhoneNumber && (
                <p>
                  Sender Phone: <span className="font-mono">{order.paymentPhoneNumber}</span>
                </p>
              )}
              <p>
                Status: <span className="font-bold">{order.paymentStatus}</span>
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Product Subtotal</span>
                <span className="font-mono font-semibold text-slate-900">
                  {currency}
                  {order.subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge ({order.district})</span>
                <span className="font-mono text-slate-900">
                  {currency}
                  {order.deliveryCharge.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                <span>Total Order Value</span>
                <span className="font-mono">
                  {currency}
                  {order.total.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[#f85606] font-bold">
                <span>Advance Paid</span>
                <span className="font-mono">
                  {currency}
                  {advancePaid.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[#059669] font-extrabold text-sm">
                <span>Remaining COD Due</span>
                <span className="font-mono">
                  {currency}
                  {remainingCod.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-end gap-6 text-xs text-slate-500">
            <div className="space-y-1">
              <p className="font-semibold text-slate-700">Terms & Support</p>
              <p>• Keep this invoice for warranty and replacement claims.</p>
              <p>• Helpline: {settings.contact.phone || '01761861680'}</p>
            </div>
            <div className="text-center sm:text-right space-y-2">
              <div className="h-9 border-b border-dashed border-slate-400 w-44 mx-auto sm:ml-auto" />
              <p className="font-mono text-[11px]">Authorized Signatory / {storeName}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
