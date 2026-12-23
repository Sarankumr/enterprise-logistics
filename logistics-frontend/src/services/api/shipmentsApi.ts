import { baseApi } from './baseApi';
import { ApiResponse } from '../../types/common.types';
import { Shipment } from '../../types/logistics.types';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export const shipmentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getShipments: builder.query<
      ApiResponse<Shipment[]>,
      { page?: number; limit?: number; status?: string; shippingMethod?: string; search?: string }
    >({
      query: (params) => ({
        url: API_ENDPOINTS.SHIPMENTS.BASE,
        params,
      }),
      providesTags: ['Shipment'],
    }),
    getShipmentById: builder.query<ApiResponse<Shipment>, string>({
      query: (id) => API_ENDPOINTS.SHIPMENTS.BY_ID(id),
      providesTags: (result, error, id) => [{ type: 'Shipment', id }],
    }),
    getShipmentByTracking: builder.query<ApiResponse<any>, string>({
      query: (trackingNumber) => API_ENDPOINTS.SHIPMENTS.TRACKING(trackingNumber),
    }),
    createShipment: builder.mutation<ApiResponse<Shipment>, any>({
      query: (body) => ({
        url: API_ENDPOINTS.SHIPMENTS.BASE,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Shipment', 'Metrics'],
    }),
    updateShipmentStatus: builder.mutation<
      ApiResponse<Shipment>,
      { id: string; status: string; checkpoint: any }
    >({
      query: ({ id, ...body }) => ({
        url: API_ENDPOINTS.SHIPMENTS.STATUS(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Shipment', id },
        'Shipment',
        'Metrics',
      ],
    }),
  }),
});

export const {
  useGetShipmentsQuery,
  useGetShipmentByIdQuery,
  useGetShipmentByTrackingQuery,
  useCreateShipmentMutation,
  useUpdateShipmentStatusMutation,
} = shipmentsApi;
