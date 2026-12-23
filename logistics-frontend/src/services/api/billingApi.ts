import { baseApi } from './baseApi';
import { ApiResponse } from '../../types/common.types';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export const billingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInvoices: builder.query<ApiResponse<any[]>, { page?: number; limit?: number; status?: string; customerId?: string }>({
      query: (params) => ({
        url: API_ENDPOINTS.BILLING.BASE,
        params,
      }),
      providesTags: ['Invoice'],
    }),
    createInvoice: builder.mutation<ApiResponse<any>, any>({
      query: (body) => ({
        url: API_ENDPOINTS.BILLING.BASE,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Invoice', 'Metrics'],
    }),
    recordPayment: builder.mutation<ApiResponse<any>, { id: string; amount: number; paymentMethod: string }>({
      query: ({ id, ...body }) => ({
        url: API_ENDPOINTS.BILLING.PAYMENTS(id),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Invoice', 'Metrics'],
    }),
  }),
});

export const { useGetInvoicesQuery, useCreateInvoiceMutation, useRecordPaymentMutation } = billingApi;
