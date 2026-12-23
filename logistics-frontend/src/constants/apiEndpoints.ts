/**
 * Centralized API Endpoints Configuration
 * Enterprise Logistics Management Platform
 */

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/refresh-token',
  },
  ADMIN: {
    USERS: '/users',
    USER_BY_ID: (id: string) => `/users/${id}`,
    USER_STATUS: (id: string) => `/users/${id}/status`,
    USER_ROLES: (id: string) => `/users/${id}/roles`,
    USER_ROLE_DELETE: (id: string, role: string) => `/users/${id}/roles/${role}`,
    VENDORS: '/vendors',
    VENDOR_BY_ID: (id: string) => `/vendors/${id}`,
    VENDOR_REVIEW: (id: string) => `/vendors/${id}/review`,
    ROLES: '/roles',
    PERMISSIONS: '/roles/permissions',
    ROLE_PERMISSION_ASSIGN: (id: string) => `/roles/${id}/permissions`,
    ROLE_PERMISSION_REVOKE: (id: string, permId: string) => `/roles/${id}/permissions/${permId}`,
    AUDIT_LOGS: '/audit',
    SUMMARY: '/reports/admin-summary',
  },
  ANALYTICS: {
    DASHBOARD_METRICS: '/reports/dashboard-metrics',
    ROLE_METRICS: (role: string) => `/reports/role-metrics/${role}`,
    ROLE_ACTION: '/reports/role-action',
  },
  BILLING: {
    BASE: '/billing',
    PAYMENTS: (id: string) => `/billing/${id}/payments`,
  },
  DOCUMENTS: {
    BASE: '/documents',
    UPLOAD: '/documents/upload',
    REVIEW: (id: string) => `/documents/${id}/review`,
  },
  INVENTORY: {
    BASE: '/inventory',
    LOW_STOCK_ALERTS: '/inventory/alerts/low-stock',
    MOVEMENTS: '/inventory/movements',
    WAREHOUSES: '/warehouse',
  },
  PROCUREMENT: {
    ORDERS: '/procurement/orders',
    ORDER_BY_ID: (id: string) => `/procurement/orders/${id}`,
    ORDER_STATUS: (id: string) => `/procurement/orders/${id}/status`,
    ORDER_GRN: (id: string) => `/procurement/orders/${id}/grn`,
  },
  SHIPMENTS: {
    BASE: '/shipments',
    BY_ID: (id: string) => `/shipments/${id}`,
    TRACKING: (trackingNumber: string) => `/shipments/tracking/${trackingNumber}`,
    STATUS: (id: string) => `/shipments/${id}/status`,
  },
  SUBSCRIPTIONS: {
    PLANS: '/subscriptions/plans',
    CURRENT: '/subscriptions/current',
    CHANGE_PLAN: '/subscriptions/change-plan',
  },
} as const;

export default API_ENDPOINTS;
