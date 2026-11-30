import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @IsString()
  @IsNotEmpty()
  deviceFingerprint: string;

  @IsString()
  @MinLength(6)
  @MaxLength(6)
  pin: string;

  @IsString()
  @IsNotEmpty()
  deviceName: string;
}