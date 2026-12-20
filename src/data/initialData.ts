import { StoreSettings, Product, Category, Order, Customer } from '../types';

export const DEFAULT_ADVANCE_DELIVERY_NOTICE =
  'অর্ডার কনফার্ম করতে শুধুমাত্র ডেলিভারি চার্জ অগ্রিম Send Money করতে হবে। বাকি টাকা পণ্য হাতে পাওয়ার পর ক্যাশ অন ডেলিভারিতে পরিশোধ করতে হবে।';

export const DEFAULT_PAYMENT_PROOF_NOTICE =
  'আপনার পেমেন্ট নিশ্চিত করতে Transaction ID অথবা Payment Screenshot যেকোনো একটি প্রদান করুন।';

export const initialStoreSettings: StoreSettings = {
  store: {
    name: 'DX STORE',
    tagline: 'Everything You Need, All in One Store',
    logoUrl: '',
    faviconUrl: '',
    description:
      'DX STORE is Bangladesh’s modern online shopping destination for electronics, security systems, accessories, gadgets, and everyday essentials with fast nationwide delivery.',
    currency: 'BDT',
    currencySymbol: '৳',
    orderPrefix: 'DXS',
    timezone: 'Asia/Dhaka',
  },
  contact: {
    phone: '01761861680',
    whatsapp: '01761861680',
    whatsappFormatted: '+8801761861680',
    email: 'Not configured',
    address: 'Level 4, Multiplan Center, 69-71 New Elephant Road, Dhaka-1205, Bangladesh',
    businessHours: 'Saturday - Thursday: 10:00 AM - 8:00 PM (Friday Closed)',
    supportMessage:
      'Contact our support team anytime for product guidance, bulk orders, and fast assistance.',
  },
  payment: {
    codEnabled: true,
    codCharge: 0,
    codInstructions:
      'Pay the remaining product price in cash upon delivery after paying the delivery charge in advance.',
    bkashEnabled: true,
    bkashNumber: '01761861680',
    bkashType: 'Send Money',
    bkashInstructions:
      '1. Open bKash App and select Send Money.\n2. Enter our bKash Personal Number.\n3. Send ONLY the Delivery Charge in advance.\n4. Provide your Transaction ID (TrxID) OR upload a Payment Screenshot below.',
    nagadEnabled: true,
    nagadNumber: '01721216545',
    nagadType: 'Send Money',
    nagadInstructions:
      '1. Open Nagad App and select Send Money.\n2. Enter 01721216545 (or updated number shown above).\n3. Send ONLY the Delivery Charge in advance.\n4. Provide your Transaction ID (TrxID) OR upload a Payment Screenshot below.',
    rocketEnabled: true,
    rocketNumber: '01721216545',
    rocketType: 'Send Money',
    rocketInstructions:
      '1. Open Rocket App and select Send Money.\n2. Enter 01721216545 (or updated number shown above).\n3. Send ONLY the Delivery Charge in advance.\n4. Provide your Transaction ID (TrxID) OR upload a Payment Screenshot below.',
    upayEnabled: true,
    upayNumber: '01721216545',
    upayType: 'Send Money',
    upayInstructions:
      '1. Open Upay App and select Send Money.\n2. Enter 01721216545 (or updated number shown above).\n3. Send ONLY the Delivery Charge in advance.\n4. Provide your Transaction ID (TrxID) OR upload a Payment Screenshot below.',
    advanceDeliveryPolicyEnabled: true,
    advanceDeliveryNotice: DEFAULT_ADVANCE_DELIVERY_NOTICE,
    minOrderAmount: 0,
  },
  delivery: {
    insideDhakaCharge: 80,
    outsideDhakaCharge: 150,
    freeDeliveryThreshold: 10000,
    estimatedDeliveryInside: '24 to 48 Hours (Inside Dhaka)',
    estimatedDeliveryOutside: '2 to 4 Days (All 64 Districts)',
    deliveryInstructions:
      'All orders are securely packed and verified before dispatch across Bangladesh.',
  },
  homepage: {
    heroTitle: 'Everything You Need, All in One Store',
    heroSubtitle:
      'Discover genuine electronics, smart security gear, everyday essentials, and trending products at unbeatable prices with nationwide Cash on Delivery.',
    heroBadge: 'Trusted Online Shopping in Bangladesh',
    heroImage:
      'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=1200&q=80',
    heroBtnText: 'Shop All Products',
    heroBtnLink: '#products',
    bannerEnabled: true,
    bannerTitle: 'Mega Savings on Featured Collections',
    bannerSubtitle:
      'Pay only the delivery charge in advance via Nagad, Rocket, Upay, or bKash. Pay the rest in cash when your parcel arrives.',
    bannerImage:
      'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=1200&q=80',
    bannerBtnText: 'Explore Deals',
    showFeatured: true,
    showNewArrivals: true,
    showCategories: true,
    showWhyChooseUs: true,
    showStats: true,
  },
  website: {
    siteTitle: 'DX STORE — Everything You Need, All in One Store',
    metaDescription:
      'Shop genuine electronics, smart security systems, gadgets, and everyday essentials at DX STORE Bangladesh with fast nationwide delivery and Nagad, Rocket, Upay, bKash & Cash on Delivery.',
    keywords:
      'DX STORE, online shopping Bangladesh, Nagad Rocket Upay COD, electronics, CCTV cameras, gadgets Dhaka',
    announcementBarText:
      'ডেলিভারি চার্জ অগ্রিম দিয়ে সারাদেশে Cash on Delivery তে অর্ডার করুন | Hotline: 01761861680',
    announcementBarEnabled: true,
    footerText:
      'Everything You Need, All in One Store — Authentic products, transparent advance-delivery COD policy, and fast delivery across all 64 districts.',
    copyrightText: '© 2026 DX STORE Bangladesh. All rights reserved.',
  },
  social: {
    facebookUrl: 'https://facebook.com/dxsecuritybd',
    facebookEnabled: true,
    instagramUrl: 'https://instagram.com/dxsecuritybd',
    instagramEnabled: true,
    youtubeUrl: 'https://youtube.com/@dxsecuritybd',
    youtubeEnabled: true,
    tiktokUrl: '',
    tiktokEnabled: false,
    linkedinUrl: '',
    linkedinEnabled: false,
  },
  about: {
    title: 'About DX STORE Bangladesh',
    description:
      'DX STORE brings genuine electronics, smart security equipment, accessories, and everyday essentials together in one trusted, fast, and transparent shopping experience.',
    companyInfo:
      'Every order is carefully checked before dispatch, backed by responsive customer care and straightforward payment terms across all 64 districts in Bangladesh.',
    mission:
      'To deliver authentic products with transparent pricing, reliable nationwide shipping, and effortless mobile-first shopping.',
    vision:
      'To be Bangladesh’s most dependable everyday online store for families, creators, and businesses.',
    whyChooseUs: [
      '100% Authentic Products with Verified Quality',
      'Pay Only Delivery Charge in Advance — Rest Cash on Delivery',
      'Supports Nagad, Rocket, Upay, bKash & COD',
      'Fast Express Delivery Across All 64 Districts',
      'Easy Order Tracking with Order ID or Phone',
      'Responsive Hotline & WhatsApp Support',
    ],
  },
  policies: {
    privacyPolicy: `At DX STORE, we value and protect your privacy.

1. Information Collection: We collect only essential order details (name, delivery address, phone number, and optional payment references) needed to fulfill orders.
2. Data Usage: Your phone number and address are shared solely with verified courier partners for parcel delivery.
3. No Third-Party Selling: We never sell or rent customer information.
4. Payment Proofs: Uploaded payment screenshots are kept private and accessible only to authorized store verification staff.`,
    termsAndConditions: `Terms & Conditions of DX STORE:

1. Order Acceptance: Orders are confirmed once delivery charge advance payment (when applicable) is verified by our team.
2. Pricing: All prices are listed in Bangladeshi Taka (BDT).
3. Advance Delivery Policy: Customers pay only the delivery charge in advance via Nagad, Rocket, Upay, or bKash. Remaining product price is paid in cash upon delivery.
4. Warranty Claims: Keep original packaging and invoice for warranty support.`,
    returnAndRefundPolicy: `Return & Replacement Policy:

1. 7-Day Replacement: Report damaged or defective items within 48 hours of delivery for replacement.
2. Original Packaging: Returned items must include all original accessories, boxes, and invoice.
3. Refunds: Approved cancellations prior to dispatch are refunded within 24–48 business hours.`,
    deliveryPolicy: `Nationwide Delivery Guidelines:

1. Inside Dhaka: Delivery within 24 to 48 hours. Standard delivery charge ৳80.
2. Outside Dhaka (All 64 Districts): Delivery within 2 to 4 business days. Standard delivery charge ৳150.
3. Payment Policy: Pay only the delivery charge in advance and the remaining product balance in cash on delivery.`,
  },
};

