import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SupplierState {
  selectedPoId: string | null;
  asnModalOpen: boolean;
  rfqBidModalOpen: boolean;
  activeSkuCategory: string;
}

const initialState: SupplierState = {
  selectedPoId: null,
  asnModalOpen: false,
  rfqBidModalOpen: false,
  activeSkuCategory: 'ALL',
};

export const supplierSlice = createSlice({
  name: 'supplier',
  initialState,
  reducers: {
    setSelectedPoId: (state, action: PayloadAction<string | null>) => {
      state.selectedPoId = action.payload;
    },
    setAsnModalOpen: (state, action: PayloadAction<boolean>) => {
      state.asnModalOpen = action.payload;
    },
    setRfqBidModalOpen: (state, action: PayloadAction<boolean>) => {
      state.rfqBidModalOpen = action.payload;
    },
    setActiveSkuCategory: (state, action: PayloadAction<string>) => {
      state.activeSkuCategory = action.payload;
    },
  },
});

export const {
  setSelectedPoId,
  setAsnModalOpen,
  setRfqBidModalOpen,
  setActiveSkuCategory,
} = supplierSlice.actions;

export default supplierSlice.reducer;

