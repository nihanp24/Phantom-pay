import { createECDH, randomBytes } from 'crypto';

export class ECDH_X25519 {
  /**
   * Generate an X25519 key pair for key exchange
   */
  static generateKeyPair(): { publicKey: Buffer; privateKey: Buffer } {
    const ecdh = createECDH('x25519');
    ecdh.generateKeys();

    return {
      publicKey: ecdh.getPublicKey(),
      privateKey: ecdh.getPrivateKey(),
    };
  }

  /**
   * Derive a shared secret from your private key and their public key
   */
  static deriveSharedSecret(privateKey: Buffer, publicKey: Buffer): Buffer {
    const ecdh = createECDH('x25519');
    ecdh.setPrivateKey(privateKey);
    return ecdh.computeSecret(publicKey);
  }

  /**
   * Generate an ephemeral key pair for one-time use
   */
  static generateEphemeralKeyPair(): { publicKey: Buffer; privateKey: Buffer } {
    return this.generateKeyPair();
  }
}