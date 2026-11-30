import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

/**
 * REQUEST SANITIZER
 * 
 * Cleans all incoming requests to prevent:
 * - SQL injection
 * - XSS attacks
 * - NoSQL injection
 * - Path traversal
 */
@Injectable()
export class RequestSanitizerMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RequestSanitizerMiddleware.name);

  // Dangerous patterns
  private readonly DANGEROUS_PATTERNS = [
    /(<script\b[^>]*>[\s\S]*?<\/script>)/gi,  // Script tags
    /(javascript:)/gi,                           // JavaScript protocol
    /(on\w+\s*=)/gi,                            // Event handlers
    /(\$\{)/gi,                                  // Template literals
    /(--)/g,                                     // SQL comments
    /(;.*DROP\s)/gi,                             // SQL injection
    /(UNION\s+SELECT)/gi,                        // SQL injection
    /(\.\.\/)|(\.\.\\)/g,                        // Path traversal
    /(\$gt|\$lt|\$ne|\$regex)/gi,               // NoSQL injection
  ];

  use(req: Request, res: Response, next: NextFunction) {
    // Sanitize body
    if (req.body) {
      req.body = this.sanitizeObject(req.body);
    }

    // Sanitize query params
    if (req.query) {
      req.query = this.sanitizeObject(req.query) as any;
    }

    // Sanitize URL params
    if (req.params) {
      req.params = this.sanitizeObject(req.params) as any;
    }

    next();
  }

  private sanitizeObject(obj: any): any {
    if (typeof obj === 'string') {
      return this.sanitizeString(obj);
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.sanitizeObject(item));
    }

    if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(obj)) {
        const cleanKey = this.sanitizeString(key);
        sanitized[cleanKey] = this.sanitizeObject(value);
      }
      return sanitized;
    }

    return obj;
  }

  private sanitizeString(str: string): string {
    let clean = str;

    for (const pattern of this.DANGEROUS_PATTERNS) {
      if (pattern.test(clean)) {
        this.logger.warn(`Dangerous pattern detected and removed: ${pattern}`);
        clean = clean.replace(pattern, '');
      }
    }

    // HTML encode special characters
    clean = clean
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');

    return clean;
  }
}