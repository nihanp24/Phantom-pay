import { Injectable } from '@nestjs/common';
import { randomBytes, timingSafeEqual } from 'crypto';

/**
 * SECURE MEMORY MANAGEMENT
 * 
 * Handles sensitive data like encryption keys and passwords.
 * Ensures secrets are wiped from memory after use.
 */
@Injectable()
export class SecureMemoryUtil {
  private readonly activeBuffers: Set<Buffer> = new Set();

  /**
   * Securely wipe a buffer (overwrite with zeros then random)
   */
  wipe(buffer: Buffer): void {
    if (!buffer || buffer.length === 0) return;

    // Overwrite with zeros
    buffer.fill(0x00);

    // Overwrite with random
    const random = randomBytes(buffer.length);
    random.copy(buffer);

    // Final zero
    buffer.fill(0x00);

    this.activeBuffers.delete(buffer);
  }

  /**
   * Constant-time comparison (prevents timing attacks)
   */
  constantTimeEqual(a: Buffer, b: Buffer): boolean {
    if (a.length !== b.length) {
      // Still do comparison to maintain constant time
      timingSafeEqual(a, a);
      return false;
    }
    return timingSafeEqual(a, b);
  }

  /**
   * Run a function with a temporary buffer that auto-wipes
   */
  async withSecureBuffer<T>(
    size: number,
    fn: (buffer: Buffer) => Promise<T>,
  ): Promise<T> {
    const buf = Buffer.alloc(size);
    this.activeBuffers.add(buf);
    try {
      return await fn(buf);
    } finally {
      this.wipe(buf);
    }
  }

  /**
   * Emergency wipe all tracked buffers
   */
  wipeAll(): void {
    for (const buffer of this.activeBuffers) {
      this.wipe(buffer);
    }
    this.activeBuffers.clear();
  }
}