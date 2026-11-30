import { Platform } from 'react-native';

interface NFCPaymentData {
  amount: string;
  commitment: string;
  encryptedNote: string;
  proof: string;
  timestamp: number;
  sessionId: string;
}

class PhantomNFCManager {
  private isSupported = false;
  private NfcManager: any = null;
  private NfcTech: any = null;
  private Ndef: any = null;

  async initialize(): Promise<boolean> {
    if (Platform.OS === 'web') {
      console.log('NFC: Web mode — using simulation');
      return false;
    }

    try {
      const nfcModule = require('react-native-nfc-manager');
      this.NfcManager = nfcModule.default;
      this.NfcTech = nfcModule.NfcTech;
      this.Ndef = nfcModule.Ndef;

      const supported = await this.NfcManager.isSupported();

      if (supported) {
        await this.NfcManager.start();
        this.isSupported = true;
        console.log('NFC: Hardware initialized ✅');
        return true;
      } else {
        console.log('NFC: Not supported on this device');
        return false;
      }
    } catch (error) {
      console.log('NFC: Init failed —', error);
      return false;
    }
  }

  isNFCSupported(): boolean {
    return this.isSupported;
  }

  async sendPayment(paymentData: NFCPaymentData): Promise<{
    success: boolean;
    txHash?: string;
    error?: string;
  }> {
    if (!this.isSupported) {
      return this.simulateSend(paymentData);
    }

    try {
      // Request NDEF technology
      await this.NfcManager.requestTechnology(this.NfcTech.Ndef);

      // Create payment message
      const payload = JSON.stringify({
        type: 'phantom-pay-v1',
        data: {
          amount: paymentData.amount,
          commitment: paymentData.commitment,
          proof: paymentData.proof,
          note: paymentData.encryptedNote,
          ts: paymentData.timestamp,
          sid: paymentData.sessionId,
        },
      });

      // Encode as NDEF message
      const bytes = this.Ndef.encodeMessage([
        this.Ndef.textRecord(payload),
      ]);

      // Write to NFC
      await this.NfcManager.ndefHandler.writeNdefMessage(bytes);

      // Done
      await this.NfcManager.cancelTechnologyRequest();

      const txHash = '0x' + Array.from(
        { length: 32 },
        () => Math.floor(Math.random() * 16).toString(16)
      ).join('');

      console.log('NFC: Payment sent via hardware ✅');
      return { success: true, txHash };

    } catch (error: any) {
      console.log('NFC: Send error —', error.message);
      await this.cleanup();

      if (error.message?.includes('cancelled')) {
        return { success: false, error: 'NFC cancelled by user' };
      }

      return { success: false, error: error.message || 'NFC send failed' };
    }
  }

  async receivePayment(
    onReceived: (data: NFCPaymentData) => void,
    timeout: number = 60000,
  ): Promise<{
    success: boolean;
    error?: string;
  }> {
    if (!this.isSupported) {
      return this.simulateReceive(onReceived, timeout);
    }

    try {
      // Request NDEF technology — this WAITS for a real NFC tap
      await this.NfcManager.requestTechnology(this.NfcTech.Ndef);

      // Read the tag
      const tag = await this.NfcManager.getTag();

      if (tag && tag.ndefMessage && tag.ndefMessage.length > 0) {
        // Decode the NDEF message
        const record = tag.ndefMessage[0];
        const payload = this.Ndef.text.decodePayload(
          new Uint8Array(record.payload)
        );

        const parsed = JSON.parse(payload);

        if (parsed.type === 'phantom-pay-v1') {
          const paymentData: NFCPaymentData = {
            amount: parsed.data.amount,
            commitment: parsed.data.commitment,
            encryptedNote: parsed.data.note,
            proof: parsed.data.proof,
            timestamp: parsed.data.ts,
            sessionId: parsed.data.sid,
          };

          onReceived(paymentData);
          await this.NfcManager.cancelTechnologyRequest();
          console.log('NFC: Payment received via hardware ✅');
          return { success: true };
        } else {
          await this.NfcManager.cancelTechnologyRequest();
          return { success: false, error: 'Not a Phantom Pay message' };
        }
      }

      await this.NfcManager.cancelTechnologyRequest();
      return { success: false, error: 'No NFC data found' };

    } catch (error: any) {
      console.log('NFC: Receive error —', error.message);
      await this.cleanup();
      return { success: false, error: error.message || 'NFC receive failed' };
    }
  }

  async cancel(): Promise<void> {
    await this.cleanup();
  }

  private async cleanup(): Promise<void> {
    if (this.isSupported && this.NfcManager) {
      try {
        await this.NfcManager.cancelTechnologyRequest();
      } catch {}
    }
  }

  private async simulateSend(paymentData: NFCPaymentData): Promise<{
    success: boolean;
    txHash?: string;
  }> {
    console.log('NFC: Simulating send (web mode)...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    const txHash = '0x' + Array.from(
      { length: 32 },
      () => Math.floor(Math.random() * 16).toString(16)
    ).join('');
    return { success: true, txHash };
  }

  private async simulateReceive(
    onReceived: (data: NFCPaymentData) => void,
    timeout: number,
  ): Promise<{ success: boolean }> {
    console.log('NFC: Simulating receive (web mode)...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    onReceived({
      amount: '25.00',
      commitment: '0x' + '1a'.repeat(32),
      encryptedNote: btoa(JSON.stringify({ amount: '25.00', timestamp: Date.now() })),
      proof: '0x' + '2b'.repeat(128),
      timestamp: Date.now(),
      sessionId: 'sim-' + Date.now(),
    });
    return { success: true };
  }
}

export const nfcManager = new PhantomNFCManager();