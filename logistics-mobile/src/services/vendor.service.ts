import { apiClient } from './api';
import {
  BillingCycle,
  FleetUnit,
  PayoutRecord,
  SubscriptionPlan,
  VendorDispatch,
  VendorProfile,
  VendorStatus,
  VendorSubscription,
} from '../types';
import {
  MOCK_FLEET,
  MOCK_PAYOUTS,
  MOCK_SUBSCRIPTION_PLANS,
  MOCK_VENDOR_DISPATCHES,
  MOCK_VENDORS,
} from './mockData';

let localVendors: VendorProfile[] = [...MOCK_VENDORS];

export const vendorService = {
  async listVendors(status?: string, search?: string): Promise<VendorProfile[]> {
    try {
      const res = await apiClient.get('/vendors', { params: { status, search, limit: 50 } });
      return (res.data?.data || []) as VendorProfile[];
    } catch {
      return localVendors.filter((v) => {
        const matchStatus = !status || v.status === status;
        const q = (search || '').toLowerCase();
        const matchSearch =
          !q ||
          v.companyName.toLowerCase().includes(q) ||
          (v.tradeName || '').toLowerCase().includes(q) ||
          (v.contactEmail || '').toLowerCase().includes(q);
        return matchStatus && matchSearch;
      });
    }
  },

  async getVendorById(id: string): Promise<VendorProfile> {
    try {
      const res = await apiClient.get(`/vendors/${id}`);
      return res.data.data as VendorProfile;
    } catch {
      return localVendors.find((v) => v.id === id) || localVendors[0];
    }
  },

  async updateProfile(id: string, payload: Partial<VendorProfile>): Promise<VendorProfile> {
    try {
      const res = await apiClient.put(`/vendors/${id}`, payload);
      return res.data.data as VendorProfile;
    } catch {
      const idx = localVendors.findIndex((v) => v.id === id);
      if (idx >= 0) {
        localVendors[idx] = {
          ...localVendors[idx],
          ...payload,
          status:
            localVendors[idx].status === 'PENDING_ONBOARDING'
              ? 'UNDER_REVIEW'
              : localVendors[idx].status,
        };
        return localVendors[idx];
      }
      const created: VendorProfile = {
        id,
        companyName: payload.companyName || 'New Vendor Corp',
        status: 'UNDER_REVIEW',
        ...payload,
      };
      localVendors = [created, ...localVendors];
      return created;
    }
  },

  async reviewVendor(id: string, status: VendorStatus, verificationNotes?: string): Promise<VendorProfile> {
    try {
      const res = await apiClient.patch(`/vendors/${id}/review`, { status, verificationNotes });
      return res.data.data as VendorProfile;
    } catch {
      const idx = localVendors.findIndex((v) => v.id === id);
      if (idx >= 0) {
        localVendors[idx] = {
          ...localVendors[idx],
          status,
          verificationNotes,
        };
        return localVendors[idx];
      }
      throw new Error('Vendor not found');
    }
  },

  async getPlans(): Promise<SubscriptionPlan[]> {
    try {
      const res = await apiClient.get('/subscriptions/plans');
      const data = res.data?.data;
      if (Array.isArray(data) && data.length > 0) return data as SubscriptionPlan[];
      return MOCK_SUBSCRIPTION_PLANS;
    } catch {
      return MOCK_SUBSCRIPTION_PLANS;
    }
  },

  async getCurrentSubscription(): Promise<VendorSubscription | null> {
    try {
      const res = await apiClient.get('/subscriptions/current');
      return res.data?.data as VendorSubscription;
    } catch {
      return localVendors[0]?.subscription || null;
    }
  },

  async changePlan(planId: string, billingCycle: BillingCycle): Promise<VendorSubscription> {
    try {
      const res = await apiClient.post('/subscriptions/change-plan', { planId, billingCycle });
      return res.data.data as VendorSubscription;
    } catch {
      const plan = MOCK_SUBSCRIPTION_PLANS.find((p) => p.id === planId) || MOCK_SUBSCRIPTION_PLANS[0];
      const next: VendorSubscription = {
        id: `sub-${Date.now()}`,
        planId: plan.id,
        billingCycle,
        status: 'ACTIVE',
        currentPeriodStart: new Date().toISOString(),
        currentPeriodEnd: new Date(Date.now() + (billingCycle === 'YEARLY' ? 365 : 30) * 86400000).toISOString(),
        shipmentsCountCurrentPeriod: 48,
        plan,
        invoices: [
          {
            id: `inv-${Date.now()}`,
            invoiceNumber: `SUB-INV-${Date.now().toString().slice(-6)}`,
            amount: billingCycle === 'YEARLY' ? plan.yearlyPrice : plan.monthlyPrice,
            currency: plan.currency,
            status: 'PAID',
            paidAt: new Date().toISOString(),
          },
          ...(localVendors[0]?.subscription?.invoices || []),
        ],
      };
      localVendors[0] = { ...localVendors[0], subscription: next };
      return next;
    }
  },

  async getWorkspace(): Promise<{
    stats: { assignedLoads: number; activeFleet: number; onTimeRate: string; pendingPayoutBalance: number };
    dispatches: VendorDispatch[];
    fleet: FleetUnit[];
    payouts: PayoutRecord[];
  }> {
    try {
      const res = await apiClient.get('/reports/role-metrics/vendor');
      const d = res.data?.data;
      if (d?.stats) return d;
    } catch {
      // Fallback below
    }
    return {
      stats: {
        assignedLoads: MOCK_VENDOR_DISPATCHES.length + 3,
        activeFleet: 14,
        onTimeRate: '99.4%',
        pendingPayoutBalance: 16800,
      },
      dispatches: MOCK_VENDOR_DISPATCHES,
      fleet: MOCK_FLEET,
      payouts: MOCK_PAYOUTS,
    };
  },
};
