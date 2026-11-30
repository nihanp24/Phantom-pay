export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  PinSetup: undefined;
  BiometricSetup: undefined;
};

export type MainTabParamList = {
  Wallet: undefined;
  NFC: undefined;
  Settings: undefined;
};

export type WalletStackParamList = {
  Dashboard: undefined;
  AddMoney: undefined;
  CashOut: undefined;
  TransactionHistory: undefined;
  TransactionDetail: { txId: string };
};

export type NFCStackParamList = {
  NFCHome: undefined;
  NFCSend: undefined;
  NFCReceive: undefined;
  NFCProgress: { mode: 'send' | 'receive'; amount?: string };
  NFCResult: { success: boolean; txHash?: string; amount?: string; error?: string };
};