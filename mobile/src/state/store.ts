import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/auth.slice';
import walletReducer from './slices/wallet.slice';
import nfcReducer from './slices/nfc.slice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    wallet: walletReducer,
    nfc: nfcReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;