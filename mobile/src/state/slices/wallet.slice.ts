import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { walletService } from '../../services/api/wallet.service';
import { fiatService } from '../../services/api/fiat.service';

interface WalletState {
  id: string | null;
  address: string | null;
  stealthMetaAddress: string | null;
  balance: {
    total: string;
    available: string;
    pending: string;
    currency: string;
  };
  isLoading: boolean;
  error: string | null;
}

const initialState: WalletState = {
  id: null,
  address: null,
  stealthMetaAddress: null,
  balance: {
    total: '0.00',
    available: '0.00',
    pending: '0.00',
    currency: 'USD',
  },
  isLoading: false,
  error: null,
};

export const createWallet = createAsyncThunk(
  'wallet/create',
  async (deviceId: string) => {
    return walletService.createWallet(deviceId);
  },
);

export const fetchBalance = createAsyncThunk(
  'wallet/fetchBalance',
  async (walletId: string) => {
    return walletService.getBalance(walletId);
  },
);

export const addMoney = createAsyncThunk(
  'wallet/addMoney',
  async (params: {
    walletId: string;
    amount: number;
    currency: string;
    provider: string;
  }) => {
    return fiatService.addMoney(params);
  },
);

export const cashOut = createAsyncThunk(
  'wallet/cashOut',
  async (params: {
    walletId: string;
    amount: number;
    currency: string;
    bankAccountId: string;
  }) => {
    return fiatService.cashOut(params);
  },
);

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    clearWallet: () => initialState,
  },
  extraReducers: (builder) => {
    // Create Wallet
    builder.addCase(createWallet.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(createWallet.fulfilled, (state, action) => {
      state.isLoading = false;
      state.id = action.payload.id;
      state.address = action.payload.address;
      state.stealthMetaAddress = action.payload.stealthMetaAddress;
    });
    builder.addCase(createWallet.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Failed to create wallet';
    });

    // Fetch Balance
    builder.addCase(fetchBalance.fulfilled, (state, action) => {
      state.balance = {
        total: action.payload.total || '0.00',
        available: action.payload.available || '0.00',
        pending: action.payload.pending || '0.00',
        currency: 'USD',
      };
    });

    // Add Money
    builder.addCase(addMoney.fulfilled, (state) => {
      // Balance will update on next fetch
    });
  },
});

export const { clearWallet } = walletSlice.actions;
export default walletSlice.reducer;