import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CustomsState {
  selectedDeclarationId: string | null;
  selectedHoldId: string | null;
  clearanceModalOpen: boolean;
  hsCodeSearchQuery: string;
}

const initialState: CustomsState = {
  selectedDeclarationId: null,
  selectedHoldId: null,
  clearanceModalOpen: false,
  hsCodeSearchQuery: '',
};

export const customsSlice = createSlice({
  name: 'customs',
  initialState,
  reducers: {
    setSelectedDeclarationId: (state, action: PayloadAction<string | null>) => {
      state.selectedDeclarationId = action.payload;
    },
    setSelectedHoldId: (state, action: PayloadAction<string | null>) => {
      state.selectedHoldId = action.payload;
    },
    setClearanceModalOpen: (state, action: PayloadAction<boolean>) => {
      state.clearanceModalOpen = action.payload;
    },
    setHsCodeSearchQuery: (state, action: PayloadAction<string>) => {
      state.hsCodeSearchQuery = action.payload;
    },
  },
});

export const {
  setSelectedDeclarationId,
  setSelectedHoldId,
  setClearanceModalOpen,
  setHsCodeSearchQuery,
} = customsSlice.actions;

export default customsSlice.reducer;

