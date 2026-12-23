import { baseApi } from './baseApi';
import { ApiResponse } from '../../types/common.types';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import {
  AdminUser,
  CreateUserRequest,
  UpdateUserRequest,
  AdminVendor,
  ReviewVendorRequest,
  AuditLogEntry,
  RoleWithPermissions,
  PermissionItem,
  AdminSummaryMetrics,
} from '../../types/admin.types';

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<
      ApiResponse<AdminUser[]>,
      { page?: number; limit?: number; search?: string; role?: string; status?: string } | void
    >({
      query: (params) => ({
        url: API_ENDPOINTS.ADMIN.USERS,
        params: params || {},
      }),
      providesTags: ['User'],
    }),

    getUserById: builder.query<ApiResponse<AdminUser>, string>({
      query: (id) => API_ENDPOINTS.ADMIN.USER_BY_ID(id),
      providesTags: ['User'],
    }),

    createUser: builder.mutation<ApiResponse<AdminUser>, CreateUserRequest>({
      query: (body) => ({
        url: API_ENDPOINTS.ADMIN.USERS,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['User', 'Metrics'],
    }),

    updateUser: builder.mutation<ApiResponse<AdminUser>, { id: string; data: UpdateUserRequest }>({
      query: ({ id, data }) => ({
        url: API_ENDPOINTS.ADMIN.USER_BY_ID(id),
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),

    updateUserStatus: builder.mutation<ApiResponse<AdminUser>, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: API_ENDPOINTS.ADMIN.USER_STATUS(id),
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['User', 'Metrics'],
    }),

    assignRole: builder.mutation<ApiResponse<any>, { id: string; role: string }>({
      query: ({ id, role }) => ({
        url: API_ENDPOINTS.ADMIN.USER_ROLES(id),
        method: 'POST',
        body: { role },
      }),
      invalidatesTags: ['User', 'Metrics'],
    }),

    removeRole: builder.mutation<ApiResponse<any>, { id: string; role: string }>({
      query: ({ id, role }) => ({
        url: API_ENDPOINTS.ADMIN.USER_ROLE_DELETE(id, role),
        method: 'DELETE',
      }),
      invalidatesTags: ['User', 'Metrics'],
    }),

    deleteUser: builder.mutation<ApiResponse<any>, string>({
      query: (id) => ({
        url: API_ENDPOINTS.ADMIN.USER_BY_ID(id),
        method: 'DELETE',
      }),
      invalidatesTags: ['User', 'Metrics'],
    }),

    getAdminVendors: builder.query<
      ApiResponse<AdminVendor[]>,
      { page?: number; limit?: number; status?: string; search?: string } | void
    >({
      query: (params) => ({
        url: API_ENDPOINTS.ADMIN.VENDORS,
        params: params || {},
      }),
      providesTags: ['Vendor'],
    }),

    getAdminVendorById: builder.query<ApiResponse<AdminVendor>, string>({
      query: (id) => API_ENDPOINTS.ADMIN.VENDOR_BY_ID(id),
      providesTags: ['Vendor'],
    }),

    reviewVendor: builder.mutation<ApiResponse<AdminVendor>, { id: string; data: ReviewVendorRequest }>({
      query: ({ id, data }) => ({
        url: API_ENDPOINTS.ADMIN.VENDOR_REVIEW(id),
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Vendor', 'Metrics'],
    }),

    getRoles: builder.query<ApiResponse<RoleWithPermissions[]>, void>({
      query: () => API_ENDPOINTS.ADMIN.ROLES,
    }),

    getPermissions: builder.query<ApiResponse<PermissionItem[]>, void>({
      query: () => API_ENDPOINTS.ADMIN.PERMISSIONS,
    }),

    assignRolePermission: builder.mutation<ApiResponse<any>, { roleId: string; permissionId: string }>({
      query: ({ roleId, permissionId }) => ({
        url: API_ENDPOINTS.ADMIN.ROLE_PERMISSION_ASSIGN(roleId),
        method: 'POST',
        body: { permissionId },
      }),
    }),

    revokeRolePermission: builder.mutation<ApiResponse<any>, { roleId: string; permissionId: string }>({
      query: ({ roleId, permissionId }) => ({
        url: API_ENDPOINTS.ADMIN.ROLE_PERMISSION_REVOKE(roleId, permissionId),
        method: 'DELETE',
      }),
    }),

    getAuditLogs: builder.query<
      ApiResponse<AuditLogEntry[]>,
      { page?: number; limit?: number; entityType?: string; action?: string; search?: string } | void
    >({
      query: (params) => ({
        url: API_ENDPOINTS.ADMIN.AUDIT_LOGS,
        params: params || {},
      }),
    }),

    getAdminSummary: builder.query<ApiResponse<AdminSummaryMetrics>, void>({
      query: () => API_ENDPOINTS.ADMIN.SUMMARY,
      providesTags: ['Metrics'],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useUpdateUserStatusMutation,
  useAssignRoleMutation,
  useRemoveRoleMutation,
  useDeleteUserMutation,
  useGetAdminVendorsQuery,
  useGetAdminVendorByIdQuery,
  useReviewVendorMutation,
  useGetRolesQuery,
  useGetPermissionsQuery,
  useAssignRolePermissionMutation,
  useRevokeRolePermissionMutation,
  useGetAuditLogsQuery,
  useGetAdminSummaryQuery,
} = adminApi;

