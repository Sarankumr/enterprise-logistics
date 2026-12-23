import { baseApi } from './baseApi';
import { ApiResponse } from '../../types/common.types';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export const subscriptionsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPlans: builder.query<ApiResponse<any[]>, void>({
      query: () => API_ENDPOINTS.SUBSCRIPTIONS.PLANS,
      providesTags: ['Subscription'],
    }),
    getCurrentSubscription: builder.query<ApiResponse<any>, void>({
      query: () => API_ENDPOINTS.SUBSCRIPTIONS.CURRENT,
      providesTags: ['Subscription'],
    }),
    changePlan: builder.mutation<ApiResponse<any>, { planId: string; billingCycle: string }>({
      query: (body) => ({
        url: API_ENDPOINTS.SUBSCRIPTIONS.CHANGE_PLAN,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Subscription'],
    }),
  }),
});

export const {
  useGetPlansQuery,
  useGetCurrentSubscriptionQuery,
  useChangePlanMutation,
} = subscriptionsApi;
