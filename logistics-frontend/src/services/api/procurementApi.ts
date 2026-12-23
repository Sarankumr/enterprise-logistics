import { baseApi } from './baseApi';
import { ApiResponse } from '../../types/common.types';
import { PurchaseOrder } from '../../types/procurement.types';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export const procurementApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPurchaseOrders: builder.query<
      ApiResponse<PurchaseOrder[]>,
      { page?: number; limit?: number; status?: string; supplierId?: string }
    >({
      query: (params) => ({
        url: API_ENDPOINTS.PROCUREMENT.ORDERS,
        params,
      }),
      providesTags: ['PurchaseOrder'],
    }),
    getPOById: builder.query<ApiResponse<PurchaseOrder>, string>({
      query: (id) => API_ENDPOINTS.PROCUREMENT.ORDER_BY_ID(id),
      providesTags: (result, error, id) => [{ type: 'PurchaseOrder', id }],
    }),
    createPurchaseOrder: builder.mutation<ApiResponse<PurchaseOrder>, any>({
      query: (body) => ({
        url: API_ENDPOINTS.PROCUREMENT.ORDERS,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['PurchaseOrder', 'Metrics'],
    }),
    updatePOStatus: builder.mutation<
      ApiResponse<PurchaseOrder>,
      { id: string; status: string; comment?: string }
    >({
      query: ({ id, ...body }) => ({
        url: API_ENDPOINTS.PROCUREMENT.ORDER_STATUS(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['PurchaseOrder'],
    }),
    createGRN: builder.mutation<ApiResponse<any>, any>({
      query: ({ id, ...body }) => ({
        url: API_ENDPOINTS.PROCUREMENT.ORDER_GRN(id),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['PurchaseOrder', 'Inventory'],
    }),
  }),
});

export const {
  useGetPurchaseOrdersQuery,
  useGetPOByIdQuery,
  useCreatePurchaseOrderMutation,
  useUpdatePOStatusMutation,
  useCreateGRNMutation,
} = procurementApi;
