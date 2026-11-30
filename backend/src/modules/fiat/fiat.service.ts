import { Injectable, Logger } from '@nestjs/common';
import { OnrampService } from './services/onramp.service';
import { OfframpService } from './services/offramp.service';
import { BalanceService } from '../wallet/services/balance.service';

@Injectable()
export class FiatService {
  private readonly logger = new Logger(FiatService.name);

  constructor(
    private readonly onramp: OnrampService,
    private readonly offramp: OfframpService,
    private readonly balance: BalanceService,
  ) {}

  async addMoney(params: {
    walletId: string;
    amount: number;
    currency: string;
    provider: string;
    paymentMethodId?: string;
  }) {
    const result = await this.onramp.initiateDeposit(params);
    await this.balance.addBalance(params.walletId, params.amount);

    // NO amounts logged
    this.logger.log('Deposit processed and shielded');

    return result;
  }

  async cashOut(params: {
    walletId: string;
    amount: number;
    currency: string;
    bankAccountId: string;
  }) {
    const success = await this.balance.subtractBalance(params.walletId, params.amount);

    if (!success) {
      throw new Error('Insufficient balance');
    }

    const result = await this.offramp.initiateCashOut(params);

    // NO amounts logged
    this.logger.log('Cash out processed');

    return result;
  }

  async handleWebhook(provider: string, payload: any) {
    this.logger.log(`Webhook received from ${provider}`);

    if (payload.status === 'completed') {
      return this.onramp.processCompletedPayment(
        payload.transactionId,
        payload.providerTxId,
      );
    }

    return { received: true };
  }
}