// Local fallback only (never used when Supabase is configured)
export const initialCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'IP Surveillance Cameras',
    slug: 'ip-cameras',
    description: 'HD network cameras with night vision and smart motion alerts.',
    image:
      'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
  },
  {
    id: 'cat-2',
    name: 'NVR & DVR Recorders',
    slug: 'recorders',
    description: '4K multi-channel video recorders for home and business.',
    image:
      'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
  },
  {
    id: 'cat-3',
    name: 'Biometric & Access Control',
    slug: 'access-control',
    description: 'Fingerprint, RFID, and smart door entry systems.',
    image:
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
  },
  {
    id: 'cat-4',
    name: 'Smart Video Intercoms',
    slug: 'video-intercom',
    description: 'Two-way audio and video doorbells with remote unlock.',
    image:
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
  },
  {
    id: 'cat-5',
    name: 'Security Accessories & Cables',
    slug: 'accessories',
    description: 'Surveillance drives, switches, cables, and power supplies.',
    image:
      'https://images.unsplash.com/photo-1544716278-e513176f20b5?auto=format&fit=crop&w=600&q=80',
    isEnabled: true,
  },
];

export const initialProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Hikvision DS-2CD2047G2-LU 4MP ColorVu Bullet IP Camera',
    slug: 'hikvision-ds-2cd2047g2-lu-4mp-colorvu',
    category: 'IP Surveillance Cameras',
    brand: 'Hikvision',
    price: 6800,
    discountPrice: 5950,
    stock: 24,
    sku: 'HIK-CV-4MP-01',
    images: [
      'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80',
    ],
    mainImage:
      'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    isFeatured: true,
    isNewArrival: true,
    isVisible: true,
    rating: 4.9,
    soldCount: 142,
    promoBadge: 'Best Seller',
    shortDescription:
      '4MP 24/7 full-color night vision camera with AI human detection and built-in microphone.',
    description:
      'Hikvision DS-2CD2047G2-LU provides 24/7 vivid color images in total darkness. Deep learning AI classifies humans and vehicles, cutting false alarms caused by rain or pets. IP67 weather-proof casing ensures durable outdoor performance.',
    specifications: [
      { label: 'Resolution', value: '4MP (2688 × 1520 @ 30fps)' },
      { label: 'Lens', value: '2.8mm Fixed, 112° FOV' },
      { label: 'Night Vision', value: '24/7 ColorVu, up to 40m' },
      { label: 'Audio', value: 'Built-in Microphone' },
      { label: 'Protection', value: 'IP67 Weatherproof' },
    ],
    features: [
      '24/7 Colorful Imaging with F1.0 Sensor',
      'Smart Human & Vehicle Classification',
      'Built-in MicroSD Slot up to 256GB',
      'Real-time Audio Recording',
    ],
    warranty: '2 Years Official Warranty',
  },
  {
    id: 'prod-2',
    name: 'Hikvision 8-Channel 4K AcuSense NVR (DS-7608NXI-K2)',
    slug: 'hikvision-8ch-4k-acusense-nvr',
    category: 'NVR & DVR Recorders',
    brand: 'Hikvision',
    price: 11500,
    discountPrice: 9900,
    stock: 12,
    sku: 'HIK-NVR-8K2',
    images: [
      'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80',
    ],
    mainImage:
      'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    isFeatured: true,
    isNewArrival: false,
    isVisible: true,
    rating: 4.8,
    soldCount: 86,
    promoBadge: 'Top Rated',
    shortDescription: '8-Channel 4K NVR supporting dual SATA drives up to 20TB with H.265+ compression.',
    description:
      'Engineered for continuous 24/7 recording with 4K HDMI output, H.265+ bandwidth savings, and smart playback filtering.',
    specifications: [
      { label: 'Channels', value: '8 IP Channels up to 12MP' },
      { label: 'Output', value: 'HDMI 4K & VGA' },
      { label: 'Storage', value: '2 SATA Bays (Up to 20TB)' },
      { label: 'Bandwidth', value: '80 Mbps' },
    ],
    features: [
      '4K Ultra-HD Output',
      'Free Mobile Live View App',
      'Smart Motion Playback Search',
    ],
    warranty: '2 Years Replacement Warranty',
  },
  {
    id: 'prod-3',
    name: 'Dahua DH-IPC-HFW1230S 2MP Entry IR Bullet IP Camera',
    slug: 'dahua-dh-ipc-hfw1230s-2mp-bullet',
    category: 'IP Surveillance Cameras',
    brand: 'Dahua',
    price: 3600,
    discountPrice: 3100,
    stock: 35,
    sku: 'DAH-BUL-2MP',
    images: [
      'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80',
    ],
    mainImage:
      'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    isFeatured: false,
    isNewArrival: true,
    isVisible: true,
    rating: 4.6,
    soldCount: 215,
    shortDescription: '2MP 1080P Full HD bullet camera with 30m Smart IR night vision.',
    description:
      'Affordable outdoor IP camera ideal for homes, shops, and entryways. Features Smart IR to prevent whiteout and H.265+ storage savings.',
    specifications: [
      { label: 'Resolution', value: '2MP (1920 × 1080)' },
      { label: 'IR Distance', value: '30m Smart IR' },
      { label: 'Protection', value: 'IP67' },
    ],
    features: ['Crystal Clear 1080P Video', 'IP67 Weatherproof', 'PoE Ready'],
    warranty: '1 Year Official Warranty',
  },
  {
    id: 'prod-4',
    name: 'ZKTeco K40 Biometric Fingerprint & RFID Attendance Terminal',
    slug: 'zkteco-k40-biometric-attendance',
    category: 'Biometric & Access Control',
    brand: 'ZKTeco',
    price: 6500,
    discountPrice: 5700,
    stock: 18,
    sku: 'ZK-K40-BIO',
    images: [
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
    ],
    mainImage:
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    isFeatured: true,
    isNewArrival: false,
    isVisible: true,
    rating: 4.7,
    soldCount: 164,
    promoBadge: 'Popular',
    shortDescription: 'Standalone fingerprint & RFID attendance device with backup battery.',
    description:
      'Ideal for offices, schools, and shops with built-in battery backup during load shedding and Excel report exports.',
    specifications: [
      { label: 'Fingerprints', value: '1,000' },
      { label: 'Cards', value: '1,000' },
      { label: 'Records', value: '80,000' },
      { label: 'Battery', value: 'Up to 4 Hours Backup' },
    ],
    features: ['Built-in Rechargeable Battery', 'USB Excel Export', 'Door Relay'],
    warranty: '1 Year Replacement Warranty',
  },
  {
    id: 'prod-5',
    name: 'Hikvision DS-KIS602 Modular IP Video Intercom Doorbell System',
    slug: 'hikvision-ds-kis602-modular-ip-intercom',
    category: 'Smart Video Intercoms',
    brand: 'Hikvision',
    price: 18500,
    discountPrice: 16900,
    stock: 8,
    sku: 'HIK-INT-602',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    ],
    mainImage:
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    isFeatured: true,
    isNewArrival: true,
    isVisible: true,
    rating: 4.9,
    soldCount: 54,
    shortDescription: 'Modular IP video intercom with 7-inch touchscreen & smartphone unlock.',
    description:
      'Answer your door from anywhere in HD video, talk with noise-cancelling audio, and unlock gates remotely.',
    specifications: [
      { label: 'Camera', value: '2MP 180° Fisheye' },
      { label: 'Monitor', value: '7-Inch Touch Screen' },
      { label: 'Power', value: 'Standard PoE' },
    ],
    features: ['Remote Mobile Call', 'Gate Unlock via App', 'SD Snapshot Storage'],
    warranty: '2 Years Replacement Warranty',
  },
  {
    id: 'prod-6',
    name: 'Western Digital Purple 4TB Surveillance 24/7 Hard Drive',
    slug: 'wd-purple-4tb-surveillance-hdd',
    category: 'Security Accessories & Cables',
    brand: 'WD',
    price: 12500,
    discountPrice: 11200,
    stock: 15,
    sku: 'WD-PURP-4TB',
    images: [
      'https://images.unsplash.com/photo-1544716278-e513176f20b5?auto=format&fit=crop&w=800&q=80',
    ],
    mainImage:
      'https://images.unsplash.com/photo-1544716278-e513176f20b5?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    isFeatured: false,
    isNewArrival: false,
    isVisible: true,
    rating: 4.8,
    soldCount: 128,
    shortDescription: '4TB AllFrame 24/7 surveillance HDD supporting up to 64 HD cameras.',
    description:
      'Built for always-on security recorders with low heat, high workload ratings, and reliable continuous video storage.',
    specifications: [
      { label: 'Capacity', value: '4TB' },
      { label: 'Cache', value: '256MB' },
      { label: 'Workload', value: '180 TB/Year' },
    ],
    features: ['AllFrame 4K Technology', 'Low Power Consumption', '3-Year Warranty'],
    warranty: '3 Years Official Warranty',
  },
];

