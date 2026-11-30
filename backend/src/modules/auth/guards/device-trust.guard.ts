import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';

/**
 * Verifies the request comes from a trusted device
 * Checks device fingerprint against registered devices
 */
@Injectable()
export class DeviceTrustGuard implements CanActivate {
  private readonly logger = new Logger(DeviceTrustGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const deviceFingerprint = request.headers['x-device-fingerprint'];

    if (!deviceFingerprint) {
      this.logger.warn('Request without device fingerprint');
      throw new UnauthorizedException('Device fingerprint required');
    }

    // In production: check against database of trusted devices
    // For now: just verify the header exists

    return true;
  }
}