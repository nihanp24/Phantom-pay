import { apiClient } from './api-client.service';
import { API } from '../../constants/api.constants';

export interface RegisterResponse {
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  sessionId: string;
  message: string;
}

export interface LoginResponse {
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  sessionId: string;
}

export const authService = {
  async register(params: {
    deviceId: string;
    pin: string;
    deviceName: string;
  }): Promise<RegisterResponse> {
    const response = await apiClient.post<RegisterResponse>(
      API.ENDPOINTS.AUTH.REGISTER,
      {
        deviceId: params.deviceId,
        deviceFingerprint: params.deviceId,
        pin: params.pin,
        deviceName: params.deviceName,
      },
    );

    // Save tokens
    await apiClient.saveTokens(response.accessToken, response.refreshToken);

    return response;
  },

  async login(params: {
    deviceId: string;
    pin: string;
  }): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>(
      API.ENDPOINTS.AUTH.LOGIN,
      {
        deviceId: params.deviceId,
        pin: params.pin,
        deviceFingerprint: params.deviceId,
      },
    );

    await apiClient.saveTokens(response.accessToken, response.refreshToken);

    return response;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post(API.ENDPOINTS.AUTH.LOGOUT);
    } catch {
      // Logout even if server call fails
    }
    await apiClient.clearTokens();
  },

  async getProfile(): Promise<any> {
    return apiClient.get(API.ENDPOINTS.AUTH.ME);
  },

  async checkHealth(): Promise<boolean> {
    try {
      const response = await apiClient.get<any>(API.ENDPOINTS.AUTH.HEALTH);
      return response.status === 'ok';
    } catch {
      return false;
    }
  },
};