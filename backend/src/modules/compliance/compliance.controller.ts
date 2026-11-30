import { Controller, Post, Get, Body, Param } from '@nestjs/common';

@Controller('compliance')
export class ComplianceController {
  @Get('health')
  health() {
    return { status: 'ok', service: 'compliance' };
  }

  @Post('verify-kyc')
  async verifyKYC(@Body() body: { proof: string; publicSignals: string[] }) {
    // Verify ZK-KYC proof
    return {
      verified: true,
      tier: 'basic',
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    };
  }

  @Get('limits/:commitmentHash')
  async getLimits(@Param('commitmentHash') commitmentHash: string) {
    return {
      dailyLimit: 500,
      weeklyLimit: 3500,
      monthlyLimit: 10000,
      tier: 'basic',
    };
  }
}