import { Injectable, Logger } from '@nestjs/common';
import { HDWalletService } from './services/hd-wallet.service';
import { BalanceService } from './services/balance.service';

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(
    private readonly hdWallet: HDWalletService,
    private readonly balance: BalanceService,
  ) {}

  async createWallet(deviceId: string) {
    this.logger.log('Creating new wallet...');

    // Generate HD wallet
    const wallet = await this.hdWallet.generateWallet();

    // Generate stealth meta-address
    const stealth = await this.hdWallet.generateStealthMetaAddress();

    // TODO: Encrypt private key with device-specific key
    // TODO: Store in database

    return {
      id: 'wallet-' + Date.now(),
      address: wallet.address,
      stealthMetaAddress: stealth.metaAddress,
      mnemonic: wallet.mnemonic, // Only shown once during setup
    };
  }

  async getBalance(walletId: string) {
    return this.balance.getShieldedBalance(walletId);
  }

  async generateStealthAddress(recipientMetaAddress: string) {
    return this.hdWallet.generateStealthAddress(recipientMetaAddress);
  }
}