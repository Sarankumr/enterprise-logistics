import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface FinanceState {
  selectedInvoiceId: string | null;
  paymentModalOpen: boolean;
  agingFilter: string;
  dutyFilter: string;
}

const initialState: FinanceState = {
  selectedInvoiceId: null,
  paymentModalOpen: false,
  agingFilter: 'ALL',
  dutyFilter: 'ALL',
};

export const financeSlice = createSlice({
  name: 'finance',
  initialState,
  reducers: {
    setSelectedInvoiceId: (state, action: PayloadAction<string | null>) => {
      state.selectedInvoiceId = action.payload;
    },
    setPaymentModalOpen: (state, action: PayloadAction<boolean>) => {
      state.paymentModalOpen = action.payload;
    },
    setAgingFilter: (state, action: PayloadAction<string>) => {
      state.agingFilter = action.payload;
    },
    setDutyFilter: (state, action: PayloadAction<string>) => {
      state.dutyFilter = action.payload;
    },
  },
});

export const {
  setSelectedInvoiceId,
  setPaymentModalOpen,
  setAgingFilter,
  setDutyFilter,
} = financeSlice.actions;

export default financeSlice.reducer;

