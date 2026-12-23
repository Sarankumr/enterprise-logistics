import { baseApi } from './baseApi';
import { ApiResponse } from '../../types/common.types';
import { User } from '../../types/auth.types';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>, any>({
      query: (credentials) => ({
        url: API_ENDPOINTS.AUTH.LOGIN,
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['User'],
    }),
    register: builder.mutation<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>, any>({
      query: (data) => ({
        url: API_ENDPOINTS.AUTH.REGISTER,
        method: 'POST',
        body: data,
      }),
    }),
    getMe: builder.query<ApiResponse<User>, void>({
      query: () => API_ENDPOINTS.AUTH.ME,
      providesTags: ['User'],
    }),
    logoutUser: builder.mutation<ApiResponse<any>, void>({
      query: () => ({
        url: API_ENDPOINTS.AUTH.LOGOUT,
        method: 'POST',
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useGetMeQuery, useLogoutUserMutation } = authApi;
