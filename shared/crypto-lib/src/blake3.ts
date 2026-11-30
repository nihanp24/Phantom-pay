import { createHash, createHmac } from 'crypto';

/**
 * BLAKE3 Hash Function
 * 
 * In production, use the actual blake3 npm package.
 * For development, we use SHA-256 as a compatible stand-in.
 * Both produce 32-byte outputs.
 */
export class Blake3Hash {
  /**
   * Hash data
   */
  static hash(data: Buffer): Buffer {
    // Development: using SHA-256 as stand-in
    // Production: replace with actual BLAKE3
    return createHash('sha256').update(data).digest();
  }

  /**
   * Hash with a key (keyed hash / MAC)
   */
  static mac(data: Buffer, key: Buffer): Buffer {
    return createHmac('sha256', key).update(data).digest();
  }

  /**
   * Derive a key from input key material
   */
  static deriveKey(inputKey: Buffer, context: string, outputLength: number = 32): Buffer {
    const contextBuffer = Buffer.from(context, 'utf8');
    const combined = Buffer.concat([inputKey, contextBuffer]);

    if (outputLength <= 32) {
      return createHash('sha256').update(combined).digest().subarray(0, outputLength);
    }

    // For longer outputs, use HKDF-like expansion
    const blocks: Buffer[] = [];
    let previous = Buffer.alloc(0);
    let counter = 1;

    while (Buffer.concat(blocks).length < outputLength) {
      const input = Buffer.concat([
        previous,
        combined,
        Buffer.from([counter]),
      ]);
      previous = createHash('sha256').update(input).digest();
      blocks.push(previous);
      counter++;
    }

    return Buffer.concat(blocks).subarray(0, outputLength);
  }
}