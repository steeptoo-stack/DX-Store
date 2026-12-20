import React from 'react';
import { useStore } from '../context/StoreContext';
import { X, FileText } from 'lucide-react';

interface PolicyModalProps {
  policyType: 'privacy' | 'terms' | 'return' | 'delivery' | null;
  onClose: () => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({ policyType, onClose }) => {
  const { settings } = useStore();

  if (!policyType) return null;

  let title = '';
  let content = '';

  switch (policyType) {
    case 'privacy':
      title = 'Privacy Policy';
      content = settings.policies.privacyPolicy;
      break;
    case 'terms':
      title = 'Terms & Conditions';
      content = settings.policies.termsAndConditions;
      break;
    case 'return':
      title = 'Return & Refund Policy';
      content = settings.policies.returnAndRefundPolicy;
      break;
    case 'delivery':
      title = 'Delivery Policy';
      content = settings.policies.deliveryPolicy;
      break;
  }

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#f85606]" />
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {content}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 text-right">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
