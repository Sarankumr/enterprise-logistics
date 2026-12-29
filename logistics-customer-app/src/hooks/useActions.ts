import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { APP_VARIANT } from '../config/appVariant';
import { trackEvent } from '../services/analytics';
import { showLocalNotification } from '../services/firebaseMessaging';

export function useRegionalPolicies(country?: string, state?: string) {
  return useQuery({
    queryKey: ['regional-policies', country, state],
    queryFn: async () => (await api.get('/mobile/regional-policies', { params: { country, state } })).data.data as any[],
  });
}

export function usePackagingOptions() {
  return useQuery({
    queryKey: ['packaging'],
    queryFn: async () => (await api.get('/mobile/packaging')).data.data as any[],
  });
}

export function useOrders(status = 'ALL', search = '') {
  return useQuery({
    queryKey: ['orders', status, search],
    queryFn: async () =>
      (await api.get('/mobile/orders', { params: { status: status === 'ALL' ? undefined : status, search } })).data
        .data as any[],
  });
}

export function useOrderDetail(id: string) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: async () => (await api.get(`/mobile/orders/${id}`)).data.data as any,
    enabled: Boolean(id),
  });
}

export function useOrderActions() {
  const qc = useQueryClient();

  const calculateQuote = useMutation({
    mutationFn: async (payload: any) => (await api.post('/mobile/pricing/quote', payload)).data.data,
  });

  const createOrder = useMutation({
    mutationFn: async (payload: any) => (await api.post('/mobile/orders', payload)).data.data,
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['history'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      trackEvent('order_created', { orderNumber: order.orderNumber, total: order.pricing?.grandTotal });
      showLocalNotification(`Order ${order.orderNumber} Created`, 'Complete payment to confirm dispatch.', `orders/${order.id}`);
    },
  });

  const updateOrderStatus = useMutation({
    mutationFn: async (vars: { id: string; status: string; location?: string; note?: string }) =>
      (await api.patch(`/mobile/orders/${vars.id}/status`, vars)).data.data,
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['order', order.id] });
      qc.invalidateQueries({ queryKey: ['history'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      trackEvent('order_status_updated', { orderNumber: order.orderNumber, status: order.status });
      showLocalNotification(`${order.orderNumber}: ${order.status.replace(/_/g, ' ')}`, order.trackingNumber, `orders/${order.id}`);
    },
  });

  const reorderOrder = useMutation({
    mutationFn: async (orderId: string) =>
      (await api.post(`/mobile/orders/${orderId}/reorder`)).data.data,
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['history'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
      trackEvent('order_reordered', { orderNumber: order.orderNumber });
      showLocalNotification(`Reordered ${order.orderNumber}`, 'Complete payment to confirm dispatch.', `orders/${order.id}`);
    },
  });

  return { calculateQuote, createOrder, updateOrderStatus, reorderOrder };
}

export function usePayments(orderId?: string) {
  return useQuery({
    queryKey: ['payments', orderId],
    queryFn: async () => (await api.get('/mobile/payments', { params: { orderId } })).data.data as any[],
  });
}

export function usePaymentActions() {
  const qc = useQueryClient();

  const createIntent = useMutation({
    mutationFn: async (vars: { orderId: string; method: string }) =>
      (await api.post('/mobile/payments/create-intent', vars)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['payments'] }),
  });

  const confirmPayment = useMutation({
    mutationFn: async (vars: { paymentId: string; outcome: 'SUCCESS' | 'FAILED' }) =>
      (await api.post('/mobile/payments/confirm', vars)).data.data,
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['payments'] });
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['order'] });
      qc.invalidateQueries({ queryKey: ['history'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      trackEvent('payment_confirmed', { status: data?.payment?.status, amount: data?.payment?.amount });
      if (data?.payment?.status === 'COMPLETED') {
        showLocalNotification(
          `Payment Confirmed (${data.payment.currencySymbol}${data.payment.amount})`,
          `Receipt ${data.payment.invoiceNumber} ready.`,
          `orders/${data.payment.orderId}`
        );
      }
    },
  });

  return { createIntent, confirmPayment };
}

export function useKycRecords() {
  return useQuery({
    queryKey: ['kyc', APP_VARIANT.appType],
    queryFn: async () => (await api.get('/mobile/kyc', { params: { app: APP_VARIANT.appType } })).data.data as any[],
  });
}

export function useKycActions() {
  const qc = useQueryClient();
  const submitKyc = useMutation({
    mutationFn: async (payload: any) =>
      (await api.post('/mobile/kyc', { ...payload, app: APP_VARIANT.appType })).data.data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['kyc'] });
      qc.invalidateQueries({ queryKey: ['history'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      trackEvent('kyc_submitted');
    },
  });
  return { submitKyc };
}

export function usePaginatedNotifications() {
  return useInfiniteQuery({
    queryKey: ['notifications', APP_VARIANT.appType],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await api.get('/mobile/notifications', {
        params: { app: APP_VARIANT.appType, page: pageParam, limit: 8 },
      });
      return res.data.data as { items: any[]; unreadCount: number; meta: { page: number; hasNext: boolean } };
    },
    getNextPageParam: (lastPage) => (lastPage?.meta?.hasNext ? lastPage.meta.page + 1 : undefined),
  });
}

export function useNotificationActions() {
  const qc = useQueryClient();
  const markRead = useMutation({
    mutationFn: async (id: string) => api.patch(`/mobile/notifications/${id}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
  const markAllRead = useMutation({
    mutationFn: async () => api.post('/mobile/notifications/read-all', { app: APP_VARIANT.appType }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
  return { markRead, markAllRead };
}

export function useFaqs(search = '') {
  return useQuery({
    queryKey: ['faqs', APP_VARIANT.appType, search],
    queryFn: async () =>
      (await api.get('/mobile/faqs', { params: { app: APP_VARIANT.appType, search } })).data.data as any[],
  });
}

export function useLegalDoc(type: 'terms' | 'privacy', country: string, state: string) {
  return useQuery({
    queryKey: ['legal', type, country, state],
    queryFn: async () =>
      (await api.get(`/mobile/legal/${type}`, { params: { country, state } })).data.data as any,
  });
}

export function useSupportTickets() {
  return useQuery({
    queryKey: ['support', APP_VARIANT.appType],
    queryFn: async () => (await api.get('/mobile/support/tickets', { params: { app: APP_VARIANT.appType } })).data.data as any[],
  });
}

export function useHistory() {
  return useQuery({
    queryKey: ['history', APP_VARIANT.appType],
    queryFn: async () => (await api.get('/mobile/history', { params: { app: APP_VARIANT.appType } })).data.data as any[],
  });
}

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analytics', APP_VARIANT.appType],
    queryFn: async () => (await api.get('/mobile/analytics/summary', { params: { app: APP_VARIANT.appType } })).data.data as any,
  });
}
