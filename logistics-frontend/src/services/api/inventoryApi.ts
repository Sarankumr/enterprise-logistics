import { baseApi } from './baseApi';
import { ApiResponse } from '../../types/common.types';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export const inventoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInventory: builder.query<ApiResponse<any[]>, { page?: number; limit?: number; warehouseId?: string; search?: string }>({
      query: (params) => ({
        url: API_ENDPOINTS.INVENTORY.BASE,
        params,
      }),
      providesTags: ['Inventory'],
    }),
    getLowStockAlerts: builder.query<ApiResponse<any[]>, void>({
      query: () => API_ENDPOINTS.INVENTORY.LOW_STOCK_ALERTS,
      providesTags: ['Inventory'],
    }),
    recordMovement: builder.mutation<ApiResponse<any>, any>({
      query: (body) => ({
        url: API_ENDPOINTS.INVENTORY.MOVEMENTS,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Inventory'],
    }),
    getWarehouses: builder.query<ApiResponse<any[]>, void>({
      query: () => API_ENDPOINTS.INVENTORY.WAREHOUSES,
      providesTags: ['Warehouse'],
    }),
  }),
});

export const {
  useGetInventoryQuery,
  useGetLowStockAlertsQuery,
  useRecordMovementMutation,
  useGetWarehousesQuery,
} = inventoryApi;
