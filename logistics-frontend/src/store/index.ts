import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer from './slices/authSlice';
import uiReducer from './slices/uiSlice';

// Dedicated Role & Operational Flow Redux Slices
import adminReducer from './slices/adminSlice';
import customerReducer from './slices/customerSlice';
import vendorReducer from './slices/vendorSlice';
import supplierReducer from './slices/supplierSlice';
import warehouseReducer from './slices/warehouseSlice';
import procurementReducer from './slices/procurementSlice';
import financeReducer from './slices/financeSlice';
import customsReducer from './slices/customsSlice';
import operatorReducer from './slices/operatorSlice';

import { baseApi } from '../services/api/baseApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    admin: adminReducer,
    customer: customerReducer,
    vendor: vendorReducer,
    supplier: supplierReducer,
    warehouse: warehouseReducer,
    procurement: procurementReducer,
    finance: financeReducer,
    customs: customsReducer,
    operator: operatorReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
