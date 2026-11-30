import { IsString, IsNotEmpty } from 'class-validator';

export class CreateWalletDto {
  @IsString()
  @IsNotEmpty()
  deviceId: string;
}

export class WalletBalanceDto {
  total: string;
  available: string;
  pending: string;
  currency: string;
  noteCount: number;
}