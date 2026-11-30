import { Module } from '@nestjs/common';
import { WalletController } from './wallet.controller';
import { WalletService } from './wallet.service';
import { HDWalletService } from './services/hd-wallet.service';
import { BalanceService } from './services/balance.service';

@Module({
  controllers: [WalletController],
  providers: [WalletService, HDWalletService, BalanceService],
  exports: [WalletService, HDWalletService, BalanceService],
})
export class WalletModule {}