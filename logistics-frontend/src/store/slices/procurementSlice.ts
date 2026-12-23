import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ProcurementState {
  selectedApprovalId: string | null;
  approvalModalOpen: boolean;
  priorityFilter: string;
  departmentFilter: string;
}

const initialState: ProcurementState = {
  selectedApprovalId: null,
  approvalModalOpen: false,
  priorityFilter: 'ALL',
  departmentFilter: 'ALL',
};

export const procurementSlice = createSlice({
  name: 'procurement',
  initialState,
  reducers: {
    setSelectedApprovalId: (state, action: PayloadAction<string | null>) => {
      state.selectedApprovalId = action.payload;
    },
    setApprovalModalOpen: (state, action: PayloadAction<boolean>) => {
      state.approvalModalOpen = action.payload;
    },
    setPriorityFilter: (state, action: PayloadAction<string>) => {
      state.priorityFilter = action.payload;
    },
    setDepartmentFilter: (state, action: PayloadAction<string>) => {
      state.departmentFilter = action.payload;
    },
  },
});

export const {
  setSelectedApprovalId,
  setApprovalModalOpen,
  setPriorityFilter,
  setDepartmentFilter,
} = procurementSlice.actions;

export default procurementSlice.reducer;

