import { Platform } from 'react-native';

const getBaseUrl = () => {
  // ⚠️ REPLACE WITH YOUR ACTUAL IP FROM ipconfig
  const COMPUTER_IP = '192.168.0.216';

  if (Platform.OS === 'web') {
    return 'http://localhost:3000/api/v1';
  }

  return `http://${COMPUTER_IP}:3000/api/v1`;
};

export const API = {
  BASE_URL: getBaseUrl(),
  TIMEOUT: 30000,

  ENDPOINTS: {
    AUTH: {
      HEALTH: '/auth/health',
      REGISTER: '/auth/register',
      LOGIN: '/auth/login',
      REFRESH: '/auth/refresh',
      LOGOUT: '/auth/logout',
      ME: '/auth/me',
    },
    WALLET: {
      HEALTH: '/wallet/health',
      CREATE: '/wallet/create',
      BALANCE: '/wallet/{walletId}/balance',
      STEALTH: '/wallet/stealth-address',
    },
    PAYMENT: {
      HEALTH: '/payment/health',
      DEPOSIT: '/payment/deposit',
      TRANSFER: '/payment/transfer',
      STATUS: '/payment/status/{txId}',
    },
    NFC: {
      HEALTH: '/nfc/health',
      SESSION: '/nfc/session',
      PAIR: '/nfc/session/{sessionId}/pair',
      ENCRYPT: '/nfc/encrypt',
      DECRYPT: '/nfc/decrypt',
    },
    FIAT: {
      HEALTH: '/fiat/health',
      ADD_MONEY: '/fiat/add-money',
      CASH_OUT: '/fiat/cash-out',
      WEBHOOK: '/fiat/webhook/{provider}',
    },
    COMPLIANCE: {
      HEALTH: '/compliance/health',
      VERIFY_KYC: '/compliance/verify-kyc',
      LIMITS: '/compliance/limits/{commitmentHash}',
    },
  },
};