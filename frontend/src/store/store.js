import { configureStore } from '@reduxjs/toolkit';
import scorecardReducer from './slices/scorecardSlice';
import financialReducer from './slices/financialSlice';
import licenseReducer from './slices/licenseSlice';
import vendorReducer from './slices/vendorSlice';
import supplierReducer from './slices/supplierSlice';
import transformationReducer from './slices/transformationSlice';
import manpowerReducer from './slices/manpowerSlice';

const store = configureStore({
  reducer: {
    scorecard: scorecardReducer,
    financial: financialReducer,
    license: licenseReducer,
    vendor: vendorReducer,
    supplier: supplierReducer,
    transformation: transformationReducer,
    manpower: manpowerReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;