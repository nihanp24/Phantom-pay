import { apiClient } from './api-client.service';
import { API } from '../../constants/api.constants';

export interface DepositResponse {
  id: string;
  status: string;
  commitment: string;
  encryptedNote: string;
  proof: string;
  publicSignals: string[];
}

export interface TransferResponse {
  id: string;
  status: string;
  nullifierHash: string;
  newCommitment: string;
  encryptedNote: string;
  proof: string;
}

export const paymentService = {
  async deposit(params: {
    walletId: string;
    amount: string;
    commitment: string;
    encryptedNote: string;
  }): Promise<DepositResponse> {
    return apiClient.post<DepositResponse>(
      API.ENDPOINTS.PAYMENT.DEPOSIT,
      params,
    );
  },

  async transfer(params: {
    walletId: string;
    amount: string;
    recipientStealthAddress: string;
    memo?: string;
  }): Promise<TransferResponse> {
    return apiClient.post<TransferResponse>(
      API.ENDPOINTS.PAYMENT.TRANSFER,
      params,
    );
  },

  async getStatus(txId: string): Promise<any> {
    const url = API.ENDPOINTS.PAYMENT.STATUS.replace('{txId}', txId);
    return apiClient.get(url);
  },
};