import { IsString, IsNotEmpty, MinLength, MaxLength, IsOptional } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @IsString()
  @MinLength(6)
  @MaxLength(6)
  pin: string;

  @IsString()
  @IsNotEmpty()
  deviceFingerprint: string;
}

export class RefreshTokenDto {
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class VerifyMFADto {
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @IsString()
  @IsNotEmpty()
  code: string;
}