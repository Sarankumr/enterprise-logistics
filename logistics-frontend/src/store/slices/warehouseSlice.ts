import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface WarehouseState {
  selectedGrnId: string | null;
  selectedBayZone: string;
  inspectionModalOpen: boolean;
  stockFilter: string;
}

const initialState: WarehouseState = {
  selectedGrnId: null,
  selectedBayZone: 'ALL',
  inspectionModalOpen: false,
  stockFilter: 'ALL',
};

export const warehouseSlice = createSlice({
  name: 'warehouse',
  initialState,
  reducers: {
    setSelectedGrnId: (state, action: PayloadAction<string | null>) => {
      state.selectedGrnId = action.payload;
    },
    setSelectedBayZone: (state, action: PayloadAction<string>) => {
      state.selectedBayZone = action.payload;
    },
    setInspectionModalOpen: (state, action: PayloadAction<boolean>) => {
      state.inspectionModalOpen = action.payload;
    },
    setStockFilter: (state, action: PayloadAction<string>) => {
      state.stockFilter = action.payload;
    },
  },
});

export const {
  setSelectedGrnId,
  setSelectedBayZone,
  setInspectionModalOpen,
  setStockFilter,
} = warehouseSlice.actions;

export default warehouseSlice.reducer;

