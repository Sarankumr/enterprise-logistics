import { baseApi } from './baseApi';
import { ApiResponse } from '../../types/common.types';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardMetrics: builder.query<ApiResponse<any>, void>({
      query: () => API_ENDPOINTS.ANALYTICS.DASHBOARD_METRICS,
      providesTags: ['Metrics'],
    }),
    getRoleMetrics: builder.query<ApiResponse<any>, string>({
      query: (roleSlug) => API_ENDPOINTS.ANALYTICS.ROLE_METRICS(roleSlug),
      providesTags: ['Metrics'],
    }),
    executeRoleAction: builder.mutation<ApiResponse<any>, { action: string; id?: string; notes?: string; payload?: any }>({
      query: (data) => ({
        url: API_ENDPOINTS.ANALYTICS.ROLE_ACTION,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Metrics', 'Shipment', 'PurchaseOrder', 'Inventory'],
    }),
  }),
});

export const {
  useGetDashboardMetricsQuery,
  useGetRoleMetricsQuery,
  useExecuteRoleActionMutation,
} = analyticsApi;
