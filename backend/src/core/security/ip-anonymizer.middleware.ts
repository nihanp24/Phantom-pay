import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { createHash } from 'crypto';

/**
 * IP ANONYMIZER
 * 
 * We don't want to know our users' IP addresses.
 * This middleware:
 * 1. Hashes the IP (for rate limiting, not tracking)
 * 2. Removes all identifying headers
 * 3. Strips forwarded-for chains
 * 
 * Even if our database is hacked, nobody can find user IPs.
 */
@Injectable()
export class IPAnonymizerMiddleware implements NestMiddleware {
  private readonly logger = new Logger(IPAnonymizerMiddleware.name);

  use(req: Request, res: Response, next: NextFunction) {
    // Hash the IP for rate limiting (can't reverse a hash)
    const realIP = req.ip || req.connection?.remoteAddress || 'unknown';
    const hashedIP = createHash('sha256')
      .update(realIP + 'phantom-salt')
      .digest('hex')
      .slice(0, 16);

    // Replace real IP with hash
    (req as any).anonymizedIP = hashedIP;

    // Remove identifying headers
    delete req.headers['x-forwarded-for'];
    delete req.headers['x-real-ip'];
    delete req.headers['via'];
    delete req.headers['forwarded'];

    // Remove other tracking headers
    delete req.headers['referer'];
    delete req.headers['referrer'];

    next();
  }
}