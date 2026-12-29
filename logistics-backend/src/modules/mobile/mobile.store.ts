import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

export type AppType = 'customer' | 'vendor';
export type PlatformType = 'android' | 'ios';

export interface RegionalPolicy {
  id: string;
  countryCode: string;
  countryName: string;
  stateCode: string;
  stateName: string;
  currency: string;
  currencySymbol: string;
  taxRegime: 'GST' | 'VAT' | 'SALES_TAX';
  taxRatePct: number;
  cgstPct: number;
  sgstPct: number;
  igstPct: number;
  baseRatePerKg: number;
  packagingMultiplier: number;
  fuelSurchargePct: number;
  insurancePct: number;
  handlingFee: number;
  customsDutyPct: number;
  minOrderCharge: number;
  cancellationFeePct: number;
  refundWindowDays: number;
  slaHours: number;
  policySummary: string;
  termsVersion: string;
  termsContent: string;
  privacyVersion: string;
  privacyContent: string;
  updatedAt: string;
}

export interface PackagingOption {
  id: string;
  code: string;
  name: string;
  description: string;
  maxWeightKg: number;
  dimensionsCm: string;
  basePriceUsd: number;
  fragileSafe: boolean;
  coldChain: boolean;
  icon: string;
}

export interface AppVersionConfig {
  app: AppType;
  platform: PlatformType;
  minSupportedVersion: string;
  latestVersion: string;
  forceUpdate: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  storeUrl: string;
  releaseNotes: string;
  updatedAt: string;
}

export interface MobileUser {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: 'CUSTOMER' | 'VENDOR' | 'ADMIN' | 'SUPER_ADMIN';
  companyName?: string;
  gstNumber?: string;
  countryCode: string;
  stateCode: string;
  address: string;
  language: string;
  theme: 'light' | 'dark' | 'system';
  kycStatus: 'NOT_SUBMITTED' | 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  avatarInitials: string;
  createdAt: string;
  updatedAt: string;
}

export interface PriceBreakdown {
  currency: string;
  currencySymbol: string;
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  baseFreight: number;
  packagingFee: number;
  handlingFee: number;
  fuelSurcharge: number;
  insuranceFee: number;
  customsFee: number;
  subtotal: number;
  taxRegime: string;
  taxRatePct: number;
  isIntraState: boolean;
  cgst: number;
  sgst: number;
  igst: number;
  otherTax: number;
  totalTax: number;
  grandTotal: number;
  appliedPolicyId: string;
  originRegion: string;
  destRegion: string;
  slaHours: number;
  cancellationFeePct: number;
  refundWindowDays: number;
}

