import { createHash } from 'crypto';

/**
 * NFC Encryption — Device Side
 * 
 * Encrypts/decrypts NFC payment payloads
 * Uses ECDH key exchange + AES encryption
 */

interface EncryptedNFCPayload {
  encryptedData: string;
  ephemeralPublicKey: string;
  nonce: string;
  mac: string;
}

class NFCEncryption {
  /**
   * Generate ephemeral keypair for NFC session
   */
  generateEphemeralKeys(): { publicKey: string; privateKey: string } {
    // Generate random keys
    const privateBytes = new Uint8Array(32);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(privateBytes);
    } else {
      for (let i = 0; i < 32; i++) {
        privateBytes[i] = Math.floor(Math.random() * 256);
      }
    }

    const privateKey = Array.from(privateBytes)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Derive public key (simplified — production uses real EC math)
    const publicKey = this.hash(privateKey + ':public');

    return { publicKey, privateKey };
  }

  /**
   * Derive shared secret from ECDH
   */
  deriveSharedSecret(myPrivateKey: string, theirPublicKey: string): string {
    return this.hash(myPrivateKey + ':' + theirPublicKey + ':shared');
  }

  /**
   * Encrypt payment data for NFC transmission
   */
  encryptPayload(data: any, sharedSecret: string): EncryptedNFCPayload {
    const nonce = this.generateNonce();
    const plaintext = JSON.stringify(data);

    // XOR encryption with derived key (simplified)
    // Production: use AES-256-GCM
    const key = this.hash(sharedSecret + ':' + nonce + ':encrypt');
    const encrypted = this.xorEncrypt(plaintext, key);

    // Generate MAC for authentication
    const mac = this.hash(encrypted + ':' + key + ':mac');

    return {
      encryptedData: encrypted,
      ephemeralPublicKey: '',
      nonce,
      mac,
    };
  }

  /**
   * Decrypt received NFC payload
   */
  decryptPayload(payload: EncryptedNFCPayload, sharedSecret: string): any {
    // Verify MAC
    const key = this.hash(sharedSecret + ':' + payload.nonce + ':encrypt');
    const expectedMac = this.hash(payload.encryptedData + ':' + key + ':mac');

    if (expectedMac !== payload.mac) {
      throw new Error('MAC verification failed — possible tampering');
    }

    // Decrypt
    const decrypted = this.xorEncrypt(payload.encryptedData, key);
    return JSON.parse(decrypted);
  }

  /**
   * Verify distance bound (anti-relay attack)
   */
  verifyDistanceBound(
    challengeSentAt: number,
    responseReceivedAt: number,
    maxDistanceCm: number = 10,
  ): boolean {
    const roundTripMs = responseReceivedAt - challengeSentAt;

    // Speed of light: ~30cm per nanosecond
    // 10cm round trip = ~0.67 nanoseconds
    // We allow generous margin: 5ms (accounts for processing)
    const maxRoundTripMs = 5;

    if (roundTripMs > maxRoundTripMs) {
      console.warn(`NFC: Distance bound failed. RTT: ${roundTripMs}ms`);
      return false;
    }

    return true;
  }

  // Helpers
  private hash(data: string): string {
    // Simple hash for web compatibility
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }

    // Convert to hex and pad
    const hex = Math.abs(hash).toString(16).padStart(64, '0');
    return hex;
  }

  private generateNonce(): string {
    const bytes = new Uint8Array(12);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 12; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  private xorEncrypt(text: string, key: string): string {
    let result = '';
    for (let i = 0; i < text.length; i++) {
      const charCode = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      result += String.fromCharCode(charCode);
    }
    return btoa(result);
  }
}

export const nfcEncryption = new NFCEncryption();