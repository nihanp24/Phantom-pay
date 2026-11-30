import { Module } from '@nestjs/common';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { TxBuilderService } from './services/tx-builder.service';
import { ZKProofService } from './services/zk-proof.service';

@Module({
  controllers: [PaymentController],
  providers: [PaymentService, TxBuilderService, ZKProofService],
  exports: [PaymentService, TxBuilderService, ZKProofService],
})
export class PaymentModule {}