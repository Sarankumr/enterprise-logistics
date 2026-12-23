export type UserRoleType =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'VENDOR'
  | 'SUPPLIER'
  | 'CUSTOMER'
  | 'LOGISTICS_OPERATOR'
  | 'WAREHOUSE_MANAGER'
  | 'PROCUREMENT_MANAGER'
  | 'FINANCE_MANAGER'
  | 'IMPORT_EXPORT_MANAGER';

export type VendorStatus =
  | 'PENDING_ONBOARDING'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type SubscriptionTier = 'FREE' | 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE' | 'CUSTOM';
export type BillingCycle = 'MONTHLY' | 'YEARLY';
export type ShippingMethod = 'CONTAINER_FCL' | 'CONTAINER_LCL' | 'PARCEL_COURIER' | 'AIR_CARGO';

export type ShipmentStatus =
  | 'BOOKING_CREATED'
  | 'BOOKING_CONFIRMED'
  | 'PICKUP_SCHEDULED'
  | 'PICKED_UP'
  | 'RECEIVED_AT_WAREHOUSE'
  | 'PROCESSING'
  | 'CUSTOMS_CLEARANCE'
  | 'IN_TRANSIT'
  | 'DEPARTED_FROM_ORIGIN'
  | 'ARRIVED_AT_DESTINATION'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'DELIVERY_FAILED'
  | 'RETURNED'
  | 'CANCELLED'
  | 'ON_HOLD';

export type DocumentType =
  | 'BUSINESS_REGISTRATION'
  | 'TAX_CERTIFICATE'
  | 'IDENTITY_PROOF'
  | 'COMMERCIAL_INVOICE'
  | 'PACKING_LIST'
  | 'BILL_OF_LADING'
  | 'AIR_WAYBILL'
  | 'PROOF_OF_DELIVERY'
  | 'CUSTOMS_DECLARATION'
  | 'INSURANCE_CERTIFICATE'
  | 'PURCHASE_ORDER';

export type DocumentStatus =
  | 'NOT_UPLOADED'
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'RESUBMISSION_REQUIRED';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  status?: string;
  roles: UserRoleType[];
  permissions?: string[];
  vendorId?: string;
  customerId?: string;
  supplierId?: string;
  vendor?: VendorProfile | null;
}

export interface VendorProfile {
  id: string;
  userId?: string;
  companyName: string;
  tradeName?: string;
  businessRegistrationNumber?: string;
  taxIdentificationNumber?: string;
  vatGstNumber?: string;
  industry?: string;
  website?: string;
  contactEmail?: string;
  contactPhone?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankRoutingNumber?: string;
  swiftBicCode?: string;
  billingAddress?: string;
  city?: string;
  stateProvince?: string;
  countryCode?: string;
  postalCode?: string;
  status: VendorStatus;
  verificationNotes?: string;
  createdAt?: string;
  user?: { id: string; email: string; firstName: string; lastName: string };
  subscription?: VendorSubscription | null;
  _count?: { shipments: number; warehouses: number; documents: number };
}

export interface SubscriptionPlan {
  id: string;
  tier: SubscriptionTier;
  name: string;
  description?: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  maxShipmentsPerMonth: number;
  maxUsers: number;
  maxStorageGb: number;
  features: string[];
}

export interface VendorSubscription {
  id: string;
  planId: string;
  billingCycle: BillingCycle;
  status: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  shipmentsCountCurrentPeriod?: number;
  plan: SubscriptionPlan;
  invoices?: SubscriptionInvoice[];
}

export interface SubscriptionInvoice {
  id: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status: string;
  paidAt?: string;
  periodStart?: string;
  periodEnd?: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  originAddress: string;
  destinationAddress: string;
  shippingMethod: string;
  status: string;
  estimatedDelivery?: string;
  weight?: number;
  cargoValue?: number;
  description?: string;
  createdAt?: string;
  events?: TrackingEvent[];
}

export interface TrackingEvent {
  id: string;
  status: string;
  location: string;
  note: string;
  timestamp: string;
}

export interface LogisticsDocument {
  id: string;
  fileName: string;
  documentType: string;
  documentStatus: DocumentStatus;
  fileUrl?: string;
  mimeType?: string;
  fileSize?: number;
  reviewNotes?: string;
  createdAt: string;
  vendorId?: string;
}

export interface VendorDispatch {
  id: string;
  loadNumber: string;
  origin: string;
  destination: string;
  cargoType: string;
  weightKg: number;
  payoutAmount: number;
  status: string;
  departureDate: string;
}

export interface FleetUnit {
  id: string;
  unitNumber: string;
  driverName: string;
  driverPhone: string;
  currentGps: string;
  speedMph: number;
  telematicsStatus: string;
}

export interface PayoutRecord {
  id: string;
  settlementId: string;
  period: string;
  amount: number;
  status: string;
  date: string;
}

export const ROLE_META: Record<UserRoleType, { label: string; slug: string; shortLabel: string; demoEmail: string }> = {
  SUPER_ADMIN: { label: 'Super Admin', slug: 'admin', shortLabel: 'Super Admin', demoEmail: 'superadmin@logistics.io' },
  ADMIN: { label: 'Platform Admin', slug: 'admin', shortLabel: 'Admin', demoEmail: 'admin@logistics.io' },
  VENDOR: { label: 'Vendor / Carrier Partner', slug: 'vendor', shortLabel: 'Vendor', demoEmail: 'vendor@logistics.io' },
  SUPPLIER: { label: 'Material Supplier', slug: 'supplier', shortLabel: 'Supplier', demoEmail: 'supplier@logistics.io' },
  CUSTOMER: { label: 'Customer / Shipper', slug: 'customer', shortLabel: 'Customer', demoEmail: 'customer@logistics.io' },
  LOGISTICS_OPERATOR: { label: 'Logistics Operator', slug: 'operator', shortLabel: 'Operator', demoEmail: 'operator@logistics.io' },
  WAREHOUSE_MANAGER: { label: 'Warehouse Manager', slug: 'warehouse-manager', shortLabel: 'Warehouse', demoEmail: 'warehouse@logistics.io' },
  PROCUREMENT_MANAGER: { label: 'Procurement Manager', slug: 'procurement-officer', shortLabel: 'Procurement', demoEmail: 'procurement@logistics.io' },
  FINANCE_MANAGER: { label: 'Finance Manager', slug: 'finance-officer', shortLabel: 'Finance', demoEmail: 'finance@logistics.io' },
  IMPORT_EXPORT_MANAGER: { label: 'Import / Export Officer', slug: 'customs-officer', shortLabel: 'Customs', demoEmail: 'customs@logistics.io' },
};
