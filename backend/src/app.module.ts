import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

// Config
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import securityConfig from './config/security.config';
import redisConfig from './config/redis.config';
import fiatConfig from './config/fiat.config';

// Feature Modules
import { AuthModule } from './modules/auth/auth.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { PaymentModule } from './modules/payment/payment.module';
import { NFCModule } from './modules/nfc/nfc.module';
import { FiatModule } from './modules/fiat/fiat.module';
import { ComplianceModule } from './modules/compliance/compliance.module';
import { NotificationModule } from './modules/notification/notification.module';

// Core
import { DatabaseModule } from './core/database/database.module';
import { BlockchainModule } from './core/blockchain/blockchain.module';

@Module({
  imports: [
    // ============ CONFIGURATION ============
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, securityConfig, redisConfig, fiatConfig],
      envFilePath: ['.env', '../.env'],
    }),

    // ============ RATE LIMITING ============
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: 10 },
      { name: 'medium', ttl: 60000, limit: 100 },
      { name: 'long', ttl: 3600000, limit: 1000 },
    ]),

    // ============ CORE ============
    DatabaseModule,
    BlockchainModule,

    // ============ FEATURES ============
    AuthModule,
    WalletModule,
    PaymentModule,
    NFCModule,
    FiatModule,
    ComplianceModule,
    NotificationModule,
  ],
})
export class AppModule {}