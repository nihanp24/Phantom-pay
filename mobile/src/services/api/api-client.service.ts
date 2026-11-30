import axios, { AxiosInstance } from 'axios';
import { Platform } from 'react-native';
import { API } from '../../constants/api.constants';

// Web-safe storage (SecureStore doesn't work on web)
const storage = {
  tokens: {
    accessToken: '',
    refreshToken: '',
  },

  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return (this.tokens as any)[key] || localStorage.getItem(key);
    }
    try {
      const SecureStore = require('expo-secure-store');
      return await SecureStore.getItemAsync(key);
    } catch {
      return (this.tokens as any)[key] || null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    (this.tokens as any)[key] = value;
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
    } else {
      try {
        const SecureStore = require('expo-secure-store');
        await SecureStore.setItemAsync(key, value);
      } catch {}
    }
  },

  async removeItem(key: string): Promise<void> {
    (this.tokens as any)[key] = '';
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
    } else {
      try {
        const SecureStore = require('expo-secure-store');
        await SecureStore.deleteItemAsync(key);
      } catch {}
    }
  },
};

class APIClient {
  private client: AxiosInstance;
  private isRefreshing = false;

  constructor() {
    this.client = axios.create({
      baseURL: API.BASE_URL,
      timeout: API.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to every request
    this.client.interceptors.request.use(async (config) => {
      const token = await storage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      // Add device fingerprint
      config.headers['X-Device-Fingerprint'] = 'phantom-device-001';
      return config;
    });

    // Handle errors
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 && !this.isRefreshing) {
          this.isRefreshing = true;
          const refreshed = await this.refreshToken();
          this.isRefreshing = false;

          if (refreshed) {
            return this.client.request(error.config);
          }
        }
        return Promise.reject(error);
      },
    );
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = await storage.getItem('refreshToken');
      if (!refreshToken) return false;

      const response = await axios.post(`${API.BASE_URL}/auth/refresh`, {
        refreshToken,
      });

      await storage.setItem('accessToken', response.data.accessToken);
      await storage.setItem('refreshToken', response.data.refreshToken);
      return true;
    } catch {
      await storage.removeItem('accessToken');
      await storage.removeItem('refreshToken');
      return false;
    }
  }

  async get<T>(url: string): Promise<T> {
    const response = await this.client.get<T>(url);
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.post<T>(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<T>(url);
    return response.data;
  }

  // Store tokens after login/register
  async saveTokens(accessToken: string, refreshToken: string) {
    await storage.setItem('accessToken', accessToken);
    await storage.setItem('refreshToken', refreshToken);
  }

  async clearTokens() {
    await storage.removeItem('accessToken');
    await storage.removeItem('refreshToken');
  }

  async getToken(): Promise<string | null> {
    return storage.getItem('accessToken');
  }
}

export const apiClient = new APIClient();