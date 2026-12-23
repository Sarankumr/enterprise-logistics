import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CustomerState {
  calculator: {
    origin: string;
    destination: string;
    mode: string;
    weightKg: number;
    estimatedCost: number | null;
    estimatedDays: string | null;
  };
  tracking: {
    searchCode: string;
    activeTrackingResult: any | null;
  };
  selectedConsignmentId: string | null;
}

const initialState: CustomerState = {
  calculator: {
    origin: 'Shanghai (SGS)',
    destination: 'Los Angeles (LAX/LGB)',
    mode: 'FCL',
    weightKg: 2400,
    estimatedCost: null,
    estimatedDays: null,
  },
  tracking: {
    searchCode: '',
    activeTrackingResult: null,
  },
  selectedConsignmentId: null,
};

export const customerSlice = createSlice({
  name: 'customer',
  initialState,
  reducers: {
    setCalculatorOrigin: (state, action: PayloadAction<string>) => {
      state.calculator.origin = action.payload;
    },
    setCalculatorDestination: (state, action: PayloadAction<string>) => {
      state.calculator.destination = action.payload;
    },
    setCalculatorMode: (state, action: PayloadAction<string>) => {
      state.calculator.mode = action.payload;
    },
    setCalculatorWeight: (state, action: PayloadAction<number>) => {
      state.calculator.weightKg = action.payload;
    },
    setCalculatorQuote: (
      state,
      action: PayloadAction<{ cost: number; days: string }>
    ) => {
      state.calculator.estimatedCost = action.payload.cost;
      state.calculator.estimatedDays = action.payload.days;
    },
    setTrackingSearchCode: (state, action: PayloadAction<string>) => {
      state.tracking.searchCode = action.payload;
    },
    setActiveTrackingResult: (state, action: PayloadAction<any | null>) => {
      state.tracking.activeTrackingResult = action.payload;
    },
    setSelectedConsignmentId: (state, action: PayloadAction<string | null>) => {
      state.selectedConsignmentId = action.payload;
    },
  },
});

export const {
  setCalculatorOrigin,
  setCalculatorDestination,
  setCalculatorMode,
  setCalculatorWeight,
  setCalculatorQuote,
  setTrackingSearchCode,
  setActiveTrackingResult,
  setSelectedConsignmentId,
} = customerSlice.actions;

export default customerSlice.reducer;

