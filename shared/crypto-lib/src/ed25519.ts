import { sign, verify, generateKeyPairSync } from 'crypto';

export class Ed25519 {
  /**
   * Generate an Ed25519 key pair for signing
   */
  static generateKeyPair(): { publicKey: Buffer; privateKey: Buffer } {
    const { publicKey, privateKey } = generateKeyPairSync('ed25519', {
      publicKeyEncoding: { type: 'spki', format: 'der' },
      privateKeyEncoding: { type: 'pkcs8', format: 'der' },
    });

    return {
      publicKey: Buffer.from(publicKey),
      privateKey: Buffer.from(privateKey),
    };
  }

  /**
   * Sign a message with Ed25519 private key
   */
  static signMessage(message: Buffer, privateKey: Buffer): Buffer {
    const key = {
      key: privateKey,
      format: 'der' as const,
      type: 'pkcs8' as const,
    };

    return Buffer.from(sign(null, message, key));
  }

  /**
   * Verify a signature with Ed25519 public key
   */
  static verifySignature(message: Buffer, signature: Buffer, publicKey: Buffer): boolean {
    const key = {
      key: publicKey,
      format: 'der' as const,
      type: 'spki' as const,
    };

    return verify(null, message, key, signature);
  }
}