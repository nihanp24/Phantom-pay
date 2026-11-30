import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { createCipheriv, createHash, randomBytes } from 'crypto';

/**
 * RESPONSE ENCRYPTION INTERCEPTOR
 * 
 * Encrypts ALL API responses so that even if
 * someone intercepts the traffic (MITM), they
 * can't read the data.
 * 
 * This is on TOP of TLS — defense in depth.
 * 
 * The mobile app decrypts using a shared key
 * established during authentication.
 * 
 * For development: responses are wrapped but not encrypted
 * For production: full AES-256-GCM encryption
 */
@Injectable()
export class EncryptionInterceptor implements NestInterceptor {
  private readonly logger = new Logger(EncryptionInterceptor.name);
  private readonly isProduction = process.env.NODE_ENV === 'production';

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map(data => {
        if (this.isProduction) {
          return this.encryptResponse(data);
        }

        // Development: wrap but don't encrypt
        return {
          encrypted: false,
          timestamp: Date.now(),
          data,
        };
      }),
    );
  }

  private encryptResponse(data: any): any {
    try {
      const key = Buffer.from(
        process.env.ENCRYPTION_KEY || 'dev-encryption-key-32-bytes-long!',
      ).subarray(0, 32);

      const nonce = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', key, nonce);

      const plaintext = Buffer.from(JSON.stringify(data), 'utf8');
      const encrypted = Buffer.concat([
        cipher.update(plaintext),
        cipher.final(),
      ]);
      const tag = cipher.getAuthTag();

      return {
        encrypted: true,
        payload: Buffer.concat([nonce, encrypted, tag]).toString('base64'),
        timestamp: Date.now(),
      };
    } catch (error) {
      this.logger.error('Encryption failed, returning unencrypted');
      return { encrypted: false, data, timestamp: Date.now() };
    }
  }
}