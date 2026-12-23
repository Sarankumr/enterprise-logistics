export type UserRole =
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

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  status: string;
  roles: UserRole[];
  permissions?: string[];
  vendorId?: string;
  customerId?: string;
  supplierId?: string;
  isEmailVerified: boolean;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  activeRole: UserRole | null;
  loading: boolean;
}

