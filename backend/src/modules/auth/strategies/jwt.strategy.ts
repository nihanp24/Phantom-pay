import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

export interface JwtPayload {
  sub: string;      // user ID
  deviceId: string;
  sessionId: string;
  tier: string;
  iat: number;
  exp: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('security.jwtSecret') || 'dev-secret-change-me',
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload.sub || !payload.deviceId) {
      throw new UnauthorizedException('Invalid token');
    }

    return {
      userId: payload.sub,
      deviceId: payload.deviceId,
      sessionId: payload.sessionId,
      tier: payload.tier,
    };
  }
}