export const initialOrders: Order[] = [
  {
    id: 'DXS-82914',
    customerName: 'Engr. Tanvir Ahmed',
    phone: '01712345678',
    email: 'tanvir.tech@gmail.com',
    address: 'House 14, Road 7, Sector 3, Uttara',
    district: 'Dhaka',
    thana: 'Uttara West',
    notes: 'Please call before delivery.',
    items: [
      {
        productId: 'prod-1',
        name: 'Hikvision DS-2CD2047G2-LU 4MP ColorVu Bullet IP Camera',
        price: 5950,
        quantity: 2,
        image:
          'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80',
        sku: 'HIK-CV-4MP-01',
      },
    ],
    subtotal: 11900,
    deliveryCharge: 80,
    total: 11980,
    advanceAmount: 80,
    remainingCodAmount: 11900,
    paymentMethod: 'nagad',
    paymentStatus: 'Verified',
    paymentPhoneNumber: '01712345678',
    transactionId: 'NG9A82X91M',
    orderStatus: 'Processing',
    createdAt: '2026-10-06T14:22:00Z',
    updatedAt: '2026-10-06T15:10:00Z',
    timeline: [
      {
        status: 'Pending',
        timestamp: '2026-10-06T14:22:00Z',
        note: 'Order placed via website. Delivery charge advance paid via Nagad.',
      },
      {
        status: 'Payment Verified',
        timestamp: '2026-10-06T14:35:00Z',
        note: 'Admin verified Nagad advance payment.',
      },
    ],
  },
];

export const initialCustomers: Customer[] = [
  {
    id: 'cust-1',
    name: 'Engr. Tanvir Ahmed',
    phone: '01712345678',
    email: 'tanvir.tech@gmail.com',
    address: 'House 14, Road 7, Sector 3, Uttara',
    district: 'Dhaka',
    ordersCount: 1,
    totalSpent: 11980,
    lastOrderDate: '2026-10-06T14:22:00Z',
  },
];
