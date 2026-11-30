import { Module } from '@nestjs/common';
import { FiatController } from './fiat.controller';
import { FiatService } from './fiat.service';
import { OnrampService } from './services/onramp.service';
import { OfframpService } from './services/offramp.service';
import { WalletModule } from '../wallet/wallet.module';

@Module({
  imports: [WalletModule],
  controllers: [FiatController],
  providers: [FiatService, OnrampService, OfframpService],
  exports: [FiatService],
})
export class FiatModule {}