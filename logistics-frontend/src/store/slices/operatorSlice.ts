import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface OperatorState {
  selectedConsignmentId: string | null;
  assignCarrierModalOpen: boolean;
  statusFilter: string;
  telematicsRefreshInterval: number;
}

const initialState: OperatorState = {
  selectedConsignmentId: null,
  assignCarrierModalOpen: false,
  statusFilter: 'ALL',
  telematicsRefreshInterval: 15,
};

export const operatorSlice = createSlice({
  name: 'operator',
  initialState,
  reducers: {
    setSelectedConsignmentId: (state, action: PayloadAction<string | null>) => {
      state.selectedConsignmentId = action.payload;
    },
    setAssignCarrierModalOpen: (state, action: PayloadAction<boolean>) => {
      state.assignCarrierModalOpen = action.payload;
    },
    setStatusFilter: (state, action: PayloadAction<string>) => {
      state.statusFilter = action.payload;
    },
    setTelematicsRefreshInterval: (state, action: PayloadAction<number>) => {
      state.telematicsRefreshInterval = action.payload;
    },
  },
});

export const {
  setSelectedConsignmentId,
  setAssignCarrierModalOpen,
  setStatusFilter,
  setTelematicsRefreshInterval,
} = operatorSlice.actions;

export default operatorSlice.reducer;

