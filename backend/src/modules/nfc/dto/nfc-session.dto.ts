import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';

export class CreateNFCSessionDto {
  @IsString()
  @IsNotEmpty()
  walletId: string;

  @IsEnum(['send', 'receive'])
  mode: 'send' | 'receive';

  @IsString()
  @IsOptional()
  amount?: string;
}

export class NFCPayloadDto {
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @IsString()
  @IsNotEmpty()
  encryptedPayload: string;
}