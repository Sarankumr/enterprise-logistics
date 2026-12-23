import {
  createApi,
  fetchBaseQuery,
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { RootState } from '../../store';
import { setCredentials, logout } from '../../store/slices/authSlice';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api/v1',
  prepareHeaders: (headers, { getState }) => {
    const token =
      (getState() as RootState).auth.accessToken ||
      (typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null);

    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Custom base query with automatic refresh token handling
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const refreshToken =
      (api.getState() as RootState).auth.refreshToken ||
      (typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null);

    if (refreshToken) {
      // Attempt token refresh
      const refreshResult = (await baseQuery(
        {
          url: API_ENDPOINTS.AUTH.REFRESH_TOKEN,
          method: 'POST',
          body: { refreshToken },
        },
        api,
        extraOptions
      )) as any;

      if (refreshResult.data && refreshResult.data.data) {
        api.dispatch(
          setCredentials({
            user: refreshResult.data.data.user,
            accessToken: refreshResult.data.data.accessToken,
            refreshToken: refreshResult.data.data.refreshToken,
          })
        );
        // Retry original query with refreshed token
        result = await baseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
      }
    } else {
      api.dispatch(logout());
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'User',
    'Shipment',
    'PurchaseOrder',
    'Inventory',
    'Warehouse',
    'Document',
    'Invoice',
    'Subscription',
    'Customer',
    'Vendor',
    'Supplier',
    'Metrics',
  ],
  endpoints: () => ({}),
});

