import { randomBytes } from 'crypto';

export class SecureRandom {
  /**
   * Generate cryptographically secure random bytes
   */
  static bytes(length: number): Buffer {
    return randomBytes(length);
  }

  /**
   * Generate a random hex string
   */
  static hex(length: number): string {
    return randomBytes(length).toString('hex');
  }

  /**
   * Generate a random number within range
   */
  static number(min: number, max: number): number {
    const range = max - min;
    const bytesNeeded = Math.ceil(Math.log2(range) / 8);
    const randomValue = randomBytes(bytesNeeded).readUIntBE(0, bytesNeeded);
    return min + (randomValue % range);
  }

  /**
   * Generate a session ID
   */
  static sessionId(): string {
    return randomBytes(16).toString('hex');
  }

  /**
   * Generate a nonce for encryption
   */
  static nonce(size: number = 12): Buffer {
    return randomBytes(size);
  }
}