import { apiClient } from './api-client.service';
import { API } from '../../constants/api.constants';

export interface WalletResponse {
  id: string;
  address: string;
  stealthMetaAddress: string;
  mnemonic?: string;
}

export interface BalanceResponse {
  total: string;
  available: string;
  pending: string;
  noteCount: number;
}

export const walletService = {
  async createWallet(deviceId: string): Promise<WalletResponse> {
    return apiClient.post<WalletResponse>(
      API.ENDPOINTS.WALLET.CREATE,
      { deviceId },
    );
  },

  async getBalance(walletId: string): Promise<BalanceResponse> {
    const url = API.ENDPOINTS.WALLET.BALANCE.replace('{walletId}', walletId);
    return apiClient.get<BalanceResponse>(url);
  },

  async generateStealthAddress(recipientMetaAddress: string): Promise<any> {
    return apiClient.post(API.ENDPOINTS.WALLET.STEALTH, {
      recipientMetaAddress,
    });
  },
};