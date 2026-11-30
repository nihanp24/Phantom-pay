import { Injectable, Logger, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import { v4 as uuid } from 'uuid';

interface StoredUser {
  id: string;
  deviceIdHash: string;
  pinHash: string;
  kycTier: string;
  failedAttempts: number;
  lockedUntil: number | null;
  createdAt: number;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private users: Map<string, StoredUser> = new Map();
  private sessions: Map<string, any> = new Map();
  private readonly MAX_FAILED_ATTEMPTS = 5;
  private readonly LOCKOUT_DURATION = 15 * 60 * 1000;

  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(params: {
    deviceId: string;
    deviceFingerprint: string;
    pin: string;
    deviceName: string;
  }) {
    const deviceIdHash = this.hashData(params.deviceId);

    if (this.users.has(deviceIdHash)) {
      throw new ConflictException('Device already registered');
    }

    const pinHash = await this.hashPin(params.pin);
    const userId = uuid();

    const user: StoredUser = {
      id: userId,
      deviceIdHash,
      pinHash,
      kycTier: 'basic',
      failedAttempts: 0,
      lockedUntil: null,
      createdAt: Date.now(),
    };

    this.users.set(deviceIdHash, user);
    const tokens = await this.generateTokens(user);

    // NO user IDs in logs
    this.logger.log('User registered');

    return { userId, ...tokens, message: 'Registration successful' };
  }

  async login(params: {
    deviceId: string;
    pin: string;
    deviceFingerprint: string;
  }) {
    const deviceIdHash = this.hashData(params.deviceId);
    const user = this.users.get(deviceIdHash);

    if (!user) {
      await this.hashPin(params.pin);
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.lockedUntil && Date.now() < user.lockedUntil) {
      const remainingSec = Math.ceil((user.lockedUntil - Date.now()) / 1000);
      throw new UnauthorizedException(`Account locked. Try again in ${remainingSec} seconds.`);
    }

    const pinValid = await this.verifyPin(params.pin, user.pinHash);

    if (!pinValid) {
      user.failedAttempts++;
      if (user.failedAttempts >= this.MAX_FAILED_ATTEMPTS) {
        user.lockedUntil = Date.now() + this.LOCKOUT_DURATION;
        user.failedAttempts = 0;
        // NO user IDs in logs
        this.logger.warn('Account locked due to failed attempts');
        throw new UnauthorizedException('Too many failed attempts. Account locked.');
      }
      throw new UnauthorizedException('Invalid credentials');
    }

    user.failedAttempts = 0;
    user.lockedUntil = null;

    const tokens = await this.generateTokens(user);

    // NO user IDs in logs
    this.logger.log('User authenticated');

    return { userId: user.id, ...tokens };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      const user = this.findUserById(payload.sub);
      if (!user) throw new UnauthorizedException('Invalid refresh token');
      const tokens = await this.generateTokens(user);
      return tokens;
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async logout(sessionId: string) {
    this.sessions.delete(sessionId);
    // NO session IDs in logs
    this.logger.log('Session destroyed');
    return { message: 'Logged out successfully' };
  }

  async validateUser(userId: string): Promise<StoredUser | null> {
    return this.findUserById(userId);
  }

  private async generateTokens(user: StoredUser) {
    const sessionId = uuid();

    const payload = {
      sub: user.id,
      deviceId: user.deviceIdHash.slice(0, 16),
      sessionId,
      tier: user.kycTier,
    };

    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    this.sessions.set(sessionId, {
      userId: user.id,
      createdAt: Date.now(),
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    return { accessToken, refreshToken, expiresIn: 900, sessionId };
  }

  private hashData(data: string): string {
    return createHash('sha256').update(data).digest('hex');
  }

  private async hashPin(pin: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const hash = createHash('sha256').update(pin + salt).digest('hex');
    return `${salt}:${hash}`;
  }

  private async verifyPin(pin: string, storedHash: string): Promise<boolean> {
    const [salt, hash] = storedHash.split(':');
    const inputHash = createHash('sha256').update(pin + salt).digest('hex');
    const a = Buffer.from(hash, 'hex');
    const b = Buffer.from(inputHash, 'hex');
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  }

  private findUserById(userId: string): StoredUser | null {
    for (const user of this.users.values()) {
      if (user.id === userId) return user;
    }
    return null;
  }
}