import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

export class ChaCha20Poly1305 {
  private static readonly ALGORITHM = 'chacha20-poly1305';
  private static readonly NONCE_SIZE = 12;
  private static readonly TAG_SIZE = 16;
  private static readonly KEY_SIZE = 32;

  static encrypt(plaintext: Buffer, key: Buffer): { ciphertext: Buffer; nonce: Buffer; tag: Buffer } {
    if (key.length !== this.KEY_SIZE) {
      throw new Error('Key must be 32 bytes');
    }

    const nonce = randomBytes(this.NONCE_SIZE);
    const cipher = createCipheriv(this.ALGORITHM, key, nonce, {
      authTagLength: this.TAG_SIZE,
    } as any);

    const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const tag = cipher.getAuthTag();

    return { ciphertext, nonce, tag };
  }

  static decrypt(ciphertext: Buffer, key: Buffer, nonce: Buffer, tag: Buffer): Buffer {
    if (key.length !== this.KEY_SIZE) {
      throw new Error('Key must be 32 bytes');
    }

    const decipher = createDecipheriv(this.ALGORITHM, key, nonce, {
      authTagLength: this.TAG_SIZE,
    } as any);
    decipher.setAuthTag(tag);

    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  }

  static encryptCompact(plaintext: Buffer, key: Buffer): Buffer {
    const { ciphertext, nonce, tag } = this.encrypt(plaintext, key);
    return Buffer.concat([nonce, ciphertext, tag]);
  }

  static decryptCompact(data: Buffer, key: Buffer): Buffer {
    const nonce = data.subarray(0, this.NONCE_SIZE);
    const tag = data.subarray(data.length - this.TAG_SIZE);
    const ciphertext = data.subarray(this.NONCE_SIZE, data.length - this.TAG_SIZE);
    return this.decrypt(ciphertext, key, nonce, tag);
  }
}