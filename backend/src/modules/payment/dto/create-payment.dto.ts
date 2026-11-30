import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';

export class CreateDepositDto {
  @IsString()
  @IsNotEmpty()
  walletId: string;

  @IsString()
  @IsNotEmpty()
  amount: string;

  @IsString()
  @IsNotEmpty()
  commitment: string;

  @IsString()
  @IsNotEmpty()
  encryptedNote: string;
}

export class CreateTransferDto {
  @IsString()
  @IsNotEmpty()
  walletId: string;

  @IsString()
  @IsNotEmpty()
  amount: string;

  @IsString()
  @IsNotEmpty()
  recipientStealthAddress: string;

  @IsString()
  @IsOptional()
  memo?: string;
}

export class PaymentStatusDto {
  id: string;
  status: string;
  txHash?: string;
  commitmentHash?: string;
  createdAt: Date;
}