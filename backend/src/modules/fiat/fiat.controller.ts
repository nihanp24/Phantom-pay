import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { FiatService } from './fiat.service';
import { AddMoneyDto, CashOutDto } from './dto/fiat.dto';

@Controller('fiat')
export class FiatController {
  constructor(private readonly fiatService: FiatService) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'fiat' };
  }

  @Post('add-money')
  async addMoney(@Body() dto: AddMoneyDto) {
    return this.fiatService.addMoney({
      walletId: dto.walletId,
      amount: dto.amount,
      currency: dto.currency,
      provider: dto.provider,
      paymentMethodId: dto.paymentMethodId,
    });
  }

  @Post('cash-out')
  async cashOut(@Body() dto: CashOutDto) {
    return this.fiatService.cashOut({
      walletId: dto.walletId,
      amount: dto.amount,
      currency: dto.currency,
      bankAccountId: dto.bankAccountId,
    });
  }

  @Post('webhook/:provider')
  async handleWebhook(
    @Param('provider') provider: string,
    @Body() payload: any,
  ) {
    return this.fiatService.handleWebhook(provider, payload);
  }
}