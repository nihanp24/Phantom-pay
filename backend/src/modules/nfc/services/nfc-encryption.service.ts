import { Injectable, Logger } from '@nestjs/common';
import { randomBytes, createCipheriv, createDecipheriv, createHash } from 'crypto';

/**
 * NFC Encryption Service
 * Handles all encryption/decryption for NFC payloads
 */
@Injectable()
export class NFCEncryptionService {
  private readonly logger = new Logger(NFCEncryptionService.name);

  /**
   * Encrypt a payment payload for NFC transmission
   */
  encryptPayload(payload: any, sharedSecret: string): string {
    const key = Buffer.from(sharedSecret, 'hex').subarray(0, 32);
    const nonce = randomBytes(12);

    const cipher = createCipheriv('aes-256-gcm', key, nonce);
    const plaintext = Buffer.from(JSON.stringify(payload), 'utf8');

    const encrypted = Buffer.concat([
      cipher.update(plaintext),
      cipher.final(),
    ]);
    const tag = cipher.getAuthTag();

    // Format: [nonce (12)] [encrypted] [tag (16)]
    const result = Buffer.concat([nonce, encrypted, tag]);

    return result.toString('base64');
  }

  /**
   * Decrypt an NFC payload
   */
  decryptPayload(encryptedData: string, sharedSecret: string): any {
    const data = Buffer.from(encryptedData, 'base64');
    const key = Buffer.from(sharedSecret, 'hex').subarray(0, 32);

    const nonce = data.subarray(0, 12);
    const tag = data.subarray(data.length - 16);
    const ciphertext = data.subarray(12, data.length - 16);

    const decipher = createDecipheriv('aes-256-gcm', key, nonce);
    decipher.setAuthTag(tag);

    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);

    return JSON.parse(decrypted.toString('utf8'));
  }

  /**
   * Generate a MAC for message authentication
   */
  generateMAC(data: string, key: string): string {
    return createHash('sha256')
      .update(data + key)
      .digest('hex');
  }

  /**
   * Verify a MAC
   */
  verifyMAC(data: string, mac: string, key: string): boolean {
    const expected = this.generateMAC(data, key);

    // Constant-time comparison
    if (expected.length !== mac.length) return false;
    let result = 0;
    for (let i = 0; i < expected.length; i++) {
      result |= expected.charCodeAt(i) ^ mac.charCodeAt(i);
    }
    return result === 0;
  }
}