import { UserRole } from './auth.types';

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED' | 'BLOCKED' | 'PENDING_VERIFICATION';
  roles: UserRole[];
  isEmailVerified: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface CreateUserRequest {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: UserRole;
  status?: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  status?: string;
}

export interface AdminVendor {
  id: string;
  userId: string;
  companyName: string;
  tradeName?: string;
  businessRegistrationNumber?: string;
  taxIdentificationNumber?: string;
  vatGstNumber?: string;
  industry?: string;
  website?: string;
  contactEmail: string;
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
  status: 'PENDING_ONBOARDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  verificationNotes?: string;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
  };
  subscription?: {
    plan?: {
      name: string;
      tier: string;
    };
  };
  _count?: {
    shipments: number;
    warehouses: number;
    documents: number;
  };
  documents?: any[];
}

export interface ReviewVendorRequest {
  status: 'APPROVED' | 'REJECTED' | 'UNDER_REVIEW' | 'SUSPENDED';
  verificationNotes?: string;
}

export interface AuditLogEntry {
  id: string;
  userId?: string;
  entityType: string;
  entityId: string;
  action: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export interface PermissionItem {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
}

export interface RoleWithPermissions {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  rolePermissions: Array<{
    id: string;
    roleId: string;
    permissionId: string;
    permission: PermissionItem;
  }>;
  _count?: {
    userRoles: number;
  };
}

export interface AdminSummaryMetrics {
  users: {
    total: number;
    active: number;
    suspended: number;
    roleBreakdown: Array<{
      role: string;
      displayName: string;
      count: number;
    }>;
    recent: AdminUser[];
  };
  vendors: {
    total: number;
    pendingReview: number;
    approved: number;
    pendingList: AdminVendor[];
  };
  audit: {
    recentLogs: AuditLogEntry[];
  };
  health: {
    status: string;
    uptimeSeconds: number;
    environment: string;
    nodeVersion: string;
    memoryRssMb: number;
    memoryHeapMb: number;
    timestamp: string;
  };
}

