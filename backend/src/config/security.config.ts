import { registerAs } from '@nestjs/config';

export default registerAs('security', () => ({
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: '15m',
  refreshTokenExpiresIn: '7d',
  encryptionKey: process.env.ENCRYPTION_KEY,
  argon2MemoryCost: 65536,
  argon2TimeCost: 3,
  maxLoginAttempts: 5,
  lockoutDuration: 900, // 15 minutes in seconds
}));