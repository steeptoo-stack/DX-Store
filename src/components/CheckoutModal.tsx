import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { PaymentMethod } from '../types';
import {
  DEFAULT_ADVANCE_DELIVERY_NOTICE,
  DEFAULT_PAYMENT_PROOF_NOTICE,
} from '../data/initialData';
import {
  X,
  ShieldCheck,
  Copy,
  Check,
  Truck,
  AlertCircle,
  Lock,
  Upload,
  Trash2,
  Image as ImageIcon,
  Loader2,
  Wallet,
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderPlaced: (orderId: string) => void;
}

interface MethodMeta {
  id: PaymentMethod;
  label: string;
  number?: string;
  type?: string;
  instructions?: string;
  enabled: boolean;
  accentBg: string;
  accentBorder: string;
  badgeClass: string;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderPlaced,
}) => {
  const { cart, cartSubtotal, settings, placeOrder, uploadPaymentScreenshot, showNotification } =
    useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState<'Dhaka' | 'Outside Dhaka'>('Dhaka');
  const [thana, setThana] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const pay = settings.payment;

  const allMethods: MethodMeta[] = [
    {
      id: 'nagad',
      label: 'Nagad',
      number: pay.nagadNumber || '01721216545',
      type: pay.nagadType || 'Send Money',
      instructions: pay.nagadInstructions,
      enabled: pay.nagadEnabled !== false && pay.nagadNumber !== 'Not configured',
      accentBg: 'bg-orange-50',
      accentBorder: 'border-orange-500',
      badgeClass: 'bg-orange-100 text-orange-700',
    },
    {
      id: 'rocket',
      label: 'Rocket',
      number: pay.rocketNumber || '01721216545',
      type: pay.rocketType || 'Send Money',
      instructions: pay.rocketInstructions,
      enabled: pay.rocketEnabled !== false && pay.rocketNumber !== 'Not configured',
      accentBg: 'bg-purple-50',
      accentBorder: 'border-purple-500',
      badgeClass: 'bg-purple-100 text-purple-700',
    },
    {
      id: 'upay',
      label: 'Upay',
      number: pay.upayNumber || '01721216545',
      type: pay.upayType || 'Send Money',
      instructions: pay.upayInstructions,
      enabled: pay.upayEnabled !== false && pay.upayNumber !== 'Not configured',
      accentBg: 'bg-sky-50',
      accentBorder: 'border-sky-500',
      badgeClass: 'bg-sky-100 text-sky-700',
    },
    {
      id: 'bkash',
      label: 'bKash',
      number: pay.bkashNumber || '01761861680',
      type: pay.bkashType || 'Send Money',
      instructions: pay.bkashInstructions,
      enabled: pay.bkashEnabled !== false && pay.bkashNumber !== 'Not configured',
      accentBg: 'bg-pink-50',
      accentBorder: 'border-pink-500',
      badgeClass: 'bg-pink-100 text-pink-700',
    },
    {
      id: 'cod',
      label: 'Cash on Delivery',
      instructions: pay.codInstructions,
      enabled: pay.codEnabled !== false,
      accentBg: 'bg-emerald-50',
      accentBorder: 'border-emerald-500',
      badgeClass: 'bg-emerald-100 text-emerald-700',
    },
  ];
  const availableMethods = allMethods.filter(m => m.enabled);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(() => {
    if (availableMethods.length > 0) return availableMethods[0].id;
    return 'nagad';
  });

  // Ensure selected method stays valid if admin updates payment settings
  useEffect(() => {
    if (availableMethods.length > 0 && !availableMethods.some(m => m.id === paymentMethod)) {
      setPaymentMethod(availableMethods[0].id);
    }
  }, [availableMethods, paymentMethod]);

  // Manual payment verification inputs
  const [paymentPhoneNumber, setPaymentPhoneNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingScreenshot, setIsUploadingScreenshot] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    return () => {
      if (screenshotPreview) {
        URL.revokeObjectURL(screenshotPreview);
      }
    };
  }, [screenshotPreview]);

  if (!isOpen) return null;

  const currency = settings.store?.currencySymbol || '৳';
  const isInsideDhaka = district === 'Dhaka';
  let deliveryFee = isInsideDhaka
    ? settings.delivery.insideDhakaCharge
    : settings.delivery.outsideDhakaCharge;

  if (
    settings.delivery.freeDeliveryThreshold > 0 &&
    cartSubtotal >= settings.delivery.freeDeliveryThreshold
  ) {
    deliveryFee = 0;
  }

  const codCharge =
    paymentMethod === 'cod' && settings.payment.codCharge > 0 ? settings.payment.codCharge : 0;

  const grandTotal = cartSubtotal + deliveryFee + codCharge;

  const isMobileBanking = paymentMethod !== 'cod';
  const advancePolicyActive = pay.advanceDeliveryPolicyEnabled !== false;

  // Under the advance delivery policy, customers pay ONLY delivery charge in advance via mobile banking
  const advanceAmount = isMobileBanking
    ? advancePolicyActive
      ? deliveryFee
      : grandTotal
    : 0;
  const remainingCodAmount = Math.max(0, grandTotal - advanceAmount);

  const selectedMeta = availableMethods.find(m => m.id === paymentMethod);
  const advanceNoticeText =
    pay.advanceDeliveryNotice?.trim() || DEFAULT_ADVANCE_DELIVERY_NOTICE;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedNumber(label);
    showNotification(`Copied ${text}`, 'success');
    setTimeout(() => setCopiedNumber(null), 2200);
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setFormErrors(prev => ({
        ...prev,
        paymentProof: 'Only JPG, JPEG, PNG, and WEBP image files are supported.',
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormErrors(prev => ({
        ...prev,
        paymentProof: 'Screenshot file must be smaller than 5MB.',
      }));
      return;
    }

    if (screenshotPreview) {
      URL.revokeObjectURL(screenshotPreview);
    }
    setScreenshotFile(file);
    setScreenshotPreview(URL.createObjectURL(file));
    setFormErrors(prev => {
      const next = { ...prev };
      delete next.paymentProof;
      return next;
    });
  };

  const handleRemoveScreenshot = () => {
    if (screenshotPreview) {
      URL.revokeObjectURL(screenshotPreview);
    }
    setScreenshotFile(null);
    setScreenshotPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validate = () => {
    const errors: { [key: string]: string } = {};

    if (!customerName.trim()) {
      errors.customerName = 'Please enter your full name';
    }

    if (!phone.trim()) {
      errors.phone = 'Mobile phone number is required';
    } else {
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      if (cleanPhone.length < 11) {
        errors.phone = 'Please enter a valid 11-digit phone number (e.g. 017xxxxxxxx)';
      }
    }

    if (!thana.trim()) {
      errors.thana = 'Thana / Upazila is required';
    }

    if (!address.trim()) {
      errors.address = 'Detailed delivery address is required';
    }

    // IMPORTANT RULE: Transaction ID OR Payment Screenshot — either ONE is sufficient
    if (isMobileBanking && advanceAmount > 0) {
      const hasTrxId = transactionId.trim().length > 0;
      const hasScreenshot = Boolean(screenshotFile);
      if (!hasTrxId && !hasScreenshot) {
        errors.paymentProof = DEFAULT_PAYMENT_PROOF_NOTICE;
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showNotification('Please complete the required fields', 'error');
      return;
    }

    if (cart.length === 0) {
      showNotification('Your cart is empty', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      let uploadedProofUrl: string | undefined;
      if (isMobileBanking && screenshotFile) {
        setIsUploadingScreenshot(true);
        const uploaded = await uploadPaymentScreenshot(screenshotFile);
        uploadedProofUrl = uploaded.url;
        setIsUploadingScreenshot(false);
      }

      const order = await placeOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        district,
        thana: thana.trim(),
        notes: notes.trim(),
        paymentMethod,
        paymentPhoneNumber: paymentPhoneNumber.trim() || undefined,
        transactionId: transactionId.trim().toUpperCase() || undefined,
        paymentScreenshotUrl: uploadedProofUrl,
      });

      handleRemoveScreenshot();
      onClose();
      onOrderPlaced(order.id);
    } catch (err: any) {
      showNotification(err?.message || 'Failed to place order. Please try again.', 'error');
    } finally {
      setIsUploadingScreenshot(false);
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#fff2eb] text-[#f85606] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                Checkout
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500">
                Complete delivery & payment details
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-4 sm:p-6 flex-1 bg-[#f5f5f5]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
            {/* Left Column: Delivery Info */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#f85606] text-white text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  <span>Delivery Information</span>
                </h3>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className={`w-full h-11 px-3.5 rounded-xl bg-[#f5f5f5] border text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#f85606] ${
                        formErrors.customerName ? 'border-red-500' : 'border-slate-200'
                      }`}
                    />
                    {formErrors.customerName && (
                      <p className="text-[11px] text-red-600 mt-1">{formErrors.customerName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="017xxxxxxxx"
                        className={`w-full h-11 px-3.5 rounded-xl bg-[#f5f5f5] border text-sm font-mono text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#f85606] ${
                          formErrors.phone ? 'border-red-500' : 'border-slate-200'
                        }`}
                      />
                      {formErrors.phone && (
                        <p className="text-[11px] text-red-600 mt-1">{formErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#f5f5f5] border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#f85606]"
                      />
                    </div>
                  </div>

                  {/* Region Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Delivery Area <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setDistrict('Dhaka')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          district === 'Dhaka'
                            ? 'bg-[#fff2eb] border-[#f85606] text-slate-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-bold text-xs">Inside Dhaka</p>
                        <p className="text-xs font-bold text-[#f85606] tabular-nums mt-0.5">
                          {currency}
                          {settings.delivery.insideDhakaCharge}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {settings.delivery.estimatedDeliveryInside}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDistrict('Outside Dhaka')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          district === 'Outside Dhaka'
                            ? 'bg-[#fff2eb] border-[#f85606] text-slate-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-bold text-xs">Outside Dhaka</p>
                        <p className="text-xs font-bold text-[#f85606] tabular-nums mt-0.5">
                          {currency}
                          {settings.delivery.outsideDhakaCharge}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {settings.delivery.estimatedDeliveryOutside}
                        </p>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Thana / Upazila <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={thana}
                      onChange={e => setThana(e.target.value)}
                      placeholder="e.g. Dhanmondi, Uttara, Mirpur, Sadar"
                      className={`w-full h-11 px-3.5 rounded-xl bg-[#f5f5f5] border text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#f85606] ${
                        formErrors.thana ? 'border-red-500' : 'border-slate-200'
                      }`}
                    />
                    {formErrors.thana && (
                      <p className="text-[11px] text-red-600 mt-1">{formErrors.thana}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Delivery Address <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      placeholder="House / Flat / Road / Area / Landmark"
                      className={`w-full p-3 rounded-xl bg-[#f5f5f5] border text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#f85606] ${
                        formErrors.address ? 'border-red-500' : 'border-slate-200'
                      }`}
                    />
                    {formErrors.address && (
                      <p className="text-[11px] text-red-600 mt-1">{formErrors.address}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Delivery Notes <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="e.g. Call before delivery"
                      className="w-full h-10 px-3.5 rounded-xl bg-[#f5f5f5] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#f85606]"
                    />
                  </div>
                </div>
              </div>

              {/* Order Items Preview */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                  <span>Order Items ({cart.length})</span>
                  <span className="text-[#f85606] tabular-nums">
                    {currency}
                    {cartSubtotal.toLocaleString()}
                  </span>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {cart.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-2.5 text-xs bg-[#fafafa] p-2 rounded-xl border border-slate-100"
                    >
                      <img
                        src={
                          product.mainImage ||
                          (product.images && product.images[0]) ||
                          './placeholder-product.svg'
                        }
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 object-cover rounded-lg border border-slate-200 bg-white shrink-0"
                        onError={e => {
                          const img = e.target as HTMLImageElement;
                          if (!img.src.endsWith('placeholder-product.svg')) {
                            img.src = './placeholder-product.svg';
                          }
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900 truncate">{product.name}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {quantity} × {currency}
                          {(product.discountPrice ?? product.price).toLocaleString()}
                        </p>
                      </div>
                      <span className="font-bold text-slate-900 tabular-nums shrink-0">
                        {currency}
                        {((product.discountPrice ?? product.price) * quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Payment Policy, Mobile Banking, Proof & Summary */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#f85606] text-white text-xs font-bold flex items-center justify-center">
                    2
                  </span>
                  <span>Payment Method</span>
                </h3>

                {/* Required Bengali Advance Delivery Policy Notice */}
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-[13px] leading-relaxed flex items-start gap-2.5">
                  <Wallet className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="font-medium">{advanceNoticeText}</p>
                </div>

                {/* Method Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableMethods.map(m => {
                    const selected = paymentMethod === m.id;
                    const shortBadge =
                      m.type && m.type.length > 14 ? 'Send Money' : m.type || 'Send Money';
                    return (
                      <label
                        key={m.id}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                          m.id === 'cod' ? 'sm:col-span-2' : ''
                        } ${
                          selected
                            ? `${m.accentBg} ${m.accentBorder} ring-1 ring-inset ring-current/10`
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={m.id}
                          checked={selected}
                          onChange={() => {
                            setPaymentMethod(m.id);
                            setFormErrors(prev => {
                              const next = { ...prev };
                              delete next.paymentProof;
                              return next;
                            });
                          }}
                          className="mt-0.5 accent-[#f85606] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-xs text-slate-900 whitespace-nowrap">
                              {m.label}
                            </span>
                            {m.id === 'cod' ? (
                              <Truck className="w-4 h-4 text-[#059669] shrink-0" />
                            ) : (
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${m.badgeClass}`}
                              >
                                {shortBadge}
                              </span>
                            )}
                          </div>
                          {m.number ? (
                            <p className="text-[11px] font-mono font-semibold text-slate-600 mt-1">
                              {m.number}
                            </p>
                          ) : (
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Pay full amount in cash when your parcel arrives
                            </p>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Selected Mobile Banking Details & Verification */}
                {isMobileBanking && selectedMeta && (
                  <div
                    className={`p-4 rounded-xl border space-y-3.5 ${selectedMeta.accentBg} ${selectedMeta.accentBorder}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          {selectedMeta.label} {selectedMeta.type || 'Send Money'} Number
                        </p>
                        <p className="text-xl font-black font-mono text-slate-900 tracking-wide mt-0.5">
                          {selectedMeta.number}
                        </p>
                        <p className="text-[11px] text-slate-700 mt-0.5">
                          Send only{' '}
                          <strong className="text-[#f85606] tabular-nums">
                            {currency}
                            {advanceAmount.toLocaleString()}
                          </strong>{' '}
                          ({advancePolicyActive ? 'Delivery Charge' : 'Order Total'})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(selectedMeta.number || '', selectedMeta.id)
                        }
                        className="h-9 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        {copiedNumber === selectedMeta.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#059669]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    {selectedMeta.instructions && (
                      <div className="p-2.5 rounded-lg bg-white/80 border border-slate-200 text-[11px] text-slate-700 whitespace-pre-line leading-relaxed">
                        {selectedMeta.instructions}
                      </div>
                    )}

                    {/* Exact Bengali Verification Rule Notice */}
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 font-medium leading-relaxed">
                      {DEFAULT_PAYMENT_PROOF_NOTICE}
                    </div>

                    {/* Optional Sender Phone */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Your {selectedMeta.label} Number{' '}
                        <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="tel"
                        value={paymentPhoneNumber}
                        onChange={e => setPaymentPhoneNumber(e.target.value)}
                        placeholder="01xxxxxxxxx"
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-300 text-sm font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#f85606]"
                      />
                    </div>

                    {/* Option A: Transaction ID (Optional) */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Transaction ID (TrxID){' '}
                        <span className="text-slate-400 font-normal">
                          (Optional if screenshot uploaded)
                        </span>
                      </label>
                      <input
                        type="text"
                        value={transactionId}
                        onChange={e => {
                          setTransactionId(e.target.value.toUpperCase());
                          if (formErrors.paymentProof) {
                            setFormErrors(prev => {
                              const next = { ...prev };
                              delete next.paymentProof;
                              return next;
                            });
                          }
                        }}
                        placeholder="e.g. 9X7A2K10..."
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-300 text-sm font-mono uppercase text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#f85606]"
                      />
                    </div>

                    {/* Option B: Payment Screenshot Upload */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-slate-700">
                          Payment Screenshot{' '}
                          <span className="text-slate-400 font-normal">
                            (JPG, PNG, WEBP — Optional if TrxID entered)
                          </span>
                        </label>
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleScreenshotChange}
                        className="hidden"
                      />

                      {screenshotPreview ? (
                        <div className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center gap-3">
                          <img
                            src={screenshotPreview}
                            alt="Payment screenshot preview"
                            className="w-16 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-800 truncate flex items-center gap-1">
                              <ImageIcon className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                              <span className="truncate">{screenshotFile?.name}</span>
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {screenshotFile
                                ? `${(screenshotFile.size / 1024).toFixed(0)} KB`
                                : ''}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="text-[11px] font-semibold text-[#f85606] hover:underline cursor-pointer"
                              >
                                Replace
                              </button>
                              <button
                                type="button"
                                onClick={handleRemoveScreenshot}
                                className="text-[11px] font-semibold text-red-600 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full py-4 px-3 rounded-xl border-2 border-dashed border-slate-300 bg-white/80 hover:border-[#f85606] hover:bg-white transition-colors flex flex-col items-center justify-center gap-1 text-slate-600 cursor-pointer"
                        >
                          <Upload className="w-5 h-5 text-[#f85606]" />
                          <span className="text-xs font-semibold">
                            Tap to Upload Payment Screenshot
                          </span>
                          <span className="text-[10px] text-slate-400">
                            JPG, JPEG, PNG or WEBP (Max 5MB)
                          </span>
                        </button>
                      )}
                    </div>

                    {formErrors.paymentProof && (
                      <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{formErrors.paymentProof}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Clear Advance vs Remaining COD Price Breakdown */}
                <div className="p-4 rounded-xl bg-[#fafafa] border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Product Price ({cart.length} items)</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {currency}
                      {cartSubtotal.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Charge ({district})</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {deliveryFee === 0 ? (
                        <span className="text-[#059669]">FREE</span>
                      ) : (
                        `${currency}${deliveryFee.toLocaleString()}`
                      )}
                    </span>
                  </div>

                  {codCharge > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>COD Fee</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {currency}
                        {codCharge.toLocaleString()}
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                    <span>Total Order Value</span>
                    <span className="tabular-nums">
                      {currency}
                      {grandTotal.toLocaleString()}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-dashed border-slate-300 space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-bold text-[#f85606]">
                      <span>Advance Payment (Now)</span>
                      <span className="text-sm tabular-nums">
                        {currency}
                        {advanceAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-bold text-[#059669]">
                      <span>Remaining Cash on Delivery</span>
                      <span className="text-sm tabular-nums">
                        {currency}
                        {remainingCodAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 rounded-xl bg-[#f85606] hover:bg-[#e04b00] disabled:opacity-60 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {isUploadingScreenshot ? 'Uploading Screenshot...' : 'Placing Order...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Confirm & Place Order</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
