import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  HttpCode,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto, RefreshTokenDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt.guard';
import { RateLimitGuard } from './guards/rate-limit.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'auth' };
  }

  @Post('register')
  @UseGuards(RateLimitGuard)
  async register(@Body() dto: RegisterDto) {
    return this.authService.register({
      deviceId: dto.deviceId,
      deviceFingerprint: dto.deviceFingerprint,
      pin: dto.pin,
      deviceName: dto.deviceName,
    });
  }

  @Post('login')
  @HttpCode(200)
  @UseGuards(RateLimitGuard)
  async login(@Body() dto: LoginDto) {
    return this.authService.login({
      deviceId: dto.deviceId,
      pin: dto.pin,
      deviceFingerprint: dto.deviceFingerprint,
    });
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto.refreshToken);
  }

  @Post('logout')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async logout(@Request() req: any) {
    return this.authService.logout(req.user.sessionId);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req: any) {
    return {
      userId: req.user.userId,
      tier: req.user.tier,
      sessionId: req.user.sessionId,
    };
  }
}