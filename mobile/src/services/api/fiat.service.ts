import { apiClient } from './api-client.service';
import { API } from '../../constants/api.constants';

export interface AddMoneyResponse {
  transactionId: string;
  status: string;
  clientSecret?: string;
  paymentUrl?: string;
}

export interface CashOutResponse {
  transactionId: string;
  status: string;
  estimatedArrival: string;
}

export const fiatService = {
  async addMoney(params: {
    walletId: string;
    amount: number;
    currency: string;
    provider: string;
    paymentMethodId?: string;
  }): Promise<AddMoneyResponse> {
    return apiClient.post<AddMoneyResponse>(
      API.ENDPOINTS.FIAT.ADD_MONEY,
      params,
    );
  },

  async cashOut(params: {
    walletId: string;
    amount: number;
    currency: string;
    bankAccountId: string;
  }): Promise<CashOutResponse> {
    return apiClient.post<CashOutResponse>(
      API.ENDPOINTS.FIAT.CASH_OUT,
      params,
    );
  },
};