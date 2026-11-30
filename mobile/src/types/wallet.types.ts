export interface WalletState {
  id: string | null;
  address: string | null;
  stealthMetaAddress: string | null;
  balance: Balance;
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
}

export interface Balance {
  total: string;
  available: string;
  pending: string;
  currency: string;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'send' | 'receive';
  amount: string;
  status: 'pending' | 'confirmed' | 'failed';
  txHash?: string;
  timestamp: number;
  note?: string;
}