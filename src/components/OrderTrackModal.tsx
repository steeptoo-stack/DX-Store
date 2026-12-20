import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';
import { X, Search, Truck, AlertCircle, Package } from 'lucide-react';

interface OrderTrackModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialOrderId?: string | null;
}

export const OrderTrackModal: React.FC<OrderTrackModalProps> = ({
  isOpen,
  onClose,
  initialOrderId,
}) => {
  const { settings, trackOrderByQuery } = useStore();
  const [searchInput, setSearchInput] = useState(initialOrderId || '');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const lastTrackedRef = React.useRef<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      lastTrackedRef.current = null;
      return;
    }
    if (initialOrderId && initialOrderId.trim()) {
      const cleanId = initialOrderId.trim();
      if (lastTrackedRef.current === cleanId) return;
      lastTrackedRef.current = cleanId;
      setSearchInput(cleanId);
      setIsSearching(true);
      trackOrderByQuery(cleanId)
        .then(match => {
          setSearchedOrder(match || null);
          setHasSearched(true);
        })
        .finally(() => setIsSearching(false));
    }
  }, [isOpen, initialOrderId, trackOrderByQuery]);

  if (!isOpen) return null;

  const currency = settings.store?.currencySymbol || '৳';

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchInput.trim();
    if (!query) return;

    setIsSearching(true);
    try {
      const match = await trackOrderByQuery(query);
      setSearchedOrder(match || null);
      setHasSearched(true);
    } finally {
      setIsSearching(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Shipped':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'Processing':
        return 'text-purple-700 bg-purple-50 border-purple-200';
      case 'Confirmed':
        return 'text-[#f85606] bg-[#fff2eb] border-[#f85606]/30';
      case 'Cancelled':
        return 'text-red-700 bg-red-50 border-red-200';
      default:
        return 'text-amber-700 bg-amber-50 border-amber-200';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#f85606]" />
            <h2 className="text-base font-bold text-slate-900">Track Your Order</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1 bg-[#f5f5f5]">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Order ID (e.g. DXS-82914) or Phone"
              className="flex-1 h-11 px-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 font-mono focus:outline-none focus:border-[#f85606]"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="h-11 px-5 rounded-xl bg-[#f85606] hover:bg-[#e04b00] text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              <span>{isSearching ? 'Searching...' : 'Track'}</span>
            </button>
          </form>

          {hasSearched &&
            (searchedOrder ? (
              <div className="space-y-4 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <span className="text-[11px] text-slate-500">Order ID</span>
                    <p className="text-lg font-black font-mono text-[#f85606]">{searchedOrder.id}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(
                        searchedOrder.orderStatus
                      )}`}
                    >
                      {searchedOrder.orderStatus}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        searchedOrder.paymentStatus === 'Verified'
                          ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                          : searchedOrder.paymentStatus === 'Rejected'
                          ? 'text-red-700 bg-red-50 border-red-200'
                          : 'text-amber-700 bg-amber-50 border-amber-200'
                      }`}
                    >
                      Payment: {searchedOrder.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-slate-500">Recipient</p>
                    <p className="text-slate-900 font-semibold">{searchedOrder.customerName}</p>
                    <p className="text-slate-600 font-mono">{searchedOrder.phone}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Delivery Destination</p>
                    <p className="text-slate-900">
                      {searchedOrder.address &&
                      searchedOrder.address.trim().toLowerCase() !==
                        searchedOrder.district.trim().toLowerCase()
                        ? `${searchedOrder.address}, ${searchedOrder.district}`
                        : searchedOrder.district || searchedOrder.address}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-[#fafafa] border border-slate-100 rounded-xl text-xs space-y-1">
                  <p className="text-slate-600">
                    Method:{' '}
                    <span className="text-slate-900 font-bold uppercase">
                      {searchedOrder.paymentMethod}
                    </span>
                  </p>
                  {searchedOrder.transactionId && (
                    <p className="text-slate-600">
                      TrxID:{' '}
                      <span className="font-mono text-slate-900 font-bold">
                        {searchedOrder.transactionId}
                      </span>
                    </p>
                  )}
                  <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1">
                    <span className="text-slate-600">
                      Total:{' '}
                      <strong className="text-slate-900 tabular-nums">
                        {currency}
                        {searchedOrder.total.toLocaleString()}
                      </strong>
                    </span>
                    <span className="text-[#f85606]">
                      Advance:{' '}
                      <strong className="tabular-nums">
                        {currency}
                        {(searchedOrder.advanceAmount ?? 0).toLocaleString()}
                      </strong>
                    </span>
                    <span className="text-[#059669]">
                      Remaining COD:{' '}
                      <strong className="tabular-nums">
                        {currency}
                        {(
                          searchedOrder.remainingCodAmount ??
                          Math.max(0, searchedOrder.total - (searchedOrder.advanceAmount ?? 0))
                        ).toLocaleString()}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Items ({searchedOrder.items.length})
                  </p>
                  {searchedOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-[#fafafa] border border-slate-100"
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <Package className="w-3.5 h-3.5 text-[#f85606] shrink-0" />
                        <span className="text-slate-800 truncate">{item.name}</span>
                      </div>
                      <span className="font-semibold text-slate-600 tabular-nums shrink-0">
                        {item.quantity} × {currency}
                        {item.price}
                      </span>
                    </div>
                  ))}
                </div>

                {searchedOrder.timeline?.length > 0 && (
                  <div className="space-y-2.5 pt-3 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Status Timeline
                    </p>
                    <div className="space-y-3 pl-2.5 border-l-2 border-slate-200">
                      {searchedOrder.timeline.map((log, idx) => (
                        <div key={idx} className="relative pl-4 space-y-0.5">
                          <span className="absolute -left-[15px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#f85606]" />
                          <div className="flex items-center justify-between text-[11px] gap-2">
                            <span className="font-bold text-slate-900">{log.status}</span>
                            <span className="text-slate-400 font-mono">
                              {new Date(log.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">{log.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl space-y-2">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                <p className="text-sm font-bold text-slate-800">No order found</p>
                <p className="text-xs text-slate-500">
                  Please check your Order ID or contact our hotline at{' '}
                  {settings.contact.phone || '01761861680'}.
                </p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
