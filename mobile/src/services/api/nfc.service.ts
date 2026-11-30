import { apiClient } from './api-client.service';
import { API } from '../../constants/api.constants';

export interface NFCSessionResponse {
  sessionId: string;
  ephemeralPublicKey: string;
}

export const nfcService = {
  async createSession(params: {
    walletId: string;
    mode: 'send' | 'receive';
    amount?: string;
  }): Promise<NFCSessionResponse> {
    return apiClient.post<NFCSessionResponse>(
      API.ENDPOINTS.NFC.SESSION,
      params,
    );
  },

  async pairSession(
    sessionId: string,
    peerPublicKey: string,
  ): Promise<any> {
    const url = API.ENDPOINTS.NFC.PAIR.replace('{sessionId}', sessionId);
    return apiClient.post(url, { peerPublicKey });
  },

  async encryptPayload(
    payload: any,
    sharedSecret: string,
  ): Promise<any> {
    return apiClient.post(API.ENDPOINTS.NFC.ENCRYPT, {
      payload,
      sharedSecret,
    });
  },

  async decryptPayload(
    encryptedData: string,
    sharedSecret: string,
  ): Promise<any> {
    return apiClient.post(API.ENDPOINTS.NFC.DECRYPT, {
      encryptedData,
      sharedSecret,
    });
  },

  async destroySession(sessionId: string): Promise<void> {
    await apiClient.delete(
      API.ENDPOINTS.NFC.SESSION + `/${sessionId}`,
    );
  },
};