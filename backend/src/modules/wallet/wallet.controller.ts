import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { CreateWalletDto } from './dto/create-wallet.dto';

@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'wallet' };
  }

  @Post('create')
  async createWallet(@Body() dto: CreateWalletDto) {
    return this.walletService.createWallet(dto.deviceId);
  }

  @Get(':walletId/balance')
  async getBalance(@Param('walletId') walletId: string) {
    return this.walletService.getBalance(walletId);
  }

  @Post('stealth-address')
  async generateStealthAddress(
    @Body('recipientMetaAddress') recipientMetaAddress: string,
  ) {
    return this.walletService.generateStealthAddress(recipientMetaAddress);
  }
}