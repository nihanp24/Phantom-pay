import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

interface RateLimitEntry {
  count: number;
  firstRequest: number;
  blocked: boolean;
  blockedUntil: number;
}

/**
 * Rate limiter per IP + device fingerprint
 * Prevents brute force attacks on login/register
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly logger = new Logger(RateLimitGuard.name);
  private readonly limits: Map<string, RateLimitEntry> = new Map();
  private readonly MAX_REQUESTS = 5;
  private readonly WINDOW_MS = 60000;      // 1 minute
  private readonly BLOCK_DURATION = 300000; // 5 minutes

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const key = this.getKey(request);

    const entry = this.limits.get(key);
    const now = Date.now();

    // Check if blocked
    if (entry?.blocked && now < entry.blockedUntil) {
      const remainingSec = Math.ceil((entry.blockedUntil - now) / 1000);
      this.logger.warn(`Rate limited: ${key} (${remainingSec}s remaining)`);
      throw new HttpException(
        `Too many requests. Try again in ${remainingSec} seconds.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Reset if window expired
    if (!entry || now - entry.firstRequest > this.WINDOW_MS) {
      this.limits.set(key, {
        count: 1,
        firstRequest: now,
        blocked: false,
        blockedUntil: 0,
      });
      return true;
    }

    // Increment
    entry.count++;

    // Block if over limit
    if (entry.count > this.MAX_REQUESTS) {
      entry.blocked = true;
      entry.blockedUntil = now + this.BLOCK_DURATION;
      this.logger.warn(`Blocking: ${key} for ${this.BLOCK_DURATION / 1000}s`);
      throw new HttpException(
        'Too many requests. You have been temporarily blocked.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }

  private getKey(request: any): string {
    const ip = request.ip || request.connection?.remoteAddress || 'unknown';
    const deviceId = request.headers['x-device-id'] || 'no-device';
    return `${ip}:${deviceId}`;
  }
}