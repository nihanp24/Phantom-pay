import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreateDepositDto, CreateTransferDto } from './dto/create-payment.dto';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'payment' };
  }

  @Post('deposit')
  async deposit(@Body() dto: CreateDepositDto) {
    return this.paymentService.processDeposit({
      walletId: dto.walletId,
      amount: dto.amount,
      ownerPubKey: dto.commitment,
    });
  }

  @Post('transfer')
  async transfer(@Body() dto: CreateTransferDto) {
    return this.paymentService.processTransfer({
      walletId: dto.walletId,
      amount: dto.amount,
      recipientPubKey: dto.recipientStealthAddress,
      inputNote: {}, // Would come from client
    });
  }

  @Get('status/:txId')
  async getStatus(@Param('txId') txId: string) {
    return this.paymentService.getTransactionStatus(txId);
  }
}