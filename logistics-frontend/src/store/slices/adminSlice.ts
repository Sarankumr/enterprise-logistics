import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AdminState {
  searchQuery: string;
  selectedRoleFilter: string;
  selectedStatusFilter: string;
  auditActionFilter: string;
  auditEntityFilter: string;
  selectedVendorId: string | null;
  reviewModalOpen: boolean;
  createAccountModalOpen: boolean;
}

const initialState: AdminState = {
  searchQuery: '',
  selectedRoleFilter: '',
  selectedStatusFilter: '',
  auditActionFilter: '',
  auditEntityFilter: '',
  selectedVendorId: null,
  reviewModalOpen: false,
  createAccountModalOpen: false,
};

export const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedRoleFilter: (state, action: PayloadAction<string>) => {
      state.selectedRoleFilter = action.payload;
    },
    setSelectedStatusFilter: (state, action: PayloadAction<string>) => {
      state.selectedStatusFilter = action.payload;
    },
    setAuditActionFilter: (state, action: PayloadAction<string>) => {
      state.auditActionFilter = action.payload;
    },
    setAuditEntityFilter: (state, action: PayloadAction<string>) => {
      state.auditEntityFilter = action.payload;
    },
    setSelectedVendorId: (state, action: PayloadAction<string | null>) => {
      state.selectedVendorId = action.payload;
    },
    setReviewModalOpen: (state, action: PayloadAction<boolean>) => {
      state.reviewModalOpen = action.payload;
    },
    setCreateAccountModalOpen: (state, action: PayloadAction<boolean>) => {
      state.createAccountModalOpen = action.payload;
    },
    resetAdminFilters: (state) => {
      state.searchQuery = '';
      state.selectedRoleFilter = '';
      state.selectedStatusFilter = '';
      state.auditActionFilter = '';
      state.auditEntityFilter = '';
    },
  },
});

export const {
  setSearchQuery,
  setSelectedRoleFilter,
  setSelectedStatusFilter,
  setAuditActionFilter,
  setAuditEntityFilter,
  setSelectedVendorId,
  setReviewModalOpen,
  setCreateAccountModalOpen,
  resetAdminFilters,
} = adminSlice.actions;

export default adminSlice.reducer;

