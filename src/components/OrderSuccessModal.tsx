import React from 'react';
import { useStore } from '../context/StoreContext';
import { CheckCircle, MessageCircle, Truck, Printer } from 'lucide-react';

interface OrderSuccessModalProps {
  orderId: string | null;
  onClose: () => void;
  onTrackOrder: (orderId: string) => void;
  onPrintInvoice: (orderId: string) => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  orderId,
  onClose,
  onTrackOrder,
  onPrintInvoice,
}) => {
  const { orders, settings } = useStore();

  if (!orderId) return null;

  const order = orders.find(o => o.id === orderId);
  if (!order) return null;

  const currency = settings.store?.currencySymbol || '৳';
  const storeName = settings.store?.name || 'DX STORE';
  const whatsappNumber = settings.contact.whatsapp || '01761861680';
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');

  const advancePaid = order.advanceAmount ?? 0;
  const remainingCod = order.remainingCodAmount ?? Math.max(0, order.total - advancePaid);

  const waMessage = `Hello ${storeName}!
I have placed Order #${order.id}.
Customer: ${order.customerName}
Phone: ${order.phone}
Total: ${currency}${order.total}
Advance (${order.paymentMethod.toUpperCase()}): ${currency}${advancePaid}
Remaining COD: ${currency}${remainingCod}${
    order.transactionId ? `\nTrxID: ${order.transactionId}` : ''
  }${order.paymentScreenshotUrl ? `\nPayment Screenshot Uploaded` : ''}
Please confirm my order!`;

  const waUrl = `https://wa.me/88${
    cleanWhatsApp.startsWith('88') ? cleanWhatsApp.slice(2) : cleanWhatsApp
  }?text=${encodeURIComponent(waMessage)}`;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden p-5 sm:p-8 space-y-5 text-center"
        onClick={e => e.stopPropagation()}
      >
        <div className="mx-auto w-14 h-14 rounded-full bg-emerald-100 text-[#059669] flex items-center justify-center">
          <CheckCircle className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#059669] bg-emerald-50 px-3 py-1 rounded-full">
            Order Placed Successfully
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 pt-1">
            Thank you, {order.customerName}!
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Your order has been received and is pending verification.
          </p>
        </div>

        <div className="bg-[#fafafa] border border-slate-200 rounded-xl p-4 text-left space-y-3 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 gap-2">
            <div>
              <p className="text-slate-500">Order ID</p>
              <p className="text-lg font-black font-mono text-[#f85606]">{order.id}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500">Total Value</p>
              <p className="text-lg font-extrabold text-slate-900 tabular-nums">
                {currency}
                {order.total.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 rounded-lg bg-[#fff2eb] border border-[#f85606]/20">
              <p className="text-[10px] font-semibold text-slate-600">Advance ({order.paymentMethod.toUpperCase()})</p>
              <p className="text-sm font-extrabold text-[#f85606] tabular-nums">
                {currency}
                {advancePaid.toLocaleString()}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <p className="text-[10px] font-semibold text-slate-600">Remaining COD</p>
              <p className="text-sm font-extrabold text-[#059669] tabular-nums">
                {currency}
                {remainingCod.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="space-y-1 text-slate-600">
            <p>
              Phone: <span className="font-mono font-semibold text-slate-900">{order.phone}</span>
            </p>
            <p>
              Address:{' '}
              <span className="text-slate-800">
                {order.address}, {order.thana}, {order.district}
              </span>
            </p>
            {order.transactionId && (
              <p>
                TrxID:{' '}
                <span className="font-mono font-bold text-slate-900">{order.transactionId}</span>
              </p>
            )}
            {order.paymentScreenshotUrl && (
              <p className="text-[#059669] font-semibold">
                Payment screenshot uploaded for verification
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Confirm on WhatsApp ({whatsappNumber})</span>
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onTrackOrder(order.id);
              }}
              className="h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Truck className="w-4 h-4 text-[#f85606]" />
              <span>Track Order</span>
            </button>

            <button
              type="button"
              onClick={() => onPrintInvoice(order.id)}
              className="h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#059669]" />
              <span>Print Invoice</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="text-xs font-semibold text-slate-500 hover:text-[#f85606] underline cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};
