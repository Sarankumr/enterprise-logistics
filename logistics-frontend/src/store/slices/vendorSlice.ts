import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface VendorState {
  selectedDispatchId: string | null;
  activeEquipmentFilter: string;
  driverTelematicsFilter: string;
  loadAcceptModalOpen: boolean;
}

const initialState: VendorState = {
  selectedDispatchId: null,
  activeEquipmentFilter: 'ALL',
  driverTelematicsFilter: 'ALL',
  loadAcceptModalOpen: false,
};

export const vendorSlice = createSlice({
  name: 'vendor',
  initialState,
  reducers: {
    setSelectedDispatchId: (state, action: PayloadAction<string | null>) => {
      state.selectedDispatchId = action.payload;
    },
    setActiveEquipmentFilter: (state, action: PayloadAction<string>) => {
      state.activeEquipmentFilter = action.payload;
    },
    setDriverTelematicsFilter: (state, action: PayloadAction<string>) => {
      state.driverTelematicsFilter = action.payload;
    },
    setLoadAcceptModalOpen: (state, action: PayloadAction<boolean>) => {
      state.loadAcceptModalOpen = action.payload;
    },
  },
});

export const {
  setSelectedDispatchId,
  setActiveEquipmentFilter,
  setDriverTelematicsFilter,
  setLoadAcceptModalOpen,
} = vendorSlice.actions;

export default vendorSlice.reducer;

