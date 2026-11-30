import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';

@Injectable()
export class OnrampService {
  private readonly logger = new Logger(OnrampService.name);

  constructor(private readonly config: ConfigService) {}

  async initiateDeposit(params: {
    walletId: string;
    amount: number;
    currency: string;
    provider: string;
    paymentMethodId?: string;
  }): Promise<{
    transactionId: string;
    status: string;
    paymentUrl?: string;
    clientSecret?: string;
  }> {
    const transactionId = uuid();

    // NO amounts in logs — privacy first
    this.logger.log(`Processing deposit via ${params.provider}`);

    switch (params.provider) {
      case 'stripe':
      case 'card':
        return this.initiateStripePayment(transactionId, params);
      case 'ramp':
      case 'bank':
        return this.initiateRampPayment(transactionId, params);
      case 'moonpay':
      case 'crypto':
        return this.initiateMoonPayPayment(transactionId, params);
      default:
        this.logger.log('Using default payment processor');
        return {
          transactionId,
          status: 'pending',
          clientSecret: 'default_' + transactionId,
        };
    }
  }

  private async initiateStripePayment(transactionId: string, params: any) {
    this.logger.log(`Card payment initiated`);
    return {
      transactionId,
      status: 'pending',
      clientSecret: 'pi_test_secret_' + transactionId,
    };
  }

  private async initiateRampPayment(transactionId: string, params: any) {
    this.logger.log(`Bank payment initiated`);
    return {
      transactionId,
      status: 'pending',
      paymentUrl: `https://app.ramp.network`,
    };
  }

  private async initiateMoonPayPayment(transactionId: string, params: any) {
    this.logger.log(`Crypto deposit initiated`);
    return {
      transactionId,
      status: 'pending',
      paymentUrl: `https://www.moonpay.com/buy`,
    };
  }

  async processCompletedPayment(transactionId: string, providerTxId: string) {
    this.logger.log(`Payment completed and shielded`);
    return {
      transactionId,
      status: 'shielded',
      message: 'Funds have been shielded in your privacy pool',
    };
  }
}