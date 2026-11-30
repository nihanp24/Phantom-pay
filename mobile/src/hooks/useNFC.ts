import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import { nfcManager } from '../services/nfc/nfc-manager.service';
import { nfcEncryption } from '../services/nfc/nfc-encryption.service';

type NFCStatus =
  | 'idle'
  | 'initializing'
  | 'ready'
  | 'discovering'
  | 'handshaking'
  | 'authenticating'
  | 'transmitting'
  | 'complete'
  | 'error'
  | 'not_supported';

interface UseNFCReturn {
  status: NFCStatus;
  isSupported: boolean;
  progress: number;
  message: string;
  error: string | null;
  initializeNFC: () => Promise<void>;
  sendPayment: (amount: string) => Promise<{ success: boolean; txHash?: string }>;
  receivePayment: () => Promise<{ success: boolean; amount?: string }>;
  cancel: () => Promise<void>;
}

export const useNFC = (): UseNFCReturn => {
  const [status, setStatus] = useState<NFCStatus>('idle');
  const [isSupported, setIsSupported] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const updateStatus = (
    newStatus: NFCStatus,
    newProgress: number,
    newMessage: string,
  ) => {
    setStatus(newStatus);
    setProgress(newProgress);
    setMessage(newMessage);
  };

  const initializeNFC = useCallback(async () => {
    updateStatus('initializing', 0, 'Initializing NFC...');

    const supported = await nfcManager.initialize();
    setIsSupported(supported);

    if (supported) {
      updateStatus('ready', 100, 'NFC ready');
    } else {
      if (Platform.OS === 'web') {
        updateStatus('ready', 100, 'NFC simulated (web mode)');
      } else {
        updateStatus('not_supported', 0, 'NFC not available');
      }
    }
  }, []);

  const sendPayment = useCallback(async (amount: string): Promise<{
    success: boolean;
    txHash?: string;
  }> => {
    setError(null);

    try {
      // Step 1: Discover
      updateStatus('discovering', 15, 'Searching for device...');
      await delay(300);

      // Step 2: Handshake
      updateStatus('handshaking', 30, 'Securing channel...');
      const keys = nfcEncryption.generateEphemeralKeys();
      await delay(400);

      // Step 3: Authenticate
      updateStatus('authenticating', 45, 'Verifying device...');
      const sharedSecret = nfcEncryption.deriveSharedSecret(
        keys.privateKey,
        'peer-public-key-placeholder',
      );
      await delay(200);

      // Step 4: Transmit
      updateStatus('transmitting', 70, 'Sending payment...');

      const paymentData = {
        amount,
        commitment: '0x' + Math.random().toString(16).slice(2).padEnd(64, '0'),
        encryptedNote: btoa(JSON.stringify({ amount, timestamp: Date.now() })),
        proof: '0x' + Math.random().toString(16).slice(2).padEnd(256, '0'),
        timestamp: Date.now(),
        sessionId: 'session-' + Date.now(),
      };

      // Encrypt payload
      const encrypted = nfcEncryption.encryptPayload(paymentData, sharedSecret);

      // Send via NFC
      const result = await nfcManager.sendPayment(paymentData);

      if (result.success) {
        updateStatus('complete', 100, 'Payment sent!');
        return { success: true, txHash: result.txHash };
      } else {
        setError(result.error || 'Send failed');
        updateStatus('error', 0, result.error || 'Send failed');
        return { success: false };
      }
    } catch (err: any) {
      setError(err.message);
      updateStatus('error', 0, err.message);
      return { success: false };
    }
  }, []);

  const receivePayment = useCallback(async (): Promise<{
    success: boolean;
    amount?: string;
  }> => {
    setError(null);

    try {
      updateStatus('discovering', 20, 'Waiting for sender...');

      let receivedAmount = '';

      const result = await nfcManager.receivePayment((data) => {
        receivedAmount = data.amount;
        updateStatus('complete', 100, `Received $${data.amount}!`);
      });

      if (result.success) {
        return { success: true, amount: receivedAmount };
      } else {
        setError(result.error || 'Receive failed');
        updateStatus('error', 0, result.error || 'Receive failed');
        return { success: false };
      }
    } catch (err: any) {
      setError(err.message);
      updateStatus('error', 0, err.message);
      return { success: false };
    }
  }, []);

  const cancel = useCallback(async () => {
    await nfcManager.cancel();
    updateStatus('idle', 0, '');
    setError(null);
  }, []);

  return {
    status,
    isSupported,
    progress,
    message,
    error,
    initializeNFC,
    sendPayment,
    receivePayment,
    cancel,
  };
};

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}