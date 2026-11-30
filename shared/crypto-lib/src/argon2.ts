import { randomBytes, scryptSync } from 'crypto';

/**
 * Argon2id Password Hashing
 * 
 * In production, use the 'argon2' npm package.
 * For development, we use scrypt as a compatible stand-in.
 * Both are memory-hard password hashing functions.
 */
export class Argon2id {
  private static readonly SALT_LENGTH = 16;
  private static readonly HASH_LENGTH = 32;

  /**
   * Hash a password
   */
  static async hash(password: string): Promise<string> {
    const salt = randomBytes(this.SALT_LENGTH);

    // Using scrypt as development stand-in
    // Production: use argon2.hash(password, { type: argon2.argon2id })
    const hash = scryptSync(password, salt, this.HASH_LENGTH, {
      N: 16384,    // CPU/memory cost
      r: 8,        // Block size
      p: 1,        // Parallelism
    });

    // Format: $scrypt$salt$hash
    return `$scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
  }

  /**
   * Verify a password against a hash
   */
  static async verify(password: string, hashedPassword: string): Promise<boolean> {
    const parts = hashedPassword.split('$');
    if (parts.length !== 4) return false;

    const salt = Buffer.from(parts[2], 'hex');
    const expectedHash = parts[3];

    const hash = scryptSync(password, salt, this.HASH_LENGTH, {
      N: 16384,
      r: 8,
      p: 1,
    });

    // Constant-time comparison
    const hashHex = hash.toString('hex');
    if (hashHex.length !== expectedHash.length) return false;

    let result = 0;
    for (let i = 0; i < hashHex.length; i++) {
      result |= hashHex.charCodeAt(i) ^ expectedHash.charCodeAt(i);
    }

    return result === 0;
  }
}