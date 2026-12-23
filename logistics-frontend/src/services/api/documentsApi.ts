import { baseApi } from './baseApi';
import { ApiResponse } from '../../types/common.types';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export const documentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDocuments: builder.query<ApiResponse<any[]>, { page?: number; limit?: number; documentType?: string; documentStatus?: string; shipmentId?: string }>({
      query: (params) => ({
        url: API_ENDPOINTS.DOCUMENTS.BASE,
        params,
      }),
      providesTags: ['Document'],
    }),
    uploadDocument: builder.mutation<ApiResponse<any>, FormData>({
      query: (formData) => ({
        url: API_ENDPOINTS.DOCUMENTS.UPLOAD,
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Document', 'Metrics'],
    }),
    reviewDocument: builder.mutation<ApiResponse<any>, { id: string; status: string; rejectionReason?: string }>({
      query: ({ id, ...body }) => ({
        url: API_ENDPOINTS.DOCUMENTS.REVIEW(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Document', 'Metrics'],
    }),
  }),
});

export const {
  useGetDocumentsQuery,
  useUploadDocumentMutation,
  useReviewDocumentMutation,
} = documentsApi;
