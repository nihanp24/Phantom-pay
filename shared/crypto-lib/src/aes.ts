import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from 'crypto';
import type { EncryptedPayload } from '@phantom/types';

export class AES256GCM {
  private static readonly ALGORITHM = 'aes-256-gcm';
  private static readonly NONCE_SIZE = 12;
  private static readonly TAG_SIZE = 16;

  /**
   * Encrypt data with AES-256-GCM
   */
  static encrypt(plaintext: Buffer, key: Buffer): EncryptedPayload {
    if (key.length !== 32) {
      throw new Error('Key must be 32 bytes for AES-256');
    }

    const nonce = randomBytes(this.NONCE_SIZE);
    const cipher = createCipheriv(this.ALGORITHM, key, nonce);
    
    const ciphertext = Buffer.concat([
      cipher.update(plaintext),
      cipher.final(),
    ]);
    
    const tag = cipher.getAuthTag();

    return { ciphertext, nonce, tag };
  }

  /**
   * Decrypt data with AES-256-GCM
   */
  static decrypt(encrypted: EncryptedPayload, key: Buffer): Buffer {
    if (key.length !== 32) {
      throw new Error('Key must be 32 bytes for AES-256');
    }

    const decipher = createDecipheriv(
      this.ALGORITHM,
      key,
      encrypted.nonce,
    );
    decipher.setAuthTag(encrypted.tag);

    return Buffer.concat([
      decipher.update(encrypted.ciphertext),
      decipher.final(),
    ]);
  }

  /**
   * Encrypt and return as single buffer: [nonce][ciphertext][tag]
   */
  static encryptCompact(plaintext: Buffer, key: Buffer): Buffer {
    const { ciphertext, nonce, tag } = this.encrypt(plaintext, key);
    return Buffer.concat([nonce, ciphertext, tag]);
  }

  /**
   * Decrypt from single buffer format
   */
  static decryptCompact(data: Buffer, key: Buffer): Buffer {
    const nonce = data.subarray(0, this.NONCE_SIZE);
    const tag = data.subarray(data.length - this.TAG_SIZE);
    const ciphertext = data.subarray(
      this.NONCE_SIZE,
      data.length - this.TAG_SIZE,
    );

    return this.decrypt({ ciphertext, nonce, tag }, key);
  }
}