export interface MobileOrder {
  id: string;
  orderNumber: string;
  trackingNumber: string;
  customerId: string;
  customerName: string;
  vendorId: string;
  vendorName: string;
  shippingMode: 'PARCEL_COURIER' | 'AIR_CARGO' | 'CONTAINER_FCL' | 'CONTAINER_LCL';
  packagingCode: string;
  packagingName: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg: number;
  cargoValue: number;
  fragile: boolean;
  coldChain: boolean;
  description: string;
  originCountry: string;
  originState: string;
  originAddress: string;
  destCountry: string;
  destState: string;
  destAddress: string;
  status:
    | 'PENDING_PAYMENT'
    | 'BOOKING_CONFIRMED'
    | 'VENDOR_ACCEPTED'
    | 'PACKAGING_IN_PROGRESS'
    | 'PICKED_UP'
    | 'IN_TRANSIT'
    | 'CUSTOMS_CLEARANCE'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'DISPUTED';
  paymentStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  pricing: PriceBreakdown;
  timeline: { status: string; actor: string; location: string; note: string; timestamp: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface MobilePayment {
  id: string;
  intentId: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  amount: number;
  taxAmount: number;
  currency: string;
  currencySymbol: string;
  method: 'CARD' | 'UPI' | 'NET_BANKING' | 'BANK_TRANSFER' | 'WALLET' | 'STRIPE' | 'RAZORPAY';
  gateway: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  transactionRef?: string;
  invoiceNumber: string;
  createdAt: string;
  paidAt?: string;
}

export interface MobileKycRecord {
  id: string;
  userId: string;
  userName: string;
  app: AppType;
  documentType: 'BUSINESS_REGISTRATION' | 'GST_CERTIFICATE' | 'TAX_ID_PAN' | 'PASSPORT_ID' | 'BANK_PROOF' | 'OPERATING_LICENSE';
  documentNumber: string;
  fileName: string;
  countryCode: string;
  stateCode: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  reviewNotes?: string;
  reviewedBy?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface MobileNotification {
  id: string;
  userId: string | 'ALL';
  app: AppType | 'all';
  title: string;
  body: string;
  category: 'ORDER' | 'PAYMENT' | 'KYC' | 'POLICY' | 'SYSTEM' | 'SUPPORT' | 'PROMO';
  deepLink: string;
  read: boolean;
  createdAt: string;
}

export interface MobileFaq {
  id: string;
  app: AppType | 'all';
  category: string;
  question: string;
  answer: string;
  helpfulCount: number;
  order: number;
}

export interface MobileSupportTicket {
  id: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  app: AppType;
  category: 'ORDER' | 'PAYMENT' | 'KYC' | 'PACKAGING' | 'POLICY_GST' | 'TECHNICAL' | 'OTHER';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  replies: { sender: string; text: string; createdAt: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface MobileRating {
  id: string;
  userId: string;
  app: AppType;
  stars: number;
  feedback: string;
  createdAt: string;
}

export interface MobileHistoryItem {
  id: string;
  userId: string | 'ALL';
  app: AppType | 'all';
  type: 'ORDER' | 'PAYMENT' | 'KYC' | 'PROFILE' | 'SUPPORT' | 'POLICY';
  title: string;
  description: string;
  refId?: string;
  createdAt: string;
}

export interface DeviceToken {
  id: string;
  userId: string;
  app: AppType;
  platform: PlatformType;
  fcmToken: string;
  expoPushToken?: string;
  updatedAt: string;
}

export interface AnalyticsEvent {
  id: string;
  userId?: string;
  app: AppType;
  event: string;
  props?: Record<string, any>;
  countryCode?: string;
  stateCode?: string;
  timestamp: string;
}

export interface MobileStoreSchema {
  versionConfigs: AppVersionConfig[];
  regionalPolicies: RegionalPolicy[];
  packagingOptions: PackagingOption[];
  users: MobileUser[];
  orders: MobileOrder[];
  payments: MobilePayment[];
  kycRecords: MobileKycRecord[];
  notifications: MobileNotification[];
  faqs: MobileFaq[];
  supportTickets: MobileSupportTicket[];
  ratings: MobileRating[];
  history: MobileHistoryItem[];
  deviceTokens: DeviceToken[];
  analyticsEvents: AnalyticsEvent[];
}

const DATA_DIR = path.resolve(__dirname, '../../../data');
const STORE_PATH = path.join(DATA_DIR, 'mobile-store.json');

function buildSeedData(): MobileStoreSchema {
  const now = new Date().toISOString();
  const demoPassHash = bcrypt.hashSync('LogisticsPass2026!', 8);

  const regionalPolicies: RegionalPolicy[] = [
    {
      id: 'pol-IN-TN',
      countryCode: 'IN',
      countryName: 'India',
      stateCode: 'TN',
      stateName: 'Tamil Nadu',
      currency: 'INR',
      currencySymbol: '₹',
      taxRegime: 'GST',
      taxRatePct: 18,
      cgstPct: 9,
      sgstPct: 9,
      igstPct: 18,
      baseRatePerKg: 65,
      packagingMultiplier: 83,
      fuelSurchargePct: 8,
      insurancePct: 1.5,
      handlingFee: 150,
      customsDutyPct: 0,
      minOrderCharge: 299,
      cancellationFeePct: 5,
      refundWindowDays: 7,
      slaHours: 48,
      policySummary: 'Intra-state TN orders split 9% CGST + 9% SGST. Inter-state orders charge 18% IGST. Free cancellation within 2 hours of booking.',
      termsVersion: '2026.2-IN-TN',
      termsContent:
        '1. Governing Jurisdiction: These terms govern freight and parcel services booked within Tamil Nadu, India under the CGST/TNGST Acts 2017.\n\n2. GST & E-Way Bill Compliance: All shipments valued above ₹50,000 require a valid GST E-Way Bill. Intra-state movements incur 9% CGST + 9% SGST; inter-state movements incur 18% IGST.\n\n3. Packaging Liability: Fragile and cold-chain consignments must use certified packaging. Claims require unboxing proof within 48 hours of delivery.\n\n4. Cancellation & Refunds: Free cancellation prior to pickup; 5% administrative fee applies after vendor acceptance. Eligible refunds process within 7 business days.',
      privacyVersion: '2026.2-IN-TN',
      privacyContent:
        'We process personal, KYC (GST/PAN/Aadhaar), and shipment telemetry data in compliance with the Digital Personal Data Protection (DPDP) Act 2023 of India. Data is encrypted in transit and stored securely for tax auditing (minimum 8 years as required under GST law). You may request profile correction or deletion of non-statutory data via Contact Support.',
      updatedAt: now,
    },
    {
      id: 'pol-IN-MH',
      countryCode: 'IN',
      countryName: 'India',
      stateCode: 'MH',
      stateName: 'Maharashtra',
      currency: 'INR',
      currencySymbol: '₹',
      taxRegime: 'GST',
      taxRatePct: 18,
      cgstPct: 9,
      sgstPct: 9,
      igstPct: 18,
      baseRatePerKg: 72,
      packagingMultiplier: 83,
      fuelSurchargePct: 9,
      insurancePct: 1.5,
      handlingFee: 180,
      customsDutyPct: 0,
      minOrderCharge: 349,
      cancellationFeePct: 6,
      refundWindowDays: 7,
      slaHours: 36,
      policySummary: 'Mumbai/Pune express corridors. Intra-state MH splits 9% CGST + 9% SGST; inter-state charges 18% IGST. Octroi-free digital clearance.',
      termsVersion: '2026.2-IN-MH',
      termsContent:
        '1. Jurisdiction: Governed under Maharashtra GST Act 2017 and Carriage by Road Act.\n\n2. Tax Calculation: 9% CGST + 9% SGST intra-state; 18% IGST inter-state.\n\n3. Port & Air Cargo Surcharges: JNPT/BOM port handling follows published tariff schedules.\n\n4. Refunds: Processed within 7 business days less 6% post-acceptance fee.',
      privacyVersion: '2026.2-IN-MH',
      privacyContent:
        'Personal and business KYC data for Maharashtra users is processed under India DPDP Act 2023. Location/GPS data is collected solely for active shipment tracking and proof of delivery.',
      updatedAt: now,
    },
    {
      id: 'pol-IN-KA',
      countryCode: 'IN',
      countryName: 'India',
      stateCode: 'KA',
      stateName: 'Karnataka',
      currency: 'INR',
      currencySymbol: '₹',
      taxRegime: 'GST',
      taxRatePct: 18,
      cgstPct: 9,
      sgstPct: 9,
      igstPct: 18,
      baseRatePerKg: 68,
      packagingMultiplier: 83,
      fuelSurchargePct: 8.5,
      insurancePct: 1.4,
      handlingFee: 160,
      customsDutyPct: 0,
      minOrderCharge: 320,
      cancellationFeePct: 5,
      refundWindowDays: 5,
      slaHours: 40,
      policySummary: 'Karnataka logistics hubs (BLR/MLR). 9% CGST + 9% SGST intra-state, 18% IGST inter-state. Fast 5-day refund window.',
      termsVersion: '2026.1-IN-KA',
      termsContent:
        'Governed by Karnataka GST regulations. Tech & electronics cargo must declare accurate HSN codes. Refund window is 5 business days.',
      privacyVersion: '2026.1-IN-KA',
      privacyContent:
        'DPDP Act 2023 compliant storage and processing of KYC, invoice, and delivery proof records.',
      updatedAt: now,
    },
    {
      id: 'pol-IN-DL',
      countryCode: 'IN',
      countryName: 'India',
      stateCode: 'DL',
      stateName: 'Delhi NCR',
      currency: 'INR',
      currencySymbol: '₹',
      taxRegime: 'GST',
      taxRatePct: 18,
      cgstPct: 9,
      sgstPct: 9,
      igstPct: 18,
      baseRatePerKg: 70,
      packagingMultiplier: 83,
      fuelSurchargePct: 9.5,
      insurancePct: 1.5,
      handlingFee: 170,
      customsDutyPct: 0,
      minOrderCharge: 350,
      cancellationFeePct: 7,
      refundWindowDays: 7,
      slaHours: 36,
      policySummary: 'NCR green-zone entry compliant fleet. 18% GST (9% CGST + 9% SGST or 18% IGST). Peak restriction windows may apply.',
      termsVersion: '2026.1-IN-DL',
      termsContent:
        'Delhi NCR shipments follow municipal commercial vehicle entry schedules and GST Act compliance.',
      privacyVersion: '2026.1-IN-DL',
      privacyContent:
        'DPDP Act 2023 compliant data handling. Notification tokens are used strictly for order, KYC, and payment updates.',
      updatedAt: now,
    },
    {
      id: 'pol-US-CA',
      countryCode: 'US',
      countryName: 'United States',
      stateCode: 'CA',
      stateName: 'California',
      currency: 'USD',
      currencySymbol: '$',
      taxRegime: 'SALES_TAX',
      taxRatePct: 8.25,
      cgstPct: 0,
      sgstPct: 0,
      igstPct: 0,
      baseRatePerKg: 3.4,
      packagingMultiplier: 1,
      fuelSurchargePct: 10,
      insurancePct: 1.8,
      handlingFee: 18,
      customsDutyPct: 2.5,
      minOrderCharge: 24,
      cancellationFeePct: 8,
      refundWindowDays: 10,
      slaHours: 48,
      policySummary: 'California Sales Tax 8.25% on applicable services. CCPA privacy rights enabled. Port of LA/LB drayage included.',
      termsVersion: '2026.2-US-CA',
      termsContent:
        '1. Governing Law: State of California and US Federal Motor Carrier Safety regulations.\n\n2. Tax: 8.25% California sales tax applies to taxable packaging/handling services.\n\n3. Liability: Standard Carmack Amendment limits apply unless additional cargo insurance is elected.\n\n4. Refunds: Processed within 10 business days.',
      privacyVersion: '2026.2-US-CA',
      privacyContent:
        'California residents have CCPA/CPRA rights including access, portability, opt-out of sale (we never sell personal data), and deletion subject to DOT/tax retention mandates.',
      updatedAt: now,
    },
    {
      id: 'pol-US-TX',
      countryCode: 'US',
      countryName: 'United States',
      stateCode: 'TX',
      stateName: 'Texas',
      currency: 'USD',
      currencySymbol: '$',
      taxRegime: 'SALES_TAX',
      taxRatePct: 6.25,
      cgstPct: 0,
      sgstPct: 0,
      igstPct: 0,
      baseRatePerKg: 2.9,
      packagingMultiplier: 1,
      fuelSurchargePct: 9,
      insurancePct: 1.5,
      handlingFee: 15,
      customsDutyPct: 2.0,
      minOrderCharge: 19,
      cancellationFeePct: 5,
      refundWindowDays: 10,
      slaHours: 42,
      policySummary: 'Texas Sales Tax 6.25%. Houston/Dallas intermodal rail & Gulf port express corridors.',
      termsVersion: '2026.1-US-TX',
      termsContent:
        'Governed by Texas Commercial Code and US federal freight regulations. 6.25% Texas sales tax applies where required by statute.',
      privacyVersion: '2026.1-US-TX',
      privacyContent:
        'We comply with the Texas Data Privacy and Security Act (TDPSA) for all customer and carrier records.',
      updatedAt: now,
    },
    {
      id: 'pol-AE-DXB',
      countryCode: 'AE',
      countryName: 'United Arab Emirates',
      stateCode: 'DXB',
      stateName: 'Dubai',
      currency: 'AED',
      currencySymbol: 'AED ',
      taxRegime: 'VAT',
      taxRatePct: 5,
      cgstPct: 0,
      sgstPct: 0,
      igstPct: 0,
      baseRatePerKg: 11.5,
      packagingMultiplier: 3.67,
      fuelSurchargePct: 7,
      insurancePct: 1.5,
      handlingFee: 45,
      customsDutyPct: 5,
      minOrderCharge: 75,
      cancellationFeePct: 5,
      refundWindowDays: 7,
      slaHours: 24,
      policySummary: 'UAE Federal VAT 5%. Jebel Ali Free Zone & DXB SkyCargo 24-hour express SLA.',
      termsVersion: '2026.2-AE-DXB',
      termsContent:
        '1. Governing Law: Laws of the Emirate of Dubai and UAE Federal Decree-Law No. 8 on Value Added Tax (5%).\n\n2. Customs: Dubai Trade declarations required for cross-border cargo.\n\n3. Refunds: 7 business days.',
      privacyVersion: '2026.2-AE-DXB',
      privacyContent:
        'Processed under UAE Federal Decree-Law No. 45 of 2021 (PDPL) with encrypted cloud storage.',
      updatedAt: now,
    },
    {
      id: 'pol-GB-ENG',
      countryCode: 'GB',
      countryName: 'United Kingdom',
      stateCode: 'ENG',
      stateName: 'England',
      currency: 'GBP',
      currencySymbol: '£',
      taxRegime: 'VAT',
      taxRatePct: 20,
      cgstPct: 0,
      sgstPct: 0,
      igstPct: 0,
      baseRatePerKg: 2.6,
      packagingMultiplier: 0.79,
      fuelSurchargePct: 8,
      insurancePct: 1.6,
      handlingFee: 14,
      customsDutyPct: 3,
      minOrderCharge: 18,
      cancellationFeePct: 5,
      refundWindowDays: 14,
      slaHours: 36,
      policySummary: 'UK Standard VAT 20%. UK GDPR protected with 14-day consumer cancellation rights where applicable.',
      termsVersion: '2026.2-GB-ENG',
      termsContent:
        'Governed by the laws of England & Wales. Standard 20% UK VAT applies to domestic freight and packaging services.',
      privacyVersion: '2026.2-GB-ENG',
      privacyContent:
        'Compliant with UK GDPR and Data Protection Act 2018. You hold full rights to access, rectify, export, or erase data.',
      updatedAt: now,
    },
    {
      id: 'pol-DE-BE',
      countryCode: 'DE',
      countryName: 'Germany',
      stateCode: 'BE',
      stateName: 'Berlin',
      currency: 'EUR',
      currencySymbol: '€',
      taxRegime: 'VAT',
      taxRatePct: 19,
      cgstPct: 0,
      sgstPct: 0,
      igstPct: 0,
      baseRatePerKg: 2.8,
      packagingMultiplier: 0.92,
      fuelSurchargePct: 8,
      insurancePct: 1.5,
      handlingFee: 15,
      customsDutyPct: 0,
      minOrderCharge: 20,
      cancellationFeePct: 5,
      refundWindowDays: 14,
      slaHours: 40,
      policySummary: 'EU/Germany MwSt (VAT) 19%. EU GDPR compliant with 14-day withdrawal policy.',
      termsVersion: '2026.2-DE-BE',
      termsContent:
        'Governed by German Commercial Code (HGB) and ADSp 2017. Standard 19% VAT (MwSt) applies.',
      privacyVersion: '2026.2-DE-BE',
      privacyContent:
        'Processed strictly under EU GDPR (Regulation (EU) 2016/679). Contact our DPO via Support for DSAR requests.',
      updatedAt: now,
    },
  ];

  const packagingOptions: PackagingOption[] = [
    {
      id: 'pkg-env',
      code: 'ENVELOPE_EXPRESS',
      name: 'Tamper-Proof Express Flyer',
      description: 'Waterproof courier pouch for documents & light items.',
      maxWeightKg: 2,
      dimensionsCm: '35 × 25 × 4',
      basePriceUsd: 2.5,
      fragileSafe: false,
      coldChain: false,
      icon: 'mail-outline',
    },
    {
      id: 'pkg-std',
      code: 'BOX_STANDARD',
      name: '3-Ply Corrugated Box',
      description: 'Everyday parcel shipping box with void fill & tape seal.',
      maxWeightKg: 15,
      dimensionsCm: '40 × 30 × 25',
      basePriceUsd: 6,
      fragileSafe: true,
      coldChain: false,
      icon: 'cube-outline',
    },
    {
      id: 'pkg-hvy',
      code: 'BOX_HEAVY',
      name: '5-Ply Heavy Duty Carton',
      description: 'Double-walled reinforced carton for industrial goods.',
      maxWeightKg: 40,
      dimensionsCm: '60 × 45 × 40',
      basePriceUsd: 14,
      fragileSafe: true,
      coldChain: false,
      icon: 'archive-outline',
    },
    {
      id: 'pkg-thm',
      code: 'THERMAL_INSULATED',
      name: 'Cold-Chain Thermal Box',
      description: 'Insulated EPS liner with gel packs (-20°C to +8°C).',
      maxWeightKg: 25,
      dimensionsCm: '50 × 40 × 35',
      basePriceUsd: 28,
      fragileSafe: true,
      coldChain: true,
      icon: 'snow-outline',
    },
    {
      id: 'pkg-crt',
      code: 'CRATE_WOOD',
      name: 'ISPM-15 Wooden Crate',
      description: 'Export-grade heat-treated crate for fragile machinery.',
      maxWeightKg: 350,
      dimensionsCm: '120 × 80 × 90',
      basePriceUsd: 55,
      fragileSafe: true,
      coldChain: false,
      icon: 'grid-outline',
    },
    {
      id: 'pkg-plt',
      code: 'PALLET_EURO',
      name: 'Shrink-Wrapped Euro Pallet',
      description: 'Full palletized LCL/FCL freight with corner guards & strapping.',
      maxWeightKg: 1200,
      dimensionsCm: '120 × 80 × 150',
      basePriceUsd: 42,
      fragileSafe: true,
      coldChain: false,
      icon: 'layers-outline',
    },
  ];

  const versionConfigs: AppVersionConfig[] = [
    {
      app: 'customer',
      platform: 'android',
      minSupportedVersion: '1.0.0',
      latestVersion: '1.1.0',
      forceUpdate: false,
      maintenanceMode: false,
      maintenanceMessage: '',
      storeUrl: 'https://play.google.com/store/apps/details?id=io.enterpriselogistics.customer',
      releaseNotes: 'Added regional GST breakdown, AI assistant, and live parcel tracking.',
      updatedAt: now,
    },
    {
      app: 'customer',
      platform: 'ios',
      minSupportedVersion: '1.0.0',
      latestVersion: '1.1.0',
      forceUpdate: false,
      maintenanceMode: false,
      maintenanceMessage: '',
      storeUrl: 'https://apps.apple.com/app/id0000000001',
      releaseNotes: 'Added regional GST breakdown, AI assistant, and live parcel tracking.',
      updatedAt: now,
    },
    {
      app: 'vendor',
      platform: 'android',
      minSupportedVersion: '1.0.0',
      latestVersion: '1.1.0',
      forceUpdate: false,
      maintenanceMode: false,
      maintenanceMessage: '',
      storeUrl: 'https://play.google.com/store/apps/details?id=io.enterpriselogistics.vendor',
      releaseNotes: 'Enhanced KYC verification, dispatch workflow, and payout analytics.',
      updatedAt: now,
    },
    {
      app: 'vendor',
      platform: 'ios',
      minSupportedVersion: '1.0.0',
      latestVersion: '1.1.0',
      forceUpdate: false,
      maintenanceMode: false,
      maintenanceMessage: '',
      storeUrl: 'https://apps.apple.com/app/id0000000002',
      releaseNotes: 'Enhanced KYC verification, dispatch workflow, and payout analytics.',
      updatedAt: now,
    },
  ];

  const users: MobileUser[] = [
    {
      id: 'usr-cust-1',
      email: 'customer@logistics.io',
      passwordHash: demoPassHash,
      firstName: 'Aarav',
      lastName: 'Mehta',
      phoneNumber: '+91 98401 11223',
      role: 'CUSTOMER',
      companyName: 'Mehta Retail Exports',
      gstNumber: '33AABCM1234F1Z5',
      countryCode: 'IN',
      stateCode: 'TN',
      address: '42 Mount Road, Guindy, Chennai 600032',
      language: 'en',
      theme: 'light',
      kycStatus: 'APPROVED',
      avatarInitials: 'AM',
      createdAt: '2026-10-12T08:00:00Z',
      updatedAt: now,
    },
    {
      id: 'usr-vnd-1',
      email: 'vendor@logistics.io',
      passwordHash: demoPassHash,
      firstName: 'Vikram',
      lastName: 'Rao',
      phoneNumber: '+91 98200 44556',
      role: 'VENDOR',
      companyName: 'Apex Freightways India Pvt Ltd',
      gstNumber: '33AADCA5566B1Z2',
      countryCode: 'IN',
      stateCode: 'TN',
      address: '108 Ennore Port Logistics Park, Chennai 600057',
      language: 'en',
      theme: 'light',
      kycStatus: 'APPROVED',
      avatarInitials: 'VR',
      createdAt: '2026-09-20T10:00:00Z',
      updatedAt: now,
    },
    {
      id: 'usr-adm-1',
      email: 'admin@logistics.io',
      passwordHash: demoPassHash,
      firstName: 'Marcus',
      lastName: 'Sterling',
      phoneNumber: '+1 555 010 2030',
      role: 'ADMIN',
      companyName: 'Enterprise Logistics Platform HQ',
      countryCode: 'US',
      stateCode: 'CA',
      address: '500 Harbor Blvd, Los Angeles, CA 90731',
      language: 'en',
      theme: 'light',
      kycStatus: 'APPROVED',
      avatarInitials: 'MS',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: now,
    },
  ];

  const orders: MobileOrder[] = [
    {
      id: 'ord-1001',
      orderNumber: 'ORD-2026-1001',
      trackingNumber: 'TRK-IN-88421',
      customerId: 'usr-cust-1',
      customerName: 'Aarav Mehta',
      vendorId: 'usr-vnd-1',
      vendorName: 'Apex Freightways India Pvt Ltd',
      shippingMode: 'PARCEL_COURIER',
      packagingCode: 'BOX_HEAVY',
      packagingName: '5-Ply Heavy Duty Carton',
      lengthCm: 60,
      widthCm: 45,
      heightCm: 40,
      weightKg: 24,
      cargoValue: 45000,
      fragile: true,
      coldChain: false,
      description: 'Textile Machinery Spare Parts',
      originCountry: 'IN',
      originState: 'TN',
      originAddress: 'Guindy Industrial Estate, Chennai',
      destCountry: 'IN',
      destState: 'TN',
      destAddress: 'Peelamedu Hub, Coimbatore',
      status: 'IN_TRANSIT',
      paymentStatus: 'COMPLETED',
      pricing: {
        currency: 'INR',
        currencySymbol: '₹',
        actualWeightKg: 24,
        volumetricWeightKg: 21.6,
        chargeableWeightKg: 24,
        baseFreight: 1560,
        packagingFee: 1162,
        handlingFee: 150,
        fuelSurcharge: 124.8,
        insuranceFee: 675,
        customsFee: 0,
        subtotal: 3671.8,
        taxRegime: 'GST',
        taxRatePct: 18,
        isIntraState: true,
        cgst: 330.46,
        sgst: 330.46,
        igst: 0,
        otherTax: 0,
        totalTax: 660.92,
        grandTotal: 4332.72,
        appliedPolicyId: 'pol-IN-TN',
        originRegion: 'TN, IN',
        destRegion: 'TN, IN',
        slaHours: 48,
        cancellationFeePct: 5,
        refundWindowDays: 7,
      },
      timeline: [
        { status: 'PENDING_PAYMENT', actor: 'Customer', location: 'Chennai, TN', note: 'Order created with 5-Ply Heavy Duty packaging', timestamp: '2026-12-22T09:00:00Z' },
        { status: 'BOOKING_CONFIRMED', actor: 'Payment Gateway', location: 'UPI', note: 'Payment received (₹4,332.72 incl. CGST+SGST)', timestamp: '2026-12-22T09:02:00Z' },
        { status: 'VENDOR_ACCEPTED', actor: 'Apex Freightways', location: 'Chennai Hub', note: 'Load assigned to vehicle TN-09-BZ-4421', timestamp: '2026-12-22T10:15:00Z' },
        { status: 'PICKED_UP', actor: 'Driver', location: 'Guindy, Chennai', note: 'Barcode scanned & seal verified', timestamp: '2026-12-22T14:30:00Z' },
        { status: 'IN_TRANSIT', actor: 'Apex Freightways', location: 'Salem Toll Plaza NH-544', note: 'En route to Coimbatore hub', timestamp: '2026-12-23T06:20:00Z' },
      ],
      createdAt: '2026-12-22T09:00:00Z',
      updatedAt: '2026-12-23T06:20:00Z',
    },
    {
      id: 'ord-1002',
      orderNumber: 'ORD-2026-1002',
      trackingNumber: 'TRK-IN-91004',
      customerId: 'usr-cust-1',
      customerName: 'Aarav Mehta',
      vendorId: 'usr-vnd-1',
      vendorName: 'Apex Freightways India Pvt Ltd',
      shippingMode: 'AIR_CARGO',
      packagingCode: 'THERMAL_INSULATED',
      packagingName: 'Cold-Chain Thermal Box',
      lengthCm: 50,
      widthCm: 40,
      heightCm: 35,
      weightKg: 14,
      cargoValue: 82000,
      fragile: true,
      coldChain: true,
      description: 'Temperature-Sensitive Biologics (2°C – 8°C)',
      originCountry: 'IN',
      originState: 'TN',
      originAddress: 'Chennai Airport Cargo Terminal',
      destCountry: 'IN',
      destState: 'MH',
      destAddress: 'Andheri East Pharma Depot, Mumbai',
      status: 'VENDOR_ACCEPTED',
      paymentStatus: 'PENDING',
      pricing: {
        currency: 'INR',
        currencySymbol: '₹',
        actualWeightKg: 14,
        volumetricWeightKg: 14,
        chargeableWeightKg: 14,
        baseFreight: 2275,
        packagingFee: 2324,
        handlingFee: 150,
        fuelSurcharge: 182,
        insuranceFee: 1230,
        customsFee: 0,
        subtotal: 6161,
        taxRegime: 'GST',
        taxRatePct: 18,
        isIntraState: false,
        cgst: 0,
        sgst: 0,
        igst: 1108.98,
        otherTax: 0,
        totalTax: 1108.98,
        grandTotal: 7269.98,
        appliedPolicyId: 'pol-IN-TN',
        originRegion: 'TN, IN',
        destRegion: 'MH, IN',
        slaHours: 36,
        cancellationFeePct: 5,
        refundWindowDays: 7,
      },
      timeline: [
        { status: 'PENDING_PAYMENT', actor: 'Customer', location: 'Chennai, TN', note: 'Inter-state TN → MH booking (18% IGST)', timestamp: '2026-12-23T11:00:00Z' },
        { status: 'VENDOR_ACCEPTED', actor: 'Apex Freightways', location: 'MAA Air Cargo Desk', note: 'Reefer slot reserved on flight AI-541', timestamp: '2026-12-23T11:25:00Z' },
      ],
      createdAt: '2026-12-23T11:00:00Z',
      updatedAt: '2026-12-23T11:25:00Z',
    },
    {
      id: 'ord-1003',
      orderNumber: 'ORD-2026-1003',
      trackingNumber: 'TRK-US-55102',
      customerId: 'usr-cust-1',
      customerName: 'Aarav Mehta',
      vendorId: 'usr-vnd-1',
      vendorName: 'Apex Freightways India Pvt Ltd',
      shippingMode: 'CONTAINER_LCL',
      packagingCode: 'PALLET_EURO',
      packagingName: 'Shrink-Wrapped Euro Pallet',
      lengthCm: 120,
      widthCm: 80,
      heightCm: 150,
      weightKg: 320,
      cargoValue: 18500,
      fragile: false,
      coldChain: false,
      description: 'Export Industrial Valves Pallet',
      originCountry: 'US',
      originState: 'CA',
      originAddress: 'Port of Los Angeles Pier 400',
      destCountry: 'US',
      destState: 'TX',
      destAddress: 'Dallas Logistics Center',
      status: 'DELIVERED',
      paymentStatus: 'COMPLETED',
      pricing: {
        currency: 'USD',
        currencySymbol: '$',
        actualWeightKg: 320,
        volumetricWeightKg: 288,
        chargeableWeightKg: 320,
        baseFreight: 1088,
        packagingFee: 42,
        handlingFee: 18,
        fuelSurcharge: 108.8,
        insuranceFee: 333,
        customsFee: 0,
        subtotal: 1589.8,
        taxRegime: 'SALES_TAX',
        taxRatePct: 8.25,
        isIntraState: false,
        cgst: 0,
        sgst: 0,
        igst: 0,
        otherTax: 131.16,
        totalTax: 131.16,
        grandTotal: 1720.96,
        appliedPolicyId: 'pol-US-CA',
        originRegion: 'CA, US',
        destRegion: 'TX, US',
        slaHours: 48,
        cancellationFeePct: 8,
        refundWindowDays: 10,
      },
      timeline: [
        { status: 'BOOKING_CONFIRMED', actor: 'Payment Gateway', location: 'Card', note: 'Paid $1,720.96', timestamp: '2026-12-10T08:00:00Z' },
        { status: 'IN_TRANSIT', actor: 'Apex Freightways', location: 'I-10 East', note: 'Intermodal transit', timestamp: '2026-12-12T10:00:00Z' },
        { status: 'DELIVERED', actor: 'Apex Freightways', location: 'Dallas, TX', note: 'POD signed & uploaded', timestamp: '2026-12-15T16:40:00Z' },
      ],
      createdAt: '2026-12-10T08:00:00Z',
      updatedAt: '2026-12-15T16:40:00Z',
    },
  ];

  const payments: MobilePayment[] = [
    {
      id: 'pay-9001',
      intentId: 'pi_logistics_9001',
      orderId: 'ord-1001',
      orderNumber: 'ORD-2026-1001',
      userId: 'usr-cust-1',
      amount: 4332.72,
      taxAmount: 660.92,
      currency: 'INR',
      currencySymbol: '₹',
      method: 'UPI',
      gateway: 'Razorpay / Unified Gateway',
      status: 'COMPLETED',
      transactionRef: 'UPI-20261222-883412',
      invoiceNumber: 'INV-GST-2026-1001',
      createdAt: '2026-12-22T09:01:00Z',
      paidAt: '2026-12-22T09:02:00Z',
    },
    {
      id: 'pay-9002',
      intentId: 'pi_logistics_9002',
      orderId: 'ord-1003',
      orderNumber: 'ORD-2026-1003',
      userId: 'usr-cust-1',
      amount: 1720.96,
      taxAmount: 131.16,
      currency: 'USD',
      currencySymbol: '$',
      method: 'CARD',
      gateway: 'Stripe / Unified Gateway',
      status: 'COMPLETED',
      transactionRef: 'ch_3QLogi_55102',
      invoiceNumber: 'INV-US-2026-1003',
      createdAt: '2026-12-10T08:00:00Z',
      paidAt: '2026-12-10T08:01:00Z',
    },
  ];

  const kycRecords: MobileKycRecord[] = [
    {
      id: 'kyc-1',
      userId: 'usr-cust-1',
      userName: 'Aarav Mehta',
      app: 'customer',
      documentType: 'GST_CERTIFICATE',
      documentNumber: '33AABCM1234F1Z5',
      fileName: 'Mehta_Exports_GST_TN.pdf',
      countryCode: 'IN',
      stateCode: 'TN',
      status: 'APPROVED',
      reviewNotes: 'Verified with GSTN portal.',
      reviewedBy: 'Marcus Sterling (Admin)',
      submittedAt: '2026-10-14T10:00:00Z',
      reviewedAt: '2026-10-14T14:20:00Z',
    },
    {
      id: 'kyc-2',
      userId: 'usr-vnd-1',
      userName: 'Vikram Rao',
      app: 'vendor',
      documentType: 'BUSINESS_REGISTRATION',
      documentNumber: 'U63090TN2020PTC114422',
      fileName: 'Apex_COI_2026.pdf',
      countryCode: 'IN',
      stateCode: 'TN',
      status: 'APPROVED',
      reviewNotes: 'MCA incorporation & PAN verified.',
      reviewedBy: 'Marcus Sterling (Admin)',
      submittedAt: '2026-09-21T09:00:00Z',
      reviewedAt: '2026-09-22T11:30:00Z',
    },
    {
      id: 'kyc-3',
      userId: 'usr-vnd-1',
      userName: 'Vikram Rao',
      app: 'vendor',
      documentType: 'OPERATING_LICENSE',
      documentNumber: 'TN-CARRIER-2026-881',
      fileName: 'Motor_Carrier_Permit_TN.pdf',
      countryCode: 'IN',
      stateCode: 'TN',
      status: 'UNDER_REVIEW',
      submittedAt: '2026-12-23T08:00:00Z',
    },
  ];

  // 16 notifications for real pagination testing (page 1 = 10, page 2 = 6)
  const notifications: MobileNotification[] = Array.from({ length: 16 }, (_, i) => {
    const idx = i + 1;
    const cats: MobileNotification['category'][] = ['ORDER', 'PAYMENT', 'KYC', 'POLICY', 'SUPPORT', 'SYSTEM'];
    const cat = cats[i % cats.length];
    return {
      id: `ntf-${idx}`,
      userId: 'ALL',
      app: i % 3 === 0 ? 'all' : i % 2 === 0 ? 'customer' : 'vendor',
      title:
        idx === 1
          ? 'Order ORD-2026-1001 is In Transit'
          : idx === 2
            ? 'Payment Confirmed (₹4,332.72)'
            : idx === 3
              ? 'Regional GST Policy Updated (TN / MH)'
              : idx === 4
                ? 'Vendor KYC Permit Under Review'
                : `Logistics Update #${idx}`,
      body:
        idx === 1
          ? 'Shipment TRK-IN-88421 passed Salem Toll Plaza NH-544 on schedule.'
          : idx === 2
            ? 'Receipt INV-GST-2026-1001 generated with CGST 9% + SGST 9%.'
            : idx === 3
              ? 'Admin updated freight rate slabs and GST rules for India & US regions.'
              : idx === 4
                ? 'Operating license TN-CARRIER-2026-881 is being reviewed by compliance.'
                : `Automated notification event #${idx} delivered via Firebase Messaging.`,
      category: cat,
      deepLink: cat === 'ORDER' ? 'orders/ord-1001' : cat === 'PAYMENT' ? 'payments' : cat === 'KYC' ? 'kyc' : 'notifications',
      read: idx > 5,
      createdAt: new Date(Date.now() - idx * 3600 * 1000 * 4).toISOString(),
    };
  });

  const faqs: MobileFaq[] = [
    {
      id: 'faq-1',
      app: 'all',
      category: 'Pricing & GST',
      question: 'How is GST / Sales Tax / VAT calculated on my order?',
      answer: 'Pricing and tax come directly from our backend regional policy for your selected country and state. In India, intra-state shipments split GST into CGST (9%) + SGST (9%), while inter-state shipments charge IGST (18%). US orders apply state Sales Tax and UAE/UK/DE apply VAT.',
      helpfulCount: 42,
      order: 1,
    },
    {
      id: 'faq-2',
      app: 'all',
      category: 'Packaging & Parcels',
      question: 'What is volumetric weight vs actual weight?',
      answer: 'Chargeable weight is the higher of actual weight or volumetric weight: (L × W × H in cm) / 5000. Choose thermal insulated boxes for cold-chain or wooden crates for fragile export machinery.',
      helpfulCount: 31,
      order: 2,
    },
    {
      id: 'faq-3',
      app: 'customer',
      category: 'Payments & Refunds',
      question: 'What payment methods are supported?',
      answer: 'You can pay via Card, UPI, Net Banking, Bank Transfer, Wallet, Stripe, or Razorpay. Refund timelines depend on your country/state policy (5–14 business days).',
      helpfulCount: 27,
      order: 3,
    },
    {
      id: 'faq-4',
      app: 'vendor',
      category: 'KYC & Onboarding',
      question: 'How long does Vendor KYC verification take?',
      answer: 'Once you upload your Business Registration, GST/Tax Certificate, and Operating License, our Admin team typically verifies dossiers within 24 business hours and sends a push notification.',
      helpfulCount: 54,
      order: 4,
    },
    {
      id: 'faq-5',
      app: 'vendor',
      category: 'Orders & Status',
      question: 'How do I update shipment milestones?',
      answer: 'Open any assigned order from Orders List and tap the next status action (Accept → Start Packaging → Picked Up → In Transit → Out for Delivery → Delivered). The customer receives a real-time push alert.',
      helpfulCount: 39,
      order: 5,
    },
  ];

  const supportTickets: MobileSupportTicket[] = [
    {
      id: 'tkt-1',
      ticketNumber: 'SUP-2026-401',
      userId: 'usr-cust-1',
      userName: 'Aarav Mehta',
      app: 'customer',
      category: 'POLICY_GST',
      priority: 'MEDIUM',
      subject: 'Need GST Invoice Copy for ORD-2026-1001',
      message: 'Please share the B2B GST invoice showing CGST/SGST split for accounting.',
      status: 'RESOLVED',
      replies: [
        { sender: 'Support Desk', text: 'Invoice INV-GST-2026-1001 is available in your Payments tab with full 9%+9% split.', createdAt: '2026-12-22T12:00:00Z' },
      ],
      createdAt: '2026-12-22T10:30:00Z',
      updatedAt: '2026-12-22T12:00:00Z',
    },
  ];

  const ratings: MobileRating[] = [
    { id: 'rat-1', userId: 'usr-cust-1', app: 'customer', stars: 5, feedback: 'Clear GST breakup and fast parcel booking!', createdAt: '2026-12-22T18:00:00Z' },
  ];

  const history: MobileHistoryItem[] = [
    { id: 'his-1', userId: 'usr-cust-1', app: 'all', type: 'ORDER', title: 'Order ORD-2026-1001 In Transit', description: 'TRK-IN-88421 crossed Salem Toll Plaza', refId: 'ord-1001', createdAt: '2026-12-23T06:20:00Z' },
    { id: 'his-2', userId: 'usr-cust-1', app: 'customer', type: 'PAYMENT', title: 'Payment Completed · ₹4,332.72', description: 'Invoice INV-GST-2026-1001 via UPI', refId: 'pay-9001', createdAt: '2026-12-22T09:02:00Z' },
    { id: 'his-3', userId: 'usr-vnd-1', app: 'vendor', type: 'KYC', title: 'Operating License Submitted', description: 'TN-CARRIER-2026-881 awaiting admin review', refId: 'kyc-3', createdAt: '2026-12-23T08:00:00Z' },
    { id: 'his-4', userId: 'ALL', app: 'all', type: 'POLICY', title: 'Regional Tax Policy v2026.2 Published', description: 'Updated India (TN/MH/KA/DL), US, UAE, UK, DE rate slabs', createdAt: '2026-12-20T12:00:00Z' },
  ];

  return {
    versionConfigs,
    regionalPolicies,
    packagingOptions,
    users,
    orders,
    payments,
    kycRecords,
    notifications,
    faqs,
    supportTickets,
    ratings,
    history,
    deviceTokens: [],
    analyticsEvents: [
      { id: 'evt-1', app: 'customer', event: 'order_created', countryCode: 'IN', stateCode: 'TN', timestamp: now },
      { id: 'evt-2', app: 'customer', event: 'payment_completed', countryCode: 'IN', stateCode: 'TN', timestamp: now },
      { id: 'evt-3', app: 'vendor', event: 'order_status_updated', countryCode: 'IN', stateCode: 'TN', timestamp: now },
      { id: 'evt-4', app: 'vendor', event: 'kyc_submitted', countryCode: 'IN', stateCode: 'TN', timestamp: now },
    ],
  };
}

class MobileDataStore {
  private data: MobileStoreSchema;

  constructor() {
    this.data = this.load();
  }

  private load(): MobileStoreSchema {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf8');
        const parsed = JSON.parse(raw) as MobileStoreSchema;
        if (parsed && Array.isArray(parsed.regionalPolicies) && Array.isArray(parsed.orders)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to fresh seed
    }
    const seed = buildSeedData();
    this.persist(seed);
    return seed;
  }

  private persist(snapshot: MobileStoreSchema) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(STORE_PATH, JSON.stringify(snapshot, null, 2), 'utf8');
    } catch {
      // Non-fatal in read-only environments
    }
  }

  public get(): MobileStoreSchema {
    return this.data;
  }

  public save() {
    this.persist(this.data);
  }
}

export const mobileStore = new MobileDataStore();
